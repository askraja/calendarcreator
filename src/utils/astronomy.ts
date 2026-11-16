import {
  DailyPanchangamData,
  LocationPreset,
  MuhurthamIntervals,
  NakshatraInfo,
  PlanetaryPositions,
  SolarMonthInfo,
  SunMoonTimes,
  TithiInfo,
  TimeInterval,
  YogaInfo,
  KaranaInfo,
  HoraSlot,
  HoraPlanet,
  HoraNature
} from '../types/panchangam';
import {
  KARANAS,
  NAKSHATRAS,
  RASHIS,
  RITHUS,
  SAMVATSARAS,
  SOLAR_MONTHS,
  TITHIS,
  VARAS,
  YOGAS
} from './panchangamData';
import {
  getLocalizedSamvatsara,
  getLocalizedSankalpamMeaning,
  getTransliteratedMantra,
  NAKSHATRAS_LOCALIZED,
  SankalpamElements
} from './language';
import { SupportedLanguage } from '../context/LanguageContext';

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;

function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function toJulianDate(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const dayFraction = (hour + minute / 60.0 + second / 3600.0) / 24.0;
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + dayFraction + b - 1524.5;
}

export function getLahiriAyanamsa(jd: number): number {
  // Lahiri Ayanamsa epoch J2000.0 = 23.85305556° (23° 51' 11")
  const t = (jd - 2451545.0) / 36525.0;
  return 23.85305556 + 1.3968878 * t + 0.0003086 * t * t;
}

export function getSunTropicalLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  // Mean longitude of the Sun
  const l0 = normalizeDeg(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  // Mean anomaly of the Sun
  const m = normalizeDeg(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const mRad = m * DEG_TO_RAD;
  // Equation of center
  const c = (1.914602 - 0.004817 * t) * Math.sin(mRad)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * mRad)
    + 0.000289 * Math.sin(3 * mRad);
  return normalizeDeg(l0 + c);
}

export function getMoonTropicalLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  // Moon mean longitude
  const lp = normalizeDeg(218.3164477 + 481267.88123421 * t - 0.0015786 * t * t);
  // Moon mean elongation
  const d = normalizeDeg(297.8501921 + 445267.1114034 * t - 0.0018819 * t * t);
  // Sun mean anomaly
  const m = normalizeDeg(357.5291092 + 35999.0502909 * t - 0.0001536 * t * t);
  // Moon mean anomaly
  const mp = normalizeDeg(134.9633964 + 477198.8675055 * t + 0.0087414 * t * t);
  // Moon argument of latitude
  const f = normalizeDeg(93.2720950 + 483202.0175233 * t - 0.0036539 * t * t);

  const dRad = d * DEG_TO_RAD;
  const mRad = m * DEG_TO_RAD;
  const mpRad = mp * DEG_TO_RAD;
  const fRad = f * DEG_TO_RAD;

  // Major periodic perturbation terms (Chapront-Touzé / Meeus)
  let perturbations = 6.288774 * Math.sin(mpRad);
  perturbations += 1.274027 * Math.sin(2 * dRad - mpRad);
  perturbations += 0.658314 * Math.sin(2 * dRad);
  perturbations += 0.213618 * Math.sin(2 * mpRad);
  perturbations -= 0.185116 * Math.sin(mRad);
  perturbations -= 0.114332 * Math.sin(2 * fRad);
  perturbations += 0.058793 * Math.sin(2 * dRad - 2 * mpRad);
  perturbations += 0.057066 * Math.sin(2 * dRad - mRad - mpRad);
  perturbations += 0.053322 * Math.sin(2 * dRad + mpRad);
  perturbations += 0.046100 * Math.sin(2 * dRad - mRad);
  perturbations -= 0.034728 * Math.sin(dRad);
  perturbations -= 0.030383 * Math.sin(mRad + mpRad);
  perturbations += 0.015327 * Math.sin(2 * dRad - 2 * fRad);
  perturbations -= 0.012528 * Math.sin(2 * fRad + mpRad);
  perturbations -= 0.010980 * Math.sin(2 * fRad - mpRad);

  return normalizeDeg(lp + perturbations);
}

export function getSiderealPositions(jd: number): {
  sunSidereal: number;
  moonSidereal: number;
  ayanamsa: number;
} {
  const ayanamsa = getLahiriAyanamsa(jd);
  const sunTrop = getSunTropicalLongitude(jd);
  const moonTrop = getMoonTropicalLongitude(jd);
  return {
    sunSidereal: normalizeDeg(sunTrop - ayanamsa),
    moonSidereal: normalizeDeg(moonTrop - ayanamsa),
    ayanamsa
  };
}

// Convert UTC minutes to local formatted time HH:MM AM/PM
export function formatMinutesToTime(minutesFromMidnight: number): string {
  let m = minutesFromMidnight % 1440;
  if (m < 0) m += 1440;
  const hours = Math.floor(m / 60);
  const mins = Math.floor(m % 60);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const paddedMins = mins.toString().padStart(2, '0');
  return `${displayHours}:${paddedMins} ${period}`;
}

