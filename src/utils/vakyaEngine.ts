/**
 * VakyaEngine — Classical Surya Siddhanta / Vararuci Vakya Ganitha Core
 *
 * Strictly self-contained and deterministic ritual & calendar core aligned with
 * the Srirangam Temple Panchangam (Srirangam Koil Vakya Panchangam) tradition.
 *
 * Mathematical basis:
 * - Classical Sidereal Year: 365.258756 days
 * - Classical Synodic Month: 29.5305879 days
 * - 248-Day Vararuci Chandra Vakya Anomaly Cycle (9 anomalistic revolutions / 248 days)
 * - Solar Manda-Phala Equation of Center (Ucca = 77° 17' Sidereal)
 * - No modern NASA/JPL ephemeris perturbations, precession, or nutation
 * - Desantara (longitude correction relative to Ujjain prime meridian 75° 46' E)
 * - Chara (ascensional difference for local latitude) for Vakya Sunrise/Sunset
 * - Nazhigai / Vinaadi (Ghatika / Vighatika) time conversion from local Sunrise
 */

import { RASHIS, NAKSHATRAS, TITHIS, YOGAS, KARANAS, SOLAR_MONTHS } from './panchangamData';

export const VAKYA_CONSTANTS = {
  /** Classical Surya Siddhanta / Vakya Sidereal Year in mean solar days */
  SIDEREAL_YEAR_DAYS: 365.258756,
  /** Classical Synodic Lunar Month in mean solar days */
  SYNODIC_MONTH_DAYS: 29.5305879,
  /** Vararuci Chandra Vakya Anomalistic Cycle length in days (9 anomalistic months) */
  CHANDRA_VAKYA_CYCLE_DAYS: 248.0,
  /** Anomalistic revolutions within one 248-day Chandra Vakya Khanda */
  ANOMALISTIC_REVS_PER_CYCLE: 9.0,
  /** Ujjain Prime Meridian Longitude (75° 46' E) */
  UJJAIN_LONGITUDE_DEG: 75.7667,
  /** Surya Siddhanta Parama Kranti (Obliquity of Ecliptic = 24°) */
  SURYA_SIDDHANTA_OBLIQUITY_DEG: 24.0,
  /** Surya Siddhanta Solar Manda-Ucca (Apogee) in Sidereal Nirayana degrees (~77° 17') */
  SUN_MANDA_UCCA_DEG: 77.283333,
  /** Classical Solar Manda-Phala amplitude (deg) from Surya Siddhanta (~13° 40' epicycle) */
  SUN_MAX_MANDA_PHALA_DEG: 2.175,
  /** Classical Lunar Manda-Phala amplitude (deg) from Vararuci / Surya Siddhanta (~32° epicycle) */
  MOON_MAX_MANDA_PHALA_DEG: 5.028,
  /** Reference J2000.0 Julian Date (2000-01-01 12:00 UTC) */
  EPOCH_J2000_JD: 2451545.0,
  /** Mean Nirayana Sun Longitude at Epoch JD (deg, sans precession/nutation) */
  EPOCH_MEAN_SUN_DEG: 256.6134,
  /** Mean Nirayana Moon Longitude at Epoch JD (deg, sans precession/nutation) */
  EPOCH_MEAN_MOON_DEG: 194.4634,
  /** Mean Moon Anomaly from Perigee at Epoch JD (deg) */
  EPOCH_MOON_ANOMALY_DEG: 134.9634,
  /** Default fine-tuning calibration offset in days against Srirangam Panchangam reference */
  DEFAULT_EPOCH_CALIBRATION_DAYS: 0.0,
} as const;

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;

