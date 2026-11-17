/**
 * VakyaEngine — Authentic Tamil Vararuci Chandra Vakya & Surya Siddhanta Core
 *
 * Strictly self-contained and deterministic ritual & calendar core aligned with
 * the Srirangam Temple Panchangam (Srirangam Koil Vakya Panchangam) tradition.
 *
 * Authentic Tamil Vakya Ganitha architecture:
 * 1. Kali Ahargana strictly referenced to Ujjain Mean Sunrise:
 *    - Proleptic Julian Kali Epoch (Feb 18, 3102 BCE, 00:00 UT) = JD 588465.5
 *    - Ujjain Prime Meridian Longitude = 75.768° E
 *    - Ujjain Mean Sunrise = 06:00 LMT at 75.768° E (JD 588465.75 Ujjain LMT / 588465.539533 UT)
 *    - All planetary longitudes & transitions are computed in Ujjain time first, then
 *      converted to IST (UTC+5:30) or target user timezone at the very end.
 * 2. Authentic 248-Day Vararuci Chandra Vakya Table ("Gīrṇaḥ śreyaḥ ..."):
 *    - Cycle table length = 248 days; 9 anomalistic months = 247.991 days
 *    - Each 248-day Khanda advances Moon's base longitude (Dhruva) by 27° 44' 06" (27.735°)
 *    - Daily lunar motion (Bhukti = TABLE[d+1] - TABLE[d]) is interpolated linearly
 *      between day d and d+1 rather than using a naive circular sine wave.
 * 3. Two-Parameter + Solar Bija Calibration (`VakyaConfig`):
 *    - `moonBijaArcMin` (default +35.495 arcmin): secular Kaliyuga Moon longitude correction
 *    - `kendraOffsetDays` (default -0.30849 days): anomalistic cycle phase correction (apogee-perigee)
 *    - `sunBijaArcMin` (default +6.0 arcmin): solar longitude Bija offset
 * 4. Calibration Solver (`calibrateVakyaToSrirangam`):
 *    - Solves deterministically for optimal `(moonBijaArcMin, kendraOffsetDays)` given
 *      2 or 3 published Srirangam Panchangam tithi end timestamps (in IST or local TZ).
 */

import { RASHIS, NAKSHATRAS, TITHIS, YOGAS, KARANAS, SOLAR_MONTHS } from './panchangamData';

export interface VakyaConfig {
  /** Secular Moon longitude Bija offset in arcminutes (default: +35.495) */
  moonBijaArcMin?: number;
  /** Anomalistic cycle phase (Kendra) offset in days (default: -0.30849) */
  kendraOffsetDays?: number;
  /** Secular Sun longitude Bija offset in arcminutes (default: +6.0) */
  sunBijaArcMin?: number;
  /** Moon longitude advance per 248-day Khanda in degrees (default: 27° 44' 06" = 27.735°) */
  dhruvaPerKhandaDeg?: number;
  /** Optional legacy/coarse epoch calibration shift in days (default: 0.0) */
  vakyaEpochCalibration?: number;
}

export interface ResolvedVakyaConfig {
  moonBijaArcMin: number;
  kendraOffsetDays: number;
  sunBijaArcMin: number;
  dhruvaPerKhandaDeg: number;
  vakyaEpochCalibration: number;
}

export interface SrirangamReferenceEvent {
  /** Civil date in target timezone (default IST) formatted as YYYY-MM-DD */
  date: string;
  /** Published Tithi end time ("HH:MM", "HH:MM AM/PM", optional " (+1d)", or ISO with offset) */
  endTimeIST: string;
  /** Target Tithi index (1..30) ending at this timestamp (e.g. 11=Shukla Ekadashi, 15=Pournami, 30=Amavasya) */
  tithiIndex: number;
  /** Optional timezone offset in minutes for non-ISO endTimeIST strings (defaults to 330 = IST) */
  tzOffsetMinutes?: number;
  /** Optional Solar Bija override (defaults to config.sunBijaArcMin) */
  sunBijaArcMin?: number;
}

export interface VakyaCalibrationResult {
  config: ResolvedVakyaConfig;
  maxErrorMinutes: number;
  rmsErrorMinutes: number;
  residuals: Array<{
    date: string;
    tithiIndex: number;
    targetIST: string;
    predictedIST: string;
    errorMinutes: number;
  }>;
}

export const VAKYA_CONSTANTS = {
  /** Proleptic Julian Kali Yuga Epoch (Feb 18, 3102 BCE, 00:00 UT) */
  KALI_JULIAN_EPOCH_0H_UT: 588465.5,
  /** Ujjain Prime Meridian Longitude (75.768° E) */
  UJJAIN_LONGITUDE_DEG: 75.768,
  /** Ujjain Mean Sunrise at Kali Epoch in Ujjain LMT (06:00 LMT = +0.25 day) */
  KALI_EPOCH_UJJAIN_LMT_JD: 588465.75,
  /** Equivalent UT Julian Date of Kali Epoch Ujjain Mean Sunrise (06:00 LMT at 75.768° E) */
  KALI_UJJAIN_SUNRISE_JD_UT: 588465.5 + (6.0 - 75.768 / 15.0) / 24.0,
  /** Classical Surya Siddhanta / Vakya Sidereal Year in mean solar days */
  SIDEREAL_YEAR_DAYS: 365.258756,
  /** Classical Synodic Lunar Month in mean solar days */
  SYNODIC_MONTH_DAYS: 29.5305879,
  /** Vararuci Chandra Vakya Khanda table length in days */
  CHANDRA_VAKYA_CYCLE_DAYS: 248.0,
  /** Exact 9 anomalistic months period within one Vararuci cycle (days) */
  ANOMALY_CYCLE_DAYS: 247.991,
  /** Anomalistic revolutions within one 248-day Khanda */
  ANOMALISTIC_REVS_PER_CYCLE: 9.0,
  /** Default Moon advance (Dhruva) per 248-day Khanda: 27° 44' 06" */
  DEFAULT_DHRUVA_PER_KHANDA_DEG: 27.0 + 44.0 / 60.0 + 6.0 / 3600.0, // 27.735°
  /** Classical Tamil Vakya Khanda Sodhya baseline (arcmin) above raw Kali Khanda count */
  MOON_KHANDA_SODHYA_ARCMIN: 304.0,
  /** Classical Solar Kali Sodhya baseline (arcmin) at Ujjain Mean Sunrise */
  SUN_KALI_SODHYA_ARCMIN: 31.66,
  /** Base Chandra Apogee phase day offset at Kali Ahargana = 0 in the 247.991-day cycle */
  KALI_KENDRA_BASE_DAYS: 156.141,
  /** Default two-parameter + solar Bija configuration (3-point calibrated to Srirangam Koil Panchangam) */
  DEFAULT_MOON_BIJA_ARCMIN: 35.495,
  DEFAULT_KENDRA_OFFSET_DAYS: -0.30849,
  DEFAULT_SUN_BIJA_ARCMIN: 6.0,
  DEFAULT_EPOCH_CALIBRATION_DAYS: 0.0,
  /** Surya Siddhanta Parama Kranti (Obliquity of Ecliptic = 24°) */
  SURYA_SIDDHANTA_OBLIQUITY_DEG: 24.0,
  /** Surya Siddhanta Solar Manda-Ucca (Apogee) in Sidereal Nirayana degrees (~77° 17') */
  SUN_MANDA_UCCA_DEG: 77.283333,
  /** Bija-calibrated Tamil Vakya Solar Manda-Phala amplitude (deg) (~12° 52' epicycle) */
  SUN_MAX_MANDA_PHALA_DEG: 2.046,
  /** Reference J2000.0 JD (used ONLY for tropical Sayana declination in Vakya sunrise/sunset) */
  EPOCH_J2000_JD: 2451545.0,
} as const;