// Helper to get offset in minutes between UTC and a timezone at a given date
export function getTimezoneOffsetMinutes(dateStr: string, timezone: string): number {
  try {
    const d = new Date(dateStr + 'T12:00:00Z');
    const dUtcStr = d.toLocaleString('en-US', { timeZone: 'UTC' });
    const dLocalStr = d.toLocaleString('en-US', { timeZone: timezone });
    const utcDate = new Date(dUtcStr);
    const localDate = new Date(dLocalStr);
    return Math.round((localDate.getTime() - utcDate.getTime()) / 60000);
  } catch {
    return -480; // fallback to Pacific Time
  }
}

// NOAA Sunrise / Sunset calculation
export function calculateSunTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number
): { sunriseMin: number; sunsetMin: number; solarNoonMin: number } {
  // Day of year
  const N1 = Math.floor(275 * month / 9);
  const N2 = Math.floor((month + 9) / 12);
  const N3 = (1 + Math.floor((year - 4 * Math.floor(year / 4) + 2) / 3));
  const dayOfYear = N1 - (N2 * N3) + day - 30;

  // Approximate sunrise
  const lngHour = lon / 15.0;
  
  function calcTime(isSunrise: boolean): number {
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24.0;
    const M = (0.9856 * t) - 3.289;
    let L = M + (1.916 * Math.sin(M * DEG_TO_RAD)) + (0.020 * Math.sin(2 * M * DEG_TO_RAD)) + 282.634;
    L = normalizeDeg(L);

    let RA = RAD_TO_DEG * Math.atan(0.91764 * Math.tan(L * DEG_TO_RAD));
    RA = normalizeDeg(RA);

    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = RA + (Lquadrant - RAquadrant);
    RA = RA / 15.0;

    const sinDec = 0.39782 * Math.sin(L * DEG_TO_RAD);
    const cosDec = Math.cos(Math.asin(sinDec));

    // Zenith for official sunrise/sunset = 90° 50' = 90.8333°
    const zenith = 90.8333;
    const cosH = (Math.cos(zenith * DEG_TO_RAD) - (sinDec * Math.sin(lat * DEG_TO_RAD))) / (cosDec * Math.cos(lat * DEG_TO_RAD));

    if (cosH > 1) return isSunrise ? 360 : 1080; // Sun never rises
    if (cosH < -1) return isSunrise ? 0 : 1440;  // Sun never sets

    let H: number;
    if (isSunrise) {
      H = 360 - RAD_TO_DEG * Math.acos(cosH);
    } else {
      H = RAD_TO_DEG * Math.acos(cosH);
    }
    H = H / 15.0;

    const T = H + RA - (0.06571 * t) - 6.622;
    let UT = T - lngHour;
    UT = ((UT % 24) + 24) % 24;

    const localMin = UT * 60 + tzOffsetMinutes;
    return ((localMin % 1440) + 1440) % 1440;
  }

  const sunriseMin = calcTime(true);
  const sunsetMin = calcTime(false);
  let solarNoonMin = (sunriseMin + sunsetMin) / 2.0;
  if (sunsetMin < sunriseMin) {
    solarNoonMin = ((sunriseMin + sunsetMin + 1440) / 2.0) % 1440;
  }

  return { sunriseMin, sunsetMin, solarNoonMin };
}

// Approximate Moonrise / Moonset calculation
export function calculateMoonTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number
): { moonrise: string; moonset: string } {
  // Approximate based on elongation: Moon moves ~12.2° per day relative to Sun (~49 mins later each day)
  const jd = toJulianDate(year, month, day, 12, 0, 0);
  const pos = getSiderealPositions(jd);
  const diff = normalizeDeg(pos.moonSidereal - pos.sunSidereal);
  const delayMinutes = (diff / 360.0) * 1440.0;
  
  const sunTimes = calculateSunTimes(year, month, day, lat, lon, tzOffsetMinutes);
  const approxRiseMin = (sunTimes.sunriseMin + delayMinutes) % 1440;
  const approxSetMin = (sunTimes.sunsetMin + delayMinutes) % 1440;

  return {
    moonrise: formatMinutesToTime(approxRiseMin),
    moonset: formatMinutesToTime(approxSetMin)
  };
}

