import { DailyPanchangamData, LocationPreset, SupportedLanguage } from '../types/panchangam';
import { getFestivalsForYear } from './festivals';
import {
  calculateAzhvarAnniversaries,
  calculateAcharyaAnniversaries,
  calculatePontiffAnniversaries,
} from './sndgData';
import {
  getLocalizedObservanceBadge,
  getLocalizedFestival,
  getLocalizedAzhvar,
  getLocalizedAcharya,
  getLocalizedPontiff,
  getLocalizedMutt,
  SPECIAL_TODAY_LABELS,
} from './language';
import {
  getScheduledShraddhamsForYear,
  formatShraddhamOccasionLabel,
} from './shraddhamSchedule';

export interface SpecialObservanceEntry {
  primary: string;
  english: string;
  isCustomSchedule?: boolean;
}

export function buildAnnualSpecialsEntryMap(
  year: number,
  location: LocationPreset,
  language: SupportedLanguage
): Map<string, SpecialObservanceEntry[]> {
  const map = new Map<string, SpecialObservanceEntry[]>();
  const pushEntry = (
    dateStr: string,
    primary: string,
    english: string,
    isCustomSchedule = false
  ) => {
    const cleanEn = english.trim();
    const cleanPrimary = primary.trim() || cleanEn;
    if (!dateStr || (!cleanEn && !cleanPrimary)) return;
    const existing = map.get(dateStr) || [];
    if (
      !existing.some(
        (x) =>
          x.english.toLowerCase() === cleanEn.toLowerCase() ||
          x.primary.toLowerCase() === cleanPrimary.toLowerCase()
      )
    ) {
      existing.push({ primary: cleanPrimary, english: cleanEn, isCustomSchedule });
      map.set(dateStr, existing);
    }
  };

  try {
    const festivals = getFestivalsForYear(year, location);
    for (const f of festivals) {
      const loc = getLocalizedFestival(f.nameEnglish, f.nameTamil, language);
      pushEntry(f.date, language === 'en' ? loc.en : loc.local, loc.en);
    }
  } catch {
    // Safe fallback
  }

  try {
    const azhvars = calculateAzhvarAnniversaries(year, location);
    const thiruWord = SPECIAL_TODAY_LABELS.thirunakshatram[language];
    for (const a of azhvars) {
      const loc = getLocalizedAzhvar(
        a.azhvar.index,
        a.azhvar.nameEnglish,
        a.azhvar.nameTamil,
        language
      );
      pushEntry(
        a.dateStr,
        language === 'en' ? `${loc.en} Thirunakshatram` : `${loc.local} ${thiruWord}`,
        `${loc.en} Thirunakshatram`
      );
    }
    const acharyas = calculateAcharyaAnniversaries(year, location);
    for (const c of acharyas) {
      const loc = getLocalizedAcharya(
        c.acharya.id,
        c.acharya.nameEnglish,
        c.acharya.nameTamil,
        language
      );
      pushEntry(
        c.dateStr,
        language === 'en' ? `${loc.en} Thirunakshatram` : `${loc.local} ${thiruWord}`,
        `${loc.en} Thirunakshatram`
      );
    }
    const pontiffs = calculatePontiffAnniversaries(year, location);
    for (const p of pontiffs) {
      const pLoc = getLocalizedPontiff(p.pontiff.nameEnglish, p.pontiff.nameTamil, language);
      const mLoc = getLocalizedMutt(p.pontiff.mutt, language);
      pushEntry(
        p.dateStr,
        language === 'en' ? `${pLoc.en} (${p.pontiff.muttNameEnglish})` : `${pLoc.local} (${mLoc.local})`,
        `${pLoc.en} (${p.pontiff.muttNameEnglish})`
      );
    }
  } catch {
    // Safe fallback
  }

  try {
    const scheduled = getScheduledShraddhamsForYear(year, location);
    for (const entry of scheduled) {
      const label = formatShraddhamOccasionLabel(entry.item.name, language);
      pushEntry(entry.result.dateStr, label.primary, label.english, true);
    }
  } catch {
    // Safe fallback
  }

  return map;
}

export function buildMultiYearSpecialsEntryMap(
  years: number[],
  location: LocationPreset,
  language: SupportedLanguage
): Map<string, SpecialObservanceEntry[]> {
  const uniqueYears = Array.from(new Set(years.filter((y) => !isNaN(y))));
  if (uniqueYears.length === 1) {
    return buildAnnualSpecialsEntryMap(uniqueYears[0], location, language);
  }
  const merged = new Map<string, SpecialObservanceEntry[]>();
  for (const yr of uniqueYears) {
    const annual = buildAnnualSpecialsEntryMap(yr, location, language);
    for (const [dateStr, items] of annual.entries()) {
      const existing = merged.get(dateStr) || [];
      for (const item of items) {
        if (
          !existing.some(
            (x) =>
              x.english.toLowerCase() === item.english.toLowerCase() ||
              x.primary.toLowerCase() === item.primary.toLowerCase()
          )
        ) {
          existing.push(item);
        }
      }
      merged.set(dateStr, existing);
    }
  }
  return merged;
}

