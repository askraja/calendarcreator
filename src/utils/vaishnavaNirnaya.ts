/**
 * SriVaishnavaNirnaya — Vaidyanatha Dikshitiyam / Ahobila Matham / Srirangam Sampradaya Rules
 *
 * Applies Sri Vaishnava Dharma Shastra observance decision rules strictly on top of VakyaEngine:
 * 1. Ekadashi: Strict Dashami Viddha check over the 96-minute pre-sunrise Arunodaya window.
 *    Ekadashi is NEVER observed when Dashami touches Arunodaya; observance shifts to the next civil day.
 * 2. Amavasya Tarpanam: Prioritizes the civil day where Amavasya prevails during Aparahna Kala
 *    (3/5 to 4/5 of Vakya daytime) or Sunrise fallback.
 * 3. Sankranti / Masa Pirappu: Applies standard Tamil/Srirangam Punya Kala rules — any solar ingress
 *    occurring after local Vakya Sunset defers Masa Pirappu and Solar Month Day 1 to the next sunrise.
 */

import { SolarMonthInfo, SriVaishnavaNirnayaInfo } from '../types/panchangam';
import { SOLAR_MONTHS } from './panchangamData';
import { VAKYA_CONSTANTS, VakyaConfig, VakyaEngine } from './vakyaEngine';

export interface ResolvedSolarMonthState {
  solarMonth: SolarMonthInfo;
  isMasaPirappuDay: boolean;
  sankrantiRuleApplied: string;
  punyaKalaWindow?: string;
}

const ARUNODAYA_MINUTES = 96; // 4 Ghatikas = 96 minutes pre-sunrise

export class SriVaishnavaNirnaya {
  /**
   * Shift (year, month, day) by deltaDays deterministically using UTC calendar arithmetic.
   */
  private static shiftYMD(year: number, month: number, day: number, deltaDays: number) {
    const dt = new Date(Date.UTC(year, month - 1, day + deltaDays, 12, 0, 0));
    return {
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      day: dt.getUTCDate(),
    };
  }

  /**
   * Helper: Evaluate single civil day's Vakya Sunrise/Sunset & Arunodaya state.
   */
  private static getDayEkadashiSnapshot(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaConfigOrCalib: number | VakyaConfig
  ) {
    const sunTimes = VakyaEngine.calculateVakyaSunTimes(
      year,
      month,
      day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const sunriseMin = sunTimes.sunriseMin;
    const arunodayaStartMin = sunriseMin - ARUNODAYA_MINUTES;

    // Sample Arunodaya window [sunriseMin - 96, sunriseMin) at 4 points + sunrise
    const sampleOffsets = [arunodayaStartMin, arunodayaStartMin + 32, arunodayaStartMin + 64, sunriseMin - 1];
    let dashamiViddha = false;
    let firstTithiInArunodaya = 1;

    sampleOffsets.forEach((m, idx) => {
      const pos = VakyaEngine.getPositionsAtLocalMinutes(
        year,
        month,
        day,
        m,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );
      if (idx === 0) firstTithiInArunodaya = pos.tithiIndex;
      if (pos.tithiIndex === 10 || pos.tithiIndex === 25) {
        dashamiViddha = true;
      }
    });

    const sunrisePos = VakyaEngine.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunriseMin,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );

    const arunodayaWindow = `${VakyaEngine.formatMinutesToTime(arunodayaStartMin)} – ${VakyaEngine.formatMinutesToTime(
      sunriseMin
    )} (96 mins)`;

    return {
      sunriseMin,
      sunriseTithi: sunrisePos.tithiIndex,
      firstTithiInArunodaya,
      dashamiViddha,
      arunodayaWindow,
    };
  }