// Calculate Rahu Kalam, Yama Gandam, Gulika Kalam, Abhijit Muhurtham
export function calculateMuhurtham(
  dayOfWeekIdx: number, // 0 = Sunday, 1 = Monday ... 6 = Saturday
  sunriseMin: number,
  sunsetMin: number
): MuhurthamIntervals {
  const dayLength = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : (sunsetMin + 1440 - sunriseMin);
  const part8 = dayLength / 8.0;
  const part15 = dayLength / 15.0;

  // Rahu Kalam order (8 parts): Sun:8th, Mon:2nd, Tue:7th, Wed:5th, Thu:6th, Fri:4th, Sat:3rd
  // (index 1 to 8 -> start = (part - 1) * part8)
  const rahuParts = [8, 2, 7, 5, 6, 4, 3]; // Sun..Sat
  const rahuPart = rahuParts[dayOfWeekIdx];
  const rahuStartMin = sunriseMin + (rahuPart - 1) * part8;
  const rahuEndMin = sunriseMin + rahuPart * part8;

  // Yama Gandam order: Sun:5th, Mon:4th, Tue:3rd, Wed:2nd, Thu:1st, Fri:7th, Sat:6th
  const yamaParts = [5, 4, 3, 2, 1, 7, 6];
  const yamaPart = yamaParts[dayOfWeekIdx];
  const yamaStartMin = sunriseMin + (yamaPart - 1) * part8;
  const yamaEndMin = sunriseMin + yamaPart * part8;

  // Gulika Kalam order: Sun:7th, Mon:6th, Tue:5th, Wed:4th, Thu:3rd, Fri:2nd, Sat:1st
  const gulikaParts = [7, 6, 5, 4, 3, 2, 1];
  const gulikaPart = gulikaParts[dayOfWeekIdx];
  const gulikaStartMin = sunriseMin + (gulikaPart - 1) * part8;
  const gulikaEndMin = sunriseMin + gulikaPart * part8;

  // Abhijit Muhurtham is the 8th of 15 divisions of the day (~midday)
  // Auspicious on all days except Wednesday
  const abhijitStartMin = sunriseMin + 7 * part15;
  const abhijitEndMin = sunriseMin + 8 * part15;

  // Brahma Muhurtham: 2 muhurthas (96 mins) before sunrise, lasts 48 mins (lasts until 48 mins before sunrise)
  const brahmaStartMin = sunriseMin - 96;
  const brahmaEndMin = sunriseMin - 48;

  return {
    rahuKalam: {
      start: formatMinutesToTime(rahuStartMin),
      end: formatMinutesToTime(rahuEndMin)
    },
    yamaGandam: {
      start: formatMinutesToTime(yamaStartMin),
      end: formatMinutesToTime(yamaEndMin)
    },
    gulikaKalam: {
      start: formatMinutesToTime(gulikaStartMin),
      end: formatMinutesToTime(gulikaEndMin)
    },
    abhijitMuhurtham: {
      start: formatMinutesToTime(abhijitStartMin),
      end: formatMinutesToTime(abhijitEndMin)
    },
    brahmaMuhurtham: {
      start: formatMinutesToTime(brahmaStartMin),
      end: formatMinutesToTime(brahmaEndMin)
    },
    durmuhurtham: [
      {
        start: formatMinutesToTime(sunriseMin + (dayOfWeekIdx === 0 ? 14 : dayOfWeekIdx === 1 ? 8 : 10) * part15),
        end: formatMinutesToTime(sunriseMin + (dayOfWeekIdx === 0 ? 15 : dayOfWeekIdx === 1 ? 9 : 11) * part15)
      }
    ]
  };
}

// Find exact end time of current Tithi
export function findTithiEndTime(
  year: number,
  month: number,
  day: number,
  currentTithiIndex: number,
  tzOffsetMinutes: number
): { endTimeStr: string; nextIndex: number } {
  // Tithi spans 12 degrees of (Moon - Sun)
  const targetDiff = (currentTithiIndex * 12.0) % 360;
  
  // Search in 10-minute increments across 28 hours from sunrise
  let foundHour = 24;
  let foundMin = 0;
  let isFound = false;

  for (let m = 0; m <= 28 * 60; m += 10) {
    const hours = m / 60.0;
    // Local time to UTC
    const utcHours = hours - (tzOffsetMinutes / 60.0);
    const jd = toJulianDate(year, month, day, Math.floor(utcHours), Math.floor((utcHours % 1) * 60));
    const pos = getSiderealPositions(jd);
    const diff = normalizeDeg(pos.moonSidereal - pos.sunSidereal);
    const tithiFloat = diff / 12.0;
    const tIdx = Math.floor(tithiFloat) + 1;

    if (tIdx !== currentTithiIndex) {
      foundHour = Math.floor(m / 60);
      foundMin = m % 60;
      isFound = true;
      break;
    }
  }

  const nextIndex = (currentTithiIndex % 30) + 1;
  if (!isFound) {
    return { endTimeStr: 'Next day', nextIndex };
  }
  return { endTimeStr: formatMinutesToTime(foundHour * 60 + foundMin), nextIndex };
}

// Find exact end time of current Nakshatra
export function findNakshatraEndTime(
  year: number,
  month: number,
  day: number,
  currentNakshatraIndex: number,
  tzOffsetMinutes: number
): { endTimeStr: string; nextIndex: number } {
  // Each nakshatra is 13° 20' = 13.33333333°
  let foundHour = 24;
  let foundMin = 0;
  let isFound = false;

  for (let m = 0; m <= 28 * 60; m += 10) {
    const hours = m / 60.0;
    const utcHours = hours - (tzOffsetMinutes / 60.0);
    const jd = toJulianDate(year, month, day, Math.floor(utcHours), Math.floor((utcHours % 1) * 60));
    const pos = getSiderealPositions(jd);
    const nakIdx = Math.floor(pos.moonSidereal / (360.0 / 27.0)) + 1;

    if (nakIdx !== currentNakshatraIndex) {
      foundHour = Math.floor(m / 60);
      foundMin = m % 60;
      isFound = true;
      break;
    }
  }

  const nextIndex = (currentNakshatraIndex % 27) + 1;
  if (!isFound) {
    return { endTimeStr: 'Next day', nextIndex };
  }
  return { endTimeStr: formatMinutesToTime(foundHour * 60 + foundMin), nextIndex };
}

