/**
 * DrikEngine — Observational Astronomy Core (Meeus / Lahiri Chitrapaksha Drik Ganitha)
 *
 * Strictly retained in the Hybrid Dual-Engine Architecture for observational and physical sky queries:
 * 1. Solar & Lunar Eclipses (Grahanam Sparsha / Madhya / Moksha timings & local sky visibility)
 * 2. Guru & Shukra Moudhyam (Planetary combustion / heliacal invisibility intervals)
 * 3. Navagraha Planetary Positions for Jatakam / Horoscopes (with retrograde motion & Lahiri ayanamsa)
 * 4. Physical horizon Sun/Moon rise & set times
 */

import {
  DrikEclipseVisibility,
  JatakamPlanetPosition,
  LocationPreset,
  MoudhyamStatus,
} from '../types/panchangam';
import { NAKSHATRAS, RASHIS } from './panchangamData';
import type { EclipseRecord } from './tarpanamData';

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;

export function normalizeDeg(deg: number): number {
  let d = deg % 360.0;
  if (d < 0) d += 360.0;
  return d;
}

export function angularSeparationDeg(aDeg: number, bDeg: number): number {
  let diff = Math.abs(normalizeDeg(aDeg) - normalizeDeg(bDeg));
  if (diff > 180.0) diff = 360.0 - diff;
  return diff;
}

export function toJulianDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): number {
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

export function fromJulianDateUTC(jd: number): Date {
  const z = Math.floor(jd + 0.5);
  const f = jd + 0.5 - z;
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);

  const dayDecimal = b - d - Math.floor(30.6001 * e) + f;
  const day = Math.floor(dayDecimal);
  const fracDay = dayDecimal - day;
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;

  const totalSeconds = Math.round(fracDay * 86400);
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  return new Date(Date.UTC(year, month - 1, day, hours, mins, secs));
}

export function formatMinutesToTime(minutesFromMidnight: number): string {
  let m = Math.round(minutesFromMidnight) % 1440;
  if (m < 0) m += 1440;
  const hours = Math.floor(m / 60);
  const mins = Math.floor(m % 60);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function getTimezoneOffsetMinutes(dateStr: string, timezone: string): number {
  try {
    const d = new Date(dateStr + 'T12:00:00Z');
    const dUtcStr = d.toLocaleString('en-US', { timeZone: 'UTC' });
    const dLocalStr = d.toLocaleString('en-US', { timeZone: timezone });
    const utcDate = new Date(dUtcStr);
    const localDate = new Date(dLocalStr);
    return Math.round((localDate.getTime() - utcDate.getTime()) / 60000);
  } catch {
    return -480;
  }
}

export function getLahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  return 23.85305556 + 1.3968878 * t + 0.0003086 * t * t;
}

export function getSunTropicalLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  const l0 = normalizeDeg(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  const m = normalizeDeg(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const mRad = m * DEG_TO_RAD;
  const c =
    (1.914602 - 0.004817 * t) * Math.sin(mRad) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * mRad) +
    0.000289 * Math.sin(3 * mRad);
  return normalizeDeg(l0 + c);
}

export function getMoonTropicalLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  const lp = normalizeDeg(218.3164477 + 481267.88123421 * t - 0.0015786 * t * t);
  const d = normalizeDeg(297.8501921 + 445267.1114034 * t - 0.0018819 * t * t);
  const m = normalizeDeg(357.5291092 + 35999.0502909 * t - 0.0001536 * t * t);
  const mp = normalizeDeg(134.9633964 + 477198.8675055 * t + 0.0087414 * t * t);
  const f = normalizeDeg(93.2720950 + 483202.0175233 * t - 0.0036539 * t * t);

  const dRad = d * DEG_TO_RAD;
  const mRad = m * DEG_TO_RAD;
  const mpRad = mp * DEG_TO_RAD;
  const fRad = f * DEG_TO_RAD;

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

export function getDrikSiderealPositions(jd: number): {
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
    ayanamsa,
  };
}

