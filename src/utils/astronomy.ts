/**
 * Astronomy Facade — Hybrid Dual-Engine Compatibility Layer
 *
 * Bridges all existing callers cleanly to `PanchangamRouter` (Vakya + Drik):
 * - Daily Panchangam, Sunrise/Sunset, Tithi, Nakshatra, Yoga, Karana -> VakyaEngine + SriVaishnavaNirnaya
 * - Eclipses, Moudhyam (Combustion), Jatakam Planetary Positions -> DrikEngine
 */

import {
  DailyPanchangamData,
  LocationPreset,
  MuhurthamIntervals,
  SolarMonthInfo,
  HoraSlot,
  HoraPlanet,
  HoraNature,
} from '../types/panchangam';
import { SAMVATSARAS, SOLAR_MONTHS } from './panchangamData';
import {
  VakyaEngine,
  VakyaConfig,
  ResolvedVakyaConfig,
  SrirangamReferenceEvent,
  VakyaCalibrationResult,
  VAKYA_CONSTANTS,
  CHANDRA_VAKYA_248_TABLE,
  calibrateVakyaToSrirangam,
} from './vakyaEngine';
import {
  DrikEngine,
  calculateDrikMoonTimes,
  formatMinutesToTime,
  getDrikSiderealPositions,
  getLahiriAyanamsa,
  getMoonTropicalLongitude,
  getSunTropicalLongitude,
  getTimezoneOffsetMinutes,
  toJulianDate,
} from './drikEngine';
import { PanchangamRouter, VakyaCalibrationConfig, getDailyPanchangam } from './panchangamRouter';

export type {
  VakyaConfig,
  ResolvedVakyaConfig,
  VakyaCalibrationConfig,
  SrirangamReferenceEvent,
  VakyaCalibrationResult,
};

export {
  CHANDRA_VAKYA_248_TABLE,
  DrikEngine,
  PanchangamRouter,
  VAKYA_CONSTANTS,
  VakyaEngine,
  calibrateVakyaToSrirangam,
  formatMinutesToTime,
  getDailyPanchangam,
  getDrikSiderealPositions,
  getLahiriAyanamsa,
  getMoonTropicalLongitude,
  getSunTropicalLongitude,
  getTimezoneOffsetMinutes,
  toJulianDate,
};

/**
 * Daily/Ritual Nirayana Sun & Moon positions routed to VakyaEngine
 * (248-day Vararuci Chandra Vakya + Sun Manda-Phala evaluated in Ujjain time).
 * For observational sky ephemeris, call `getDrikSiderealPositions` / `DrikEngine`.
 */
export function getSiderealPositions(
  jd: number,
  configOrCalibration: number | VakyaConfig = PanchangamRouter.getVakyaConfig()
): {
  sunSidereal: number;
  moonSidereal: number;
  ayanamsa: number;
} {
  const v = VakyaEngine.getVakyaLongitudes(jd, configOrCalibration);
  return {
    sunSidereal: v.sunTrueNirayana,
    moonSidereal: v.moonTrueNirayana,
    ayanamsa: 0,
  };
}

/**
 * Vakya Sunrise & Sunset routed to VakyaEngine (Desantara from Ujjain + Chara).
 */
export function calculateSunTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number,
  configOrCalibration: number | VakyaConfig = PanchangamRouter.getVakyaConfig()
): { sunriseMin: number; sunsetMin: number; solarNoonMin: number } {
  const v = VakyaEngine.calculateVakyaSunTimes(
    year,
    month,
    day,
    lat,
    lon,
    tzOffsetMinutes,
    configOrCalibration
  );
  return {
    sunriseMin: v.sunriseMin,
    sunsetMin: v.sunsetMin,
    solarNoonMin: v.solarNoonMin,
  };
}

/**
 * Moonrise / Moonset observational times via Drik horizon geometry.
 */
export function calculateMoonTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number
): { moonrise: string; moonset: string } {
  return calculateDrikMoonTimes(year, month, day, lat, lon, tzOffsetMinutes);
}

