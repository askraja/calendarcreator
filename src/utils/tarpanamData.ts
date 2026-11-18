import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from './locations';
import {
  calculateDailyPanchangam,
  calculateSunTimes,
  getTimezoneOffsetMinutes,
  toJulianDate,
  getSiderealPositions,
  formatMinutesToTime,
  PanchangamRouter,
} from './astronomy';
import { SOLAR_MONTHS, TITHIS, SolarMonthDef, TithiDef } from './panchangamData';

export interface AmavasyaRecord {
  id: string;
  date: string;
  solarMonthIndex?: number;
  solarMonthSanskrit: string;
  solarMonthTamil: string;
  sankalpamMaasam: string;
  specialSignificance: string;
  thithiDuration: string;
}

export interface MaasaPirappuRecord {
  id: string;
  solarMonthIndex?: number;
  solarMonthSanskrit: string;
  solarMonthTamil: string;
  date: string;
  approxDate: string; // Kept for backward compatibility
  punyakalam: string;
  significance: string;
  sankalpamPhrase: string;
}

export interface MahalayaDayRecord {
  tithiNumber: number;
  tithiIndex?: number;
  tithiName: string;
  tithiTamil: string;
  date: string;
  approxDate: string; // Kept for backward compatibility
  specialTitle?: string;
  significance: string;
}

export interface EclipseRecord {
  id: string;
  type: 'Surya Grahanam (Solar)' | 'Chandra Grahanam (Lunar)';
  date: string;
  visibleRegions: string;
  sparshaKalam: string; // Touch
  madhyaKalam: string;   // Peak
  mokshaKalam: string;   // Release
  tarpanamTime: string;
  rules: string;
}

export interface ShraddhamResult {
  date: Date;
  dateStr: string;
  dateFormatted: string;
  solarMonth: SolarMonthDef;
  solarDay: number;
  tithi: TithiDef;
  kutapaKalam: string;
  aparahnaKalam: string;
  aparahnaOverlapMinutes: number;
  shastraRule: string;
}

const SHRADDHAM_CACHE = new Map<string, ShraddhamResult>();

/**
 * Shastric Shraddham Day Finder
 * Rules of Dharmasindhu & Nirnayasindhu:
 * 1. Must prevail within the departed person's Sauramana Solar Month (Mesha to Meena).
 * 2. The primary window is Aparahna Vyapini (4th of 5 daytime divisions).
 * 3. If tithi spans multiple days during Aparahna, the day with maximum overlap is selected.
 * 4. Kutapa Muhurtham (8th of 15 divisions) is also computed for Pinda Pradanam.
 */
