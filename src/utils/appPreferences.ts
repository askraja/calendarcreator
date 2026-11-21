import { LocationPreset, SupportedLanguage } from '../types/panchangam';
import {
  DEFAULT_LOCATION_STORAGE_KEY,
  DEFAULT_LOCATION_STICKY_KEY,
  loadSavedDefaultLocation,
  saveDefaultLocation,
  saveDefaultLocationSticky,
} from './locations';
import { readBackupRecord, writeBackupRecord } from './persistentBackup';

export interface StoredAppPreferences {
  schemaVersion: number;
  appVersion: string;
  onboardingCompleted: boolean;
  language: SupportedLanguage;
  showNazhigai: boolean;
  defaultLocation: LocationPreset | null;
  isDefaultLocationSticky: boolean;
  installedAt: string;
  updatedAt: string;
  upgradedFromVersion?: string;
}

interface ElectronPreferencesBridge {
  loadAppPreferences?: () => Promise<Partial<StoredAppPreferences> | null>;
  saveAppPreferences?: (payload: StoredAppPreferences) => Promise<boolean>;
}

const APP_PREFERENCES_STORAGE_KEY = 'svp_app_preferences_v1';
const APP_PREFERENCES_BACKUP_KEY = 'app_preferences_v1';
export const APP_PREFERENCES_CHANGE_EVENT = 'svp-app-preferences-changed';
const CURRENT_PREFS_SCHEMA_VERSION = 1;
const CURRENT_APP_VERSION = '2.1.14';

const VALID_LANGUAGES: SupportedLanguage[] = ['ta', 'en', 'sa', 'te', 'kn', 'ml', 'mr', 'bn'];

let hydrationStarted = false;

function isValidLanguage(value: unknown): value is SupportedLanguage {
  return typeof value === 'string' && VALID_LANGUAGES.includes(value as SupportedLanguage);
}

function isValidLocation(raw: any): raw is LocationPreset {
  return (
    !!raw &&
    typeof raw === 'object' &&
    typeof raw.id === 'string' &&
    typeof raw.name === 'string' &&
    typeof raw.latitude === 'number' &&
    !isNaN(raw.latitude) &&
    typeof raw.longitude === 'number' &&
    !isNaN(raw.longitude) &&
    typeof raw.timezone === 'string' &&
    raw.timezone.trim().length > 0
  );
}

function normalizePreferences(
  raw: Partial<StoredAppPreferences> | null | undefined,
  legacyLocation: LocationPreset | null = null,
  legacySticky: boolean | null = null
): StoredAppPreferences {
  const nowIso = new Date().toISOString();
  const location = isValidLocation(raw?.defaultLocation)
    ? raw!.defaultLocation
    : legacyLocation;
  const sticky =
    typeof raw?.isDefaultLocationSticky === 'boolean'
      ? raw.isDefaultLocationSticky
      : legacySticky !== null
      ? legacySticky
      : location !== null;

  return {
    schemaVersion: CURRENT_PREFS_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    onboardingCompleted: Boolean(raw?.onboardingCompleted),
    language: isValidLanguage(raw?.language) ? raw.language : 'ta',
    showNazhigai: typeof raw?.showNazhigai === 'boolean' ? raw.showNazhigai : true,
    defaultLocation: location,
    isDefaultLocationSticky: sticky,
    installedAt:
      typeof raw?.installedAt === 'string' && raw.installedAt.trim()
        ? raw.installedAt
        : nowIso,
    updatedAt:
      typeof raw?.updatedAt === 'string' && raw.updatedAt.trim()
        ? raw.updatedAt
        : nowIso,
    upgradedFromVersion:
      typeof raw?.appVersion === 'string' && raw.appVersion !== CURRENT_APP_VERSION
        ? raw.appVersion
        : raw?.upgradedFromVersion,
  };
}

function getElectronPrefsBridge(): ElectronPreferencesBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { electronAPI?: ElectronPreferencesBridge }).electronAPI;
}

function mirrorPreferencesToBackups(prefs: StoredAppPreferences): void {
  // Mirror to IndexedDB (survives WebView storage pressure / upgrades)
  writeBackupRecord(APP_PREFERENCES_BACKUP_KEY, prefs).catch(() => {});

  // Mirror to Electron userData JSON file (survives desktop app upgrades)
  const api = getElectronPrefsBridge();
  if (api?.saveAppPreferences) {
    api.saveAppPreferences(prefs).catch(() => {});
  }
}

function readLocalRawPreferences(): Partial<StoredAppPreferences> | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(APP_PREFERENCES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<StoredAppPreferences>) : null;
  } catch {
    return null;
  }
}

function readLegacyStickyFlag(): boolean | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const flag = window.localStorage.getItem(DEFAULT_LOCATION_STICKY_KEY);
    if (flag === 'true') return true;
    if (flag === 'false') return false;
    return null;
  } catch {
    return null;
  }
}

/**
 * Loads app preferences synchronously from localStorage (with seamless migration from legacy keys).
 * On a brand-new install, onboardingCompleted is false so the First-Launch Setup dialog is presented.
 */