export function calculateDrikSunTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number
): { sunriseMin: number; sunsetMin: number; solarNoonMin: number } {
  const N1 = Math.floor((275 * month) / 9);
  const N2 = Math.floor((month + 9) / 12);
  const N3 = 1 + Math.floor((year - 4 * Math.floor(year / 4) + 2) / 3);
  const dayOfYear = N1 - N2 * N3 + day - 30;
  const lngHour = lon / 15.0;

  function calcTime(isSunrise: boolean): number {
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24.0;
    const M = 0.9856 * t - 3.289;
    let L = M + 1.916 * Math.sin(M * DEG_TO_RAD) + 0.02 * Math.sin(2 * M * DEG_TO_RAD) + 282.634;
    L = normalizeDeg(L);

    let RA = RAD_TO_DEG * Math.atan(0.91764 * Math.tan(L * DEG_TO_RAD));
    RA = normalizeDeg(RA);

    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15.0;

    const sinDec = 0.39782 * Math.sin(L * DEG_TO_RAD);
    const cosDec = Math.cos(Math.asin(sinDec));
    const zenith = 90.8333;
    const cosH =
      (Math.cos(zenith * DEG_TO_RAD) - sinDec * Math.sin(lat * DEG_TO_RAD)) /
      (cosDec * Math.cos(lat * DEG_TO_RAD));

    if (cosH > 1) return isSunrise ? 360 : 1080;
    if (cosH < -1) return isSunrise ? 0 : 1440;

    let H = isSunrise ? 360 - RAD_TO_DEG * Math.acos(cosH) : RAD_TO_DEG * Math.acos(cosH);
    H = H / 15.0;

    const T = H + RA - 0.06571 * t - 6.622;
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

export function calculateDrikMoonTimes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number
): { moonrise: string; moonset: string } {
  const jd = toJulianDate(year, month, day, 12, 0, 0);
  const pos = getDrikSiderealPositions(jd);
  const diff = normalizeDeg(pos.moonSidereal - pos.sunSidereal);
  const delayMinutes = (diff / 360.0) * 1440.0;

  const sunTimes = calculateDrikSunTimes(year, month, day, lat, lon, tzOffsetMinutes);
  const approxRiseMin = (sunTimes.sunriseMin + delayMinutes) % 1440;
  const approxSetMin = (sunTimes.sunsetMin + delayMinutes) % 1440;

  return {
    moonrise: formatMinutesToTime(approxRiseMin),
    moonset: formatMinutesToTime(approxSetMin),
  };
}

// =============================================================================
// KEPLERIAN HELIOCENTRIC -> GEOCENTRIC DRIK PLANETARY POSITIONS (JATAKAM + MOUDHYAM)
// =============================================================================

interface OrbitalElements {
  L0: number;
  L1: number; // deg / day
  a: number;
  e: number;
  i: number;
  omegaBar: number; // longitude of perihelion
  node: number;
}

// J2000 Mean Keplerian Orbital Elements (Paul Schlyter / JPL Standish)
const PLANET_ELEMENTS: Record<'Earth' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn', OrbitalElements> = {
  Mercury: {
    L0: 252.250906,
    L1: 4.09233445,
    a: 0.38709893,
    e: 0.20563069,
    i: 7.00487,
    omegaBar: 77.45645,
    node: 48.33167,
  },
  Venus: {
    L0: 181.979801,
    L1: 1.60213034,
    a: 0.72333199,
    e: 0.00677323,
    i: 3.39471,
    omegaBar: 131.53298,
    node: 76.68069,
  },
  Earth: {
    L0: 100.466457,
    L1: 0.98560912,
    a: 1.000001018,
    e: 0.0167086,
    i: 0.00005,
    omegaBar: 102.93768193,
    node: 0.0,
  },
  Mars: {
    L0: 355.433,
    L1: 0.52402068,
    a: 1.52366231,
    e: 0.09341233,
    i: 1.85061,
    omegaBar: 336.04084,
    node: 49.57854,
  },
  Jupiter: {
    L0: 34.351519,
    L1: 0.08309121,
    a: 5.20336301,
    e: 0.04839266,
    i: 1.3053,
    omegaBar: 14.75385,
    node: 100.55615,
  },
  Saturn: {
    L0: 50.077444,
    L1: 0.03344414,
    a: 9.53707032,
    e: 0.0541506,
    i: 2.48446,
    omegaBar: 92.43194,
    node: 113.71504,
  },
};

function getHeliocentricCoords(el: OrbitalElements, d: number): { x: number; y: number; z: number } {
  const L = normalizeDeg(el.L0 + el.L1 * d);
  const M = normalizeDeg(L - el.omegaBar) * DEG_TO_RAD;

  // Solve Kepler's equation E - e*sin(E) = M via 6 Newton-Raphson iterations
  let E = M + el.e * Math.sin(M);
  for (let k = 0; k < 6; k++) {
    E = E - (E - el.e * Math.sin(E) - M) / (1 - el.e * Math.cos(E));
  }

  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const nRad = el.node * DEG_TO_RAD;
  const iRad = el.i * DEG_TO_RAD;
  const argPeriRad = (el.omegaBar - el.node) * DEG_TO_RAD;
  const u = v + argPeriRad;

  const x = r * (Math.cos(nRad) * Math.cos(u) - Math.sin(nRad) * Math.sin(u) * Math.cos(iRad));
  const y = r * (Math.sin(nRad) * Math.cos(u) + Math.cos(nRad) * Math.sin(u) * Math.cos(iRad));
  const z = r * (Math.sin(u) * Math.sin(iRad));

  return { x, y, z };
}

