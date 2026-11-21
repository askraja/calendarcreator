import { useState, useEffect } from 'react';
import { LocationPreset, SupportedLanguage } from '../types/panchangam';
import { calculateDailyPanchangam } from './astronomy';
import { findShraddhamDay, ShraddhamResult } from './tarpanamData';
import { readBackupRecord, writeBackupRecord } from './persistentBackup';

export interface ScheduledShraddhamItem {
  id: string;
  name: string;
  solarMonthIndex: number; // 0..11
  tithiIndex: number; // 1..30
  createdAt: string;
}

export interface ComputedScheduledShraddham {
  item: ScheduledShraddhamItem;
  result: ShraddhamResult;
  samvatsaraIndex: number;
  samvatsaraNameSanskrit: string;
}

export interface ShraddhamInstallMetadata {
  schemaVersion: number;
  appVersion: string;
  installedAt: string;
  updatedAt: string;
  upgradedFromVersion?: string;
}

interface ElectronBridge {
  loadShraddhamSchedule?: () => Promise<{ items: ScheduledShraddhamItem[]; schemaVersion?: number } | null>;
  saveShraddhamSchedule?: (payload: { items: ScheduledShraddhamItem[]; schemaVersion: number; appVersion: string }) => Promise<boolean>;
}

const SHRADDHAM_SCHEDULE_STORAGE_KEY = 'svp_shraddham_schedule_v1';
const SHRADDHAM_BACKUP_RECORD_KEY = 'shraddham_schedule_v1';
const SHRADDHAM_INSTALL_META_KEY = 'svp_shraddham_install_meta_v1';
const LEGACY_SHRADDHAM_STORAGE_KEYS = ['svp_shraddham_schedule'];
const SHRADDHAM_SCHEDULE_CHANGE_EVENT = 'svp-shraddham-schedule-changed';
const CURRENT_SCHEMA_VERSION = 1;
const CURRENT_APP_VERSION = '2.1.14';

let storageInitialized = false;
let backupHydrationStarted = false;

export const SHRAARDHAM_WORD_LOCALIZED: Record<SupportedLanguage, string> = {
  en: 'Shraardham',
  ta: 'ச்ராத்தம்',
  sa: 'श्राद्धम्',
  te: 'శ్రాద్ధము',
  kn: 'ಶ್ರಾದ್ಧ',
  ml: 'ശ്രാദ്ധം',
  mr: 'श्राद्ध',
  bn: 'শ্রাদ্ধ',
};

const SHRAARDHAM_KEYWORD_REGEX =
  /shraa?rdh|shradh|srardh|ஸ்ராத்த|ச்ராத்த|श्राद्ध|శ్రాద్ధ|ಶ್ರಾದ್ಧ|ശ്രാദ്ധ|শ্রাদ্ধ/i;

export function formatShraddhamOccasionLabel(
  name: string,
  language: SupportedLanguage
): { primary: string; english: string } {
  const cleanName = name.trim();
  if (!cleanName) {
    return {
      primary: SHRAARDHAM_WORD_LOCALIZED[language] || 'Shraardham',
      english: 'Shraardham',
    };
  }

  if (SHRAARDHAM_KEYWORD_REGEX.test(cleanName)) {
    return {
      primary: cleanName,
      english: cleanName,
    };
  }

  return {
    primary:
      language === 'en'
        ? `${cleanName} Shraardham`
        : `${cleanName} ${SHRAARDHAM_WORD_LOCALIZED[language]}`,
    english: `${cleanName} Shraardham`,
  };
}

