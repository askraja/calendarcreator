/**
 * PanchangamRouter — Unified Hybrid Dual-Engine Interface (Vakya + Drik)
 *
 * Strictly enforces the Dual-Engine Split:
 * - VakyaEngine + SriVaishnavaNirnaya (Ritual & Calendar Core):
 *   Sunrise/Sunset (Desantara + Chara + Nazhigai/Vinaadi), Tithi, Nakshatra, Yoga, Karana,
 *   Masa Pirappu / Sankranti (post-sunset Punya Kala rule), Amavasya (Aparahna rule),
 *   Pournami, Ekadashi (96-min Arunodaya Dashami Viddha check), Thirunakshatrams, Shraddha.
 * - DrikEngine (Observational Core):
 *   Solar & Lunar Eclipses (Sparsha/Madhya/Moksha & local visibility),
 *   Guru/Shukra Moudhyam (Combustion), and Navagraha Jatakam planetary positions.
 *
 * Includes `vakyaEpochCalibration` (days) so the Vakya epoch baseline can be fine-tuned
 * deterministically against any published Srirangam Koil Vakya Panchangam reference date.
 */

import {
  DailyPanchangamData,
  DrikEclipseVisibility,
  HoraNature,
  HoraPlanet,
  HoraSlot,
  JatakamPlanetPosition,
  KaranaInfo,
  LocationPreset,
  MoudhyamStatus,
  MuhurthamIntervals,
  NakshatraInfo,
  PlanetaryPositions,
  SunMoonTimes,
  TithiInfo,
  YogaInfo,
} from '../types/panchangam';
import { NAKSHATRAS, RASHIS, RITHUS, SAMVATSARAS, TITHIS, VARAS } from './panchangamData';
import {
  getLocalizedSamvatsara,
  getLocalizedSankalpamMeaning,
  getTransliteratedMantra,
  NAKSHATRAS_LOCALIZED,
  SankalpamElements,
} from './language';
import { SupportedLanguage } from '../context/LanguageContext';
import {
  VAKYA_CONSTANTS,
  VakyaConfig,
  ResolvedVakyaConfig,
  SrirangamReferenceEvent,
  VakyaCalibrationResult,
  VakyaEngine,
  calibrateVakyaToSrirangam,
  resolveVakyaConfig,
} from './vakyaEngine';
import { SriVaishnavaNirnaya } from './vaishnavaNirnaya';
import {
  calculateDrikMoonTimes,
  DrikEngine,
  getTimezoneOffsetMinutes,
} from './drikEngine';
import type { EclipseRecord } from './tarpanamData';

export type { VakyaConfig, ResolvedVakyaConfig, SrirangamReferenceEvent, VakyaCalibrationResult };
export { calibrateVakyaToSrirangam };