function getGeocentricTropicalPlanetLon(
  planet: 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn',
  jd: number
): number {
  const d = jd - 2451545.0;
  const earth = getHeliocentricCoords(PLANET_ELEMENTS.Earth, d);
  const target = getHeliocentricCoords(PLANET_ELEMENTS[planet], d);
  const dx = target.x - earth.x;
  const dy = target.y - earth.y;
  return normalizeDeg(Math.atan2(dy, dx) * RAD_TO_DEG);
}

function getMoonMeanAscendingNodeTropical(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0;
  return normalizeDeg(125.04452 - 1934.136261 * t + 0.0020708 * t * t);
}

// =============================================================================
// LOCAL HORIZON VISIBILITY HELPER FOR ECLIPSES
// =============================================================================

function getLocalAltitudeDeg(jd: number, raDeg: number, decDeg: number, lat: number, lon: number): number {
  const d = jd - 2451545.0;
  const gmst = normalizeDeg(280.46061837 + 360.98564736629 * d);
  const lst = normalizeDeg(gmst + lon);
  const haRad = (lst - raDeg) * DEG_TO_RAD;
  const latRad = lat * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;
  const sinAlt = Math.sin(latRad) * Math.sin(decRad) + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  return Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD_TO_DEG;
}

function eclipticLonToEq(lonDeg: number, latDeg = 0): { raDeg: number; decDeg: number } {
  const obl = 23.4392911 * DEG_TO_RAD;
  const l = lonDeg * DEG_TO_RAD;
  const b = latDeg * DEG_TO_RAD;
  const sinDec = Math.sin(b) * Math.cos(obl) + Math.cos(b) * Math.sin(obl) * Math.sin(l);
  const decDeg = Math.asin(Math.max(-1, Math.min(1, sinDec))) * RAD_TO_DEG;
  const y = Math.sin(l) * Math.cos(obl) - Math.tan(b) * Math.sin(obl);
  const x = Math.cos(l);
  const raDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
  return { raDeg, decDeg };
}

export class DrikEngine {
  /**
   * Compute full Drik Navagraha planetary positions for Jatakam / Horoscope charts.
   */
  static getJatakamPositions(
    date: Date,
    lat: number,
    lon: number,
    timezone?: string
  ): JatakamPlanetPosition[] {
    const safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
    const year = safeDate.getFullYear();
    const month = safeDate.getMonth() + 1;
    const day = safeDate.getDate();
    const hour = safeDate.getHours();
    const minute = safeDate.getMinutes();

    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const tzOffset = timezone ? getTimezoneOffsetMinutes(dateStr, timezone) : Math.round(lon * 4);
    const localMin = hour * 60 + minute;
    const utcHours = (localMin - tzOffset) / 60.0;
    const jd = toJulianDate(year, month, day, utcHours, 0, 0);
    const jdNext = jd + 0.25; // 6 hours later for velocity & retrograde check

    const ayanamsa = getLahiriAyanamsa(jd);
    const ayanamsaNext = getLahiriAyanamsa(jdNext);

    const makeRow = (
      planet: JatakamPlanetPosition['planet'],
      planetTamil: string,
      tropNow: number,
      tropNext: number
    ): JatakamPlanetPosition => {
      const sidNow = normalizeDeg(tropNow - ayanamsa);
      const sidNext = normalizeDeg(tropNext - ayanamsaNext);
      let delta = sidNext - sidNow;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      const speedDegPerDay = delta / 0.25;
      const rashiIndex = Math.floor(sidNow / 30.0) % 12;
      const nakArc = 360.0 / 27.0;
      const nakshatraIndex = Math.min(27, Math.max(1, Math.floor(sidNow / nakArc) + 1));
      const pada = Math.min(4, Math.max(1, Math.floor((sidNow % nakArc) / (nakArc / 4.0)) + 1));

      return {
        planet,
        planetTamil,
        siderealLon: sidNow,
        rashiIndex,
        rashiNameSanskrit: RASHIS[rashiIndex].sanskrit,
        rashiNameTamil: RASHIS[rashiIndex].tamil,
        degreesInRashi: sidNow % 30.0,
        nakshatraIndex,
        nakshatraNameSanskrit: NAKSHATRAS[nakshatraIndex - 1].sanskrit,
        nakshatraNameTamil: NAKSHATRAS[nakshatraIndex - 1].tamil,
        pada,
        isRetrograde: speedDegPerDay < 0,
        speedDegPerDay: Math.round(speedDegPerDay * 1000) / 1000,
      };
    };

    const rahuNow = getMoonMeanAscendingNodeTropical(jd);
    const rahuNext = getMoonMeanAscendingNodeTropical(jdNext);

    // Avoid unused warning for lat if needed in future ascendant extensions
    void lat;

    return [
      makeRow('Surya', 'சூரியன்', getSunTropicalLongitude(jd), getSunTropicalLongitude(jdNext)),
      makeRow('Chandra', 'சந்திரன்', getMoonTropicalLongitude(jd), getMoonTropicalLongitude(jdNext)),
      makeRow(
        'Mangala',
        'செவ்வாய்',
        getGeocentricTropicalPlanetLon('Mars', jd),
        getGeocentricTropicalPlanetLon('Mars', jdNext)
      ),
      makeRow(
        'Budha',
        'புதன்',
        getGeocentricTropicalPlanetLon('Mercury', jd),
        getGeocentricTropicalPlanetLon('Mercury', jdNext)
      ),
      makeRow(
        'Guru',
        'குரு',
        getGeocentricTropicalPlanetLon('Jupiter', jd),
        getGeocentricTropicalPlanetLon('Jupiter', jdNext)
      ),
      makeRow(
        'Shukra',
        'சுக்கிரன்',
        getGeocentricTropicalPlanetLon('Venus', jd),
        getGeocentricTropicalPlanetLon('Venus', jdNext)
      ),
      makeRow(
        'Shani',
        'சனி',
        getGeocentricTropicalPlanetLon('Saturn', jd),
        getGeocentricTropicalPlanetLon('Saturn', jdNext)
      ),
      makeRow('Rahu', 'ராகு', rahuNow, rahuNext),
      makeRow('Ketu', 'கேது', normalizeDeg(rahuNow + 180), normalizeDeg(rahuNext + 180)),
    ];
  }