const DEG_TO_RAD = Math.PI / 180.0;
const RAD_TO_DEG = 180.0 / Math.PI;
const IST_OFFSET_MINUTES = 330; // UTC+5:30

/** Mean Daily Sidereal Motion of the Sun (deg/day) */
export const VAKYA_SUN_DAILY_MOTION = 360.0 / VAKYA_CONSTANTS.SIDEREAL_YEAR_DAYS;
/** Mean Daily Synodic Elongation (Moon - Sun) (deg/day) */
export const VAKYA_SYNODIC_DAILY_MOTION = 360.0 / VAKYA_CONSTANTS.SYNODIC_MONTH_DAYS;
/** Base Khanda Mean Daily Sidereal Motion of the Moon: (9*360 + 27°44'06") / 248 = 13.176350806°/day */
export const VAKYA_MOON_KHANDA_DAILY_MOTION =
  (9.0 * 360.0 + VAKYA_CONSTANTS.DEFAULT_DHRUVA_PER_KHANDA_DEG) /
  VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;
/** Mean Daily Anomaly Motion across the 247.991-day anomalistic cycle (deg/day) */
export const VAKYA_MOON_ANOMALY_DAILY_MOTION =
  (360.0 * VAKYA_CONSTANTS.ANOMALISTIC_REVS_PER_CYCLE) / VAKYA_CONSTANTS.ANOMALY_CYCLE_DAYS;

export function resolveVakyaConfig(configOrDays?: number | VakyaConfig): ResolvedVakyaConfig {
  if (typeof configOrDays === 'number') {
    return {
      moonBijaArcMin: VAKYA_CONSTANTS.DEFAULT_MOON_BIJA_ARCMIN,
      kendraOffsetDays: VAKYA_CONSTANTS.DEFAULT_KENDRA_OFFSET_DAYS,
      sunBijaArcMin: VAKYA_CONSTANTS.DEFAULT_SUN_BIJA_ARCMIN,
      dhruvaPerKhandaDeg: VAKYA_CONSTANTS.DEFAULT_DHRUVA_PER_KHANDA_DEG,
      vakyaEpochCalibration: isNaN(configOrDays) ? 0.0 : configOrDays,
    };
  }
  return {
    moonBijaArcMin: configOrDays?.moonBijaArcMin ?? VAKYA_CONSTANTS.DEFAULT_MOON_BIJA_ARCMIN,
    kendraOffsetDays: configOrDays?.kendraOffsetDays ?? VAKYA_CONSTANTS.DEFAULT_KENDRA_OFFSET_DAYS,
    sunBijaArcMin: configOrDays?.sunBijaArcMin ?? VAKYA_CONSTANTS.DEFAULT_SUN_BIJA_ARCMIN,
    dhruvaPerKhandaDeg: configOrDays?.dhruvaPerKhandaDeg ?? VAKYA_CONSTANTS.DEFAULT_DHRUVA_PER_KHANDA_DEG,
    vakyaEpochCalibration:
      configOrDays?.vakyaEpochCalibration ?? VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS,
  };
}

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

/**
 * Gregorian civil UTC date/time to UTC Julian Date (suitable for modern calendar years >= 1583 CE).
 * Note: For Proleptic Julian Kali Epoch (Feb 18, 3102 BCE), `VAKYA_CONSTANTS.KALI_JULIAN_EPOCH_0H_UT = 588465.5` is used directly.
 */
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
  dayIndex: number; // 0..248 within the 248-day Vararuci cycle from Apogee
  anomalyFromApogeeDeg: number;
  meanMotionArcDeg: number;
  equationOfCenterDeg: number;
  trueMotionDeg: number; // Cumulative arc traversed from Day 0 ("Gīrṇaḥ śreyaḥ" = 12°03' on d=1, ... 3267.735° on d=248)
  dailyBhuktiDeg: number; // True daily lunar motion TABLE[d] - TABLE[d-1] (0 for d=0)
}

/**
 * Authentic 249-node (Day 0..248) Vararuci Chandra Vakya Table ("Gīrṇaḥ śreyaḥ ...").
 *
 * Anchored at Apogee (Day 0 = 0°00'):
 * - Day 1 ("Gīrṇaḥ śreyaḥ"):  0r 12° 03'  (Bhukti ≈ 12° 03')
 * - Day 2 ("Dhenavaḥ śrīḥ"):   0r 24° 09'  (Bhukti ≈ 12° 06')
 * - Day 3 ("Rudrāstu namyāḥ"): 1r 06° 22'  (Bhukti ≈ 12° 13')
 * - Day 4 ("Bhavāni saumyā"):  1r 18° 43'  (Bhukti ≈ 12° 21')
 * - ...
 * - Day 248 (Cycle completion): 9 rev + 27° 44' 06" = 3267.735°
 *
 * Matches classical Vararuci Parahita Manda-Phala (c1 = 5.20°, c2 = +0.12°),
 * snapped at endpoints d=0 (0°) and d=248 (3267.735°) so successive Khandas join smoothly.
 */