export function calculateMuhurtham(
  dayOfWeekIdx: number,
  sunriseMin: number,
  sunsetMin: number
): MuhurthamIntervals {
  const dayLength = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : sunsetMin + 1440 - sunriseMin;
  const part8 = dayLength / 8.0;
  const part15 = dayLength / 15.0;

  const rahuParts = [8, 2, 7, 5, 6, 4, 3];
  const rahuPart = rahuParts[dayOfWeekIdx];
  const yamaParts = [5, 4, 3, 2, 1, 7, 6];
  const yamaPart = yamaParts[dayOfWeekIdx];
  const gulikaParts = [7, 6, 5, 4, 3, 2, 1];
  const gulikaPart = gulikaParts[dayOfWeekIdx];

  return {
    rahuKalam: {
      start: formatMinutesToTime(sunriseMin + (rahuPart - 1) * part8),
      end: formatMinutesToTime(sunriseMin + rahuPart * part8),
    },
    yamaGandam: {
      start: formatMinutesToTime(sunriseMin + (yamaPart - 1) * part8),
      end: formatMinutesToTime(sunriseMin + yamaPart * part8),
    },
    gulikaKalam: {
      start: formatMinutesToTime(sunriseMin + (gulikaPart - 1) * part8),
      end: formatMinutesToTime(sunriseMin + gulikaPart * part8),
    },
    abhijitMuhurtham: {
      start: formatMinutesToTime(sunriseMin + 7 * part15),
      end: formatMinutesToTime(sunriseMin + 8 * part15),
    },
    brahmaMuhurtham: {
      start: formatMinutesToTime(sunriseMin - 96),
      end: formatMinutesToTime(sunriseMin - 48),
    },
    durmuhurtham: [
      {
        start: formatMinutesToTime(
          sunriseMin + (dayOfWeekIdx === 0 ? 14 : dayOfWeekIdx === 1 ? 8 : 10) * part15
        ),
        end: formatMinutesToTime(
          sunriseMin + (dayOfWeekIdx === 0 ? 15 : dayOfWeekIdx === 1 ? 9 : 11) * part15
        ),
      },
    ],
  };
}

export function findTithiEndTime(
  year: number,
  month: number,
  day: number,
  currentTithiIndex: number,
  tzOffsetMinutes: number
): { endTimeStr: string; nextIndex: number } {
  const res = VakyaEngine.findTithiTransition(
    year,
    month,
    day,
    360,
    tzOffsetMinutes,
    PanchangamRouter.getVakyaConfig()
  );
  if (res.currentIndex === currentTithiIndex) {
    return { endTimeStr: res.endTimeStr, nextIndex: res.nextIndex };
  }
  return {
    endTimeStr: res.endTimeStr,
    nextIndex: (currentTithiIndex % 30) + 1,
  };
}

export function findNakshatraEndTime(
  year: number,
  month: number,
  day: number,
  currentNakshatraIndex: number,
  tzOffsetMinutes: number
): { endTimeStr: string; nextIndex: number } {
  const res = VakyaEngine.findNakshatraTransition(
    year,
    month,
    day,
    360,
    tzOffsetMinutes,
    PanchangamRouter.getVakyaConfig()
  );
  if (res.currentIndex === currentNakshatraIndex) {
    return { endTimeStr: res.endTimeStr, nextIndex: res.nextIndex };
  }
  return {
    endTimeStr: res.endTimeStr,
    nextIndex: (currentNakshatraIndex % 27) + 1,
  };
}

export function findYogaEndTime(
  year: number,
  month: number,
  day: number,
  _currentYogaIndex: number,
  sunriseMin: number,
  tzOffsetMinutes: number
): string {
  return VakyaEngine.findYogaTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    PanchangamRouter.getVakyaConfig()
  ).endTimeStr;
}

export function findKaranaEndTime(
  year: number,
  month: number,
  day: number,
  _currentHalfTithi: number,
  sunriseMin: number,
  tzOffsetMinutes: number
): string {
  return VakyaEngine.findKaranaTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    PanchangamRouter.getVakyaConfig()
  ).endTimeStr;
}

const HORA_CHALDEAN_ORDER: HoraPlanet[] = [
  'Sun',
  'Venus',
  'Mercury',
  'Moon',
  'Saturn',
  'Jupiter',
  'Mars',
];

const HORA_PLANET_META: Record<HoraPlanet, { sanskrit: string; tamil: string; nature: HoraNature }> = {
  Sun: { sanskrit: 'Surya', tamil: 'சூரியன்', nature: 'Moderate' },
  Venus: { sanskrit: 'Shukra', tamil: 'சுக்கிரன்', nature: 'Benefic' },
  Mercury: { sanskrit: 'Budha', tamil: 'புதன்', nature: 'Benefic' },
  Moon: { sanskrit: 'Chandra', tamil: 'சந்திரன்', nature: 'Benefic' },
  Saturn: { sanskrit: 'Shani', tamil: 'சனி', nature: 'Malefic' },
  Jupiter: { sanskrit: 'Guru', tamil: 'குரு', nature: 'Benefic' },
  Mars: { sanskrit: 'Mangala', tamil: 'செவ்வாய்', nature: 'Malefic' },
};

const WEEKDAY_HORA_START_IDX = [0, 3, 6, 2, 5, 1, 4];