  /**
   * Evaluate Guru Moudhyam (Jupiter combustion) & Shukra Moudhyam (Venus combustion)
   * strictly via Drik Ganitha angular separation from Sun:
   * - Guru Moudhyam: <= 11°
   * - Shukra Moudhyam: <= 10° (direct) or <= 8° (retrograde)
   */
  static getCombustionStatus(date: Date, timezone = 'Asia/Kolkata'): MoudhyamStatus {
    const safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
    const year = safeDate.getFullYear();
    const month = safeDate.getMonth() + 1;
    const day = safeDate.getDate();
    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    const tzOffset = getTimezoneOffsetMinutes(dateStr, timezone);

    const jd = toJulianDate(year, month, day, 12 - tzOffset / 60.0, 0, 0);
    const jdPrev = jd - 0.5;

    const sunLon = getSunTropicalLongitude(jd);
    const guruLon = getGeocentricTropicalPlanetLon('Jupiter', jd);
    const shukraLon = getGeocentricTropicalPlanetLon('Venus', jd);
    const shukraPrevLon = getGeocentricTropicalPlanetLon('Venus', jdPrev);

    let shukraSpeed = shukraLon - shukraPrevLon;
    if (shukraSpeed > 180) shukraSpeed -= 360;
    if (shukraSpeed < -180) shukraSpeed += 360;
    const shukraIsRetrograde = shukraSpeed < 0;

    const guruSeparationDeg = Math.round(angularSeparationDeg(guruLon, sunLon) * 100) / 100;
    const shukraSeparationDeg = Math.round(angularSeparationDeg(shukraLon, sunLon) * 100) / 100;

    const isGuruMoudhyam = guruSeparationDeg <= 11.0;
    const shukraOrb = shukraIsRetrograde ? 8.0 : 10.0;
    const isShukraMoudhyam = shukraSeparationDeg <= shukraOrb;

    return {
      date: dateStr,
      isGuruMoudhyam,
      guruSeparationDeg,
      guruStatusText: isGuruMoudhyam
        ? `Guru Moudhyam Active (${guruSeparationDeg}° from Sun ≤ 11° orb — avoid weddings & Upanayanam)`
        : `Guru Udaya (${guruSeparationDeg}° from Sun)`,
      isShukraMoudhyam,
      shukraSeparationDeg,
      shukraIsRetrograde,
      shukraStatusText: isShukraMoudhyam
        ? `Shukra Moudhyam Active (${shukraSeparationDeg}° from Sun ≤ ${shukraOrb}° orb — avoid Shubha Muhurtham)`
        : `Shukra Udaya (${shukraSeparationDeg}° from Sun)`,
      anyMoudhyam: isGuruMoudhyam || isShukraMoudhyam,
    };
  }