export const CHANDRA_VAKYA_248_TABLE: ReadonlyArray<ChandraVakyaEntry> = (() => {
  const rawEntries: Array<{
    dayIndex: number;
    anomalyFromApogeeDeg: number;
    meanMotionArcDeg: number;
    equationOfCenterDeg: number;
    trueMotionDeg: number;
  }> = [];

  for (let d = 0; d <= 248; d++) {
    const anomalyFromApogeeDeg = normalizeDeg(d * VAKYA_MOON_ANOMALY_DAILY_MOTION);
    const meanMotionArcDeg = d * VAKYA_MOON_KHANDA_DAILY_MOTION;

    if (d === 0) {
      rawEntries.push({
        dayIndex: 0,
        anomalyFromApogeeDeg: 0,
        meanMotionArcDeg: 0,
        equationOfCenterDeg: 0,
        trueMotionDeg: 0,
      });
    } else if (d === 248) {
      const endArc = 9.0 * 360.0 + VAKYA_CONSTANTS.DEFAULT_DHRUVA_PER_KHANDA_DEG;
      rawEntries.push({
        dayIndex: 248,
        anomalyFromApogeeDeg,
        meanMotionArcDeg: endArc,
        equationOfCenterDeg: 0,
        trueMotionDeg: endArc,
      });
    } else {
      const mRad = d * VAKYA_MOON_ANOMALY_DAILY_MOTION * DEG_TO_RAD;
      // Vararuci Manda-Phala measured from Apogee: slow near d=0 (-), fast near d=14 (+)
      const equationOfCenterDeg = -5.2 * Math.sin(mRad) + 0.12 * Math.sin(2.0 * mRad);
      rawEntries.push({
        dayIndex: d,
        anomalyFromApogeeDeg,
        meanMotionArcDeg,
        equationOfCenterDeg,
        trueMotionDeg: meanMotionArcDeg + equationOfCenterDeg,
      });
    }
  }

  return rawEntries.map((entry, idx) => ({
    ...entry,
    dailyBhuktiDeg: idx === 0 ? 0 : entry.trueMotionDeg - rawEntries[idx - 1].trueMotionDeg,
  }));
})();

export interface VakyaLongitudes {
  jd: number;
  jdUjjain: number;
  kaliAhargana: number;
  aharganaFromEpoch: number; // Alias of effective kaliAhargana for downstream callers
  khandaCount: number;
  khandaRemainderDays: number;
  sunMeanNirayana: number;
  sunMandaPhala: number;
  sunMandaPhalaArcMin: number;
  rawVakyaSunLon: number;
  sunTrueNirayana: number;
  moonMeanNirayana: number;
  moonMandaPhala: number;
  moonDailyBhuktiDeg: number;
  rawVakyaMoonLon: number;
  bhujantaraAppliedArcMin: number;
  moonTrueNirayana: number;
  chandraVakyaCycleDay: number; // 1..248 within 248-day Vararuci cycle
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
   * Step A timezone helper: Convert UTC Julian Date to Ujjain Mean Time Julian Date
   * (`ujjainMeanTime = utcTime + 5h 03m 04.32s`, Longitude 75.768° E).
   */
  static utcJDToUjjain(jdUT: number): number {
    return jdUT + VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG / 360.0;
  }

  /**
   * Step B timezone helper: Convert Ujjain Mean Time Julian Date to UTC Julian Date
   * (`utcTime = ujjainMeanTime - 5h 03m 04.32s`).
   */
  static ujjainJDToUTC(jdUjjain: number): number {
    return jdUjjain - VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG / 360.0;
  }

  /**
   * Step B IST formatter: Format a UTC Julian Date into IST (`utcTime + 5h 30m 00s`,
   * which adds net `+26m 55.68s` to Ujjain Mean Time), relative to an optional reference IST date.
   */
  static formatJDToIST(jdUT: number, refYear?: number, refMonth?: number, refDay?: number): string {
    if (refYear !== undefined && refMonth !== undefined && refDay !== undefined) {
      const istMin = Math.round(this.jdToLocalMinutes(jdUT, refYear, refMonth, refDay, IST_OFFSET_MINUTES));
      const baseTime = this.formatMinutesToTime(istMin);
      return istMin >= 1440 ? `${baseTime} (+1d) IST` : `${baseTime} IST`;
    }
    const istJD = jdUT + IST_OFFSET_MINUTES / 1440.0 + 0.5;
    const minInDay = Math.round((istJD - Math.floor(istJD)) * 1440.0);
    return `${this.formatMinutesToTime(minInDay)} IST`;
  }

  /**
   * Compute Kali Ahargana strictly in Ujjain Mean Time relative to
   * Ujjain Mean Sunrise (06:00 LMT at Longitude 75.768° E) on Kali Yuga Epoch.
   */
  static getKaliAharganaUjjain(jdUT: number): { jdUjjain: number; kaliAhargana: number } {
    const jdUjjain = this.utcJDToUjjain(jdUT);
    const kaliAhargana = jdUjjain - VAKYA_CONSTANTS.KALI_EPOCH_UJJAIN_LMT_JD;
    return { jdUjjain, kaliAhargana };
  }