// Find exact end time of current Yoga (starting from sunrise)
export function findYogaEndTime(
  year: number,
  month: number,
  day: number,
  currentYogaIndex: number,
  sunriseMin: number,
  tzOffsetMinutes: number
): string {
  const startM = Math.max(0, Math.floor(sunriseMin));
  for (let m = startM; m <= startM + 28 * 60; m += 10) {
    const hours = m / 60.0;
    const utcHours = hours - (tzOffsetMinutes / 60.0);
    const jd = toJulianDate(year, month, day, Math.floor(utcHours), Math.floor((utcHours % 1) * 60));
    const pos = getSiderealPositions(jd);
    const yogaSum = normalizeDeg(pos.sunSidereal + pos.moonSidereal);
    const yIdx = Math.floor(yogaSum / (360.0 / 27.0)) + 1;

    if (yIdx !== currentYogaIndex) {
      return formatMinutesToTime(m);
    }
  }
  return 'Next day';
}

// Find exact end time of current Karana (starting from sunrise)
export function findKaranaEndTime(
  year: number,
  month: number,
  day: number,
  currentHalfTithi: number,
  sunriseMin: number,
  tzOffsetMinutes: number
): string {
  const startM = Math.max(0, Math.floor(sunriseMin));
  for (let m = startM; m <= startM + 18 * 60; m += 10) {
    const hours = m / 60.0;
    const utcHours = hours - (tzOffsetMinutes / 60.0);
    const jd = toJulianDate(year, month, day, Math.floor(utcHours), Math.floor((utcHours % 1) * 60));
    const pos = getSiderealPositions(jd);
    const diff = normalizeDeg(pos.moonSidereal - pos.sunSidereal);
    const halfTithi = Math.floor(diff / 6.0);

    if (halfTithi !== currentHalfTithi) {
      return formatMinutesToTime(m);
    }
  }
  return 'Next day';
}

// Traditional Chaldean planetary order (descending orbital period)
const HORA_CHALDEAN_ORDER: HoraPlanet[] = [
  'Sun',
  'Venus',
  'Mercury',
  'Moon',
  'Saturn',
  'Jupiter',
  'Mars'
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

// Day-of-week (0=Sun..6=Sat) -> index in HORA_CHALDEAN_ORDER for the 1st (Sunrise) Hora
const WEEKDAY_HORA_START_IDX = [0, 3, 6, 2, 5, 1, 4];

// Calculate all 24 Vedic Planetary Horas (12 Day Horas from sunrise->sunset, 12 Night Horas from sunset->next sunrise)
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

  const dayLength = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : (sunsetMin + 1440 - sunriseMin);
  const sunsetAbs = sunriseMin + dayLength;
  const nextSunriseAbs = nextSunTimes.sunriseMin + 1440;
  const nightLength = nextSunriseAbs > sunsetAbs ? nextSunriseAbs - sunsetAbs : (nextSunriseAbs + 1440 - sunsetAbs);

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

// Find the active Hora when viewing today's date in the selected location's timezone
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

// Determine Samvatsara index for a given date
// Anchored to 2026-2027 CE = Parabhava / Pirabhava (Index 39, starting Chithirai 1 / Mesha Sankranti ~April 14, 2026).
// Vishvavasu (Index 38) ended on April 13, 2026.
export function getSamvatsaraForDate(year: number, month: number, day: number, sunSiderealLon?: number): {
  index: number;
  nameSanskrit: string;
  nameTamil: string;
} {
  // Safe validation against NaN, undefined, or invalid inputs
  let y = isNaN(year) || year <= 0 ? 2026 : year;
  let m = isNaN(month) ? 1 : month;
  let d = isNaN(day) ? 1 : day;

  // Base year 2026: on or after Chithirai 1 (approx April 14), cycleYear = 39 (Parabhava / Pirabhava)
  // Before Chithirai 1 (Jan 1 to April 13), it belongs to previous samvatsara (Vishvavasu, index 38)
  let cycleYear = y - 2026 + 39;
  // If date is before Chithirai 1 (Mesha Sankranti / approx April 14), it belongs to previous samvatsara cycle year
  if (m < 4 || (m === 4 && d < 14)) {
    cycleYear -= 1;
  }
  const samvatsaraIdx = ((cycleYear % 60) + 60) % 60;
  const def = SAMVATSARAS[samvatsaraIdx] || SAMVATSARAS[0];
  return {
    index: samvatsaraIdx,
    nameSanskrit: def.sanskrit,
    nameTamil: def.tamil
  };
}

// Determine Solar Month (Sauramana Maasam) - STRICTLY from Sun's sidereal longitude
export function getSolarMonth(sunSiderealLon: number, year: number, month: number, day: number): SolarMonthInfo {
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
    solarSignName: def.rashiSanskrit
  };
}