export interface VakyaCalibrationConfig extends VakyaConfig {
  /** Optional explicit IANA timezone (e.g. 'Asia/Kolkata'); auto-resolved if omitted */
  timezone?: string;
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

let globalVakyaConfig: ResolvedVakyaConfig = resolveVakyaConfig();

function resolveCoordinatesAndTz(
  dateStr: string,
  latOrLocation: number | LocationPreset,
  lon?: number,
  options?: VakyaCalibrationConfig
): { latitude: number; longitude: number; timezone: string; tzOffsetMinutes: number } {
  if (typeof latOrLocation !== 'number') {
    const tz = options?.timezone || latOrLocation.timezone;
    return {
      latitude: latOrLocation.latitude,
      longitude: latOrLocation.longitude,
      timezone: tz,
      tzOffsetMinutes: getTimezoneOffsetMinutes(dateStr, tz),
    };
  }

  const latitude = isNaN(latOrLocation) ? 10.8623 : latOrLocation; // Fallback Srirangam lat
  const longitude = lon === undefined || isNaN(lon) ? 78.6946 : lon;

  if (options?.timezone) {
    return {
      latitude,
      longitude,
      timezone: options.timezone,
      tzOffsetMinutes: getTimezoneOffsetMinutes(dateStr, options.timezone),
    };
  }

  // Deterministic timezone inference from coordinates when called as getDailyPanchangam(date, lat, lon)
  if (longitude >= 68.0 && longitude <= 97.5 && latitude >= 6.0 && latitude <= 37.5) {
    return {
      latitude,
      longitude,
      timezone: 'Asia/Kolkata',
      tzOffsetMinutes: 330,
    };
  }

  const approxOffsetMin = Math.round(longitude / 15.0) * 60;
  return {
    latitude,
    longitude,
    timezone: `UTC${approxOffsetMin >= 0 ? '+' : ''}${(approxOffsetMin / 60).toFixed(1)}`,
    tzOffsetMinutes: approxOffsetMin,
  };
}

function buildVakyaMuhurtham(dayOfWeekIdx: number, sunriseMin: number, sunsetMin: number): MuhurthamIntervals {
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
      start: VakyaEngine.formatMinutesToTime(sunriseMin + (rahuPart - 1) * part8),
      end: VakyaEngine.formatMinutesToTime(sunriseMin + rahuPart * part8),
    },
    yamaGandam: {
      start: VakyaEngine.formatMinutesToTime(sunriseMin + (yamaPart - 1) * part8),
      end: VakyaEngine.formatMinutesToTime(sunriseMin + yamaPart * part8),
    },
    gulikaKalam: {
      start: VakyaEngine.formatMinutesToTime(sunriseMin + (gulikaPart - 1) * part8),
      end: VakyaEngine.formatMinutesToTime(sunriseMin + gulikaPart * part8),
    },
    abhijitMuhurtham: {
      start: VakyaEngine.formatMinutesToTime(sunriseMin + 7 * part15),
      end: VakyaEngine.formatMinutesToTime(sunriseMin + 8 * part15),
    },
    brahmaMuhurtham: {
      start: VakyaEngine.formatMinutesToTime(sunriseMin - 96),
      end: VakyaEngine.formatMinutesToTime(sunriseMin - 48),
    },
    durmuhurtham: [
      {
        start: VakyaEngine.formatMinutesToTime(
          sunriseMin + (dayOfWeekIdx === 0 ? 14 : dayOfWeekIdx === 1 ? 8 : 10) * part15
        ),
        end: VakyaEngine.formatMinutesToTime(
          sunriseMin + (dayOfWeekIdx === 0 ? 15 : dayOfWeekIdx === 1 ? 9 : 11) * part15
        ),
      },
    ],
  };
}

function buildVakyaHoras(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffsetMinutes: number,
  sunriseMin: number,
  sunsetMin: number,
  dayOfWeekIdx: number,
  vakyaConfig: VakyaConfig
): HoraSlot[] {
  const nextDate = new Date(year, month - 1, day + 1);
  const nextSunTimes = VakyaEngine.calculateVakyaSunTimes(
    nextDate.getFullYear(),
    nextDate.getMonth() + 1,
    nextDate.getDate(),
    lat,
    lon,
    tzOffsetMinutes,
    vakyaConfig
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
      start: VakyaEngine.formatMinutesToTime(startMinutesFromMidnight),
      end: VakyaEngine.formatMinutesToTime(endMinutesFromMidnight),
      startMinutesFromMidnight,
      endMinutesFromMidnight,
    });
  }

  return horas;
}

function getSamvatsaraForVakyaDate(year: number, month: number, day: number, solarMonthIdx: number) {
  const y = isNaN(year) || year <= 0 ? 2026 : year;
  let cycleYear = y - 2026 + 39; // 2026-27 = Parabhava (index 39)
  // Samvatsara advances on Chithirai 1 (Mesha Sankranti, solarMonthIdx === 0)
  if (month < 4 || (month === 4 && solarMonthIdx === 11)) {
    cycleYear -= 1;
  } else if (month <= 3 && day > 0) {
    // Already covered by month < 4
  }
  const idx = ((cycleYear % 60) + 60) % 60;
  const def = SAMVATSARAS[idx] || SAMVATSARAS[0];
  return {
    index: idx,
    nameSanskrit: def.sanskrit,
    nameTamil: def.tamil,
  };
}

