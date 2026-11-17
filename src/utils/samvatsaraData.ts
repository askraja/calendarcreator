import { DailyPanchangamData, LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam, getSamvatsaraForDate } from './astronomy';

export interface SamvatsaraDayRow {
  dateObj: Date;
  dayNum: number;
  mmdd: string;
  mmddyyyy: string;
  weekdayEn: string;
  dayOfWeek: number;
  panchangam: DailyPanchangamData;
}

export interface SamvatsaraMaasamGroup {
  maasamIndex: number; // 0..11 (Mesha/Chithirai .. Meena/Panguni)
  maasamNumber: number; // 1..12
  nameSanskrit: string;
  nameTamil: string;
  rows: SamvatsaraDayRow[];
  firstDateStr: string;
  lastDateStr: string;
}

export interface SamvatsaraDataset {
  startYear: number;
  endYear: number;
  samvatsaraIndex: number;
  samvatsaraSanskrit: string;
  samvatsaraTamil: string;
  totalDays: number;
  firstDateStr: string;
  lastDateStr: string;
  maasams: SamvatsaraMaasamGroup[];
}

/**
 * Resolves the Sauramana Samvatsaram start year (April Chithirai 1 year) for any calendar Date.
 * Sauramana years run from Chithirai 1 (mid-April) of year Y to Panguni end (mid-April) of year Y+1.
 */
export function getSamvatsaraStartYearForDate(
  date: Date,
  location: LocationPreset
): number {
  const safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
  const yr = safeDate.getFullYear();
  const m = safeDate.getMonth(); // 0-indexed (3 = April)
  if (m < 3) {
    return yr - 1;
  }
  if (m === 3) {
    const p = calculateDailyPanchangam(safeDate, location);
    if (p.solarMonth.index >= 9) {
      // Still in Thai/Maasi/Panguni prior to Mesha Sankranti
      return yr - 1;
    }
  }
  return yr;
}

/**
 * Generates the complete Sauramana Samvatsara dataset starting from Day 1 of Mesha / Chithirai
 * through the last day of Meena / Panguni, grouped sequentially by Maasam (1..12).
 */
export function buildSamvatsaraDataset(
  startYear: number,
  location: LocationPreset
): SamvatsaraDataset {
  const safeStartYear =
    isNaN(startYear) || startYear < 1000 || startYear > 3000
      ? new Date().getFullYear()
      : startYear;

  // Apr 20 is guaranteed inside Mesha / Chithirai (solarMonth.index === 0)
  let startCursor = new Date(safeStartYear, 3, 20);
  for (let guard = 0; guard < 15; guard++) {
    const prev = new Date(
      startCursor.getFullYear(),
      startCursor.getMonth(),
      startCursor.getDate() - 1
    );
    const prevP = calculateDailyPanchangam(prev, location);
    if (prevP.solarMonth.index !== 0) {
      break;
    }
    startCursor = prev;
  }

  const groupsMap = new Map<number, SamvatsaraMaasamGroup>();
  const maasamOrder: SamvatsaraMaasamGroup[] = [];
  let passedMeena = false;
  let totalDays = 0;

  for (let offset = 0; offset < 375; offset++) {
    const dateObj = new Date(
      startCursor.getFullYear(),
      startCursor.getMonth(),
      startCursor.getDate() + offset
    );
    const panchangam = calculateDailyPanchangam(dateObj, location);
    const mIdx = panchangam.solarMonth.index;

    if (mIdx === 11) {
      passedMeena = true;
    }
    if (passedMeena && mIdx === 0) {
      break;
    }

    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const yyyy = String(dateObj.getFullYear());
    const mmdd = `${mm}/${dd}`;
    const mmddyyyy = `${mm}/${dd}/${yyyy}`;
    const weekdayEn = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

    const row: SamvatsaraDayRow = {
      dateObj,
      dayNum: dateObj.getDate(),
      mmdd,
      mmddyyyy,
      weekdayEn,
      dayOfWeek: dateObj.getDay(),
      panchangam,
    };

    let group = groupsMap.get(mIdx);
    if (!group) {
      group = {
        maasamIndex: mIdx,
        maasamNumber: maasamOrder.length + 1,
        nameSanskrit: panchangam.solarMonth.nameSanskrit,
        nameTamil: panchangam.solarMonth.nameTamil,
        rows: [],
        firstDateStr: mmddyyyy,
        lastDateStr: mmddyyyy,
      };
      groupsMap.set(mIdx, group);
      maasamOrder.push(group);
    }

    group.rows.push(row);
    group.lastDateStr = mmddyyyy;
    totalDays++;
  }

  const samvatsaraInfo = getSamvatsaraForDate(safeStartYear, 5, 1);

  return {
    startYear: safeStartYear,
    endYear: safeStartYear + 1,
    samvatsaraIndex: samvatsaraInfo.index,
    samvatsaraSanskrit: samvatsaraInfo.nameSanskrit,
    samvatsaraTamil: samvatsaraInfo.nameTamil,
    totalDays,
    firstDateStr: maasamOrder[0]?.firstDateStr || `04/14/${safeStartYear}`,
    lastDateStr:
      maasamOrder[maasamOrder.length - 1]?.lastDateStr ||
      `04/13/${safeStartYear + 1}`,
    maasams: maasamOrder,
  };
}
