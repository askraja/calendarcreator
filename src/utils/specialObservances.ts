import { DailyPanchangamData, LocationPreset, SupportedLanguage } from '../types/panchangam';
import { getFestivalsForYear } from './festivals';
import {
  calculateAzhvarAnniversaries,
  calculateAcharyaAnniversaries,
  calculatePontiffAnniversaries,
} from './sndgData';
import { getLocalizedObservanceBadge } from './language';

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

  const addUnique = (text: string) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (seenLower.has(key)) return;
    for (const existing of seenLower) {
      if (existing.includes(key) || key.includes(existing)) {
        return;
      }
    }
    seenLower.add(key);
    combined.push(cleaned);
  };

  const annualForDate = annualMap.get(panchangam.date) || [];
  for (const item of annualForDate) {
    addUnique(item);
  }

  for (const obs of panchangam.specialObservances || []) {
    addUnique(getLocalizedObservanceBadge(obs, language));
  }

  return combined;
}