  /**
   * Scan an entire calendar year for Guru & Shukra Moudhyam windows.
   */
  static getMoudhyamPeriodsForYear(
    year: number,
    timezone = 'Asia/Kolkata'
  ): { planet: 'Guru' | 'Shukra'; startDate: string; endDate: string; minSeparationDeg: number }[] {
    const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
    const results: { planet: 'Guru' | 'Shukra'; startDate: string; endDate: string; minSeparationDeg: number }[] = [];

    let guruActive: { start: string; minSep: number } | null = null;
    let shukraActive: { start: string; minSep: number } | null = null;

    const start = new Date(safeYear, 0, 1);
    const end = new Date(safeYear, 11, 31);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const status = this.getCombustionStatus(d, timezone);
      if (status.isGuruMoudhyam) {
        if (!guruActive) {
          guruActive = { start: status.date, minSep: status.guruSeparationDeg };
        } else {
          guruActive.minSep = Math.min(guruActive.minSep, status.guruSeparationDeg);
        }
      } else if (guruActive) {
        results.push({
          planet: 'Guru',
          startDate: guruActive.start,
          endDate: status.date,
          minSeparationDeg: guruActive.minSep,
        });
        guruActive = null;
      }

      if (status.isShukraMoudhyam) {
        if (!shukraActive) {
          shukraActive = { start: status.date, minSep: status.shukraSeparationDeg };
        } else {
          shukraActive.minSep = Math.min(shukraActive.minSep, status.shukraSeparationDeg);
        }
      } else if (shukraActive) {
        results.push({
          planet: 'Shukra',
          startDate: shukraActive.start,
          endDate: status.date,
          minSeparationDeg: shukraActive.minSep,
        });
        shukraActive = null;
      }
    }

    const dec31 = `${safeYear}-12-31`;
    if (guruActive) {
      results.push({
        planet: 'Guru',
        startDate: guruActive.start,
        endDate: dec31,
        minSeparationDeg: guruActive.minSep,
      });
    }
    if (shukraActive) {
      results.push({
        planet: 'Shukra',
        startDate: shukraActive.start,
        endDate: dec31,
        minSeparationDeg: shukraActive.minSep,
      });
    }