export function findShraddhamDay(
  year: number,
  solarMonthIndex: number,
  targetTithiIndex: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): ShraddhamResult {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const safeSolarMonth = isNaN(solarMonthIndex) || solarMonthIndex < 0 || solarMonthIndex > 11 ? 0 : solarMonthIndex;
  const safeTithi = isNaN(targetTithiIndex) || targetTithiIndex < 1 || targetTithiIndex > 30 ? 1 : targetTithiIndex;

  const cacheKey = `${safeYear}|${safeSolarMonth}|${safeTithi}|${location.id}|${location.latitude.toFixed(3)}|${location.longitude.toFixed(3)}|${location.timezone}`;
  const cached = SHRADDHAM_CACHE.get(cacheKey);
  if (cached) {
    return {
      ...cached,
      date: new Date(cached.date.getTime()),
    };
  }

  const candidates: {
    date: Date;
    dateStr: string;
    solarDay: number;
    aparahnaOverlapMinutes: number;
    kutapaOverlapMinutes: number;
    wholeDayOverlapMinutes: number;
    aparahnaKalam: string;
    kutapaKalam: string;
  }[] = [];

  const start = new Date(safeYear, 0, 1);
  const end = new Date(safeYear, 11, 31);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const p = calculateDailyPanchangam(d, location);
    if (p.solarMonth.index === solarMonthIndex) {
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = d.getDate();
      const dateStr = `${y}-${m.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      const tzOffset = getTimezoneOffsetMinutes(dateStr, location.timezone);
      const sunTimes = calculateSunTimes(y, m, day, location.latitude, location.longitude, tzOffset);
      const dayLength = sunTimes.sunsetMin - sunTimes.sunriseMin;

      // Aparahna: 4th part of 5 divisions (3/5 to 4/5 of daytime)
      const aparahnaStartMin = sunTimes.sunriseMin + (3 / 5) * dayLength;
      const aparahnaEndMin = sunTimes.sunriseMin + (4 / 5) * dayLength;

      // Kutapa: 8th part of 15 divisions (7/15 to 8/15 of daytime)
      const kutapaStartMin = sunTimes.sunriseMin + (7 / 15) * dayLength;
      const kutapaEndMin = sunTimes.sunriseMin + (8 / 15) * dayLength;

      let aparahnaOverlapMinutes = 0;
      let kutapaOverlapMinutes = 0;
      let wholeDayOverlapMinutes = 0;

      // Sample tithi every 2 minutes across the daytime
      for (let min = sunTimes.sunriseMin; min <= sunTimes.sunsetMin; min += 2) {
        const hoursUtc = (min - tzOffset) / 60.0;
        const jd = toJulianDate(y, m, day, Math.floor(hoursUtc), Math.floor((hoursUtc % 1) * 60));
        const pos = getSiderealPositions(jd);
        const diffDeg = ((pos.moonSidereal - pos.sunSidereal) % 360 + 360) % 360;
        const currentTithi = Math.floor(diffDeg / 12.0) + 1;

        if (currentTithi === targetTithiIndex) {
          wholeDayOverlapMinutes += 2;
          if (min >= aparahnaStartMin && min <= aparahnaEndMin) {
            aparahnaOverlapMinutes += 2;
          }
          if (min >= kutapaStartMin && min <= kutapaEndMin) {
            kutapaOverlapMinutes += 2;
          }
        }
      }

      if (wholeDayOverlapMinutes > 0 || p.tithi.index === targetTithiIndex) {
        candidates.push({
          date: new Date(d),
          dateStr,
          solarDay: p.solarMonth.dayOfMonth,
          aparahnaOverlapMinutes,
          kutapaOverlapMinutes,
          wholeDayOverlapMinutes,
          aparahnaKalam: `${formatMinutesToTime(aparahnaStartMin)} – ${formatMinutesToTime(aparahnaEndMin)}`,
          kutapaKalam: `${formatMinutesToTime(kutapaStartMin)} – ${formatMinutesToTime(kutapaEndMin)}`
        });
      }
    }
  }

  const monthObj = SOLAR_MONTHS[solarMonthIndex] || SOLAR_MONTHS[0];
  const tithiObj = TITHIS[(targetTithiIndex - 1) % 30] || TITHIS[0];

  if (candidates.length === 0) {
    // Fallback safe default if outside search range
    const fallbackDate = new Date(year, 3, 14);
    return {
      date: fallbackDate,
      dateStr: `${year}-04-14`,
      dateFormatted: fallbackDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      solarMonth: monthObj,
      solarDay: 1,
      tithi: tithiObj,
      kutapaKalam: '11:35 AM – 12:25 PM',
      aparahnaKalam: '01:05 PM – 03:25 PM',
      aparahnaOverlapMinutes: 0,
      shastraRule: 'Aparahna Vyapini (Standard)'
    };
  }

  // Shastric selection sorting:
  // 1. Aparahna overlap minutes (Highest first - Aparahna Vyapti)
  // 2. Kutapa overlap minutes (Highest first)
  // 3. Whole day overlap minutes (Highest first)
  candidates.sort((a, b) => {
    if (b.aparahnaOverlapMinutes !== a.aparahnaOverlapMinutes) {
      return b.aparahnaOverlapMinutes - a.aparahnaOverlapMinutes;
    }
    if (b.kutapaOverlapMinutes !== a.kutapaOverlapMinutes) {
      return b.kutapaOverlapMinutes - a.kutapaOverlapMinutes;
    }
    return b.wholeDayOverlapMinutes - a.wholeDayOverlapMinutes;
  });

  const selected = candidates[0];

  const finalResult: ShraddhamResult = {
    date: selected.date,
    dateStr: selected.dateStr,
    dateFormatted: selected.date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    solarMonth: monthObj,
    solarDay: selected.solarDay,
    tithi: tithiObj,
    kutapaKalam: selected.kutapaKalam,
    aparahnaKalam: selected.aparahnaKalam,
    aparahnaOverlapMinutes: selected.aparahnaOverlapMinutes,
    shastraRule: selected.aparahnaOverlapMinutes > 0
      ? `Aparahna Vyapini (${selected.aparahnaOverlapMinutes} mins coverage)`
      : 'Madhyahna / Kutapa Vyapti'
  };

  if (SHRADDHAM_CACHE.size > 300) {
    SHRADDHAM_CACHE.clear();
  }
  SHRADDHAM_CACHE.set(cacheKey, finalResult);

  return {
    ...finalResult,
    date: new Date(finalResult.date.getTime()),
  };
}

/**
 * Calculate all authentic Amavasya dates for a given year using astronomical ephemeris
 */
export function getAmavasyaListForYear(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): AmavasyaRecord[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const amavasyas: AmavasyaRecord[] = [];
  const start = new Date(safeYear, 0, 1);
  const end = new Date(safeYear, 11, 31);

  // Keep track of visited solar months or avoid duplicate consecutive days for same amavasya
  let lastAddedDate: Date | null = null;

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const dateStr = `${y}-${m.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const p = calculateDailyPanchangam(d, location);

    const isAparahnaOrSelectedAmavasya =
      p.engineMetadata?.nirnaya.isAmavasyaTarpanamDay ?? p.isAmavasya;

    if (isAparahnaOrSelectedAmavasya) {
      if (lastAddedDate && Math.abs(d.getTime() - lastAddedDate.getTime()) <= 86400000 * 2) {
        continue;
      }

      const sMonth = p.solarMonth;
      let specialNote = `${sMonth.nameTamil} அமாவாசை`;
      if (sMonth.index === 9) {
        specialNote = 'தை அமாவாசை (Major Pitru Tarpanam day in South India / Rameswaram)';
      } else if (sMonth.index === 3) {
        specialNote = 'ஆடி அமாவாசை (Foremost Tarpanam day in river confluences and seashore)';
      } else if (sMonth.index === 5) {
        specialNote = 'மஹாளய அமாவாசை (The ultimate Sarva Pitru Tarpanam day)';
      } else if (sMonth.index === 6) {
        specialNote = 'தீபாவளி அமாவாசை (Ganga Snana & Pitru Tarpanam)';
      } else if (sMonth.index === 8) {
        specialNote = 'மார்கழி அமாவாசை (Hanumath Jayanthi in Tamil Nadu)';
      } else if (sMonth.index === 0) {
        specialNote = 'சித்திரை அமாவாசை (Chithirai Tarpanam)';
      }

      const isAparahna = p.engineMetadata?.nirnaya.amavasyaAparahnaStatus === 'aparahna_vyapini';
      amavasyas.push({
        id: `amavasya_${dateStr}`,
        date: dateStr,
        solarMonthIndex: sMonth.index,
        solarMonthSanskrit: `${sMonth.solarSignName} (${sMonth.nameSanskrit})`,
        solarMonthTamil: sMonth.nameTamil,
        sankalpamMaasam: sMonth.solarSignName,
        specialSignificance: specialNote,
        thithiDuration: isAparahna
          ? `Prevails in Aparahna Kala (Ends ${p.tithi.endTime || 'Sunset'})`
          : `Prevails at Suryodaya (Ends ${p.tithi.endTime || 'Day'})`
      });

      lastAddedDate = new Date(d);
    }
  }

  return amavasyas;
}

/**
 * Calculate all 12 Maasa Pirappu (Sankranti) dates for a given year using Sun's sidereal transit
 */
export function getMaasaPirappuList(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): MaasaPirappuRecord[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const records: MaasaPirappuRecord[] = [];
  const start = new Date(safeYear, 0, 1);
  const end = new Date(safeYear, 11, 31);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const p = calculateDailyPanchangam(d, location);
    // Solar Day 1 indicates the solar month ingress (Maasa Pirappu)
    if (p.solarMonth.dayOfMonth === 1) {
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const day = d.getDate();
      const dateStr = `${y}-${m.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

      const s = p.solarMonth;
      let punyakalam = '16 Ghatikas (approx 6 hours 24 mins) around ingress';
      let significance = `${s.nameSanskrit} Sankranti. Sun enters ${s.solarSignName}.`;
      let sankalpamPhrase = `${s.solarSignName} ravi sankramana punya-kaale pitru-tarpanam karishye`;

      if (s.index === 0) {
        significance = 'Mesha Sankranti / Tamil Solar New Year (சித்திரை விஷு). Sun enters exaltation sign Aries.';
        punyakalam = 'First 16 Ghatikas from sunrise (sacred Vishu Punyakalam)';
      } else if (s.index === 3) {
        significance = 'Kataka Sankranti / Dakshinayana Punya (ஆடிப் பிறப்பு). Sun turns southward.';
        punyakalam = 'Dakshinayana Punyakalam (30 Ghatikas around ingress)';
      } else if (s.index === 5) {
        significance = 'Kanya Sankranti (புரட்டாசிப் பிறப்பு). Marks holy month of Lord Venkateswara.';
      } else if (s.index === 6) {
        significance = 'Tula Sankranti (ஐப்பசிப் பிறப்பு). Cauvery Theerthavari at Thula Ghat, Mayiladuthurai.';
        punyakalam = 'Equinox Punyakalam (16 Ghatikas)';
      } else if (s.index === 8) {
        significance = 'Dhanur Sankranti (மார்கழிப் பிறப்பு). Holy Dhanur Masa dedicated to Andal & Sri Ranganatha.';
        punyakalam = 'Brahma Muhurtham & morning';
      } else if (s.index === 9) {
        significance = 'Makara Sankranti / Pongal (தை மாதப் பிறப்பு / உத்தராயணம்). Sun turns northward.';
        punyakalam = 'Uttarayana Punyakalam (40 Ghatikas)';
        sankalpamPhrase = 'Makara ravi sankramana Uttarayana punya-kaale pitru-tarpanam karishye';
      }

      records.push({
        id: `sankranti_${s.index}_${dateStr}`,
        solarMonthIndex: s.index,
        solarMonthSanskrit: s.nameSanskrit,
        solarMonthTamil: `${s.nameTamil} மாதப் பிறப்பு`,
        date: dateStr,
        approxDate: dateStr,
        punyakalam: p.engineMetadata?.nirnaya.punyaKalaWindow || punyakalam,
        significance,
        sankalpamPhrase
      });
    }
  }

  return records;
}

/**
 * Calculate the authentic 15 days of Mahalaya Paksha for a given year.
 * Mahalaya Paksham begins on the 1st day after the Full Moon (Pournami) day in Kanya Maasa (Purattasi).
 */
export function getMahalayaPakshaDays(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): MahalayaDayRecord[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const records: MahalayaDayRecord[] = [];

  // Step 1: Find the Full Moon (Pournami, tithi 15) day in Kanya Maasa (Purattasi, solarMonth.index === 5)
  let kanyaPournamiDate: Date | null = null;
  for (let d = new Date(safeYear, 8, 10); d <= new Date(safeYear, 9, 25); d.setDate(d.getDate() + 1)) {
    const p = calculateDailyPanchangam(d, location);
    if (p.solarMonth.index === 5 && p.tithi.index === 15) {
      kanyaPournamiDate = new Date(d);
    }
  }

  // Fallback if Pournami occurs around Kanya Maasa threshold
  if (!kanyaPournamiDate) {
    for (let d = new Date(safeYear, 8, 1); d <= new Date(safeYear, 9, 30); d.setDate(d.getDate() + 1)) {
      const p = calculateDailyPanchangam(d, location);
      if (p.tithi.index === 15) {
        kanyaPournamiDate = new Date(d);
        break;
      }
    }
  }

  if (!kanyaPournamiDate) {
    return records;
  }

  // Step 2: Mahalaya Paksham begins on the 1st day AFTER the Full Moon day in Kanya Maasa
  const startDate = new Date(kanyaPournamiDate);
  startDate.setDate(startDate.getDate() + 1);

  // Step 3: Iterate day by day through Krishna Paksha until Amavasya
  const curr = new Date(startDate);
  let mahaBharaniAssigned = false;

  for (let step = 0; step < 20; step++) {
    const p = calculateDailyPanchangam(curr, location);
    const dateStr = p.date;
    const tNum = p.tithi.paksha === 'Krishna' ? (p.tithi.index - 15) : (step + 1);

    let specialTitle: string | undefined;
    let significance = `${p.tithi.nameSanskrit} Tarpanam.`;

    if (step === 0) {
      significance = 'Mahalaya Paksha begins (1st day after Kanya Full Moon). Maternal grandfather/grandmother tarpanam.';
    }

    if (!mahaBharaniAssigned && (p.nakshatra.nameSanskrit.includes('Bharani') || tNum === 4 || p.tithi.index === 19)) {
      specialTitle = 'MAHA BHARANI';
      significance = 'Maha Bharani Day — Performing tarpanam today equals Gaya Shraardham in merit.';
      mahaBharaniAssigned = true;
    } else if (tNum === 8 || p.tithi.index === 23) {
      specialTitle = 'MADHYASHTAMI';
      significance = 'Madhyashtami — Highly critical day in Mahalaya for all paternal & maternal pitrus.';
    } else if (tNum === 9 || p.tithi.index === 24) {
      specialTitle = 'AVIDHAVANAVAMI';
      significance = 'Avidhavanavami — Exclusively dedicated to departed mothers and sumangalis.';
    } else if (tNum === 11 || p.tithi.index === 26) {
      specialTitle = 'INDIRA EKADASHI';
      significance = 'Indira Ekadashi — Fasting + Ancestral release from negative realms.';
    } else if (tNum === 12 || p.tithi.index === 27) {
      specialTitle = 'YATI MAHALAYA';
      significance = 'Yati Mahalaya — Specifically dedicated to sannyasis, ascetics, and Acharyas.';
    } else if (tNum === 13 || p.tithi.index === 28) {
      specialTitle = 'GAJACCHAYA';
      significance = 'Trayodashi / Gajacchaya yoga tarpanam.';
    } else if (tNum === 14 || p.tithi.index === 29) {
      specialTitle = 'GHATA CHATURDASHI';
      significance = 'Ghata Chaturdashi — For ancestors who died due to weapons or sudden causes.';
    } else if (tNum === 15 || p.tithi.index === 30) {
      specialTitle = 'MAHALAYA AMAVASYA';
      significance = 'SARVA PITRU MAHALAYA AMAVASYA — Supreme culmination; til tarpanam for all ancestors.';
    }

    records.push({
      tithiNumber: step + 1,
      tithiIndex: p.tithi.index,
      tithiName: p.tithi.nameSanskrit,
      tithiTamil: p.tithi.nameTamil,
      date: dateStr,
      approxDate: dateStr,
      specialTitle,
      significance
    });

    if (p.tithi.index === 30) {
      break; // Culmination on Amavasya
    }

    // If next day is Shukla Paksha, end the fortnight
    const nextD = new Date(curr);
    nextD.setDate(nextD.getDate() + 1);
    const nextP = calculateDailyPanchangam(nextD, location);
    if (nextP.tithi.paksha === 'Shukla' && nextP.tithi.index <= 5) {
      if (!records[records.length - 1].specialTitle) {
        records[records.length - 1].specialTitle = 'MAHALAYA AMAVASYA';
        records[records.length - 1].significance = 'SARVA PITRU MAHALAYA AMAVASYA — Supreme culmination; til tarpanam for all ancestors.';
      }
      break;
    }

    curr.setDate(curr.getDate() + 1);
  }

  return records;
}

export function getEclipseList(year: number, location?: LocationPreset): EclipseRecord[] {
  return PanchangamRouter.getEclipses(year, location);
}