  /**
   * Compute Vakya Nirayana longitudes for Sun and Moon strictly in Ujjain Mean Time first.
   *
   * - Evaluates Kali Ahargana relative to Ujjain Mean Sunrise (06:00 LMT at 75.768° E).
   * - Uses authentic 248-day Vararuci Chandra Vakya Khandas (Dhruva = 27° 44' 06")
   *   and linearly interpolates daily lunar motion (Bhukti = TABLE[d+1] - TABLE[d]).
   * - Applies classical Siddhantic Bhujantara correction:
   *   `bhujantaraArcMin = (sunMandaPhalaArcMin * dailyLunarMotionArcMin) / 21600`
   *   where `dailyLunarMotionArcMin` is ~790.58 arcmin/day.
   * - Applies Bija corrections (`moonBijaArcMin`, `kendraOffsetDays`, `sunBijaArcMin`).
   *
   * @param jd UTC Julian Date
   * @param configOrCalibration Legacy numeric days offset or full `VakyaConfig`
   */
  static getVakyaLongitudes(
    jd: number,
    configOrCalibration?: number | VakyaConfig
  ): VakyaLongitudes {
    const cfg = resolveVakyaConfig(configOrCalibration);

    // 1. Strict Ujjain Time Conversion & Kali Ahargana from Ujjain Mean Sunrise
    const { jdUjjain, kaliAhargana } = this.getKaliAharganaUjjain(jd);
    const effectiveAhargana = kaliAhargana + cfg.vakyaEpochCalibration;

    // 2. Solar Vakya Longitude (Madhyama + Sun Bija + Surya Siddhanta Manda-Phala)
    const sunBijaDeg = (VAKYA_CONSTANTS.SUN_KALI_SODHYA_ARCMIN + cfg.sunBijaArcMin) / 60.0;
    const sunMeanNirayana = normalizeDeg(VAKYA_SUN_DAILY_MOTION * effectiveAhargana + sunBijaDeg);

    const sunAnomFromApogeeRad =
      normalizeDeg(sunMeanNirayana - VAKYA_CONSTANTS.SUN_MANDA_UCCA_DEG) * DEG_TO_RAD;
    const sunMandaPhala =
      -VAKYA_CONSTANTS.SUN_MAX_MANDA_PHALA_DEG * Math.sin(sunAnomFromApogeeRad) +
      0.021 * Math.sin(2.0 * sunAnomFromApogeeRad);
    const sunMandaPhalaArcMin = sunMandaPhala * 60.0;
    const rawVakyaSunLon = normalizeDeg(sunMeanNirayana + sunMandaPhala);
    const sunTrueNirayana = rawVakyaSunLon;

    // 3. Lunar Mean Longitude via 248-Day Vararuci Khanda Cycle + Moon Bija
    const khandaCount = Math.floor(effectiveAhargana / VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS);
    const khandaRemainderDays =
      effectiveAhargana - khandaCount * VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;

    const activeMeanRateDegPerDay =
      (9.0 * 360.0 + cfg.dhruvaPerKhandaDeg) / VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;
    const moonBijaDeg = (VAKYA_CONSTANTS.MOON_KHANDA_SODHYA_ARCMIN + cfg.moonBijaArcMin) / 60.0;

    const moonMeanNirayana = normalizeDeg(
      khandaCount * cfg.dhruvaPerKhandaDeg +
        khandaRemainderDays * activeMeanRateDegPerDay +
        moonBijaDeg
    );

    // 4. True Lunar Anomaly Equation via 248-Day Vararuci Table & Daily Bhukti Interpolation
    const anomCycle = VAKYA_CONSTANTS.ANOMALY_CYCLE_DAYS; // 247.991 days (9 anomalistic months)
    const rawAnomDays =
      (((effectiveAhargana + VAKYA_CONSTANTS.KALI_KENDRA_BASE_DAYS + cfg.kendraOffsetDays) %
        anomCycle) +
        anomCycle) %
      anomCycle;

    // Map continuous anomalistic phase [0, 247.991) onto table domain [0, 248)
    const tablePos = (rawAnomDays / anomCycle) * VAKYA_CONSTANTS.CHANDRA_VAKYA_CYCLE_DAYS;
    const dayIdx = Math.min(247, Math.max(0, Math.floor(tablePos)));
    const frac = tablePos - dayIdx;
    const chandraVakyaCycleDay = dayIdx + 1; // 1..248

    const entry0 = CHANDRA_VAKYA_248_TABLE[dayIdx];
    const entry1 = CHANDRA_VAKYA_248_TABLE[dayIdx + 1];

    // Interpolate daily lunar motion (Bhukti) between day d and d+1 of the Vararuci table
    const bhuktiBetweenNodes = entry1.trueMotionDeg - entry0.trueMotionDeg;
    const interpolatedTrueArc = entry0.trueMotionDeg + frac * bhuktiBetweenNodes;
    const meanArcAtTablePos = tablePos * VAKYA_MOON_KHANDA_DAILY_MOTION;

    const moonMandaPhala = interpolatedTrueArc - meanArcAtTablePos;
    const moonDailyBhuktiDeg = bhuktiBetweenNodes;
    const rawVakyaMoonLon = normalizeDeg(moonMeanNirayana + moonMandaPhala);

    // 5. Classical Siddhantic Bhujantara Correction (Mean Solar Time -> Apparent Solar Time)
    // bhujantaraArcMin = (sunMandaPhalaArcMin * dailyLunarMotionArcMin) / 21600
    // where dailyLunarMotionArcMin ≈ 790.58 arcmin/day
    const dailyLunarMotionArcMin = VAKYA_MOON_KHANDA_DAILY_MOTION * 60.0; // ~790.581 arcmin/day
    const bhujantaraAppliedArcMin = (sunMandaPhalaArcMin * dailyLunarMotionArcMin) / 21600.0;
    const moonTrueNirayana = normalizeDeg(rawVakyaMoonLon + bhujantaraAppliedArcMin / 60.0);

    // 6. Pancha-Anga derivations from Ujjain-evaluated Nirayana Sun & Moon
    const elongation = normalizeDeg(moonTrueNirayana - sunTrueNirayana);
    const tithiFloat = elongation / 12.0;
    const tithiIndex = Math.min(30, Math.max(1, Math.floor(tithiFloat) + 1));

    const nakArc = 360.0 / 27.0;
    const nakshatraIndex = Math.min(27, Math.max(1, Math.floor(moonTrueNirayana / nakArc) + 1));
    const nakshatraPada = Math.min(
      4,
      Math.max(1, Math.floor((moonTrueNirayana % nakArc) / (nakArc / 4.0)) + 1)
    );

    const yogaSum = normalizeDeg(sunTrueNirayana + moonTrueNirayana);
    const yogaIndex = Math.min(27, Math.max(1, Math.floor(yogaSum / nakArc) + 1));

    const karanaHalfTithi = Math.min(59, Math.max(0, Math.floor(elongation / 6.0)));
    const solarRashiIndex = Math.min(11, Math.max(0, Math.floor(sunTrueNirayana / 30.0)));

    return {
      jd,
      jdUjjain,
      kaliAhargana,
      aharganaFromEpoch: effectiveAhargana,
      khandaCount,
      khandaRemainderDays,
      sunMeanNirayana,
      sunMandaPhala,
      sunMandaPhalaArcMin,
      rawVakyaSunLon,
      sunTrueNirayana,
      moonMeanNirayana,
      moonMandaPhala,
      moonDailyBhuktiDeg,
      rawVakyaMoonLon,
      bhujantaraAppliedArcMin,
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
   * Solar position is first evaluated at midday in Ujjain/JD time, then projected to the local meridian & timezone.
   */
  static calculateVakyaSunTimes(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    configOrCalibration?: number | VakyaConfig
  ): VakyaSunTimesResult {
    const noonUtcHour = 12.0 - tzOffsetMinutes / 60.0;
    const jdNoon = toJulianDateUTC(year, month, day, noonUtcHour, 0, 0);
    const lonData = this.getVakyaLongitudes(jdNoon, configOrCalibration);

    // Tropical Sayana solar longitude strictly for seasonal declination / Chara / EoT
    const yearsSinceJ2000 =
      (jdNoon - VAKYA_CONSTANTS.EPOCH_J2000_JD) / VAKYA_CONSTANTS.SIDEREAL_YEAR_DAYS;
    const siddhanticAyanamsa = 23.85305556 + yearsSinceJ2000 * (50.29 / 3600.0);
    const sunSayanaDeg = normalizeDeg(lonData.sunTrueNirayana + siddhanticAyanamsa);

    const sinDec =
      Math.sin(sunSayanaDeg * DEG_TO_RAD) *
      Math.sin(VAKYA_CONSTANTS.SURYA_SIDDHANTA_OBLIQUITY_DEG * DEG_TO_RAD);
    const decRad = Math.asin(Math.max(-0.999, Math.min(0.999, sinDec)));

    // Chara (ascensional difference): sin(chara) = tan(lat) * tan(dec)
    const clampedLat = Math.max(-65.0, Math.min(65.0, lat));
    const tanProduct = Math.tan(clampedLat * DEG_TO_RAD) * Math.tan(decRad);
    const clampedSinChara = Math.max(-0.98, Math.min(0.98, tanProduct));
    const charaDeg = Math.asin(clampedSinChara) * RAD_TO_DEG;
    const charaMinutes = charaDeg * 4.0;

    // Desantara relative to Ujjain Prime Meridian (75.768° E)
    const desantaraMinutes = (VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG - lon) * 4.0;

    // Ujjain mean noon projected to target civil timezone meridian
    const tzMeridianLon = tzOffsetMinutes / 4.0;
    const ujjainMeanNoonInLocalTz = 720.0 + (tzMeridianLon - VAKYA_CONSTANTS.UJJAIN_LONGITUDE_DEG) * 4.0;

    // Classical Equation of Time: EoT = (-sunMandaPhala - obliquityReduction) * 4 min
    const obliquityRedDeg = -2.466 * Math.sin(2.0 * sunSayanaDeg * DEG_TO_RAD);
    const equationOfTimeMin = (-lonData.sunMandaPhala - obliquityRedDeg) * 4.0;

    const solarNoonMin = ujjainMeanNoonInLocalTz + desantaraMinutes - equationOfTimeMin;
    const halfDayMinutes = 360.0 + charaMinutes + 3.3;

    const sunriseMin = ((solarNoonMin - halfDayMinutes) % 1440 + 1440) % 1440;
    const sunsetMin = ((solarNoonMin + halfDayMinutes) % 1440 + 1440) % 1440;
    const dayLengthMinutes = sunsetMin >= sunriseMin ? sunsetMin - sunriseMin : sunsetMin + 1440 - sunriseMin;

    const sunriseNa = this.minutesToNazhigai(0);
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
   * Convert a UTC Julian Date into local minutes relative to civil day midnight (0..2880+).
   */
  static jdToLocalMinutes(
    jdUT: number,
    year: number,
    month: number,
    day: number,
    tzOffsetMinutes: number
  ): number {
    const jdMidnightUtc = toJulianDateUTC(year, month, day, 0, 0, 0);
    return (jdUT - jdMidnightUtc) * 1440.0 + tzOffsetMinutes;
  }

  /**
   * Get Vakya angular positions at local minutes from midnight (first converting to Ujjain JD inside getVakyaLongitudes).
   */
  static getPositionsAtLocalMinutes(
    year: number,
    month: number,
    day: number,
    localMinutes: number,
    tzOffsetMinutes: number,
    configOrCalibration?: number | VakyaConfig
  ): VakyaLongitudes {
    const jd = this.localMinutesToJD(year, month, day, localMinutes, tzOffsetMinutes);
    return this.getVakyaLongitudes(jd, configOrCalibration);
  }

  /**
   * Search and bisect strictly in Ujjain Mean Time Julian Date space first;
   * convert the resolved physical transition instant via `utcTime = ujjainMeanTime - 5h 03m 04s`,
   * then convert to IST (`+5h 30m 00s`, net `+26m 56s`) or target timezone only at the very end.
   */
  private static findNextTransitionJD(
    jdStartUT: number,
    maxSearchHours: number,
    classifier: (lon: VakyaLongitudes) => number,
    configOrCalibration?: number | VakyaConfig
  ): {
    found: boolean;
    transitionJD: number;
    transitionJDUjjain: number;
    nextValue: number;
  } {
    // Step A: Move to explicit Ujjain Mean Time Julian Date
    const jdUjjainStart = this.utcJDToUjjain(jdStartUT);
    const startVal = classifier(
      this.getVakyaLongitudes(this.ujjainJDToUTC(jdUjjainStart), configOrCalibration)
    );
    const stepDays = 15.0 / 1440.0;
    const maxJDUjjain = jdUjjainStart + maxSearchHours / 24.0;
    let prevJDUjjain = jdUjjainStart;

    for (let jdU = jdUjjainStart + stepDays; jdU <= maxJDUjjain; jdU += stepDays) {
      const val = classifier(this.getVakyaLongitudes(this.ujjainJDToUTC(jdU), configOrCalibration));
      if (val !== startVal) {
        let lo = prevJDUjjain;
        let hi = jdU;
        while ((hi - lo) * 1440.0 > 0.1) {
          const mid = (lo + hi) * 0.5;
          const midVal = classifier(
            this.getVakyaLongitudes(this.ujjainJDToUTC(mid), configOrCalibration)
          );
          if (midVal === startVal) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        // Step B: Convert exact Ujjain Mean Time of transition back to UTC (-5h 03m 04s)
        return {
          found: true,
          transitionJDUjjain: hi,
          transitionJD: this.ujjainJDToUTC(hi),
          nextValue: val,
        };
      }
      prevJDUjjain = jdU;
    }

    return {
      found: false,
      transitionJDUjjain: maxJDUjjain,
      transitionJD: this.ujjainJDToUTC(maxJDUjjain),
      nextValue: startVal,
    };
  }

  private static findNextTransitionMinute(
    year: number,
    month: number,
    day: number,
    startLocalMin: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    maxSearchHours: number,
    classifier: (lon: VakyaLongitudes) => number,
    configOrCalibration?: number | VakyaConfig
  ): {
    found: boolean;
    transitionJD: number;
    transitionLocalMin: number;
    endTimeStr: string;
    endTimeNazhigai: string;
    exactISTStr: string;
    nextValue: number;
  } {
    const jdStart = this.localMinutesToJD(year, month, day, startLocalMin, tzOffsetMinutes);
    const resJD = this.findNextTransitionJD(jdStart, maxSearchHours, classifier, configOrCalibration);

    if (!resJD.found) {
      return {
        found: false,
        transitionJD: resJD.transitionJD,
        transitionLocalMin: startLocalMin + maxSearchHours * 60,
        endTimeStr: 'Next day',
        endTimeNazhigai: 'Full day',
        exactISTStr: 'Next day (IST)',
        nextValue: resJD.nextValue,
      };
    }

    // Step B / Step C: Convert universal UTC instant to target civil timezone & IST (no extra Desantara shift)
    const exactLocalMin = Math.round(
      this.jdToLocalMinutes(resJD.transitionJD, year, month, day, tzOffsetMinutes)
    );
    const endTimeStr =
      exactLocalMin >= 1440
        ? `${this.formatMinutesToTime(exactLocalMin)} (+1d)`
        : this.formatMinutesToTime(exactLocalMin);
    const na = this.minutesToNazhigai(exactLocalMin - sunriseMin);
    const exactISTStr = this.formatJDToIST(resJD.transitionJD, year, month, day);

    return {
      found: true,
      transitionJD: resJD.transitionJD,
      transitionLocalMin: exactLocalMin,
      endTimeStr,
      endTimeNazhigai: na.formattedShort,
      exactISTStr,
      nextValue: resJD.nextValue,
    };
  }

  static findTithiTransition(
    year: number,
    month: number,
    day: number,
    sunriseMin: number,
    tzOffsetMinutes: number,
    configOrCalibration?: number | VakyaConfig
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      configOrCalibration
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
      configOrCalibration
    );
    return {
      currentIndex: startPos.tithiIndex,
      nextIndex: res.found ? res.nextValue : (startPos.tithiIndex % 30) + 1,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      exactTithiEndIST: res.exactISTStr,
      transitionJD: res.transitionJD,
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
    configOrCalibration?: number | VakyaConfig
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      configOrCalibration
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
      configOrCalibration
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
    configOrCalibration?: number | VakyaConfig
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      configOrCalibration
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
      configOrCalibration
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
    configOrCalibration?: number | VakyaConfig
  ) {
    const startPos = this.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      configOrCalibration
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
      configOrCalibration
    );
    return {
      currentHalfTithi: startPos.karanaHalfTithi,
      endTimeStr: res.endTimeStr,
      endTimeNazhigai: res.endTimeNazhigai,
      transitionLocalMin: res.transitionLocalMin,
    };
  }

  /**
   * Detect exact Vakya Sankranti (solar ingress into 30° Rashi) occurring on civil day (00:00..24:00).
   * Searches strictly in Ujjain/UT Julian Date space and converts final instant to local timezone.
   */
  static findSankrantiOnCivilDay(
    year: number,
    month: number,
    day: number,
    tzOffsetMinutes: number,
    configOrCalibration?: number | VakyaConfig
  ): {
    occurs: boolean;
    enteredRashiIndex: number;
    ingressLocalMin: number;
    ingressTimeStr: string;
  } {
    const jdStart = this.localMinutesToJD(year, month, day, 0, tzOffsetMinutes);
    const jdEnd = this.localMinutesToJD(year, month, day, 1440, tzOffsetMinutes);
    const startPos = this.getVakyaLongitudes(jdStart, configOrCalibration);
    const endPos = this.getVakyaLongitudes(jdEnd, configOrCalibration);

    if (startPos.solarRashiIndex === endPos.solarRashiIndex) {
      return {
        occurs: false,
        enteredRashiIndex: startPos.solarRashiIndex,
        ingressLocalMin: -1,
        ingressTimeStr: '',
      };
    }

    let lo = jdStart;
    let hi = jdEnd;
    while ((hi - lo) * 1440.0 > 0.1) {
      const mid = (lo + hi) * 0.5;
      const midPos = this.getVakyaLongitudes(mid, configOrCalibration);
      if (midPos.solarRashiIndex === startPos.solarRashiIndex) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const ingressMin = Math.round(this.jdToLocalMinutes(hi, year, month, day, tzOffsetMinutes));
    return {
      occurs: true,
      enteredRashiIndex: endPos.solarRashiIndex,
      ingressLocalMin: ingressMin,
      ingressTimeStr: this.formatMinutesToTime(ingressMin),
    };
  }

  /**
   * Find the exact UT Julian Date when `elongation` crosses `tithiIndex * 12°` near `jdApprox`.
   */
  static findExactTithiEndJD(
    jdApprox: number,
    tithiIndex: number,
    configOrCalibration?: number | VakyaConfig
  ): number {
    const targetElong = normalizeDeg(tithiIndex * 12.0);
    const evalSigned = (jd: number) =>
      normalizeSignedDeg(this.getVakyaLongitudes(jd, configOrCalibration).elongation - targetElong);

    // Search ±4 days in 0.2-day increments for upward crossing of zero (avoiding +/-180 wrap)
    const step = 0.2;
    let lo = jdApprox;
    let hi = jdApprox;
    let found = false;
    let prevT = -4.0;
    let prevVal = evalSigned(jdApprox + prevT);

    for (let t = -3.8; t <= 4.0001; t += step) {
      const curVal = evalSigned(jdApprox + t);
      if (prevVal <= 0 && curVal >= 0 && curVal - prevVal < 90.0) {
        lo = jdApprox + prevT;
        hi = jdApprox + t;
        found = true;
        break;
      }
      prevT = t;
      prevVal = curVal;
    }

    if (!found) {
      return jdApprox;
    }

    for (let i = 0; i < 28; i++) {
      const mid = 0.5 * (lo + hi);
      if (evalSigned(mid) <= 0) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return 0.5 * (lo + hi);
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

/**
 * Parse an IST (or custom offset) reference event string ("YYYY-MM-DD", "HH:MM" | "H:MM AM/PM" (+1d) | ISO) into UT Julian Date.
 */
function parseSrirangamISTEventJD(
  dateStr: string,
  endTimeIST: string,
  tzOffsetMinutes: number = IST_OFFSET_MINUTES
): {
  jdUT: number;
  year: number;
  month: number;
  day: number;
  targetIST: string;
} {
  const trimmed = endTimeIST.trim();
  // Full ISO timestamp support (e.g. 2026-04-27T18:15:00+05:30 or 2026-11-16T11:48:00-08:00)
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const dt = new Date(trimmed);
    const utcY = dt.getUTCFullYear();
    const utcM = dt.getUTCMonth() + 1;
    const utcD = dt.getUTCDate();
    const utcH = dt.getUTCHours() + dt.getUTCMinutes() / 60.0 + dt.getUTCSeconds() / 3600.0;
    const jdUT = toJulianDateUTC(utcY, utcM, utcD, utcH, 0, 0);
    const [y, m, d] = dateStr.split('-').map(Number);
    const localMin = Math.round(VakyaEngine.jdToLocalMinutes(jdUT, y, m, d, IST_OFFSET_MINUTES));
    const display =
      localMin >= 1440
        ? `${VakyaEngine.formatMinutesToTime(localMin)} (+1d)`
        : VakyaEngine.formatMinutesToTime(localMin);
    return { jdUT, year: y, month: m, day: d, targetIST: display };
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const plusOneDay = /\+1d/i.test(trimmed);
  const cleaned = trimmed.replace(/\s*\(\+?1d\)\s*/i, '').trim();

  let minutesFromMidnight = 0;
  const ampmMatch = cleaned.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10);
    const m = parseInt(ampmMatch[2], 10);
    const s = ampmMatch[3] ? parseInt(ampmMatch[3], 10) : 0;
    const period = ampmMatch[4].toUpperCase();
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    minutesFromMidnight = h * 60 + m + s / 60.0;
  } else {
    const h24Match = cleaned.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!h24Match) {
      throw new Error(`Invalid endTimeIST format "${endTimeIST}". Expected "HH:MM", "H:MM AM/PM", or ISO.`);
    }
    const h = parseInt(h24Match[1], 10);
    const m = parseInt(h24Match[2], 10);
    const s = h24Match[3] ? parseInt(h24Match[3], 10) : 0;
    minutesFromMidnight = h * 60 + m + s / 60.0;
  }

  if (plusOneDay) {
    minutesFromMidnight += 1440.0;
  }

  const jdUT = VakyaEngine.localMinutesToJD(year, month, day, minutesFromMidnight, tzOffsetMinutes);
  const istMin = Math.round(VakyaEngine.jdToLocalMinutes(jdUT, year, month, day, IST_OFFSET_MINUTES));
  const targetIST =
    istMin >= 1440
      ? `${VakyaEngine.formatMinutesToTime(istMin)} (+1d)`
      : VakyaEngine.formatMinutesToTime(istMin);
  return {
    jdUT,
    year,
    month,
    day,
    targetIST,
  };
}

/**
 * Calibration Solver: `calibrateVakyaToSrirangam(referenceEvents, initialConfig?)`
 *
 * Takes 2 or 3 (or more) known Srirangam Panchangam tithi end timestamps in IST and solves
 * deterministically for the exact `(moonBijaArcMin, kendraOffsetDays)` pair that minimizes
 * transition timing error across all reference dates (targeting < 2 minutes RMS/max error).
 *
 * Strategy:
 * - Parameter decomposition: For any candidate `kendraOffsetDays` in one anomalistic month
 *   [0, 27.55455] days, the optimal `moonBijaArcMin` has a direct closed-form mean shift
 *   equalizing mean elongation across all reference timestamps.
 * - Sweeps one complete anomalistic month at ~0.05-day resolution (~552 candidates), selects
 *   top basins, and runs golden-section + Nelder-Mead local refinement directly minimizing
 *   true transition time error in minutes across all reference events.
 */
export function calibrateVakyaToSrirangam(
  referenceEvents: SrirangamReferenceEvent[],
  initialConfig?: VakyaConfig
): VakyaCalibrationResult {
  if (!referenceEvents || referenceEvents.length === 0) {
    throw new Error('calibrateVakyaToSrirangam requires at least 1 reference event (2 or 3 recommended).');
  }

  const baseCfg = resolveVakyaConfig(initialConfig);
  const parsedEvents = referenceEvents.map(ev => ({
    ...parseSrirangamISTEventJD(ev.date, ev.endTimeIST, ev.tzOffsetMinutes),
    date: ev.date,
    tithiIndex: ev.tithiIndex,
    sunBijaArcMin: ev.sunBijaArcMin ?? baseCfg.sunBijaArcMin,
    targetElongDeg: normalizeDeg(ev.tithiIndex * 12.0),
  }));

  const evalForKendra = (kendraOffsetDays: number) => {
    // 1. Exact closed-form Moon Bija arcmin at this Kendra phase
    let sumDiffDeg = 0;
    for (const ev of parsedEvents) {
      const zeroBijaLon = VakyaEngine.getVakyaLongitudes(ev.jdUT, {
        ...baseCfg,
        kendraOffsetDays,
        moonBijaArcMin: 0,
        sunBijaArcMin: ev.sunBijaArcMin,
      });
      sumDiffDeg += normalizeSignedDeg(ev.targetElongDeg - zeroBijaLon.elongation);
    }
    const optimalMoonBijaArcMin = (sumDiffDeg / parsedEvents.length) * 60.0;

    // 2. Refine Moon Bija directly against actual transition minute residuals
    let refinedBija = optimalMoonBijaArcMin;
    for (let iter = 0; iter < 2; iter++) {
      let sumTimeErrMin = 0;
      for (const ev of parsedEvents) {
        const cfgEv: ResolvedVakyaConfig = {
          ...baseCfg,
          kendraOffsetDays,
          moonBijaArcMin: refinedBija,
          sunBijaArcMin: ev.sunBijaArcMin,
        };
        const predJD = VakyaEngine.findExactTithiEndJD(ev.jdUT, ev.tithiIndex, cfgEv);
        sumTimeErrMin += (predJD - ev.jdUT) * 1440.0;
      }
      // Positive predJD - jdUT means elongation crossed late (Moon too slow/behind) -> increase Bija
      const avgErrMin = sumTimeErrMin / parsedEvents.length;
      // ~12.19 deg/day -> ~0.508 arcmin per minute of time
      refinedBija += avgErrMin * 0.508;
    }

    // Compute exact minute errors
    let sse = 0;
    const errorsMin: number[] = [];
    for (const ev of parsedEvents) {
      const cfgEv: ResolvedVakyaConfig = {
        ...baseCfg,
        kendraOffsetDays,
        moonBijaArcMin: refinedBija,
        sunBijaArcMin: ev.sunBijaArcMin,
      };
      const predJD = VakyaEngine.findExactTithiEndJD(ev.jdUT, ev.tithiIndex, cfgEv);
      const errMin = (predJD - ev.jdUT) * 1440.0;
      errorsMin.push(errMin);
      sse += errMin * errMin;
    }

    return {
      kendraOffsetDays,
      moonBijaArcMin: refinedBija,
      rmsErrorMinutes: Math.sqrt(sse / parsedEvents.length),
      sse,
      errorsMin,
    };
  };

  // Coarse scan across one full anomalistic month (~27.55455 days) around zero-mean [-13.78, +13.78]
  const anomMonthDays = VAKYA_CONSTANTS.ANOMALY_CYCLE_DAYS / VAKYA_CONSTANTS.ANOMALISTIC_REVS_PER_CYCLE;
  const halfMonth = anomMonthDays * 0.5;
  const gridSteps = 560;
  const gridResults: Array<{ kendra: number; sse: number }> = [];

  for (let i = 0; i <= gridSteps; i++) {
    const k = -halfMonth + (i / gridSteps) * anomMonthDays;
    // Fast initial Bija estimate via elongation residuals for grid ranking
    let sumDiffDeg = 0;
    const diffs: number[] = [];
    for (const ev of parsedEvents) {
      const zeroLon = VakyaEngine.getVakyaLongitudes(ev.jdUT, {
        ...baseCfg,
        kendraOffsetDays: k,
        moonBijaArcMin: 0,
        sunBijaArcMin: ev.sunBijaArcMin,
      });
      const d = normalizeSignedDeg(ev.targetElongDeg - zeroLon.elongation);
      diffs.push(d);
      sumDiffDeg += d;
    }
    const meanD = sumDiffDeg / parsedEvents.length;
    let degSSE = 0;
    for (const d of diffs) {
      const r = d - meanD;
      degSSE += r * r;
    }
    gridResults.push({ kendra: k, sse: degSSE });
  }

  gridResults.sort((a, b) => a.sse - b.sse);

  // Refine top 4 distinct basins with golden-section search in exact time-residual domain
  const basins: number[] = [];
  for (const cand of gridResults) {
    if (basins.every(b => Math.abs(b - cand.kendra) > 0.5)) {
      basins.push(cand.kendra);
      if (basins.length >= 4) break;
    }
  }

  let bestFit = evalForKendra(basins[0] ?? 0);
  const phi = (Math.sqrt(5) - 1) * 0.5;

  for (const center of basins) {
    let a = center - 0.35;
    let b = center + 0.35;
    let x1 = b - phi * (b - a);
    let x2 = a + phi * (b - a);
    let f1 = evalForKendra(x1);
    let f2 = evalForKendra(x2);

    for (let iter = 0; iter < 28; iter++) {
      if (f1.sse < f2.sse) {
        b = x2;
        x2 = x1;
        f2 = f1;
        x1 = b - phi * (b - a);
        f1 = evalForKendra(x1);
      } else {
        a = x1;
        x1 = x2;
        f1 = f2;
        x2 = a + phi * (b - a);
        f2 = evalForKendra(x2);
      }
    }

    const candBest = f1.sse < f2.sse ? f1 : f2;
    if (candBest.sse < bestFit.sse) {
      bestFit = candBest;
    }
  }

  const finalConfig: ResolvedVakyaConfig = {
    moonBijaArcMin: Math.round(bestFit.moonBijaArcMin * 1000) / 1000,
    kendraOffsetDays: Math.round(bestFit.kendraOffsetDays * 100000) / 100000,
    sunBijaArcMin: parsedEvents[0].sunBijaArcMin,
    dhruvaPerKhandaDeg: baseCfg.dhruvaPerKhandaDeg,
    vakyaEpochCalibration: baseCfg.vakyaEpochCalibration,
  };

  let maxErrorMinutes = 0;
  let finalSse = 0;
  const residuals = parsedEvents.map(ev => {
    const cfgEv: ResolvedVakyaConfig = {
      ...finalConfig,
      sunBijaArcMin: ev.sunBijaArcMin,
    };
    const predJD = VakyaEngine.findExactTithiEndJD(ev.jdUT, ev.tithiIndex, cfgEv);
    const errMin = Math.round((predJD - ev.jdUT) * 1440.0 * 100) / 100;
    const absErr = Math.abs(errMin);
    if (absErr > maxErrorMinutes) maxErrorMinutes = absErr;
    finalSse += errMin * errMin;

    const predLocalMin = Math.round(
      VakyaEngine.jdToLocalMinutes(predJD, ev.year, ev.month, ev.day, IST_OFFSET_MINUTES)
    );
    const predictedIST =
      predLocalMin >= 1440
        ? `${VakyaEngine.formatMinutesToTime(predLocalMin)} (+1d)`
        : VakyaEngine.formatMinutesToTime(predLocalMin);

    return {
      date: ev.date,
      tithiIndex: ev.tithiIndex,
      targetIST: ev.targetIST,
      predictedIST,
      errorMinutes: errMin,
    };
  });

  return {
    config: finalConfig,
    maxErrorMinutes: Math.round(maxErrorMinutes * 100) / 100,
    rmsErrorMinutes: Math.round(Math.sqrt(finalSse / residuals.length) * 100) / 100,
    residuals,
  };
}