export function getStructuredSpecialItemsForDay(
  annualMap: Map<string, SpecialObservanceEntry[]>,
  panchangam: DailyPanchangamData,
  language: SupportedLanguage
): SpecialObservanceEntry[] {
  const combined: SpecialObservanceEntry[] = [];
  const seenKeys = new Set<string>();

  const addUnique = (entry: SpecialObservanceEntry) => {
    const cleanPrimary = entry.primary.trim();
    const cleanEn = entry.english.trim();
    if (!cleanPrimary && !cleanEn) return;
    const keyEn = cleanEn.toLowerCase();
    const keyPrimary = cleanPrimary.toLowerCase();
    if (seenKeys.has(keyEn) || seenKeys.has(keyPrimary)) return;
    if (!entry.isCustomSchedule) {
      for (const existing of seenKeys) {
        if (
          (keyEn && (existing.includes(keyEn) || keyEn.includes(existing))) ||
          (keyPrimary && (existing.includes(keyPrimary) || keyPrimary.includes(existing)))
        ) {
          return;
        }
      }
    }
    if (keyEn) seenKeys.add(keyEn);
    if (keyPrimary) seenKeys.add(keyPrimary);
    combined.push({ primary: cleanPrimary || cleanEn, english: cleanEn || cleanPrimary });
  };

  const annualForDate = annualMap.get(panchangam.date) || [];
  for (const item of annualForDate) {
    addUnique(item);
  }

  for (const obs of panchangam.specialObservances || []) {
    addUnique({
      primary: getLocalizedObservanceBadge(obs, language),
      english: getLocalizedObservanceBadge(obs, 'en'),
    });
  }

  return combined;
}

export function buildAnnualSpecialsMap(
  year: number,
  location: LocationPreset,
  language: SupportedLanguage
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const pushItem = (dateStr: string, label: string) => {
    if (!dateStr || !label) return;
    const existing = map.get(dateStr) || [];
    if (!existing.some((x) => x.toLowerCase() === label.toLowerCase())) {
      existing.push(label);
      map.set(dateStr, existing);
    }
  };

  try {
    const festivals = getFestivalsForYear(year, location);
    for (const f of festivals) {
      const display =
        language === 'ta' && f.nameTamil
          ? `${f.nameEnglish} (${f.nameTamil})`
          : f.nameEnglish;
      pushItem(f.date, display);
    }
  } catch {
    // Safe fallback
  }

  try {
    const azhvars = calculateAzhvarAnniversaries(year, location);
    for (const a of azhvars) {
      pushItem(a.dateStr, `${a.azhvar.nameEnglish} Thirunakshatram`);
    }
    const acharyas = calculateAcharyaAnniversaries(year, location);
    for (const c of acharyas) {
      pushItem(c.dateStr, `${c.acharya.nameEnglish} Thirunakshatram`);
    }
    const pontiffs = calculatePontiffAnniversaries(year, location);
    for (const p of pontiffs) {
      pushItem(p.dateStr, `${p.pontiff.nameEnglish} (${p.pontiff.muttNameEnglish})`);
    }
  } catch {
    // Safe fallback
  }

  try {
    const scheduled = getScheduledShraddhamsForYear(year, location);
    for (const entry of scheduled) {
      const label = formatShraddhamOccasionLabel(entry.item.name, language);
      pushItem(entry.result.dateStr, label.primary);
    }
  } catch {
    // Safe fallback
  }

  return map;
}

export function buildMultiYearSpecialsMap(
  years: number[],
  location: LocationPreset,
  language: SupportedLanguage
): Map<string, string[]> {
  const uniqueYears = Array.from(new Set(years.filter((y) => !isNaN(y))));
  if (uniqueYears.length === 1) {
    return buildAnnualSpecialsMap(uniqueYears[0], location, language);
  }
  const merged = new Map<string, string[]>();
  for (const yr of uniqueYears) {
    const annual = buildAnnualSpecialsMap(yr, location, language);
    for (const [dateStr, items] of annual.entries()) {
      const existing = merged.get(dateStr) || [];
      for (const item of items) {
        if (!existing.some((x) => x.toLowerCase() === item.toLowerCase())) {
          existing.push(item);
        }
      }
      merged.set(dateStr, existing);
    }
  }
  return merged;
}

export function getSpecialItemsForDay(
  annualMap: Map<string, string[]>,
  panchangam: DailyPanchangamData,
  language: SupportedLanguage
): string[] {
  const combined: string[] = [];
  const seenLower = new Set<string>();

  const addUnique = (text: string, allowSubstring = false) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (seenLower.has(key)) return;
    if (!allowSubstring) {
      for (const existing of seenLower) {
        if (existing.includes(key) || key.includes(existing)) {
          return;
        }
      }
    }
    seenLower.add(key);
    combined.push(cleaned);
  };

  const annualForDate = annualMap.get(panchangam.date) || [];
  for (const item of annualForDate) {
    addUnique(item, true);
  }

  for (const obs of panchangam.specialObservances || []) {
    addUnique(getLocalizedObservanceBadge(obs, language));
  }

  return combined;
}