export function calculateDailyHoras(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number,
  sunriseMin: number,
  sunsetMin: number,
  dayOfWeekIdx: number
): HoraSlot[] {
  const nextDate = new Date(year, month - 1, day + 1);
  const nextSunTimes = calculateSunTimes(
    nextDate.getFullYear(),
    nextDate.getMonth() + 1,
    nextDate.getDate(),
    lat,
    lon,
    tzOffsetMinutes
  );

  const dayLength = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : sunsetMin + 1440 - sunriseMin;
  const sunsetAbs = sunriseMin + dayLength;
  const nextSunriseAbs = nextSunTimes.sunriseMin + 1440;
  const nightLength =
    nextSunriseAbs > sunsetAbs ? nextSunriseAbs - sunsetAbs : nextSunriseAbs + 1440 - sunsetAbs;

  const dayHoraLen = dayLength / 12.0;
  const nightHoraLen = nightLength / 12.0;
  const startOrderIdx = WEEKDAY_HORA_START_IDX[((dayOfWeekIdx % 7) + 7) % 7];

  const horas: HoraSlot[] = [];
  for (let i = 0; i < 24; i++) {
    const isDaytime = i < 12;
    const startMinutesFromMidnight = isDaytime
      ? sunriseMin + i * dayHoraLen
      : sunsetAbs + (i - 12) * nightHoraLen;
    const endMinutesFromMidnight = isDaytime
      ? sunriseMin + (i + 1) * dayHoraLen
      : sunsetAbs + (i - 11) * nightHoraLen;

    const planet = HORA_CHALDEAN_ORDER[(startOrderIdx + i) % 7];
    const meta = HORA_PLANET_META[planet];

    horas.push({
      horaNumber: i + 1,
      isDaytime,
      planet,
      planetSanskrit: meta.sanskrit,
      planetTamil: meta.tamil,
      nature: meta.nature,
      start: formatMinutesToTime(startMinutesFromMidnight),
      end: formatMinutesToTime(endMinutesFromMidnight),
      startMinutesFromMidnight,
      endMinutesFromMidnight,
    });
  }

  return horas;
}

export function getActiveHoraForLocation(
  horas: HoraSlot[],
  dateStr: string,
  timezone?: string
): { activeHora: HoraSlot | null; isTodayInLocation: boolean; isPreSunrise: boolean } {
  if (!horas || horas.length === 0) {
    return { activeHora: null, isTodayInLocation: false, isPreSunrise: false };
  }
  try {
    const now = new Date();
    const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const todayStr = `${map.year}-${map.month}-${map.day}`;
    if (todayStr !== dateStr) {
      return { activeHora: null, isTodayInLocation: false, isPreSunrise: false };
    }

    const hour = parseInt(map.hour, 10) % 24;
    const minute = parseInt(map.minute, 10);
    const nowMin = hour * 60 + minute;

    if (nowMin < horas[0].startMinutesFromMidnight) {
      return { activeHora: null, isTodayInLocation: true, isPreSunrise: true };
    }

    const found = horas.find(
      h => nowMin >= h.startMinutesFromMidnight && nowMin < h.endMinutesFromMidnight
    );
    return {
      activeHora: found || horas[horas.length - 1],
      isTodayInLocation: true,
      isPreSunrise: false,
    };
  } catch {
    return { activeHora: null, isTodayInLocation: false, isPreSunrise: false };
  }
}

export function getSamvatsaraForDate(
  year: number,
  month: number,
  day: number,
  _sunSiderealLon?: number
): {
  index: number;
  nameSanskrit: string;
  nameTamil: string;
} {
  const y = isNaN(year) || year <= 0 ? 2026 : year;
  const m = isNaN(month) ? 1 : month;
  const d = isNaN(day) ? 1 : day;

  let cycleYear = y - 2026 + 39;
  if (m < 4 || (m === 4 && d < 14)) {
    cycleYear -= 1;
  }
  const samvatsaraIdx = ((cycleYear % 60) + 60) % 60;
  const def = SAMVATSARAS[samvatsaraIdx] || SAMVATSARAS[0];
  return {
    index: samvatsaraIdx,
    nameSanskrit: def.sanskrit,
    nameTamil: def.tamil,
  };
}

export function getSolarMonth(
  sunSiderealLon: number,
  _year: number,
  _month: number,
  _day: number
): SolarMonthInfo {
  const safeLon = isNaN(sunSiderealLon) ? 0 : sunSiderealLon;
  const rashiIndex = ((Math.floor(safeLon / 30.0) % 12) + 12) % 12;
  const def = SOLAR_MONTHS[rashiIndex] || SOLAR_MONTHS[0];
  const degInSign = ((safeLon % 30.0) + 30.0) % 30.0;
  const dayOfMonth = Math.floor(degInSign) + 1;

  return {
    index: rashiIndex,
    nameSanskrit: def.sanskrit,
    nameTamil: def.tamil,
    shortTamil: def.shortTamil,
    dayOfMonth,
    solarSignName: def.rashiSanskrit,
  };
}

/**
 * Primary Daily Panchangam entry point — delegates strictly to PanchangamRouter (Vakya + Sri Vaishnava Nirnaya).
 */
export function calculateDailyPanchangam(
  date: Date,
  location: LocationPreset,
  options?: VakyaCalibrationConfig
): DailyPanchangamData {
  return getDailyPanchangam(date, location, options);
}