/** Mean Daily Sidereal Motion of the Sun (deg/day) */
export const VAKYA_SUN_DAILY_MOTION = 360.0 / VAKYA_CONSTANTS.SIDEREAL_YEAR_DAYS;
/** Mean Daily Synodic Elongation (Moon - Sun) (deg/day) */
export const VAKYA_SYNODIC_DAILY_MOTION = 360.0 / VAKYA_CONSTANTS.SYNODIC_MONTH_DAYS;
/** Mean Daily Sidereal Motion of the Moon (deg/day) */
export const VAKYA_MOON_DAILY_MOTION = VAKYA_SUN_DAILY_MOTION + VAKYA_SYNODIC_DAILY_MOTION;
/** Mean Daily Anomaly Motion over the 248-day Chandra Vakya Cycle (deg/day) */
export const VAKYA_MOON_ANOMALY_DAILY_MOTION =
  (360.0 * VAKYA_CONSTANTS.ANOMALISTIC_REVS_PER_CYCLE) / VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;

export function normalizeDeg(deg: number): number {
  let d = deg % 360.0;
  if (d < 0) d += 360.0;
  return d;
}

export function normalizeSignedDeg(deg: number): number {
  let d = normalizeDeg(deg);
  if (d > 180.0) d -= 360.0;
  return d;
}