export function loadAppPreferences(): StoredAppPreferences {
  const existing = readLocalRawPreferences();
  const legacyLocation = loadSavedDefaultLocation();
  const legacySticky = readLegacyStickyFlag();

  if (existing) {
    const normalized = normalizePreferences(existing, legacyLocation, legacySticky);
    // Record upgrade metadata seamlessly without resetting any user defaults
    if (
      existing.appVersion !== CURRENT_APP_VERSION ||
      existing.schemaVersion !== CURRENT_PREFS_SCHEMA_VERSION
    ) {
      const upgraded: StoredAppPreferences = {
        ...normalized,
        appVersion: CURRENT_APP_VERSION,
        schemaVersion: CURRENT_PREFS_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        upgradedFromVersion:
          typeof existing.appVersion === 'string' ? existing.appVersion : 'legacy',
      };
      try {
        window.localStorage.setItem(APP_PREFERENCES_STORAGE_KEY, JSON.stringify(upgraded));
      } catch {
        // ignore
      }
      mirrorPreferencesToBackups(upgraded);
      return upgraded;
    }
    return normalized;
  }

  // Upgrade from an older build that saved default location before unified preferences existed:
  // carry over saved location and keep onboardingCompleted = true so existing users are not reset.
  if (legacyLocation) {
    const migrated = normalizePreferences(
      {
        onboardingCompleted: true,
        defaultLocation: legacyLocation,
        isDefaultLocationSticky: legacySticky ?? true,
        upgradedFromVersion: 'legacy',
      },
      legacyLocation,
      legacySticky
    );
    try {
      window.localStorage.setItem(APP_PREFERENCES_STORAGE_KEY, JSON.stringify(migrated));
    } catch {
      // ignore
    }
    mirrorPreferencesToBackups(migrated);
    return migrated;
  }

  // True fresh install: defaults not yet configured
  return normalizePreferences({ onboardingCompleted: false }, null, false);
}

/**
 * Persists preference updates across localStorage, legacy location keys, IndexedDB, and Electron userData.
 */
export function saveAppPreferences(
  patch: Partial<
    Pick<
      StoredAppPreferences,
      'onboardingCompleted' | 'language' | 'showNazhigai' | 'defaultLocation' | 'isDefaultLocationSticky'
    >
  >
): StoredAppPreferences {
  const current = loadAppPreferences();
  const nowIso = new Date().toISOString();

  const next: StoredAppPreferences = {
    ...current,
    ...patch,
    schemaVersion: CURRENT_PREFS_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    updatedAt: nowIso,
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(APP_PREFERENCES_STORAGE_KEY, JSON.stringify(next));
      // Keep legacy location keys synchronized for full backward compatibility
      saveDefaultLocationSticky(next.isDefaultLocationSticky);
      if (next.isDefaultLocationSticky && next.defaultLocation) {
        saveDefaultLocation(next.defaultLocation);
      } else if (!next.isDefaultLocationSticky) {
        window.localStorage.removeItem(DEFAULT_LOCATION_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent(APP_PREFERENCES_CHANGE_EVENT, { detail: next }));
  }

  mirrorPreferencesToBackups(next);
  return next;
}

/**
 * On startup, if localStorage does not yet have saved preferences (e.g. after a WebView/Electron cache reset
 * during an app version upgrade), attempts to restore them from IndexedDB or Electron userData.
 */
export function hydrateAppPreferencesFromBackups(
  onRestored: (prefs: StoredAppPreferences) => void
): void {
  if (hydrationStarted || typeof window === 'undefined') return;
  hydrationStarted = true;

  const existingLocal = readLocalRawPreferences();
  if (existingLocal && existingLocal.onboardingCompleted) {
    // Ensure backups stay fresh after upgrade
    mirrorPreferencesToBackups(loadAppPreferences());
    return;
  }

  (async () => {
    try {
      let candidate: Partial<StoredAppPreferences> | null = null;

      // 1. Check Electron userData backup (desktop upgrades)
      const api = getElectronPrefsBridge();
      if (api?.loadAppPreferences) {
        try {
          const diskPrefs = await api.loadAppPreferences();
          if (diskPrefs && diskPrefs.onboardingCompleted) {
            candidate = diskPrefs;
          }
        } catch {
          // ignore
        }
      }

      // 2. Check IndexedDB backup (Android/iOS Capacitor WebView & PWA upgrades)
      if (!candidate) {
        const idbPrefs = await readBackupRecord<Partial<StoredAppPreferences>>(
          APP_PREFERENCES_BACKUP_KEY
        );
        if (idbPrefs && idbPrefs.onboardingCompleted) {
          candidate = idbPrefs;
        }
      }

      if (!candidate) return;

      const restored = normalizePreferences(candidate);
      try {
        window.localStorage.setItem(APP_PREFERENCES_STORAGE_KEY, JSON.stringify(restored));
        saveDefaultLocationSticky(restored.isDefaultLocationSticky);
        if (restored.isDefaultLocationSticky && restored.defaultLocation) {
          saveDefaultLocation(restored.defaultLocation);
        }
      } catch {
        // ignore
      }

      window.dispatchEvent(new CustomEvent(APP_PREFERENCES_CHANGE_EVENT, { detail: restored }));
      onRestored(restored);
    } catch {
      // ignore hydration errors cleanly
    }
  })();
}