function normalizeScheduledItem(raw: any): ScheduledShraddhamItem | null {
  if (!raw || typeof raw !== 'object') return null;

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const solarMonthRaw =
    typeof raw.solarMonthIndex === 'number'
      ? raw.solarMonthIndex
      : typeof raw.maasamIndex === 'number'
      ? raw.maasamIndex
      : NaN;
  const tithiRaw =
    typeof raw.tithiIndex === 'number'
      ? raw.tithiIndex
      : typeof raw.thithiIndex === 'number'
      ? raw.thithiIndex
      : NaN;

  if (!name) return null;
  if (isNaN(solarMonthRaw) || solarMonthRaw < 0 || solarMonthRaw > 11) return null;
  if (isNaN(tithiRaw) || tithiRaw < 1 || tithiRaw > 30) return null;

  const safeMonth = Math.round(solarMonthRaw);
  const safeTithi = Math.round(tithiRaw);
  const id =
    typeof raw.id === 'string' && raw.id.trim().length > 0
      ? raw.id.trim()
      : `shraddham_${safeMonth}_${safeTithi}_${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const createdAt =
    typeof raw.createdAt === 'string' && raw.createdAt.trim().length > 0
      ? raw.createdAt
      : new Date().toISOString();

  return {
    id,
    name,
    solarMonthIndex: safeMonth,
    tithiIndex: safeTithi,
    createdAt,
  };
}

function parseScheduleArray(raw: string | null): ScheduledShraddhamItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeScheduledItem)
      .filter((item): item is ScheduledShraddhamItem => item !== null);
  } catch {
    return [];
  }
}

function readInstallMeta(): ShraddhamInstallMetadata | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SHRADDHAM_INSTALL_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.schemaVersion !== 'number' || typeof parsed.appVersion !== 'string') {
      return null;
    }
    return parsed as ShraddhamInstallMetadata;
  } catch {
    return null;
  }
}

function writeInstallMeta(meta: ShraddhamInstallMetadata): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SHRADDHAM_INSTALL_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function deduplicateItems(items: ScheduledShraddhamItem[]): ScheduledShraddhamItem[] {
  const seenIds = new Set<string>();
  const seenRules = new Set<string>();
  const result: ScheduledShraddhamItem[] = [];

  for (const item of items) {
    const ruleKey = `${item.name.trim().toLowerCase()}|${item.solarMonthIndex}|${item.tithiIndex}`;
    if (seenIds.has(item.id) || seenRules.has(ruleKey)) continue;
    seenIds.add(item.id);
    seenRules.add(ruleKey);
    result.push(item);
  }
  return result;
}

function getElectronAPI(): ElectronBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { electronAPI?: ElectronBridge }).electronAPI;
}

function syncToDurableBackups(items: ScheduledShraddhamItem[]): void {
  const payload = {
    items,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    appVersion: CURRENT_APP_VERSION,
    updatedAt: new Date().toISOString(),
  };

  // Mirror to IndexedDB (survives Android/iOS Capacitor WebView & PWA upgrades)
  writeBackupRecord(SHRADDHAM_BACKUP_RECORD_KEY, payload).catch(() => {});

  // Mirror to Electron userData JSON file (survives macOS/desktop upgrades)
  const api = getElectronAPI();
  if (api?.saveShraddhamSchedule) {
    api.saveShraddhamSchedule(payload).catch(() => {});
  }
}

function hydrateFromDurableBackupsIfUpgrade(): void {
  if (backupHydrationStarted || typeof window === 'undefined' || !window.localStorage) return;
  backupHydrationStarted = true;

  (async () => {
    try {
      let backupItems: ScheduledShraddhamItem[] = [];

      // 1. Check Electron userData backup
      const api = getElectronAPI();
      if (api?.loadShraddhamSchedule) {
        try {
          const diskData = await api.loadShraddhamSchedule();
          if (diskData && Array.isArray(diskData.items)) {
            backupItems = deduplicateItems(
              diskData.items
                .map(normalizeScheduledItem)
                .filter((item): item is ScheduledShraddhamItem => item !== null)
            );
          }
        } catch {
          // ignore
        }
      }

      // 2. Check IndexedDB backup (Capacitor Android/iOS & Web)
      if (backupItems.length === 0) {
        const idbData = await readBackupRecord<{ items?: unknown[] }>(SHRADDHAM_BACKUP_RECORD_KEY);
        if (idbData && Array.isArray(idbData.items)) {
          backupItems = deduplicateItems(
            idbData.items
              .map(normalizeScheduledItem)
              .filter((item): item is ScheduledShraddhamItem => item !== null)
          );
        }
      }

      if (backupItems.length === 0) return;

      const currentItems = parseScheduleArray(
        window.localStorage.getItem(SHRADDHAM_SCHEDULE_STORAGE_KEY)
      );
      if (currentItems.length === 0) {
        // Carry over saved Shrardham dates across upgrades if WebView/Chromium storage was reset
        window.localStorage.setItem(SHRADDHAM_SCHEDULE_STORAGE_KEY, JSON.stringify(backupItems));
        window.dispatchEvent(new CustomEvent(SHRADDHAM_SCHEDULE_CHANGE_EVENT));
      }
    } catch {
      // ignore backup hydration errors safely
    }
  })();
}

/**
 * Ensures user-specific Shrardham Date Cards are initialized cleanly (reset to empty)
 * on fresh installs, while preserving and migrating existing cards across upgrades.
 */
export function initializeShraddhamStorage(): void {
  if (storageInitialized) return;
  storageInitialized = true;

  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const nowIso = new Date().toISOString();
    const existingMeta = readInstallMeta();
    const rawCurrent = window.localStorage.getItem(SHRADDHAM_SCHEDULE_STORAGE_KEY);
    const legacyValues = LEGACY_SHRADDHAM_STORAGE_KEYS.map((key) => ({
      key,
      raw: window.localStorage.getItem(key),
    }));
    const hasLegacyData = legacyValues.some((entry) => entry.raw !== null);

    // Fresh install: neither install metadata nor any schedule storage key exists
    if (!existingMeta && rawCurrent === null && !hasLegacyData) {
      window.localStorage.setItem(SHRADDHAM_SCHEDULE_STORAGE_KEY, JSON.stringify([]));
      writeInstallMeta({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        appVersion: CURRENT_APP_VERSION,
        installedAt: nowIso,
        updatedAt: nowIso,
      });
      hydrateFromDurableBackupsIfUpgrade();
      return;
    }

    // Upgrade / existing installation: preserve and carry over all valid cards
    const collected: ScheduledShraddhamItem[] = [
      ...parseScheduleArray(rawCurrent),
      ...legacyValues.flatMap((entry) => parseScheduleArray(entry.raw)),
    ];
    const preserved = deduplicateItems(collected);

    window.localStorage.setItem(SHRADDHAM_SCHEDULE_STORAGE_KEY, JSON.stringify(preserved));

    // Clean up legacy storage keys once migrated into canonical key
    for (const legacy of legacyValues) {
      if (legacy.raw !== null) {
        window.localStorage.removeItem(legacy.key);
      }
    }

    if (
      !existingMeta ||
      existingMeta.appVersion !== CURRENT_APP_VERSION ||
      existingMeta.schemaVersion !== CURRENT_SCHEMA_VERSION
    ) {
      writeInstallMeta({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        appVersion: CURRENT_APP_VERSION,
        installedAt: existingMeta?.installedAt || nowIso,
        updatedAt: nowIso,
        upgradedFromVersion: existingMeta?.appVersion || 'legacy',
      });
    }

    if (preserved.length > 0) {
      syncToDurableBackups(preserved);
    } else {
      hydrateFromDurableBackupsIfUpgrade();
    }
  } catch {
    // Ignore storage quota or sandbox restrictions safely
  }
}

export function loadScheduledShraddhams(): ScheduledShraddhamItem[] {
  initializeShraddhamStorage();
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(SHRADDHAM_SCHEDULE_STORAGE_KEY);
    return parseScheduleArray(raw);
  } catch {
    return [];
  }
}

export function saveScheduledShraddhams(items: ScheduledShraddhamItem[]): void {
  initializeShraddhamStorage();
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const normalized = deduplicateItems(
      items
        .map(normalizeScheduledItem)
        .filter((item): item is ScheduledShraddhamItem => item !== null)
    );
    window.localStorage.setItem(SHRADDHAM_SCHEDULE_STORAGE_KEY, JSON.stringify(normalized));

    const existingMeta = readInstallMeta();
    const nowIso = new Date().toISOString();
    writeInstallMeta({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      appVersion: CURRENT_APP_VERSION,
      installedAt: existingMeta?.installedAt || nowIso,
      updatedAt: nowIso,
      upgradedFromVersion: existingMeta?.upgradedFromVersion,
    });

    syncToDurableBackups(normalized);
    window.dispatchEvent(new CustomEvent(SHRADDHAM_SCHEDULE_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or sandbox restrictions safely
  }
}

export function resetScheduledShraddhams(): void {
  saveScheduledShraddhams([]);
}

export function addScheduledShraddham(entry: {
  name: string;
  solarMonthIndex: number;
  tithiIndex: number;
}): ScheduledShraddhamItem[] {
  const cleanName = entry.name.trim();
  const safeMonth = Math.max(0, Math.min(11, Math.round(entry.solarMonthIndex)));
  const safeTithi = Math.max(1, Math.min(30, Math.round(entry.tithiIndex)));

  if (!cleanName) return loadScheduledShraddhams();

  const existing = loadScheduledShraddhams();
  const duplicateIdx = existing.findIndex(
    (item) =>
      item.name.trim().toLowerCase() === cleanName.toLowerCase() &&
      item.solarMonthIndex === safeMonth &&
      item.tithiIndex === safeTithi
  );

  if (duplicateIdx >= 0) {
    // Already exists with identical rule; refresh timestamp and notify
    const updated = [...existing];
    updated[duplicateIdx] = {
      ...updated[duplicateIdx],
      name: cleanName,
      createdAt: new Date().toISOString(),
    };
    saveScheduledShraddhams(updated);
    return updated;
  }

  const nextItem: ScheduledShraddhamItem = {
    id: `shraddham_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    solarMonthIndex: safeMonth,
    tithiIndex: safeTithi,
    createdAt: new Date().toISOString(),
  };

  const next = [...existing, nextItem];
  saveScheduledShraddhams(next);
  return next;
}