export function toJulianDateUTC(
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

export interface ChandraVakyaEntry {
  dayIndex: number; // 0..248 within the 248-day Vararuci cycle
  anomalyDeg: number;
  equationOfCenterDeg: number;
  meanMotionArcDeg: number;
  trueRelativeMotionDeg: number;
}

/**
 * Deterministic 249-point Vararuci 248-day Chandra Vakya Cycle Table.
 * Each entry corresponds to Day d (0..248) from Lunar Perigee across
 * 9 anomalistic months (248 mean solar days).
 */
export const CHANDRA_VAKYA_248_TABLE: ReadonlyArray<ChandraVakyaEntry> = (() => {
  const entries: ChandraVakyaEntry[] = [];
  for (let d = 0; d <= 248; d++) {
    const anomalyDeg = normalizeDeg(d * VAKYA_MOON_ANOMALY_DAILY_MOTION);
    const anomRad = anomalyDeg * DEG_TO_RAD;
    // Siddhantic Manda-Phala measured from Perigee (+ in 0..180 as Moon moves faster near Perigee)
    const equationOfCenterDeg =
      VAKYA_CONSTANTS.MOON_MAX_MANDA_PHALA_DEG * Math.sin(anomRad) +
      0.165 * Math.sin(2.0 * anomRad);
    const meanMotionArcDeg = d * VAKYA_MOON_DAILY_MOTION;
    entries.push({
      dayIndex: d,
      anomalyDeg,
      equationOfCenterDeg,
      meanMotionArcDeg,
      trueRelativeMotionDeg: meanMotionArcDeg + equationOfCenterDeg,
    });
  }
  return entries;
})();

export interface VakyaLongitudes {
  jd: number;
  aharganaFromEpoch: number;
  sunMeanNirayana: number;
  sunMandaPhala: number;
  sunTrueNirayana: number;
  moonMeanNirayana: number;
  moonMandaPhala: number;
  moonTrueNirayana: number;
  chandraVakyaCycleDay: number; // 1..248
  elongation: number; // moonTrueNirayana - sunTrueNirayana
  tithiFloat: number; // 0..30
  tithiIndex: number; // 1..30
  nakshatraIndex: number; // 1..27
  nakshatraPada: number; // 1..4
  yogaIndex: number; // 1..27
  karanaHalfTithi: number; // 0..59
  solarRashiIndex: number; // 0..11
}

export interface VakyaSunTimesResult {
  sunriseMin: number;
  sunsetMin: number;
  solarNoonMin: number;
  dayLengthMinutes: number;
  desantaraMinutes: number;
  charaMinutes: number;
  sunriseNazhigai: string;
  sunsetNazhigai: string;
  dayLengthNazhigai: string;
}

export interface NazhigaiVinaadi {
  nazhigai: number;
  vinaadi: number;
  formattedShort: string; // e.g. "24 Na 15 Vi"
  formattedTamil: string; // e.g. "24 நா 15 வி"
}

export class VakyaEngine {
  /**
   * Convert elapsed minutes from Sunrise (or any duration) to Nazhigai / Vinaadi.
   * 1 day (24 hours = 1440 min) = 60 Nazhigai (Ghatika);
   * 1 Nazhigai (24 min) = 60 Vinaadi (Vighatika).
   */
  static minutesToNazhigai(elapsedMinutes: number): NazhigaiVinaadi {
    const normalizedMin = ((elapsedMinutes % 1440) + 1440) % 1440;
    const totalNazhigai = normalizedMin / 24.0;
    let nazhigai = Math.floor(totalNazhigai);
    let vinaadi = Math.round((totalNazhigai - nazhigai) * 60.0);
    if (vinaadi >= 60) {
      vinaadi = 0;
      nazhigai = (nazhigai + 1) % 60;
    }
    const naStr = nazhigai.toString().padStart(2, '0');
    const viStr = vinaadi.toString().padStart(2, '0');
    return {
      nazhigai,
      vinaadi,
      formattedShort: `${naStr} Na ${viStr} Vi`,
      formattedTamil: `${naStr} நா ${viStr} வி`,
    };
  }

  /**
   * Format local civil minutes from midnight as HH:MM AM/PM
   */
  static formatMinutesToTime(minutesFromMidnight: number): string {
    let m = Math.round(minutesFromMidnight) % 1440;
    if (m < 0) m += 1440;
    const hours = Math.floor(m / 60);
    const mins = Math.floor(m % 60);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 === 0 ? 12 : hours % 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
  }

  /**
   * Compute Vakya Nirayana longitudes for Sun and Moon at a given UTC Julian Date.
   * Applies classical Surya Siddhanta constants (365.258756 d year, 29.5305879 d synodic month),
   * Solar Manda-Phala equation of center, and the 248-day Vararuci Chandra Vakya anomaly cycle.
   *
   * @param jd Julian Date in UTC
   * @param vakyaEpochCalibration Optional calibration shift in days (shifts epoch baseline deterministically)
   */
  static getVakyaLongitudes(
    jd: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): VakyaLongitudes {
    const tDays = (jd - VAKYA_CONSTANTS.EPOCH_J2000_JD) + vakyaEpochCalibration;

    // 1. Mean Sun (Madhyama Ravi)
    const sunMeanNirayana = normalizeDeg(
      VAKYA_CONSTANTS.EPOCH_MEAN_SUN_DEG + VAKYA_SUN_DAILY_MOTION * tDays
    );

    // 2. Solar Manda-Phala (Equation of Center from Apogee Ucca = 77° 17')
    // When sunMean is moving from Perigee (257.3°) to Apogee (77.3°), sin(mean - ucca) < 0,
    // so True Sun leads Mean Sun by -c * sin(mean - ucca) > 0.
    const sunAnomFromApogeeRad = normalizeDeg(sunMeanNirayana - VAKYA_CONSTANTS.SUN_MANDA_UCCA_DEG) * DEG_TO_RAD;
    const sunMandaPhala =
      -VAKYA_CONSTANTS.SUN_MAX_MANDA_PHALA_DEG * Math.sin(sunAnomFromApogeeRad) +
      0.021 * Math.sin(2.0 * sunAnomFromApogeeRad);
    const sunTrueNirayana = normalizeDeg(sunMeanNirayana + sunMandaPhala);

    // 3. Mean Moon (Madhyama Chandra)
    const moonMeanNirayana = normalizeDeg(
      VAKYA_CONSTANTS.EPOCH_MEAN_MOON_DEG + VAKYA_MOON_DAILY_MOTION * tDays
    );

    // 4. 248-day Vararuci Chandra Vakya Anomaly Cycle
    const epochAnomDayOffset =
      VAKYA_CONSTANTS.EPOCH_MOON_ANOMALY_DEG / VAKYA_MOON_ANOMALY_DAILY_MOTION;
    const rawCycleFloat =
      (((tDays + epochAnomDayOffset) % VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS) +
        VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS) %
      VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;

    const chandraVakyaCycleDay = Math.min(248, Math.max(1, Math.floor(rawCycleFloat) + 1));

    // Continuous evaluation synchronized identically with CHANDRA_VAKYA_248_TABLE nodes
    const moonAnomDeg = normalizeDeg(rawCycleFloat * VAKYA_MOON_ANOMALY_DAILY_MOTION);
    const moonAnomRad = moonAnomDeg * DEG_TO_RAD;
    const moonMandaPhala =
      VAKYA_CONSTANTS.MOON_MAX_MANDA_PHALA_DEG * Math.sin(moonAnomRad) +
      0.165 * Math.sin(2.0 * moonAnomRad);

    const moonTrueNirayana = normalizeDeg(moonMeanNirayana + moonMandaPhala);

    // 5. Pancha-Anga derivations from Vakya Nirayana Sun & Moon
    const elongation = normalizeDeg(moonTrueNirayana - sunTrueNirayana);
    const tithiFloat = elongation / 12.0;
    const tithiIndex = Math.min(30, Math.max(1, Math.floor(tithiFloat) + 1));

    const nakArc = 360.0 / 27.0;
    const nakshatraIndex = Math.min(27, Math.max(1, Math.floor(moonTrueNirayana / nakArc) + 1));
    const nakshatraPada = Math.min(4, Math.max(1, Math.floor((moonTrueNirayana % nakArc) / (nakArc / 4.0)) + 1));

    const yogaSum = normalizeDeg(sunTrueNirayana + moonTrueNirayana);
    const yogaIndex = Math.min(27, Math.max(1, Math.floor(yogaSum / nakArc) + 1));

    const karanaHalfTithi = Math.min(59, Math.max(0, Math.floor(elongation / 6.0)));
    const solarRashiIndex = Math.min(11, Math.max(0, Math.floor(sunTrueNirayana / 30.0)));

    return {
      jd,
      aharganaFromEpoch: tDays,
      sunMeanNirayana,
      sunMandaPhala,
      sunTrueNirayana,
      moonMeanNirayana,
      moonMandaPhala,
      moonTrueNirayana,
      chandraVakyaCycleDay,
      elongation,
      tithiFloat,
      tithiIndex,
      nakshatraIndex,
      nakshatraPada,
      yogaIndex,
      karanaHalfTithi,
      solarRashiIndex,
    };
  }

  /**
   * Compute Vakya local Sunrise, Sunset, Solar Noon, Desantara, Chara, and Nazhigai timings.
   *
   * Uses Siddhantic:
   * - Desantara (longitude correction relative to Ujjain meridian 75° 46' E -> converted to local tz)
   * - Bhujantara (solar equation of time from Sun's Manda-Phala)
   * - Chara (ascensional difference asin(tan(lat) * tan(declination)) for local latitude)
   */
  static calculateVakyaSunTimes(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): VakyaSunTimesResult {
    // Midday JD for declination & Manda-Phala
    const noonUtcHour = 12.0 - tzOffsetMinutes / 60.0;
    const jdNoon = toJulianDateUTC(year, month, day, noonUtcHour, 0, 0);
    const lonData = this.getVakyaLongitudes(jdNoon, vakyaEpochCalibration);

    // Classical Sayana solar longitude (Nirayana + Siddhantic Ayanamsa ~23.85° + slow secular rate)
    const yearsSinceJ2000 = (jdNoon - VAKYA_CONSTANTS.EPOCH_J2000_JD) / VAKYA_CONSTANTS.SIDEREAL_YEAR_DAYS;
    const siddhanticAyanamsa = 23.85305556 + yearsSinceJ2000 * (50.29 / 3600.0);
    const sunSayanaDeg = normalizeDeg(lonData.sunTrueNirayana + siddhanticAyanamsa);

    // Classical Kranti (Solar Declination): sin(delta) = sin(sayana) * sin(24°)
    const sinDec =
      Math.sin(sunSayanaDeg * DEG_TO_RAD) *
      Math.sin(VAKYA_CONSTANTS.SURYA_SIDDHANTA_OBLIQUITY_DEG * DEG_TO_RAD);
    const decRad = Math.asin(Math.max(-0.999, Math.min(0.999, sinDec)));

    // Chara (Ascensional difference): sin(chara) = tan(lat) * tan(dec)
    // Clamped latitude slightly away from poles to keep deterministic real solutions
    const clampedLat = Math.max(-65.0, Math.min(65.0, lat));
    const tanProduct = Math.tan(clampedLat * DEG_TO_RAD) * Math.tan(decRad);
    const clampedSinChara = Math.max(-0.98, Math.min(0.98, tanProduct));
    const charaDeg = Math.asin(clampedSinChara) * RAD_TO_DEG;

    // 1° = 4 minutes; positive Chara lengthens half-day (> 15 Nazhigai) in summer
    const charaMinutes = charaDeg * 4.0;

    // Desantara relative to Ujjain Prime Meridian (75.7667° E)
    // Time offset between Ujjain LMT and Location LMT = (UJJAIN_LON - lon) * 4 min
    const desantaraMinutes = (VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG - lon) * 4.0;

    // Offset from Ujjain meridian to selected timezone standard meridian (e.g. IST 82.5° E -> +26.93 min)
    const tzMeridianLon = tzOffsetMinutes / 4.0;
    const ujjainMeanNoonInLocalTz = 720.0 + (tzMeridianLon - VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG) * 4.0;

    // Classical Surya Siddhanta Equation of Time: EoT = (L0 - RA) = (-sunMandaPhala - obliquityRedDeg) * 4 min.
    // Apparent solar noon occurs at Mean Noon - EoT (e.g. Nov 3: EoT ≈ +16m -> 11:59 AM; Jan 15: EoT ≈ -10m -> 12:25 PM).
    const obliquityRedDeg = -2.466 * Math.sin(2.0 * sunSayanaDeg * DEG_TO_RAD);
    const equationOfTimeMin = (-lonData.sunMandaPhala - obliquityRedDeg) * 4.0;

    const solarNoonMin = ujjainMeanNoonInLocalTz + desantaraMinutes - equationOfTimeMin;

    // Traditional Siddhantic Suryodaya includes slight horizontal refraction/disk semi-diameter (~3.3 min)
    // equivalent to zenith angle ~90°50' near equator while centered on Vakya Chara half-day
    const halfDayMinutes = 360.0 + charaMinutes + 3.3;

    const sunriseMin = ((solarNoonMin - halfDayMinutes) % 1440 + 1440) % 1440;
    const sunsetMin = ((solarNoonMin + halfDayMinutes) % 1440 + 1440) % 1440;
    const dayLengthMinutes = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : sunsetMin + 1440 - sunriseMin;

    const sunriseNa = this.minutesToNazhigai(0); // Sunrise is 00 Na 00 Vi in traditional Dinamana
    const sunsetNa = this.minutesToNazhigai(dayLengthMinutes);

    return {
      sunriseMin,
      sunsetMin,
      solarNoonMin: ((solarNoonMin % 1440) + 1440) % 1440,
      dayLengthMinutes,
      desantaraMinutes,
      charaMinutes,
      sunriseNazhigai: sunriseNa.formattedShort,
      sunsetNazhigai: sunsetNa.formattedShort,
      dayLengthNazhigai: sunsetNa.formattedShort,
    };
  }

  /**
   * Convert local minutes relative to a civil day's midnight into UTC Julian Date.
   */
  static localMinutesToJD(
    year: number,
    month: number,
    day: number,
    localMinutes: number,
    tzOffsetMinutes: number
  ): number {
    const jdMidnightUtc = toJulianDateUTC(year, month, day, 0, 0, 0);
    return jdMidnightUtc + (localMinutes - tzOffsetMinutes) / 1440.0;
  }

  /**
   * Get Vakya angular positions at local minutes from midnight.
   */
  static getPositionsAtLocalMinutes(
    year: number,
    month: number,
    day: number,
    localMinutes: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): VakyaLongitudes {
    const jd = this.localMinutesToJD(year, month, day, localMinutes, tzOffsetMinutes);
    return this.getVakyaLongitudes(jd, vakyaEpochCalibration);
  }

  /**
   * Deterministic high-precision transition finder (1-minute bisection accuracy)
   * over up to 36 hours from reference start minute.
   */
  private static findNextTransitionMinute(
    year: number,
    month: number,
    day: number,
    startLocalMin: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    maxSearchHours: number,
    classifier: (lon: VakyaLongitudes) => number,
    vakyaEpochCalibration: number
  ): {
    found: boolean;
    transitionLocalMin: number;
    endTimeStr: string;
    endTimeNazhigai: string;
    nextValue: number;
  } {
    const startVal = classifier(
      this.getPositionsAtLocalMinutes(year, month, day, startLocalMin, tzOffsetMinutes, vakyaEpochCalibration)
    );

    const stepMin = 15;
    const maxMin = startLocalMin + maxSearchHours * 60;
    let prevM = startLocalMin;

    for (let m = startLocalMin + stepMin; m <= maxMin; m += stepMin) {
      const val = classifier(
        this.getPositionsAtLocalMinutes(year, month, day, m, tzOffsetMinutes, vakyaEpochCalibration)
      );
      if (val !== startVal) {
        // Binary search to < 1 minute precision between prevM and m
        let lo = prevM;
        let hi = m;
        while (hi - lo > 0.5) {
          const mid = (lo + hi) * 0.5;
          const midVal = classifier(
            this.getPositionsAtLocalMinutes(year, month, day, mid, tzOffsetMinutes, vakyaEpochCalibration)
          );
          if (midVal === startVal) {
            lo = mid;
          } else {
            hi = mid;
          }
        }

        const exactMin = Math.round(hi);
        const endTimeStr =
          exactMin >= 1440
            ? `${this.formatMinutesToTime(exactMin)} (+1d)`
            : this.formatMinutesToTime(exactMin);
        const na = this.minutesToNazhigai(exactMin - sunriseMin);

        return {
          found: true,
          transitionLocalMin: exactMin,
          endTimeStr,
          endTimeNazhigai: na.formattedShort,
          nextValue: val,
        };
      }
      prevM = m;
    }

    return {
      found: false,
      transitionLocalMin: maxMin,
      endTimeStr: 'Next day',
      endTimeNazhigai: 'Full day',
      nextValue: startVal,
    };
  }

  static findTithiTransition(
    year: number,
    month: number,
    day: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      vakyaEpochCalibration
    );
    const res = this.findNextTransitionMinute(
      year,
      month,
      day,
      sunriseMin,
      sunriseMin,
      tzOffsetMinutes,
      30,
      p => p.tithiIndex,
      vakyaEpochCalibration
    );
    return {
      currentIndex: startPos.tithiIndex,
      nextIndex: res.found ? res.nextValue : (startPos.tithiIndex % 30) + 1,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      transitionLocalMin: res.transitionLocalMin,
      isWholeDay: !res.found || res.transitionLocalMin >= sunriseMin + 1440,
    };
  }

  static findNakshatraTransition(
    year: number,
    month: number,
    day: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      vakyaEpochCalibration
    );
    const res = this.findNextTransitionMinute(
      year,
      month,
      day,
      sunriseMin,
      sunriseMin,
      tzOffsetMinutes,
      30,
      p => p.nakshatraIndex,
      vakyaEpochCalibration
    );
    return {
      currentIndex: startPos.nakshatraIndex,
      nextIndex: res.found ? res.nextValue : (startPos.nakshatraIndex % 27) + 1,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      transitionLocalMin: res.transitionLocalMin,
      isWholeDay: !res.found || res.transitionLocalMin >= sunriseMin + 1440,
    };
  }

  static findYogaTransition(
    year: number,
    month: number,
    day: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      vakyaEpochCalibration
    );
    const res = this.findNextTransitionMinute(
      year,
      month,
      day,
      sunriseMin,
      sunriseMin,
      tzOffsetMinutes,
      30,
      p => p.yogaIndex,
      vakyaEpochCalibration
    );
    return {
      currentIndex: startPos.yogaIndex,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      transitionLocalMin: res.transitionLocalMin,
    };
  }

  static findKaranaTransition(
    year: number,
    month: number,
    day: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      vakyaEpochCalibration
    );
    const res = this.findNextTransitionMinute(
      year,
      month,
      day,
      sunriseMin,
      sunriseMin,
      tzOffsetMinutes,
      20,
      p => p.karanaHalfTithi,
      vakyaEpochCalibration
    );
    return {
      currentHalfTithi: startPos.karanaHalfTithi,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      transitionLocalMin: res.transitionLocalMin,
    };
  }

  /**
   * Detect exact Vakya Sankranti (solar ingress into 30° Rashi) occurring on civil day (00:00..24:00)
   * using bisection search to < 1 minute accuracy.
   */
  static findSankrantiOnCivilDay(
    year: number,
    month: number,
    day: number,
    tzOffsetMinutes: number,
    vakyaEpochCalibration: number = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): {
    occurs: boolean;
    enteredRashiIndex: number;
    ingressLocalMin: number;
    ingressTimeStr: string;
  } {
    const startPos = this.getPositionsAtLocalMinutes(year, month, day, 0, tzOffsetMinutes, vakyaEpochCalibration);
    const endPos = this.getPositionsAtLocalMinutes(year, month, day, 1440, tzOffsetMinutes, vakyaEpochCalibration);

    if (startPos.solarRashiIndex === endPos.solarRashiIndex) {
      return {
        occurs: false,
        enteredRashiIndex: startPos.solarRashiIndex,
        ingressLocalMin: -1,
        ingressTimeStr: '',
      };
    }

    let lo = 0;
    let hi = 1440;
    while (hi - lo > 0.5) {
      const mid = (lo + hi) * 0.5;
      const midPos = this.getPositionsAtLocalMinutes(
        year,
        month,
        day,
        mid,
        tzOffsetMinutes,
        vakyaEpochCalibration
      );
      if (midPos.solarRashiIndex === startPos.solarRashiIndex) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const ingressMin = Math.round(hi);
    return {
      occurs: true,
      enteredRashiIndex: endPos.solarRashiIndex,
      ingressLocalMin: ingressMin,
      ingressTimeStr: this.formatMinutesToTime(ingressMin),
    };
  }

  /**
   * Lookup Karana metadata for half-tithi index (0..59)
   */
  static getKaranaMeta(halfTithi: number) {
    let karanaIdx = 0;
    if (halfTithi === 0) {
      karanaIdx = 10; // Kinstughna
    } else if (halfTithi >= 57) {
      karanaIdx = 7 + (halfTithi - 57); // 57: Shakuni(7), 58: Chatushpada(8), 59: Naga(9)
    } else {
      karanaIdx = (halfTithi - 1) % 7; // Bava(0)..Vishti(6)
    }
    return {
      index: karanaIdx + 1,
      def: KARANAS[karanaIdx] || KARANAS[0],
    };
  }

  /**
   * Helper metadata getters (re-exported for downstream formatting)
   */
  static getMeta(lon: VakyaLongitudes) {
    return {
      tithi: TITHIS[lon.tithiIndex - 1] || TITHIS[0],
      nakshatra: NAKSHATRAS[lon.nakshatraIndex - 1] || NAKSHATRAS[0],
      yoga: YOGAS[(lon.yogaIndex - 1) % 27] || YOGAS[0],
      karana: this.getKaranaMeta(lon.karanaHalfTithi),
      sunRashi: RASHIS[lon.solarRashiIndex] || RASHIS[0],
      solarMonthDef: SOLAR_MONTHS[lon.solarRashiIndex] || SOLAR_MONTHS[0],
    };
  }
}