    return results;
  }

  /**
   * Dynamically detect Solar & Lunar Eclipses via Drik Ganitha (Sun-Moon conjunction/opposition
   * near Rahu/Ketu nodes) for any year, and compute Sparsha / Madhya / Moksha timings +
   * local visibility check at observer's (lat, lon).
   */
  static computeDynamicEclipsesForYear(
    year: number,
    location?: LocationPreset
  ): (EclipseRecord & { visibility?: DrikEclipseVisibility })[] {
    const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
    const catalog = ECLIPSE_CATALOG[safeYear];
    if (catalog) {
      return catalog.map(rec => ({
        ...rec,
        visibility: location ? this.evaluateCatalogVisibility(rec, location) : undefined,
      }));
    }

    // Dynamic Drik search across the year (6-hour step -> bisection on D = 0° or D = 180°)
    const jdStart = toJulianDate(safeYear, 1, 1, 0, 0, 0);
    const jdEnd = toJulianDate(safeYear + 1, 1, 1, 0, 0, 0);
    const records: (EclipseRecord & { visibility?: DrikEclipseVisibility })[] = [];

    let prevD = normalizeDeg(getMoonTropicalLongitude(jdStart) - getSunTropicalLongitude(jdStart));
    let count = 1;

    for (let jd = jdStart + 0.25; jd <= jdEnd; jd += 0.25) {
      const currD = normalizeDeg(getMoonTropicalLongitude(jd) - getSunTropicalLongitude(jd));

      // Conjunction crossing (0° / 360° wrap) -> potential Surya Grahanam
      const isNewMoon = prevD > 300 && currD < 60;
      // Opposition crossing (180°) -> potential Chandra Grahanam
      const isFullMoon = prevD < 180 && currD >= 180;

      if (isNewMoon || isFullMoon) {
        let lo = jd - 0.25;
        let hi = jd;
        for (let k = 0; k < 20; k++) {
          const mid = (lo + hi) * 0.5;
          const midD = normalizeDeg(getMoonTropicalLongitude(mid) - getSunTropicalLongitude(mid));
          if (isNewMoon) {
            if (midD > 180) lo = mid;
            else hi = mid;
          } else {
            if (midD < 180) lo = mid;
            else hi = mid;
          }
        }

        const jdPeak = (lo + hi) * 0.5;
        const sunLon = getSunTropicalLongitude(jdPeak);
        const moonLon = getMoonTropicalLongitude(jdPeak);
        const rahuLon = getMoonMeanAscendingNodeTropical(jdPeak);
        const ketuLon = normalizeDeg(rahuLon + 180);

        const nodeDist = Math.min(
          angularSeparationDeg(moonLon, rahuLon),
          angularSeparationDeg(moonLon, ketuLon)
        );

        // Eclipse nodal limits: Solar ~17.5°, Lunar ~11.8° (umbral/penumbral)
        const limitDeg = isNewMoon ? 17.5 : 11.8;
        if (nodeDist <= limitDeg) {
          const halfDurDays = (isNewMoon ? 2.1 : 1.9) * (1 - (nodeDist / limitDeg) * 0.4) / 24.0;
          const jdSparsha = jdPeak - halfDurDays;
          const jdMoksha = jdPeak + halfDurDays;

          const peakDate = fromJulianDateUTC(jdPeak);
          const dateStr = peakDate.toISOString().slice(0, 10);
          const tz = location?.timezone || 'UTC';
          const fmtUtcAndLocal = (j: number) => {
            const dObj = fromJulianDateUTC(j);
            const utcStr = dObj.toISOString().slice(11, 16) + ' UTC';
            if (!location) return utcStr;
            try {
              const locStr = dObj.toLocaleTimeString('en-US', {
                timeZone: tz,
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              });
              return `${locStr} (${utcStr})`;
            } catch {
              return utcStr;
            }
          };

          const eqCoords = eclipticLonToEq(isNewMoon ? sunLon : moonLon, 0);
          let isVisible = true;
          let localStatusLabel = 'Global Drik Prediction';
          if (location) {
            const altS = getLocalAltitudeDeg(jdSparsha, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
            const altM = getLocalAltitudeDeg(jdPeak, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
            const altE = getLocalAltitudeDeg(jdMoksha, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
            const maxAlt = Math.max(altS, altM, altE);
            isVisible = maxAlt > -1.0;
            localStatusLabel = isVisible
              ? `Visible at ${location.name} (Max Alt ${Math.round(maxAlt)}°)`
              : `Not visible at ${location.name} (Below horizon)`;
          }

          const id = `eclipse_${safeYear}_${count++}`;
          records.push({
            id,
            type: isNewMoon ? 'Surya Grahanam (Solar)' : 'Chandra Grahanam (Lunar)',
            date: dateStr,
            visibleRegions: isVisible
              ? `Drik-computed Grahanam; ${localStatusLabel}`
              : `Global Grahanam (Below horizon in ${location?.name || 'selected region'})`,
            sparshaKalam: fmtUtcAndLocal(jdSparsha),
            madhyaKalam: fmtUtcAndLocal(jdPeak),
            mokshaKalam: fmtUtcAndLocal(jdMoksha),
            tarpanamTime: isNewMoon ? 'At Madhya Kalam (Peak Eclipse)' : 'At Sparsha Kalam (Touch of Eclipse)',
            rules: isNewMoon
              ? 'Drik Surya Grahanam: Observe Sutak 12 hours prior where visible; Japa during Grahanam, Tarpanam at Madhya, Snanam at Moksha.'
              : 'Drik Chandra Grahanam: Observe Sutak 9 hours prior where visible; Bath at Sparsha, Tarpanam, and Snanam at Moksha.',
            visibility: {
              eclipseId: id,
              isLocallyVisible: isVisible,
              localStatusLabel,
              localSparshaKalam: fmtUtcAndLocal(jdSparsha),
              localMadhyaKalam: fmtUtcAndLocal(jdPeak),
              localMokshaKalam: fmtUtcAndLocal(jdMoksha),
              localObservanceRequired: isVisible,
            },
          });
        }
      }
      prevD = currD;
    }

    return records;
  }

  /**
   * Evaluate physical local visibility for catalog eclipses using Drik altitude check.
   */
  private static evaluateCatalogVisibility(
    rec: EclipseRecord,
    location: LocationPreset
  ): DrikEclipseVisibility {
    const matchUtc = rec.madhyaKalam.match(/(\d{2}):(\d{2})\s*UTC/);
    const [y, m, d] = rec.date.split('-').map(Number);
    let utcH = 12;
    let utcM = 0;
    if (matchUtc) {
      utcH = parseInt(matchUtc[1], 10);
      utcM = parseInt(matchUtc[2], 10);
    }

    const jdPeak = toJulianDate(y, m, d, utcH, utcM, 0);
    const isSolar = rec.type.includes('Solar');
    const bodyLon = isSolar ? getSunTropicalLongitude(jdPeak) : getMoonTropicalLongitude(jdPeak);
    const eqCoords = eclipticLonToEq(bodyLon, 0);

    const altS = getLocalAltitudeDeg(jdPeak - 1.5 / 24, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
    const altM = getLocalAltitudeDeg(jdPeak, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
    const altE = getLocalAltitudeDeg(jdPeak + 1.5 / 24, eqCoords.raDeg, eqCoords.decDeg, location.latitude, location.longitude);
    const maxAlt = Math.max(altS, altM, altE);
    const isLocallyVisible = maxAlt > -1.0;

    return {
      eclipseId: rec.id,
      isLocallyVisible,
      localStatusLabel: isLocallyVisible
        ? `Visible at ${location.name} (Drik Horizon Alt ~${Math.round(maxAlt)}°)`
        : `Not visible at ${location.name} (Below horizon)`,
      localSparshaKalam: rec.sparshaKalam,
      localMadhyaKalam: rec.madhyaKalam,
      localMokshaKalam: rec.mokshaKalam,
      localObservanceRequired: isLocallyVisible,
    };
  }
}

export const ECLIPSE_CATALOG: Record<number, EclipseRecord[]> = {
  2024: [
    {
      id: 'eclipse_2024_1',
      type: 'Chandra Grahanam (Lunar)',
      date: '2024-03-25',
      visibleRegions: 'Americas, Antarctica, Alaska, parts of Europe & Africa',
      sparshaKalam: '10:23 AM IST (04:53 UTC)',
      madhyaKalam: '12:42 PM IST (07:12 UTC)',
      mokshaKalam: '03:02 PM IST (09:32 UTC)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Penumbral Chandra Grahanam. Tarpanam and Snanam performed where visible.',
    },
    {
      id: 'eclipse_2024_2',
      type: 'Surya Grahanam (Solar)',
      date: '2024-04-08',
      visibleRegions: 'North America (Mexico, USA, Canada), Pacific, Atlantic',
      sparshaKalam: '09:12 PM IST (15:42 UTC)',
      madhyaKalam: '11:47 PM IST (18:17 UTC)',
      mokshaKalam: '02:22 AM IST next day (20:52 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Total Surya Grahanam. Fasting 12 hours prior where visible. Snanam at Moksha.',
    },
    {
      id: 'eclipse_2024_3',
      type: 'Chandra Grahanam (Lunar)',
      date: '2024-09-18',
      visibleRegions: 'Americas, Europe, Africa, parts of Asia & Antarctica',
      sparshaKalam: '06:11 AM IST (00:41 UTC)',
      madhyaKalam: '08:14 AM IST (02:44 UTC)',
      mokshaKalam: '10:17 AM IST (04:47 UTC)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Partial Chandra Grahanam. Stop food 9 hours prior. Bath at Sparsha, perform Tarpanam.',
    },
    {
      id: 'eclipse_2024_4',
      type: 'Surya Grahanam (Solar)',
      date: '2024-10-02',
      visibleRegions: 'South America (Chile, Argentina), Pacific, Antarctica',
      sparshaKalam: '09:12 PM IST (15:42 UTC)',
      madhyaKalam: '12:15 AM IST next day (18:45 UTC)',
      mokshaKalam: '03:17 AM IST next day (21:47 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Annular Surya Grahanam. Tarpanam during peak eclipse in visible regions.',
    },
  ],
  2025: [
    {
      id: 'eclipse_2025_1',
      type: 'Chandra Grahanam (Lunar)',
      date: '2025-03-14',
      visibleRegions: 'Americas, Europe, Africa, Pacific, parts of Asia',
      sparshaKalam: '11:39 AM IST (06:09 UTC)',
      madhyaKalam: '12:28 PM IST (06:58 UTC)',
      mokshaKalam: '01:18 PM IST (07:48 UTC)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Total Chandra Grahanam (Blood Moon). Stop food 9 hours prior. Tarpanam at Sparsha.',
    },
    {
      id: 'eclipse_2025_2',
      type: 'Surya Grahanam (Solar)',
      date: '2025-03-29',
      visibleRegions: 'Europe, North Africa, Northern Russia, Greenland, Atlantic',
      sparshaKalam: '02:20 PM IST (08:50 UTC)',
      madhyaKalam: '04:18 PM IST (10:48 UTC)',
      mokshaKalam: '06:14 PM IST (12:44 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Partial Surya Grahanam. Fasting 12 hours prior where visible. Japa during Grahanam.',
    },
    {
      id: 'eclipse_2025_3',
      type: 'Chandra Grahanam (Lunar)',
      date: '2025-09-07',
      visibleRegions: 'India, Asia, Australia, Africa, Europe (85% of world population)',
      sparshaKalam: '09:57 PM IST (16:27 UTC)',
      madhyaKalam: '11:41 PM IST (18:11 UTC)',
      mokshaKalam: '01:26 AM IST next day (19:56 UTC)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Total Chandra Grahanam (Fully visible in India). Strict Sutak 9 hours prior. Tarpanam at Sparsha, Moksha Snanam.',
    },
    {
      id: 'eclipse_2025_4',
      type: 'Surya Grahanam (Solar)',
      date: '2025-09-21',
      visibleRegions: 'South Pacific, New Zealand, Antarctica',
      sparshaKalam: '10:59 PM IST (17:29 UTC)',
      madhyaKalam: '01:11 AM IST next day (19:41 UTC)',
      mokshaKalam: '03:23 AM IST next day (21:53 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Partial Surya Grahanam. Tarpanam during peak eclipse in visible regions.',
    },
  ],
  2026: [
    {
      id: 'eclipse_2026_1',
      type: 'Surya Grahanam (Solar)',
      date: '2026-02-17',
      visibleRegions: 'Antarctica, southern Chile & Argentina, southern Africa, South Atlantic/Indian Ocean',
      sparshaKalam: '03:30 PM IST (10:00 UTC)',
      madhyaKalam: '05:42 PM IST (12:12 UTC)',
      mokshaKalam: '07:55 PM IST (14:25 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Annular Surya Grahanam (Ring of Fire). Fasting 12 hours prior where visible. Tarpanam during peak eclipse.',
    },
    {
      id: 'eclipse_2026_2',
      type: 'Chandra Grahanam (Lunar)',
      date: '2026-03-03',
      visibleRegions: 'Americas, Asia, Australia, Pacific, Indian Ocean, parts of Europe',
      sparshaKalam: '03:20 PM IST (09:50 UTC / 04:50 AM EST)',
      madhyaKalam: '05:04 PM IST (11:34 UTC / 06:34 AM EST)',
      mokshaKalam: '06:47 PM IST (13:17 UTC / 08:17 AM EST)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Total Chandra Grahanam (Blood Moon). Stop food 3 praharas (9 hours) prior. Bath at Sparsha, perform Tarpanam. Snana again after Moksha.',
    },
    {
      id: 'eclipse_2026_3',
      type: 'Surya Grahanam (Solar)',
      date: '2026-08-12',
      visibleRegions: 'Greenland, Iceland, Spain, Portugal, Arctic, partial across Europe, North America, North Africa',
      sparshaKalam: '09:04 PM IST (15:34 UTC / 11:34 AM EDT)',
      madhyaKalam: '11:16 PM IST (17:46 UTC / 01:46 PM EDT)',
      mokshaKalam: '01:27 AM IST next day (19:57 UTC / 03:57 PM EDT)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Total Surya Grahanam. Fasting 12 hours prior where visible. Do Japa during Grahanam. Perform Tarpanam during Madhya; Snana at Moksha.',
    },
    {
      id: 'eclipse_2026_4',
      type: 'Chandra Grahanam (Lunar)',
      date: '2026-08-28',
      visibleRegions: 'Americas, Europe, Africa, Pacific, Atlantic, parts of East Asia (96% partial coverage)',
      sparshaKalam: '07:54 AM IST (02:24 UTC / 10:24 PM EDT Aug 27)',
      madhyaKalam: '09:42 AM IST (04:12 UTC / 12:12 AM EDT Aug 28)',
      mokshaKalam: '11:30 AM IST (06:00 UTC / 02:00 AM EDT Aug 28)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Partial Chandra Grahanam (96% Umbral magnitude). Stop food 9 hours prior. Bath at Sparsha, perform Tarpanam. Snana at Moksha.',
    },
  ],
  2027: [
    {
      id: 'eclipse_2027_1',
      type: 'Surya Grahanam (Solar)',
      date: '2027-02-06',
      visibleRegions: 'South America (Chile, Argentina), Antarctica, western & southern Africa',
      sparshaKalam: '06:23 PM IST (12:53 UTC)',
      madhyaKalam: '09:25 PM IST (15:55 UTC)',
      mokshaKalam: '12:28 AM IST next day (18:58 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Annular Surya Grahanam. Fasting 12 hours prior where visible. Perform Tarpanam during peak eclipse.',
    },
    {
      id: 'eclipse_2027_2',
      type: 'Chandra Grahanam (Lunar)',
      date: '2027-02-21',
      visibleRegions: 'Americas, Europe, Africa, Asia, Atlantic',
      sparshaKalam: '02:42 AM IST (21:12 UTC Feb 20)',
      madhyaKalam: '04:42 AM IST (23:12 UTC Feb 20)',
      mokshaKalam: '06:43 AM IST (01:13 UTC Feb 21)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Penumbral Chandra Grahanam. Bath at Sparsha, perform Tarpanam where observed.',
    },
    {
      id: 'eclipse_2027_3',
      type: 'Surya Grahanam (Solar)',
      date: '2027-08-02',
      visibleRegions: 'Spain, Morocco, Algeria, Egypt (Luxor 6m22s totality), Saudi Arabia, Yemen, Somalia, partial across Europe/Asia/Africa',
      sparshaKalam: '01:09 PM IST (07:39 UTC)',
      madhyaKalam: '03:37 PM IST (10:07 UTC)',
      mokshaKalam: '06:05 PM IST (12:35 UTC)',
      tarpanamTime: 'At Madhya Kalam (Peak Eclipse)',
      rules: 'Great Total Surya Grahanam (Longest totality of 21st century). Fasting 12 hours prior. Tarpanam during Madhya; Snana at Moksha.',
    },
    {
      id: 'eclipse_2027_4',
      type: 'Chandra Grahanam (Lunar)',
      date: '2027-08-17',
      visibleRegions: 'Americas, West Africa, Eastern Australia, Pacific',
      sparshaKalam: '10:52 AM IST (05:22 UTC / 01:22 AM EDT)',
      madhyaKalam: '12:44 PM IST (07:14 UTC / 03:14 AM EDT)',
      mokshaKalam: '02:36 PM IST (09:06 UTC / 05:06 AM EDT)',
      tarpanamTime: 'At Sparsha Kalam (Touch of Eclipse)',
      rules: 'Penumbral Chandra Grahanam. Bath and Tarpanam performed where visible.',
    },
  ],
};