// Generate Full Daily Panchangam
export function calculateDailyPanchangam(
  date: Date,
  location: LocationPreset
): DailyPanchangamData {
  // Defensive validation: if date is invalid, NaN, or out of range, fallback safely to valid current date
  let safeDate = (!date || isNaN(date.getTime()))
    ? new Date()
    : date;

  if (safeDate.getFullYear() < 100) {
    safeDate = new Date(2000 + safeDate.getFullYear(), safeDate.getMonth(), safeDate.getDate());
  } else if (safeDate.getFullYear() < 1000 || safeDate.getFullYear() > 3000) {
    safeDate = new Date();
  }

  const year = safeDate.getFullYear();
  const month = safeDate.getMonth() + 1; // 1-12
  const day = safeDate.getDate();
  const dayOfWeek = safeDate.getDay(); // 0 = Sunday

  const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  const tzOffsetMinutes = getTimezoneOffsetMinutes(dateStr, location.timezone);

  // Calculate Sun times
  const sunTimes = calculateSunTimes(year, month, day, location.latitude, location.longitude, tzOffsetMinutes);
  const sunriseMin = sunTimes.sunriseMin;
  const sunsetMin = sunTimes.sunsetMin;

  // Local sunrise time in UTC for ephemeris calculation at Sunrise (Vedic convention)
  const sunriseHoursLocal = sunriseMin / 60.0;
  const sunriseHoursUtc = sunriseHoursLocal - (tzOffsetMinutes / 60.0);
  const jdSunrise = toJulianDate(year, month, day, Math.floor(sunriseHoursUtc), Math.floor((sunriseHoursUtc % 1) * 60));

  // Ephemeris at sunrise
  const positions = getSiderealPositions(jdSunrise);
  const sunLon = positions.sunSidereal;
  const moonLon = positions.moonSidereal;

  // Solar Month (Sauramana Maasam)
  const solarMonth = getSolarMonth(sunLon, year, month, day);

  // Samvatsara
  const samvatsara = getSamvatsaraForDate(year, month, day, sunLon);

  // Ayanam: Uttarayana (Makara to Mithuna, ~Jan 14 to ~July 16) / Dakshinayana (Kataka to Dhanus)
  const sunRashi = Math.floor(sunLon / 30.0) % 12;
  const isUttarayana = sunRashi >= 9 || sunRashi <= 2;
  const ayanam = {
    nameSanskrit: (isUttarayana ? 'Uttarayana' : 'Dakshinayana') as 'Uttarayana' | 'Dakshinayana',
    nameTamil: (isUttarayana ? 'உத்தராயணம்' : 'தக்ஷிணாயணம்') as 'உத்தராயணம்' | 'தக்ஷிணாயணம்'
  };

  // Rithu (Season) based on Solar Month (0-1: Vasanta, 2-3: Grishma, 4-5: Varsha, 6-7: Sharad, 8-9: Hemanta, 10-11: Shishira)
  const rithuDef = RITHUS.find(r => r.solarMonths.includes(solarMonth.index)) || RITHUS[0];
  const rithu = {
    nameSanskrit: rithuDef.sanskrit,
    nameTamil: rithuDef.tamil
  };

  // Tithi
  const diffDeg = normalizeDeg(moonLon - sunLon);
  const rawTithiIndex = isNaN(diffDeg) ? 1 : Math.floor(diffDeg / 12.0) + 1;
  const tithiIndex = Math.min(30, Math.max(1, rawTithiIndex)); // 1 to 30
  const tithiDef = TITHIS[tithiIndex - 1] || TITHIS[0];
  const tithiEnd = findTithiEndTime(year, month, day, tithiIndex, tzOffsetMinutes);
  const nextTithiIdx = Math.min(30, Math.max(1, tithiEnd?.nextIndex || (tithiIndex % 30) + 1));
  const nextTithiDef = TITHIS[nextTithiIdx - 1] || TITHIS[0];

  const tithi: TithiInfo = {
    index: tithiIndex,
    nameSanskrit: tithiDef.sanskrit,
    nameTamil: tithiDef.tamil,
    paksha: tithiDef.paksha,
    pakshaTamil: tithiDef.paksha === 'Shukla' ? 'சுக்கில பக்ஷம்' : 'கிருஷ்ண பக்ஷம்',
    endTime: tithiEnd?.endTimeStr || 'Full day',
    isWholeDay: tithiEnd?.endTimeStr === 'Next day',
    nextTithiNameSanskrit: nextTithiDef.sanskrit,
    nextTithiNameTamil: nextTithiDef.tamil
  };

  // Nakshatra
  const rawNakshatraIndex = isNaN(moonLon) ? 1 : Math.floor(moonLon / (360.0 / 27.0)) + 1;
  const nakshatraIndex = Math.min(27, Math.max(1, rawNakshatraIndex)); // 1 to 27
  const nakshatraDef = NAKSHATRAS[nakshatraIndex - 1] || NAKSHATRAS[0];
  const rawPada = isNaN(moonLon) ? 1 : Math.floor((moonLon % (360.0 / 27.0)) / (360.0 / 108.0)) + 1;
  const pada = Math.min(4, Math.max(1, rawPada));
  const nakshatraEnd = findNakshatraEndTime(year, month, day, nakshatraIndex, tzOffsetMinutes);
  const nextNakshatraIdx = Math.min(27, Math.max(1, nakshatraEnd?.nextIndex || (nakshatraIndex % 27) + 1));
  const nextNakshatraDef = NAKSHATRAS[nextNakshatraIdx - 1] || NAKSHATRAS[0];

  const nakshatra: NakshatraInfo = {
    index: nakshatraIndex,
    nameSanskrit: nakshatraDef.sanskrit,
    nameTamil: nakshatraDef.tamil,
    pada,
    endTime: nakshatraEnd?.endTimeStr || 'Full day',
    isWholeDay: nakshatraEnd?.endTimeStr === 'Next day',
    nextNakshatraNameSanskrit: nextNakshatraDef.sanskrit,
    nextNakshatraNameTamil: nextNakshatraDef.tamil,
    rulingDeity: nakshatraDef.deity
  };

  // Yoga
  const yogaSum = normalizeDeg(sunLon + moonLon);
  const rawYogaIndex = isNaN(yogaSum) ? 1 : Math.floor(yogaSum / (360.0 / 27.0)) + 1;
  const yogaIndex = Math.min(27, Math.max(1, rawYogaIndex));
  const yogaDef = YOGAS[(yogaIndex - 1) % 27] || YOGAS[0];
  const yogaEndTime = findYogaEndTime(year, month, day, yogaIndex, sunriseMin, tzOffsetMinutes);
  const yoga: YogaInfo = {
    index: yogaIndex,
    nameSanskrit: yogaDef.sanskrit,
    nameTamil: yogaDef.tamil,
    endTime: yogaEndTime
  };

  // Karana
  const karanaHalfTithi = Math.floor(diffDeg / 6.0); // 0 to 59
  let karanaIdx = 0;
  if (karanaHalfTithi === 0) {
    karanaIdx = 10; // Kinstughna
  } else if (karanaHalfTithi >= 57) {
    karanaIdx = 7 + (karanaHalfTithi - 57); // 57: Shakuni(7), 58: Chatushpada(8), 59: Naga(9)
  } else {
    karanaIdx = (karanaHalfTithi - 1) % 7; // Bava(0) to Vishti(6)
  }
  const karanaDef = KARANAS[karanaIdx];
  const karanaEndTime = findKaranaEndTime(year, month, day, karanaHalfTithi, sunriseMin, tzOffsetMinutes);
  const karana: KaranaInfo = {
    index: karanaIdx + 1,
    nameSanskrit: karanaDef.sanskrit,
    nameTamil: karanaDef.tamil,
    endTime: karanaEndTime
  };

  // Sun & Moon Times
  const moonTimes = calculateMoonTimes(year, month, day, location.latitude, location.longitude, tzOffsetMinutes);
  const times: SunMoonTimes = {
    sunrise: formatMinutesToTime(sunriseMin),
    sunset: formatMinutesToTime(sunsetMin),
    solarNoon: formatMinutesToTime(sunTimes.solarNoonMin),
    moonrise: moonTimes.moonrise,
    moonset: moonTimes.moonset,
    dayLengthMinutes: sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : (sunsetMin + 1440 - sunriseMin)
  };

  // Muhurtham
  const muhurtham = calculateMuhurtham(dayOfWeek, sunriseMin, sunsetMin);

  // Planetary Horas (24 hours from Sunrise to next Sunrise)
  const horas = calculateDailyHoras(
    year,
    month,
    day,
    location.latitude,
    location.longitude,
    tzOffsetMinutes,
    sunriseMin,
    sunsetMin,
    dayOfWeek
  );
  const sunriseHora = horas[0];

  // Planetary positions
  const sunRashiIdx = Math.floor(sunLon / 30.0) % 12;
  const moonRashiIdx = Math.floor(moonLon / 30.0) % 12;
  const positionsResult: PlanetaryPositions = {
    sunSiderealLon: sunLon,
    sunRashiIndex: sunRashiIdx,
    sunRashiNameSanskrit: RASHIS[sunRashiIdx].sanskrit,
    sunRashiNameTamil: RASHIS[sunRashiIdx].tamil,
    sunDegreesInRashi: sunLon % 30.0,
    moonSiderealLon: moonLon,
    moonRashiIndex: moonRashiIdx,
    moonRashiNameSanskrit: RASHIS[moonRashiIdx].sanskrit,
    moonRashiNameTamil: RASHIS[moonRashiIdx].tamil,
    moonDegreesInRashi: moonLon % 30.0,
    ayanamsa: positions.ayanamsa
  };

  // Special Observances
  const isEkadashi = tithiIndex === 11 || tithiIndex === 26;
  const isAmavasya = tithiIndex === 30;
  const isPurnima = tithiIndex === 15;
  const isSankranti = Math.floor(sunLon % 30.0) === 0;
  const isThiruvonam = nakshatraIndex === 22; // Shravana / Thiruvonam

  const specialObservances: string[] = [];
  if (isEkadashi) specialObservances.push(tithiIndex === 11 ? 'Shukla Ekadashi (Harivasara)' : 'Krishna Ekadashi (Vaikuntha / Fasting)');
  if (isAmavasya) specialObservances.push('Amavasya (Pitru Tarpanam)');
  if (isPurnima) specialObservances.push('Purnima (Sri Satyanarayana Puja)');
  if (isThiruvonam) specialObservances.push('Thiruvonam (Shravanam - Swami Desikan / Oppiliappan)');
  if (isSankranti) specialObservances.push(`${solarMonth.nameTamil} மாதப் பிறப்பு (Maasa Pirappu Tarpanam)`);

  // Sankalpam text construction:
  // "<samvatsaram> nāma samvatsarE, <ayanam> (DakshinaayanE / UttaraayanE), <rithu> rithow, <maasam> maasE, <paksham> pakshE, <tithi>-yam, Śubha-thithow, <vasara> vāsarE, <nakshatram> nakshatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham."
  const sankalpamSamvatsara = samvatsara.nameSanskrit;
  const sankalpamAyanam = ayanam.nameSanskrit;
  const sankalpamRithu = rithuDef.sankalpamTerm;
  const sankalpamMaasam = RASHIS[solarMonth.index].sanskrit.split(' ')[0]; // Solar month sign e.g. Mesha, Kanya, Makara
  const sankalpamPaksham = tithi.paksha;
  const sankalpamTithi = tithiDef.sankalpamSuffix;

  // Vasara for Vedic Sankalpam (Bhanu, Indu, Bhauma, Saumya, Guru, Bhrigu, Sthira)
  const vasaraNames = ['Bhanu', 'Indu', 'Bhauma', 'Saumya', 'Guru', 'Bhrigu', 'Sthira'];
  const vasaraDevanagari = ['भानु', 'इन्दु', 'भौम', 'सौम्य', 'गुरु', 'भृगु', 'स्थिर'];
  const sankalpamVasara = vasaraNames[dayOfWeek % 7];
  const sankalpamVasaraDeva = vasaraDevanagari[dayOfWeek % 7];

  // Nakshatra for Vedic Sankalpam
  const sankalpamNakshatra = nakshatraDef.sanskrit;
  const sankalpamNakshatraDeva = NAKSHATRAS_LOCALIZED[nakshatraIndex]?.sa || nakshatraDef.sanskrit;

  const tithiDevaMap: Record<number, string> = {
    1: 'प्रथमायाम्', 2: 'द्वितीयायाम्', 3: 'तृतीयायाम्', 4: 'चतुर्थ्याम्', 5: 'पञ्चम्याम्',
    6: 'षष्ठ्याम्', 7: 'सप्तम्याम्', 8: 'अष्टम्याम्', 9: 'नवम्याम्', 10: 'दशम्याम्',
    11: 'एकादश्याम्', 12: 'द्वादश्याम्', 13: 'त्रयोदश्याम्', 14: 'चतुर्दश्याम्', 15: 'पौर्णमास्याम्',
    16: 'प्रथमायाम्', 17: 'द्वितीयायाम्', 18: 'तृतीयायाम्', 19: 'चतुर्थ्याम्', 20: 'पञ्चम्याम्',
    21: 'षष्ठ्याम्', 22: 'सप्तम्याम्', 23: 'अष्टम्याम्', 24: 'नवम्याम्', 25: 'दशम्याम्',
    26: 'एकादश्याम्', 27: 'द्वादश्याम्', 28: 'त्रयोदश्याम्', 29: 'चतुर्दश्याम्', 30: 'अमावास्यायाम्'
  };
  const sankalpamTithiDeva = tithiDevaMap[tithi.index] || 'शुभतिथौ';

  const ayanamTerm = sankalpamAyanam === 'Dakshinayana' ? 'DakshinaayanE' : 'UttaraayanE';
  const ttsRecitation = `${sankalpamSamvatsara} nāma samvatsarE, ${ayanamTerm}, ${sankalpamRithu} rithow, ${sankalpamMaasam} maasE, ${sankalpamPaksham} pakshE, ${sankalpamTithi}, Śubha-thithow, ${sankalpamVasara} vāsarE, ${sankalpamNakshatra} nakshatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham.`;

  const samvatsaraDeva = getLocalizedSamvatsara(samvatsara.index, 'sa');
  const rithuDevaMap: Record<number, string> = {
    0: 'वसन्त ऋतौ',
    1: 'ग्रीष्म ऋतौ',
    2: 'वर्षा ऋतौ',
    3: 'शरद् ऋतौ',
    4: 'हेमन्त ऋतौ',
    5: 'शिशिर ऋतौ'
  };
  const rithuDeva = rithuDevaMap[rithuDef.index] || 'वसन्त ऋतौ';
  const maasaDevaMap: Record<number, string> = {
    0: 'मेष मासे', 1: 'वृषभ मासे', 2: 'मिथुन मासे', 3: 'कर्कट मासे',
    4: 'सिंह मासे', 5: 'कन्या मासे', 6: 'तुला मासे', 7: 'वृश्चिक मासे',
    8: 'धनुर् मासे', 9: 'मकर मासे', 10: 'कुम्भ मासे', 11: 'मीन मासे'
  };
  const maasaDeva = maasaDevaMap[solarMonth.index] || `${sankalpamMaasam} मासे`;

  const sanskritText = `${samvatsaraDeva} नाम संवत्सरे, ${ayanam.nameSanskrit === 'Uttarayana' ? 'उत्तरायणे' : 'दक्षिणायने'}, ${rithuDeva}, ${maasaDeva}, ${tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'} पक्षे, ${sankalpamTithiDeva}, शुभतिथौ, ${sankalpamVasaraDeva} वासरे, ${sankalpamNakshatraDeva} नक्षत्र-युक्तायां, श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं-गुण-विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्री भगवदाज्ञया श्रीमन्नारायण प्रीत्यर्थम्।`;
  const transliteration = `${sankalpamSamvatsara} nāma saṁvatsarE, ${ayanamTerm}, ${sankalpamRithu} ṛthau, ${sankalpamMaasam} maasE, ${sankalpamPaksham} pakshE, ${sankalpamTithi}, śubha-thithau, ${sankalpamVasara} vāsarE, ${sankalpamNakshatra} nakṣatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham.`;
  const isUttara = ayanam.nameSanskrit === 'Uttarayana';
  const tamilMeaning = `${samvatsara.nameTamil} என்னும் பெயர் கொண்ட புண்ணிய வருடத்தில், ${isUttara ? 'உத்தராயண புண்ணிய காலத்தில்' : 'தக்ஷிணாயண புண்ணிய காலத்தில்'}, ${rithu.nameTamil} பருவத்தில், ${solarMonth.nameTamil} மாதத்தில், ${tithi.pakshaTamil}த்தில், புண்ணியமிக்க ${tithi.nameTamil} திதியாகிய இந்நாளில், ${sankalpamVasara} வாசரே, ${nakshatra.nameTamil} நட்சத்திரமும் கூடியுள்ள இந்த சுபவேளையில், மங்களகரமான ஸ்ரீ விஷ்ணு யோகம், விஷ்ணு கரணம், சுப யோகம் மற்றும் சுப கரணங்கள் பொருந்தியதும், இத்தகைய திவ்ய கல்யாண குண விசேஷங்கள் அனைத்தும் ஒருங்கே அமையப்பெற்ற இந்த மகா புண்ணிய சுப திதியில், எம்பெருமான் ஸ்ரீமந் நாராயணனின் திவ்ய திருவுள்ளப்படி (ஆணைப்படி), அந்த பரம புருஷனின் பரிபூரண பிரீதிக்காகவும் திருவுள்ள உகப்புக்காகவும் அடியேனால் சமர்ப்பிக்கப்படும் பிரார்த்தனை...`;

  const sankalpamElements: SankalpamElements = {
    samvatsaraIndex: samvatsara.index,
    samvatsaraNameSanskrit: samvatsara.nameSanskrit,
    ayanamSanskrit: ayanam.nameSanskrit,
    rithuSanskrit: rithu.nameSanskrit,
    solarMonthIndex: solarMonth.index,
    solarMonthNameSanskrit: solarMonth.nameSanskrit,
    paksha: tithi.paksha,
    tithiIndex: tithi.index,
    tithiNameSanskrit: tithi.nameSanskrit,
    vasaraIndex: dayOfWeek,
    vasaraNameSanskrit: sankalpamVasara,
    nakshatraIndex: nakshatraIndex,
    nakshatraNameSanskrit: sankalpamNakshatra,
  };

  const supportedLanguagesList: SupportedLanguage[] = ['ta', 'en', 'sa', 'te', 'kn', 'ml', 'mr', 'bn'];
  const meanings: Record<string, string> = {};
  const mantraByLanguage: Record<string, string> = {};

  supportedLanguagesList.forEach(lang => {
    meanings[lang] = getLocalizedSankalpamMeaning(sankalpamElements, lang);
    mantraByLanguage[lang] = getTransliteratedMantra(sanskritText, sankalpamElements, lang);
  });

  return {
    date: dateStr,
    timezone: location.timezone,
    dayOfWeekSanskrit: VARAS[dayOfWeek].sanskrit,
    dayOfWeekTamil: VARAS[dayOfWeek].tamil,
    samvatsara,
    ayanam,
    rithu,
    solarMonth,
    tithi,
    nakshatra,
    yoga,
    karana,
    times,
    muhurtham,
    positions: positionsResult,
    sunriseHora,
    horas,
    specialObservances,
    isEkadashi,
    isAmavasya,
    isPurnima,
    isSankranti,
    isThiruvonam,
    sankalpamText: {
      sanskrit: sanskritText,
      transliteration,
      tamilMeaning,
      meanings,
      mantraByLanguage,
      ttsRecitation
    }
  };

}