/**
 * Unified Dual-Engine Daily Panchangam entry point:
 *   getDailyPanchangam(date, lat, lon, options?)
 * OR
 *   getDailyPanchangam(date, locationPreset, options?)
 *
 * Strictly routes:
 * - Sunrise/Sunset, Tithi, Nakshatra, Yoga, Karana, Masa Pirappu, Amavasya, Pournami,
 *   Ekadashi (96-min Arunodaya Dashami Viddha), Thiruvonam -> VakyaEngine + SriVaishnavaNirnaya
 */
export function getDailyPanchangam(
  date: Date,
  latOrLocation: number | LocationPreset,
  lonOrOptions?: number | VakyaCalibrationConfig,
  maybeOptions?: VakyaCalibrationConfig
): DailyPanchangamData {
  let safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
  if (safeDate.getFullYear() < 100) {
    safeDate = new Date(2000 + safeDate.getFullYear(), safeDate.getMonth(), safeDate.getDate());
  } else if (safeDate.getFullYear() < 1000 || safeDate.getFullYear() > 3000) {
    safeDate = new Date();
  }

  const lon = typeof lonOrOptions === 'number' ? lonOrOptions : undefined;
  const options: VakyaCalibrationConfig | undefined =
    typeof lonOrOptions === 'object' ? lonOrOptions : maybeOptions;

  const activeVakyaConfig: ResolvedVakyaConfig = resolveVakyaConfig({
    ...globalVakyaConfig,
    ...(options || {}),
  });

  const year = safeDate.getFullYear();
  const month = safeDate.getMonth() + 1;
  const day = safeDate.getDate();
  const dayOfWeek = safeDate.getDay();
  const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

  const { latitude, longitude, timezone, tzOffsetMinutes } = resolveCoordinatesAndTz(
    dateStr,
    latOrLocation,
    lon,
    options
  );

  // 1. Vakya Engine: Local Sunrise/Sunset via Desantara (Ujjain) + Chara
  const sunTimes = VakyaEngine.calculateVakyaSunTimes(
    year,
    month,
    day,
    latitude,
    longitude,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const sunriseMin = sunTimes.sunriseMin;
  const sunsetMin = sunTimes.sunsetMin;

  // 2. Vakya Engine: Sunrise Nirayana Positions (Ujjain Ahargana + 248-day Vararuci Chandra Vakya + Bija)
  const sunrisePos = VakyaEngine.getPositionsAtLocalMinutes(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const meta = VakyaEngine.getMeta(sunrisePos);

  // 3. Sri Vaishnava Nirnaya: Solar Month & Masa Pirappu (Post-Sunset Punya Kala Cutoff)
  const resolvedSolar = SriVaishnavaNirnaya.evaluateSolarMonthAndSankranti(
    year,
    month,
    day,
    latitude,
    longitude,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const solarMonth = resolvedSolar.solarMonth;

  // Samvatsara & Ayanam & Rithu aligned to Vakya Solar Month
  const samvatsara = getSamvatsaraForVakyaDate(year, month, day, solarMonth.index);
  const isUttarayana = solarMonth.index >= 9 || solarMonth.index <= 2;
  const ayanam = {
    nameSanskrit: (isUttarayana ? 'Uttarayana' : 'Dakshinayana') as 'Uttarayana' | 'Dakshinayana',
    nameTamil: (isUttarayana ? 'உத்தராயணம்' : 'தக்ஷிணாயணம்') as 'உத்தராயணம்' | 'தக்ஷிணாயணம்',
  };
  const rithuDef = RITHUS.find(r => r.solarMonths.includes(solarMonth.index)) || RITHUS[0];
  const rithu = {
    nameSanskrit: rithuDef.sanskrit,
    nameTamil: rithuDef.tamil,
  };

  // 4. Vakya Engine: Pancha-Anga Transitions + Nazhigai/Vinaadi Conversion
  const tithiTrans = VakyaEngine.findTithiTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const nextTithiDef =
    importTithiSafe(tithiTrans.nextIndex);

  const tithi: TithiInfo = {
    index: sunrisePos.tithiIndex,
    nameSanskrit: meta.tithi.sanskrit,
    nameTamil: meta.tithi.tamil,
    paksha: meta.tithi.paksha,
    pakshaTamil: meta.tithi.paksha === 'Shukla' ? 'சுக்கில பக்ஷம்' : 'கிருஷ்ண பக்ஷம்',
    endTime: tithiTrans.endTimeStr,
    endTimeNazhigai: tithiTrans.endTimeNazhigai,
    isWholeDay: tithiTrans.isWholeDay,
    nextTithiNameSanskrit: nextTithiDef.sanskrit,
    nextTithiNameTamil: nextTithiDef.tamil,
  };

  const nakTrans = VakyaEngine.findNakshatraTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const nextNakDef = importNakshatraSafe(nakTrans.nextIndex);

  const nakshatra: NakshatraInfo = {
    index: sunrisePos.nakshatraIndex,
    nameSanskrit: meta.nakshatra.sanskrit,
    nameTamil: meta.nakshatra.tamil,
    pada: sunrisePos.nakshatraPada,
    endTime: nakTrans.endTimeStr,
    endTimeNazhigai: nakTrans.endTimeNazhigai,
    isWholeDay: nakTrans.isWholeDay,
    nextNakshatraNameSanskrit: nextNakDef.sanskrit,
    nextNakshatraNameTamil: nextNakDef.tamil,
    rulingDeity: meta.nakshatra.deity,
  };

  const yogaTrans = VakyaEngine.findYogaTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const yoga: YogaInfo = {
    index: sunrisePos.yogaIndex,
    nameSanskrit: meta.yoga.sanskrit,
    nameTamil: meta.yoga.tamil,
    endTime: yogaTrans.endTimeStr,
    endTimeNazhigai: yogaTrans.endTimeNazhigai,
  };

  const karanaTrans = VakyaEngine.findKaranaTransition(
    year,
    month,
    day,
    sunriseMin,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const karana: KaranaInfo = {
    index: meta.karana.index,
    nameSanskrit: meta.karana.def.sanskrit,
    nameTamil: meta.karana.def.tamil,
    endTime: karanaTrans.endTimeStr,
    endTimeNazhigai: karanaTrans.endTimeNazhigai,
  };

  // 5. Observational Moonrise/Moonset from Drik horizon offset + Vakya Sun times
  const moonTimes = calculateDrikMoonTimes(year, month, day, latitude, longitude, tzOffsetMinutes);
  const times: SunMoonTimes = {
    sunrise: VakyaEngine.formatMinutesToTime(sunriseMin),
    sunset: VakyaEngine.formatMinutesToTime(sunsetMin),
    sunriseNazhigai: sunTimes.sunriseNazhigai,
    sunsetNazhigai: sunTimes.sunsetNazhigai,
    dayLengthNazhigai: sunTimes.dayLengthNazhigai,
    solarNoon: VakyaEngine.formatMinutesToTime(sunTimes.solarNoonMin),
    moonrise: moonTimes.moonrise,
    moonset: moonTimes.moonset,
    dayLengthMinutes: sunTimes.dayLengthMinutes,
    desantaraMinutes: Math.round(sunTimes.desantaraMinutes * 100) / 100,
    charaMinutes: Math.round(sunTimes.charaMinutes * 100) / 100,
  };

  const muhurtham = buildVakyaMuhurtham(dayOfWeek, sunriseMin, sunsetMin);
  const horas = buildVakyaHoras(
    year,
    month,
    day,
    latitude,
    longitude,
    tzOffsetMinutes,
    sunriseMin,
    sunsetMin,
    dayOfWeek,
    activeVakyaConfig
  );

  // Vakya Sun & Moon Rashi / Degrees at Sunrise
  const sunRashiIdx = sunrisePos.solarRashiIndex;
  const moonRashiIdx = Math.floor(sunrisePos.moonTrueNirayana / 30.0) % 12;
  const positionsResult: PlanetaryPositions = {
    sunSiderealLon: sunrisePos.sunTrueNirayana,
    sunRashiIndex: sunRashiIdx,
    sunRashiNameSanskrit: RASHIS[sunRashiIdx].sanskrit,
    sunRashiNameTamil: RASHIS[sunRashiIdx].tamil,
    sunDegreesInRashi: sunrisePos.sunTrueNirayana % 30.0,
    moonSiderealLon: sunrisePos.moonTrueNirayana,
    moonRashiIndex: moonRashiIdx,
    moonRashiNameSanskrit: RASHIS[moonRashiIdx].sanskrit,
    moonRashiNameTamil: RASHIS[moonRashiIdx].tamil,
    moonDegreesInRashi: sunrisePos.moonTrueNirayana % 30.0,
    ayanamsa: 0, // Vakya works directly in pure Nirayana without modern precession/nutation
  };

  // 6. Sri Vaishnava Nirnaya Observance Flags
  const ekadashiNirnaya = SriVaishnavaNirnaya.evaluateEkadashi(
    year,
    month,
    day,
    latitude,
    longitude,
    tzOffsetMinutes,
    activeVakyaConfig
  );
  const amavasyaNirnaya = SriVaishnavaNirnaya.evaluateAmavasyaTarpanam(
    year,
    month,
    day,
    latitude,
    longitude,
    tzOffsetMinutes,
    activeVakyaConfig
  );

  const isEkadashi = ekadashiNirnaya.isVaishnavaEkadashi;
  const isAmavasya = amavasyaNirnaya.isAmavasyaTarpanamDay || sunrisePos.tithiIndex === 30;
  const isPurnima = sunrisePos.tithiIndex === 15;
  const isSankranti = resolvedSolar.isMasaPirappuDay;
  const isThiruvonam = sunrisePos.nakshatraIndex === 22;

  const specialObservances: string[] = [];
  if (isEkadashi) {
    const pakshaLabel =
      ekadashiNirnaya.ekadashiPaksha || meta.tithi.paksha;
    const baseName =
      pakshaLabel === 'Shukla'
        ? 'Sri Vaishnava Shukla Ekadashi (Suddha / Harivasara)'
        : 'Sri Vaishnava Krishna Ekadashi (Suddha / Fasting)';
    specialObservances.push(
      ekadashiNirnaya.status === 'vaishnava_viddha_next_day'
        ? `${baseName} • Arunodaya Dashami-Viddha Corrected`
        : baseName
    );
  }
  if (amavasyaNirnaya.isAmavasyaTarpanamDay) {
    specialObservances.push(
      amavasyaNirnaya.status === 'aparahna_vyapini'
        ? 'Amavasya Pitru Tarpanam (Aparahna Kala Vyapini)'
        : 'Amavasya Pitru Tarpanam (Suryodaya)'
    );
  } else if (isAmavasya) {
    specialObservances.push('Amavasya Tithi (Tarpanam follows Aparahna Kala precedence)');
  }
  if (isPurnima) specialObservances.push('Purnima (Sri Satyanarayana Puja)');
  if (isThiruvonam) specialObservances.push('Thiruvonam (Shravanam - Swami Desikan / Oppiliappan)');
  if (isSankranti) {
    specialObservances.push(`${solarMonth.nameTamil} மாதப் பிறப்பு (Maasa Pirappu Tarpanam • ${resolvedSolar.punyaKalaWindow || 'Punya Kala'})`);
  }

  // 7. Sankalpam Text Synthesis (from Vakya Tithi/Nakshatra/Solar Month)
  const sankalpamSamvatsara = samvatsara.nameSanskrit;
  const sankalpamAyanam = ayanam.nameSanskrit;
  const sankalpamRithu = rithuDef.sankalpamTerm;
  const sankalpamMaasam = RASHIS[solarMonth.index].sanskrit.split(' ')[0];
  const sankalpamPaksham = tithi.paksha;
  const sankalpamTithi = meta.tithi.sankalpamSuffix;

  const vasaraNames = ['Bhanu', 'Indu', 'Bhauma', 'Saumya', 'Guru', 'Bhrigu', 'Sthira'];
  const vasaraDevanagari = ['भानु', 'इन्दु', 'भौम', 'सौम्य', 'गुरु', 'भृगु', 'स्थिर'];
  const sankalpamVasara = vasaraNames[dayOfWeek % 7];
  const sankalpamVasaraDeva = vasaraDevanagari[dayOfWeek % 7];

  const sankalpamNakshatra = meta.nakshatra.sanskrit;
  const sankalpamNakshatraDeva = NAKSHATRAS_LOCALIZED[sunrisePos.nakshatraIndex]?.sa || meta.nakshatra.sanskrit;

  const tithiDevaMap: Record<number, string> = {
    1: 'प्रथमायाम्', 2: 'द्वितीयायाम्', 3: 'तृतीयायाम्', 4: 'चतुर्थ्याम्', 5: 'पञ्चम्याम्',
    6: 'षष्ठ्याम्', 7: 'सप्तम्याम्', 8: 'अष्टम्याम्', 9: 'नवम्याम्', 10: 'दशम्याम्',
    11: 'एकादश्याम्', 12: 'द्वादश्याम्', 13: 'त्रयोदश्याम्', 14: 'चतुर्दश्याम्', 15: 'पौर्णमास्याम्',
    16: 'प्रथमायाम्', 17: 'द्वितीयायाम्', 18: 'तृतीयायाम्', 19: 'चतुर्थ्याम्', 20: 'पञ्चम्याम्',
    21: 'षष्ठ्याम्', 22: 'सप्तम्याम्', 23: 'अष्टम्याम्', 24: 'नवम्याम्', 25: 'दशम्याम्',
    26: 'एकादश्याम्', 27: 'द्वादश्याम्', 28: 'त्रयोदश्याम्', 29: 'चतुर्दश्याम्', 30: 'अमावास्यायाम्',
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
    5: 'शिशिर ऋतौ',
  };
  const rithuDeva = rithuDevaMap[rithuDef.index] || 'वसन्त ऋतौ';
  const maasaDevaMap: Record<number, string> = {
    0: 'मेष मासे', 1: 'वृषभ मासे', 2: 'मिथुन मासे', 3: 'कर्कट मासे',
    4: 'सिंह मासे', 5: 'कन्या मासे', 6: 'तुला मासे', 7: 'वृश्चिक मासे',
    8: 'धनुर् मासे', 9: 'मकर मासे', 10: 'कुम्भ मासे', 11: 'मीन मासे',
  };
  const maasaDeva = maasaDevaMap[solarMonth.index] || `${sankalpamMaasam} मासे`;

  const sanskritText = `${samvatsaraDeva} नाम संवत्सरे, ${
    ayanam.nameSanskrit === 'Uttarayana' ? 'उत्तरायणे' : 'दक्षिणायने'
  }, ${rithuDeva}, ${maasaDeva}, ${
    tithi.paksha === 'Shukla' ? 'शुक्ल' : 'कृष्ण'
  } पक्षे, ${sankalpamTithiDeva}, शुभतिथौ, ${sankalpamVasaraDeva} वासरे, ${sankalpamNakshatraDeva} नक्षत्र-युक्तायां, श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं-गुण-विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्री भगवदाज्ञया श्रीमन्नारायण प्रीत्यर्थम्।`;
  const transliteration = `${sankalpamSamvatsara} nāma saṁvatsarE, ${ayanamTerm}, ${sankalpamRithu} ṛthau, ${sankalpamMaasam} maasE, ${sankalpamPaksham} pakshE, ${sankalpamTithi}, śubha-thithau, ${sankalpamVasara} vāsarE, ${sankalpamNakshatra} nakṣatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham.`;
  const isUttara = ayanam.nameSanskrit === 'Uttarayana';
  const tamilMeaning = `${samvatsara.nameTamil} என்னும் பெயர் கொண்ட புண்ணிய வருடத்தில், ${
    isUttara ? 'உத்தராயண புண்ணிய காலத்தில்' : 'தக்ஷிணாயண புண்ணிய காலத்தில்'
  }, ${rithu.nameTamil} பருவத்தில், ${solarMonth.nameTamil} மாதத்தில், ${
    tithi.pakshaTamil
  }த்தில், புண்ணியமிக்க ${tithi.nameTamil} திதியாகிய இந்நாளில், ${sankalpamVasara} வாசரே, ${
    nakshatra.nameTamil
  } நக்ஷத்திரமும் கூடியுள்ள இந்த சுபவேளையில், மங்களகரமான ஸ்ரீ விஷ்ணு யோகம், விஷ்ணு கரணம், சுப யோகம் மற்றும் சுப கரணங்கள் பொருந்தியதும், இத்தகைய திவ்ய கல்யாண குண விசேஷங்கள் அனைத்தும் ஒருங்கே அமையப்பெற்ற இந்த மகா புண்ணிய சுப திதியில், எம்பெருமான் ஸ்ரீமந் நாராயணனின் திவ்ய திருவுள்ளப்படி (ஆணைப்படி), அந்த பரம புருஷனின் பரிபூரண பிரீதிக்காகவும் திருவுள்ள உகப்புக்காகவும் அடியேனால் சமர்ப்பிக்கப்படும் பிரார்த்தனை...`;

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
    nakshatraIndex: sunrisePos.nakshatraIndex,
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
    timezone,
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
    sunriseHora: horas[0],
    horas,
    specialObservances,
    isEkadashi,
    isAmavasya,
    isPurnima,
    isSankranti,
    isThiruvonam,
    engineMetadata: {
      architecture: 'Hybrid (Vakya + Drik)',
      ritualCoreEngine: 'Vakya (Surya Siddhanta / Vararuci)',
      observationalCoreEngine: 'Drik Ganitha',
      vakyaEpochCalibrationDays: activeVakyaConfig.vakyaEpochCalibration,
      chandraVakyaCycleDay: sunrisePos.chandraVakyaCycleDay,
      kaliAharganaUjjain: Math.round(sunrisePos.kaliAhargana * 10000) / 10000,
      vakyaConfig: {
        moonBijaArcMin: activeVakyaConfig.moonBijaArcMin,
        kendraOffsetDays: activeVakyaConfig.kendraOffsetDays,
        sunBijaArcMin: activeVakyaConfig.sunBijaArcMin,
        dhruvaPerKhandaDeg: activeVakyaConfig.dhruvaPerKhandaDeg,
      },
      diagnostics: {
        rawVakyaMoonLon: Math.round(sunrisePos.rawVakyaMoonLon * 100000) / 100000,
        rawVakyaSunLon: Math.round(sunrisePos.rawVakyaSunLon * 100000) / 100000,
        bhujantaraAppliedArcMin: Math.round(sunrisePos.bhujantaraAppliedArcMin * 10000) / 10000,
        elongationDeg: Math.round(sunrisePos.elongation * 100000) / 100000,
        exactTithiEndIST: tithiTrans.exactTithiEndIST,
      },
      nirnaya: {
        ekadashiStatus: ekadashiNirnaya.status,
        dashamiViddhaInArunodaya: ekadashiNirnaya.dashamiViddhaInArunodaya,
        arunodayaWindow: ekadashiNirnaya.arunodayaWindow,
        amavasyaAparahnaStatus: amavasyaNirnaya.status,
        isAmavasyaTarpanamDay: amavasyaNirnaya.isAmavasyaTarpanamDay,
        sankrantiRuleApplied: resolvedSolar.sankrantiRuleApplied,
        punyaKalaWindow: resolvedSolar.punyaKalaWindow,
      },
    },
    sankalpamText: {
      sanskrit: sanskritText,
      transliteration,
      tamilMeaning,
      meanings,
      mantraByLanguage,
      ttsRecitation,
    },
  };
}

function importTithiSafe(idx: number) {
  return TITHIS[(Math.min(30, Math.max(1, idx)) - 1)] || TITHIS[0];
}
function importNakshatraSafe(idx: number) {
  return NAKSHATRAS[(Math.min(27, Math.max(1, idx)) - 1)] || NAKSHATRAS[0];
}

/**
 * PanchangamRouter Singleton — Unified interface routing Vakya and Drik workloads.
 */
export const PanchangamRouter = {
  /** Configure default Vakya Bija & Kendra calibration parameters */
  setVakyaConfig(config: VakyaConfig): void {
    globalVakyaConfig = resolveVakyaConfig({ ...globalVakyaConfig, ...config });
  },

  /** Read active default VakyaConfig */
  getVakyaConfig(): ResolvedVakyaConfig {
    return { ...globalVakyaConfig };
  },

  /** Legacy helper: Configure Vakya epoch calibration offset (in days) */
  setVakyaEpochCalibration(days: number): void {
    globalVakyaConfig = resolveVakyaConfig({
      ...globalVakyaConfig,
      vakyaEpochCalibration: isNaN(days) ? 0 : days,
    });
  },

  /** Legacy helper: Read active Vakya epoch calibration offset (in days) */
  getVakyaEpochCalibration(): number {
    return globalVakyaConfig.vakyaEpochCalibration;
  },

  /**
   * Automatically solve for `(moonBijaArcMin, kendraOffsetDays)` given 2+ Srirangam Panchangam
   * tithi end timestamps in IST, optionally applying the calibrated config globally.
   */
  calibrateVakyaToSrirangam(
    referenceEvents: SrirangamReferenceEvent[],
    applyGlobally = true
  ): VakyaCalibrationResult {
    const result = calibrateVakyaToSrirangam(referenceEvents, globalVakyaConfig);
    if (applyGlobally) {
      globalVakyaConfig = { ...result.config };
    }
    return result;
  },

  /**
   * Primary unified interface: getDailyPanchangam(date, lat, lon, options?)
   * Routes daily angas & observances strictly to VakyaEngine + SriVaishnavaNirnaya.
   */
  getDailyPanchangam,

  /** Route observational Solar & Lunar Eclipses (Sparsha/Madhya/Moksha & local visibility) to DrikEngine */
  getEclipses(
    year: number,
    location?: LocationPreset
  ): (EclipseRecord & { visibility?: DrikEclipseVisibility })[] {
    return DrikEngine.computeDynamicEclipsesForYear(year, location);
  },

  /** Route Guru & Shukra Moudhyam (Combustion) checks strictly to DrikEngine */
  getCombustionStatus(date: Date, timezone = 'Asia/Kolkata'): MoudhyamStatus {
    return DrikEngine.getCombustionStatus(date, timezone);
  },

  /** Route annual Guru & Shukra Moudhyam windows strictly to DrikEngine */
  getMoudhyamPeriodsForYear(year: number, timezone = 'Asia/Kolkata') {
    return DrikEngine.getMoudhyamPeriodsForYear(year, timezone);
  },

  /** Route Navagraha planetary positions for Jatakam / horoscopes strictly to DrikEngine */
  getJatakamPositions(
    date: Date,
    latOrLocation: number | LocationPreset,
    lon?: number,
    timezone?: string
  ): JatakamPlanetPosition[] {
    const lat = typeof latOrLocation === 'number' ? latOrLocation : latOrLocation.latitude;
    const resolvedLon = typeof latOrLocation === 'number' ? (lon ?? 78.6946) : latOrLocation.longitude;
    const resolvedTz =
      typeof latOrLocation === 'number' ? timezone : latOrLocation.timezone;
    return DrikEngine.getJatakamPositions(date, lat, resolvedLon, resolvedTz);
  },
};