export function updateScheduledShraddham(
  id: string,
  updates: { name: string; solarMonthIndex: number; tithiIndex: number }
): ScheduledShraddhamItem[] {
  const cleanName = updates.name.trim();
  const safeMonth = Math.max(0, Math.min(11, Math.round(updates.solarMonthIndex)));
  const safeTithi = Math.max(1, Math.min(30, Math.round(updates.tithiIndex)));

  const existing = loadScheduledShraddhams();
  if (!cleanName) return existing;

  const next = existing.map((item) =>
    item.id === id
      ? {
          ...item,
          name: cleanName,
          solarMonthIndex: safeMonth,
          tithiIndex: safeTithi,
        }
      : item
  );
  saveScheduledShraddhams(next);
  return next;
}

export function removeScheduledShraddham(id: string): ScheduledShraddhamItem[] {
  const existing = loadScheduledShraddhams();
  const next = existing.filter((item) => item.id !== id);
  saveScheduledShraddhams(next);
  return next;
}

export function getScheduledShraddhamsForYear(
  year: number,
  location: LocationPreset
): ComputedScheduledShraddham[] {
  const items = loadScheduledShraddhams();
  if (items.length === 0) return [];

  const computed = items.map((item) => {
    const result = findShraddhamDay(year, item.solarMonthIndex, item.tithiIndex, location);
    const p = calculateDailyPanchangam(result.date, location);
    return {
      item,
      result,
      samvatsaraIndex: p.samvatsara.index,
      samvatsaraNameSanskrit: p.samvatsara.nameSanskrit,
    };
  });

  computed.sort((a, b) => a.result.dateStr.localeCompare(b.result.dateStr));
  return computed;
}

export function useShraddhamScheduleRevision(): number {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    initializeShraddhamStorage();
    if (typeof window === 'undefined') return;
    const bump = () => setRevision((r) => r + 1);
    const onStorage = (e: StorageEvent) => {
      if (e.key === SHRADDHAM_SCHEDULE_STORAGE_KEY || e.key === null) {
        bump();
      }
    };
    window.addEventListener(SHRADDHAM_SCHEDULE_CHANGE_EVENT, bump);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SHRADDHAM_SCHEDULE_CHANGE_EVENT, bump);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return revision;
}