  /**
   * Enforce strict Sri Vaishnava Dashami Viddha (Arunodaya / 96-minute pre-sunrise purity check)
   * on Ekadashi observance.
   */
  static evaluateEkadashi(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaConfigOrCalib: number | VakyaConfig = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): {
    isVaishnavaEkadashi: boolean;
    status: SriVaishnavaNirnayaInfo['ekadashiStatus'];
    dashamiViddhaInArunodaya: boolean;
    arunodayaWindow: string;
    ekadashiPaksha?: 'Shukla' | 'Krishna';
  } {
    const prev = this.shiftYMD(year, month, day, -1);
    const todaySnap = this.getDayEkadashiSnapshot(
      year,
      month,
      day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const prevSnap = this.getDayEkadashiSnapshot(
      prev.year,
      prev.month,
      prev.day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );

    const todayIsSunriseEkadashi = todaySnap.sunriseTithi === 11 || todaySnap.sunriseTithi === 26;
    const prevIsSunriseEkadashi = prevSnap.sunriseTithi === 11 || prevSnap.sunriseTithi === 26;

    // 1. If Dashami touches Arunodaya on today when Sunrise is Ekadashi (11/26):
    //    Day is Dashami-Viddha and strictly REJECTED under Vaidyanatha Dikshitiyam / Ahobila Mutt rules.
    if (todayIsSunriseEkadashi && todaySnap.dashamiViddha) {
      return {
        isVaishnavaEkadashi: false,
        status: 'dashami_viddha_rejected',
        dashamiViddhaInArunodaya: true,
        arunodayaWindow: todaySnap.arunodayaWindow,
      };
    }

    // 2. If yesterday had Sunrise Ekadashi (11/26) that was REJECTED due to Dashami Viddha in Arunodaya,
    //    then TODAY is observed as Vaishnava Ekadashi (Dvadashi-mixed / Suddha).
    if (prevIsSunriseEkadashi && prevSnap.dashamiViddha) {
      return {
        isVaishnavaEkadashi: true,
        status: 'vaishnava_viddha_next_day',
        dashamiViddhaInArunodaya: false,
        arunodayaWindow: todaySnap.arunodayaWindow,
        ekadashiPaksha: prevSnap.sunriseTithi === 11 ? 'Shukla' : 'Krishna',
      };
    }

    // 3. Pure Kshaya Ekadashi: yesterday sunrise was Dashami (10/25) and today sunrise jumped to Dvadashi (12/27)
    //    Because yesterday had Dashami at Arunodaya, Sri Vaishnavas observe TODAY (Dvadashi-mixed).
    if (
      (prevSnap.sunriseTithi === 10 && todaySnap.sunriseTithi === 12) ||
      (prevSnap.sunriseTithi === 25 && todaySnap.sunriseTithi === 27)
    ) {
      return {
        isVaishnavaEkadashi: true,
        status: 'vaishnava_viddha_next_day',
        dashamiViddhaInArunodaya: false,
        arunodayaWindow: todaySnap.arunodayaWindow,
        ekadashiPaksha: todaySnap.sunriseTithi === 12 ? 'Shukla' : 'Krishna',
      };
    }

    // 4. Standard Suddha Ekadashi: Sunrise is Ekadashi (11/26) and Arunodaya is completely free of Dashami
    if (todayIsSunriseEkadashi && !todaySnap.dashamiViddha) {
      // Ensure we didn't already observe the same Ekadashi yesterday
      const prevWasSamePakshaSuddha =
        prevSnap.sunriseTithi === todaySnap.sunriseTithi && !prevSnap.dashamiViddha;
      if (!prevWasSamePakshaSuddha) {
        return {
          isVaishnavaEkadashi: true,
          status: 'vaishnava_suddha',
          dashamiViddhaInArunodaya: false,
          arunodayaWindow: todaySnap.arunodayaWindow,
          ekadashiPaksha: todaySnap.sunriseTithi === 11 ? 'Shukla' : 'Krishna',
        };
      }
    }

    return {
      isVaishnavaEkadashi: false,
      status: 'none',
      dashamiViddhaInArunodaya: todaySnap.dashamiViddha,
      arunodayaWindow: todaySnap.arunodayaWindow,
    };
  }

  /**
   * Compute Amavasya (tithi 30) minutes overlapping Aparahna Kala (3/5 to 4/5 of Vakya daytime)
   * and Sunrise prevalence for Sri Vaishnava Amavasya Tarpanam selection.
   */
  private static getAmavasyaCoverageForDay(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaConfigOrCalib: number | VakyaConfig
  ) {
    const sunTimes = VakyaEngine.calculateVakyaSunTimes(
      year,
      month,
      day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const dayLength = sunTimes.dayLengthMinutes;
    const aparahnaStart = sunTimes.sunriseMin + 0.6 * dayLength;
    const aparahnaEnd = sunTimes.sunriseMin + 0.8 * dayLength;

    let aparahnaOverlapMin = 0;
    for (let m = aparahnaStart; m <= aparahnaEnd; m += 2) {
      const pos = VakyaEngine.getPositionsAtLocalMinutes(
        year,
        month,
        day,
        m,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );
      if (pos.tithiIndex === 30) {
        aparahnaOverlapMin += 2;
      }
    }

    const sunrisePos = VakyaEngine.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunTimes.sunriseMin,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const afternoonMidPos = VakyaEngine.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunTimes.sunriseMin + 0.7 * dayLength,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );

    return {
      aparahnaOverlapMin,
      isAtSunrise: sunrisePos.tithiIndex === 30,
      isAtAparahnaMid: afternoonMidPos.tithiIndex === 30,
    };
  }

  /**
   * Sri Vaishnava Amavasya Tarpanam rule:
   * Prioritize the civil day where Amavasya prevails at Aparahna Kala (or Sunrise fallback).
   */
  static evaluateAmavasyaTarpanam(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaConfigOrCalib: number | VakyaConfig = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): {
    isAmavasyaTarpanamDay: boolean;
    status: SriVaishnavaNirnayaInfo['amavasyaAparahnaStatus'];
    aparahnaOverlapMin: number;
  } {
    const prev = this.shiftYMD(year, month, day, -1);
    const next = this.shiftYMD(year, month, day, +1);

    const covToday = this.getAmavasyaCoverageForDay(
      year,
      month,
      day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const covPrev = this.getAmavasyaCoverageForDay(
      prev.year,
      prev.month,
      prev.day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const covNext = this.getAmavasyaCoverageForDay(
      next.year,
      next.month,
      next.day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );

    if (covToday.aparahnaOverlapMin === 0 && !covToday.isAtSunrise) {
      return { isAmavasyaTarpanamDay: false, status: 'none', aparahnaOverlapMin: 0 };
    }

    // If Amavasya touches Aparahna Kala on today, select today iff today has >= Aparahna coverage than adjacent days
    if (covToday.aparahnaOverlapMin > 0) {
      const winsAparahna =
        covToday.aparahnaOverlapMin >= covPrev.aparahnaOverlapMin &&
        covToday.aparahnaOverlapMin > covNext.aparahnaOverlapMin;
      const tieWithNextWonByToday =
        covToday.aparahnaOverlapMin === covNext.aparahnaOverlapMin && covToday.isAtSunrise;
      const isWinner = winsAparahna || tieWithNextWonByToday || (covToday.aparahnaOverlapMin > covPrev.aparahnaOverlapMin && covToday.aparahnaOverlapMin >= covNext.aparahnaOverlapMin);

      if (isWinner) {
        return {
          isAmavasyaTarpanamDay: true,
          status: 'aparahna_vyapini',
          aparahnaOverlapMin: covToday.aparahnaOverlapMin,
        };
      }
      return { isAmavasyaTarpanamDay: false, status: 'none', aparahnaOverlapMin: covToday.aparahnaOverlapMin };
    }

    // Sunrise fallback only if neither adjacent day had any Aparahna overlap
    if (covToday.isAtSunrise && covPrev.aparahnaOverlapMin === 0 && covNext.aparahnaOverlapMin === 0) {
      return {
        isAmavasyaTarpanamDay: true,
        status: 'sunrise_only',
        aparahnaOverlapMin: 0,
      };
    }

    return { isAmavasyaTarpanamDay: false, status: 'none', aparahnaOverlapMin: 0 };
  }

  /**
   * Tamil / Srirangam Sankranti & Masa Pirappu Rule:
   * - Find exact Vakya solar ingress (30° crossing).
   * - If Sankramanam occurs AFTER local Vakya Sunset, the Tamil Solar Month Day 1
   *   (Masa Pirappu) and Punya Kala roll over to the following civil day at Sunrise.
   * - Derives sequential civil Tamil solar day (1..32) cleanly matching Srirangam calendar conventions.
   */
  static evaluateSolarMonthAndSankranti(
    year: number,
    month: number,
    day: number,
    lat: number,
    lon: number,
    tzOffsetMinutes: number,
    vakyaConfigOrCalib: number | VakyaConfig = VAKYA_CONSTANTS.DEFAULT_EPOCH_CALIBRATION_DAYS
  ): ResolvedSolarMonthState {
    // Walk backwards up to 35 days to locate the exact civil day that became Day 1 of the current month
    // under the strict Tamil/Srirangam post-sunset Punya Kala rollover rule.
    const isDayEffectiveMasaPirappu = (y: number, m: number, d: number) => {
      const sunTimesToday = VakyaEngine.calculateVakyaSunTimes(
        y,
        m,
        d,
        lat,
        lon,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );
      const sankToday = VakyaEngine.findSankrantiOnCivilDay(
        y,
        m,
        d,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );

      // 1. Pre-sunset or daytime ingress on civil day D -> Masa Pirappu is Day D
      if (sankToday.occurs && sankToday.ingressLocalMin <= sunTimesToday.sunsetMin) {
        return {
          isMasaPirappu: true,
          rashiIndex: sankToday.enteredRashiIndex,
          ingressTimeStr: sankToday.ingressTimeStr,
          rule:
            sankToday.ingressLocalMin < sunTimesToday.sunriseMin
              ? `Pre-sunrise Vakya Sankramanam (${sankToday.ingressTimeStr}) — Morning Punya Kala (16 Ghatikas from Sunrise)`
              : `Daytime Vakya Sankramanam (${sankToday.ingressTimeStr}) — Observed today per Srirangam Punya Kala`,
          punyaKalaWindow: `${VakyaEngine.formatMinutesToTime(
            sunTimesToday.sunriseMin
          )} – ${VakyaEngine.formatMinutesToTime(sunTimesToday.sunriseMin + 384)} (16 Ghatikas)`,
        };
      }

      // 2. Post-sunset ingress on Day D-1 -> rolls Masa Pirappu over to Day D
      const prev = this.shiftYMD(y, m, d, -1);
      const sunTimesPrev = VakyaEngine.calculateVakyaSunTimes(
        prev.year,
        prev.month,
        prev.day,
        lat,
        lon,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );
      const sankPrev = VakyaEngine.findSankrantiOnCivilDay(
        prev.year,
        prev.month,
        prev.day,
        tzOffsetMinutes,
        vakyaConfigOrCalib
      );
      if (sankPrev.occurs && sankPrev.ingressLocalMin > sunTimesPrev.sunsetMin) {
        return {
          isMasaPirappu: true,
          rashiIndex: sankPrev.enteredRashiIndex,
          ingressTimeStr: `${sankPrev.ingressTimeStr} (Prev Night)`,
          rule: `Post-Sunset Rollover Rule: Sankramanam occurred after sunset (${sankPrev.ingressTimeStr} prev eve), deferring Masa Pirappu & Punya Kala to today's Sunrise`,
          punyaKalaWindow: `${VakyaEngine.formatMinutesToTime(
            sunTimesToday.sunriseMin
          )} – ${VakyaEngine.formatMinutesToTime(sunTimesToday.sunriseMin + 384)} (Morning 16 Ghatikas)`,
        };
      }

      return {
        isMasaPirappu: false,
        rashiIndex: -1,
        ingressTimeStr: '',
        rule: 'Standard Solar Day',
      };
    };

    const todayCheck = isDayEffectiveMasaPirappu(year, month, day);
    if (todayCheck.isMasaPirappu) {
      const def = SOLAR_MONTHS[todayCheck.rashiIndex] || SOLAR_MONTHS[0];
      return {
        solarMonth: {
          index: todayCheck.rashiIndex,
          nameSanskrit: def.sanskrit,
          nameTamil: def.tamil,
          shortTamil: def.shortTamil,
          dayOfMonth: 1,
          solarSignName: def.rashiSanskrit,
          sankrantiTimeStr: todayCheck.ingressTimeStr,
          sankrantiPunyaKalaRule: todayCheck.rule,
        },
        isMasaPirappuDay: true,
        sankrantiRuleApplied: todayCheck.rule,
        punyaKalaWindow: todayCheck.punyaKalaWindow,
      };
    }

    // Walk back up to 34 days to find Day 1
    for (let offset = 1; offset <= 34; offset++) {
      const candidate = this.shiftYMD(year, month, day, -offset);
      const check = isDayEffectiveMasaPirappu(candidate.year, candidate.month, candidate.day);
      if (check.isMasaPirappu) {
        const def = SOLAR_MONTHS[check.rashiIndex] || SOLAR_MONTHS[0];
        return {
          solarMonth: {
            index: check.rashiIndex,
            nameSanskrit: def.sanskrit,
            nameTamil: def.tamil,
            shortTamil: def.shortTamil,
            dayOfMonth: 1 + offset,
            solarSignName: def.rashiSanskrit,
          },
          isMasaPirappuDay: false,
          sankrantiRuleApplied: 'Standard Solar Day',
        };
      }
    }

    // Fallback (should not happen)
    const sunTimes = VakyaEngine.calculateVakyaSunTimes(
      year,
      month,
      day,
      lat,
      lon,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const pos = VakyaEngine.getPositionsAtLocalMinutes(
      year,
      month,
      day,
      sunTimes.sunriseMin,
      tzOffsetMinutes,
      vakyaConfigOrCalib
    );
    const rashiIdx = pos.solarRashiIndex;
    const def = SOLAR_MONTHS[rashiIdx] || SOLAR_MONTHS[0];
    return {
      solarMonth: {
        index: rashiIdx,
        nameSanskrit: def.sanskrit,
        nameTamil: def.tamil,
        shortTamil: def.shortTamil,
        dayOfMonth: Math.floor(pos.sunTrueNirayana % 30.0) + 1,
        solarSignName: def.rashiSanskrit,
      },
      isMasaPirappuDay: false,
      sankrantiRuleApplied: 'Fallback',
    };
  }
}
