import {
  ChandraSegment,
  DayTimelineData,
  LocationPreset,
  TaraQuality,
  TaraSegment,
  TimelineInterval
} from '../types/panchangam';
import { NAKSHATRAS, RASHIS } from './panchangamData';
import {
  calculateDailyPanchangam,
  findNakshatraEndTime,
  getSiderealPositions,
  getTimezoneOffsetMinutes,
  toJulianDate
} from './astronomy';

export interface TaraDefinition {
  number: number;
  sanskrit: string;
  tamil: string;
  quality: TaraQuality;
}

export const TARA_DEFINITIONS: TaraDefinition[] = [
  { number: 1, sanskrit: 'Janma', tamil: 'ஜன்ம தாரை', quality: 'bad' },
  { number: 2, sanskrit: 'Sampat', tamil: 'சம்பத் தாரை', quality: 'very-good' },
  { number: 3, sanskrit: 'Vipat', tamil: 'விபத் தாரை', quality: 'very-bad' },
  { number: 4, sanskrit: 'Kshema', tamil: 'க்ஷேம தாரை', quality: 'good' },
  { number: 5, sanskrit: 'Pratyak', tamil: 'பிரத்யக் தாரை', quality: 'bad' },
  { number: 6, sanskrit: 'Sadhana', tamil: 'சாதக தாரை', quality: 'very-good' },
  { number: 7, sanskrit: 'Naidhana (Vadha)', tamil: 'நைதன (வத) தாரை', quality: 'very-bad' },
  { number: 8, sanskrit: 'Mitra', tamil: 'மித்ர தாரை', quality: 'good' },
  { number: 9, sanskrit: 'Parama Mitra', tamil: 'பரம மித்ர தாரை', quality: 'very-good' }
];

export function getTaraForNakshatra(natalNakshatra: number, currentNakshatra: number): TaraDefinition {
  const diff = ((currentNakshatra - natalNakshatra + 27) % 27) + 1;
  const taraNum = ((diff - 1) % 9) + 1;
  return TARA_DEFINITIONS[taraNum - 1];
}

export function getChandrabalam(natalRashi: number, currentMoonRashi: number): {
  house: number;
  sanskrit: string;
  tamil: string;
  quality: TaraQuality;
} {
  const house = ((currentMoonRashi - natalRashi + 12) % 12) + 1;
  
  // Auspicious houses: 1, 3, 6, 7, 10, 11
  // Inauspicious / Ashtama: 4, 8, 12 (especially 8th Ashtama Chandra)
  // Moderate: 2, 5, 9
  let quality: TaraQuality = 'bad';
  let descSanskrit = `${house}th Chandra`;
  let descTamil = `${house}-ம் சந்திரன்`;

  if (house === 1) {
    quality = 'good';
    descSanskrit = '1st: Janma Chandra (Good)';
    descTamil = '1-ம் இடம்: ஜன்ம சந்திரன்';
  } else if (house === 3) {
    quality = 'very-good';
    descSanskrit = '3rd: Dhairya Chandra (Very Good)';
    descTamil = '3-ம் இடம்: தைரிய சந்திரன்';
  } else if (house === 4) {
    quality = 'very-bad';
    descSanskrit = '4th: Ardhastama (Very Bad)';
    descTamil = '4-ம் இடம்: அர்த்தாஷ்டமம்';
  } else if (house === 6) {
    quality = 'very-good';
    descSanskrit = '6th: Shatrujaya (Very Good)';
    descTamil = '6-ம் இடம்: சத்ருஜயம்';
  } else if (house === 7) {
    quality = 'good';
    descSanskrit = '7th: Jaya Chandra (Good)';
    descTamil = '7-ம் இடம்: ஜெய சந்திரன்';
  } else if (house === 8) {
    quality = 'very-bad';
    descSanskrit = '8th: ASHTAMA CHANDRA (Critical)';
    descTamil = '8-ம் இடம்: அஷ்டம சந்திரன் (தவிர்க்க)';
  } else if (house === 10) {
    quality = 'very-good';
    descSanskrit = '10th: Karma Labha (Very Good)';
    descTamil = '10-ம் இடம்: கர்ம சித்தி';
  } else if (house === 11) {
    quality = 'very-good';
    descSanskrit = '11th: Sarva Labha (Very Good)';
    descTamil = '11-ம் இடம்: சர்வ லாபம்';
  } else if (house === 12) {
    quality = 'very-bad';
    descSanskrit = '12th: Vyaya Chandra (Loss)';
    descTamil = '12-ம் இடம்: விரய சந்திரன்';
  } else {
    quality = 'bad';
    descSanskrit = `${house}th: Moderate`;
    descTamil = `${house}-ம் இடம்: மத்திமம்`;
  }

  return { house, sanskrit: descSanskrit, tamil: descTamil, quality };
}

// Compute Tarabalam segments for a day (accounts for Moon changing nakshatra mid-day)
export function calculateDayTarabalamSegments(
  year: number,
  month: number,
  day: number,
  natalNakshatra: number,
  timezone: string
): TaraSegment[] {
  const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  const tzOffset = getTimezoneOffsetMinutes(dateStr, timezone);
  const jdStart = toJulianDate(year, month, day, 6, 0); // ~Sunrise
  const posStart = getSiderealPositions(jdStart);
  const nak1Idx = Math.floor(posStart.moonSidereal / (360.0 / 27.0)) + 1;
  const tara1 = getTaraForNakshatra(natalNakshatra, nak1Idx);

  const endInfo = findNakshatraEndTime(year, month, day, nak1Idx, tzOffset);

  if (endInfo.endTimeStr === 'Next day' || endInfo.endTimeStr.includes('PM') && endInfo.endTimeStr.startsWith('11:')) {
    return [
      {
        taraNumber: tara1.number,
        taraNameSanskrit: tara1.sanskrit,
        taraNameTamil: tara1.tamil,
        quality: tara1.quality,
        startTime: 'Full day',
        endTime: endInfo.endTimeStr,
        nakshatraName: NAKSHATRAS[nak1Idx - 1].tamil
      }
    ];
  }

  const tara2 = getTaraForNakshatra(natalNakshatra, endInfo.nextIndex);

  return [
    {
      taraNumber: tara1.number,
      taraNameSanskrit: tara1.sanskrit,
      taraNameTamil: tara1.tamil,
      quality: tara1.quality,
      startTime: 'Morning',
      endTime: `until ${endInfo.endTimeStr}`,
      nakshatraName: NAKSHATRAS[nak1Idx - 1].tamil
    },
    {
      taraNumber: tara2.number,
      taraNameSanskrit: tara2.sanskrit,
      taraNameTamil: tara2.tamil,
      quality: tara2.quality,
      startTime: `from ${endInfo.endTimeStr}`,
      endTime: 'onwards',
      nakshatraName: NAKSHATRAS[endInfo.nextIndex - 1].tamil
    }
  ];
}

// Compute Chandrabalam segments for a day
export function calculateDayChandraSegments(
  year: number,
  month: number,
  day: number,
  natalRashi: number
): ChandraSegment[] {
  // Morning at 6 AM
  const jd6 = toJulianDate(year, month, day, 6, 0);
  const pos6 = getSiderealPositions(jd6);
  const rashi1Idx = Math.floor(pos6.moonSidereal / 30.0) % 12;

  // Evening at 6 PM
  const jd18 = toJulianDate(year, month, day, 18, 0);
  const pos18 = getSiderealPositions(jd18);
  const rashi2Idx = Math.floor(pos18.moonSidereal / 30.0) % 12;

  const cb1 = getChandrabalam(natalRashi, rashi1Idx);

  if (rashi1Idx === rashi2Idx) {
    return [
      {
        houseFromNatal: cb1.house,
        chandraNameSanskrit: cb1.sanskrit,
        chandraNameTamil: cb1.tamil,
        quality: cb1.quality,
        startTime: 'Full day',
        endTime: '',
        rashiName: RASHIS[rashi1Idx].tamil
      }
    ];
  }

  const cb2 = getChandrabalam(natalRashi, rashi2Idx);
  return [
    {
      houseFromNatal: cb1.house,
      chandraNameSanskrit: cb1.sanskrit,
      chandraNameTamil: cb1.tamil,
      quality: cb1.quality,
      startTime: 'Morning',
      endTime: 'Mid-day',
      rashiName: RASHIS[rashi1Idx].tamil
    },
    {
      houseFromNatal: cb2.house,
      chandraNameSanskrit: cb2.sanskrit,
      chandraNameTamil: cb2.tamil,
      quality: cb2.quality,
      startTime: 'Afternoon',
      endTime: 'Night',
      rashiName: RASHIS[rashi2Idx].tamil
    }
  ];
}

// Convert minutes from midnight (0 to 1440) to exact 24-hour HH:mm string
export function formatMinutesTo24HourTime(minutesFromMidnight: number): string {
  let m = Math.round(minutesFromMidnight);
  while (m < 0) m += 1440;
  if (m >= 1440) return '24:00';
  const hours = Math.floor(m / 60);
  const mins = Math.floor(m % 60);
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

// Convert 12h AM/PM string to 24h HH:mm string
export function convert12hTo24h(time12: string): string {
  if (!time12) return '';
  const match = time12.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (!match) return time12;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// Calculate high-resolution 24-hour timeline intervals combining Tarabalam and Chandrabalam
export function calculateDayTimeline(
  year: number,
  month: number, // 1-12
  day: number,
  natalNakshatra: number,
  natalRashi: number,
  location: LocationPreset
): DayTimelineData {
  const date = new Date(year, month - 1, day);
  const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  const tzOffset = getTimezoneOffsetMinutes(dateStr, location.timezone);
  const panchangam = calculateDailyPanchangam(date, location);

  // Sample checkpoints across 24 hours to identify exact Nakshatra & Rashi transitions
  const checkpoints: { min: number; nakIdx: number; rashiIdx: number }[] = [];
  for (let m = 0; m <= 1440; m += 15) {
    const min = Math.min(1440, m);
    const utcMinutes = min - tzOffset;
    const jd = toJulianDate(year, month, day, 0, utcMinutes, 0);
    const pos = getSiderealPositions(jd);
    const nakIdx = Math.floor(pos.moonSidereal / (360.0 / 27.0)) + 1;
    const rashiIdx = Math.floor(pos.moonSidereal / 30.0) % 12;
    checkpoints.push({ min, nakIdx, rashiIdx });
  }

  // Find exact minute transitions via binary search
  const transitionMinutes: number[] = [0];
  for (let i = 0; i < checkpoints.length - 1; i++) {
    const c1 = checkpoints[i];
    const c2 = checkpoints[i + 1];
    if (c1.nakIdx !== c2.nakIdx || c1.rashiIdx !== c2.rashiIdx) {
      let low = c1.min;
      let high = c2.min;
      while (high - low > 1) {
        const mid = Math.floor((low + high) / 2);
        const jd = toJulianDate(year, month, day, 0, mid - tzOffset, 0);
        const pos = getSiderealPositions(jd);
        const nakIdx = Math.floor(pos.moonSidereal / (360.0 / 27.0)) + 1;
        const rashiIdx = Math.floor(pos.moonSidereal / 30.0) % 12;
        if (nakIdx === c1.nakIdx && rashiIdx === c1.rashiIdx) {
          low = mid;
        } else {
          high = mid;
        }
      }
      transitionMinutes.push(high);
    }
  }
  transitionMinutes.push(1440);

  // Deduplicate and sort
  const uniqueTrans = Array.from(new Set(transitionMinutes)).sort((a, b) => a - b);

  const intervals: TimelineInterval[] = [];
  for (let i = 0; i < uniqueTrans.length - 1; i++) {
    const startMin = uniqueTrans[i];
    const endMin = uniqueTrans[i + 1];
    if (endMin <= startMin) continue;

    const midMin = (startMin + endMin) / 2;
    const jd = toJulianDate(year, month, day, 0, midMin - tzOffset, 0);
    const pos = getSiderealPositions(jd);
    const nakIdx = Math.floor(pos.moonSidereal / (360.0 / 27.0)) + 1;
    const rashiIdx = Math.floor(pos.moonSidereal / 30.0) % 12;

    const tara = getTaraForNakshatra(natalNakshatra, nakIdx);
    const chandra = getChandrabalam(natalRashi, rashiIdx);

    // Shastric synthesis: evaluate combined favorability
    let combinedQuality: TaraQuality = 'good';
    let combinedLabelEnglish = 'Favorable';
    let combinedLabelTamil = 'நன்று';

    // Strict inauspicious rule: Ashtama Chandra (8th) or Vipat/Naidhana Tara overrules everything
    if (tara.quality === 'very-bad' || chandra.quality === 'very-bad') {
      combinedQuality = 'very-bad';
      combinedLabelEnglish = 'Inauspicious (Avoid)';
      combinedLabelTamil = 'அசுபம் / தவிர்க்கவும்';
    } else if (tara.quality === 'very-good' && chandra.quality === 'very-good') {
      combinedQuality = 'very-good';
      combinedLabelEnglish = 'Highly Auspicious';
      combinedLabelTamil = 'உத்தமம் / மிக நன்று';
    } else if (tara.quality === 'bad' || chandra.quality === 'bad') {
      combinedQuality = 'bad';
      combinedLabelEnglish = 'Caution (Moderate)';
      combinedLabelTamil = 'மத்திமம் / கவனம்';
    } else {
      combinedQuality = 'good';
      combinedLabelEnglish = 'Favorable';
      combinedLabelTamil = 'நன்று';
    }

    intervals.push({
      startMinutes: startMin,
      endMinutes: endMin,
      startTime24: formatMinutesTo24HourTime(startMin),
      endTime24: formatMinutesTo24HourTime(endMin),
      nakshatraIndex: nakIdx,
      nakshatraNameTamil: NAKSHATRAS[nakIdx - 1]?.tamil || '',
      nakshatraNameSanskrit: NAKSHATRAS[nakIdx - 1]?.sanskrit || '',
      rashiIndex: rashiIdx,
      rashiNameTamil: RASHIS[rashiIdx]?.tamil || '',
      rashiNameSanskrit: RASHIS[rashiIdx]?.sanskrit || '',
      taraNumber: tara.number,
      taraNameSanskrit: tara.sanskrit,
      taraNameTamil: tara.tamil,
      taraQuality: tara.quality,
      chandraHouse: chandra.house,
      chandraNameSanskrit: chandra.sanskrit,
      chandraNameTamil: chandra.tamil,
      chandraQuality: chandra.quality,
      combinedQuality,
      combinedLabelEnglish,
      combinedLabelTamil
    });
  }

  const taraSegments = calculateDayTarabalamSegments(
    year,
    month,
    day,
    natalNakshatra,
    location.timezone
  );

  const chandraSegments = calculateDayChandraSegments(
    year,
    month,
    day,
    natalRashi
  );

  const dayOfWeekShort = date.toLocaleDateString('en-US', { weekday: 'short' });
  const tamilDays = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];

  return {
    date,
    dateStr,
    dayNum: day,
    dayOfWeekIndex: date.getDay(),
    dayOfWeekShort,
    dayOfWeekTamil: tamilDays[date.getDay()],
    solarMonthIndex: panchangam.solarMonth.index,
    solarMonthTamil: panchangam.solarMonth.nameTamil,
    solarMonthShortTamil: panchangam.solarMonth.shortTamil,
    solarDay: panchangam.solarMonth.dayOfMonth,
    nakshatraIndex: panchangam.nakshatra.index,
    nakshatraTamil: panchangam.nakshatra.nameTamil,
    nakshatraSanskrit: panchangam.nakshatra.nameSanskrit,
    nakshatraEndTime: panchangam.nakshatra.endTime,
    nakshatraEndTimeNazhigai: panchangam.nakshatra.endTimeNazhigai,
    tithiIndex: panchangam.tithi.index,
    tithiPaksha: panchangam.tithi.paksha,
    tithiTamil: panchangam.tithi.nameTamil,
    tithiEndTime: panchangam.tithi.endTime,
    tithiEndTimeNazhigai: panchangam.tithi.endTimeNazhigai,
    sunriseMinutesFromMidnight: panchangam.horas?.[0]?.startMinutesFromMidnight ?? 360,
    intervals,
    taraSegments,
    chandraSegments,
    rahuKalam24: {
      start: convert12hTo24h(panchangam.muhurtham.rahuKalam.start),
      end: convert12hTo24h(panchangam.muhurtham.rahuKalam.end)
    },
    yamagandam24: {
      start: convert12hTo24h(panchangam.muhurtham.yamaGandam.start),
      end: convert12hTo24h(panchangam.muhurtham.yamaGandam.end)
    },
    abhijit24: {
      start: convert12hTo24h(panchangam.muhurtham.abhijitMuhurtham.start),
      end: convert12hTo24h(panchangam.muhurtham.abhijitMuhurtham.end)
    }
  };
}

// Compute 7 consecutive days for the week containing the given date
export function calculateWeekTimeline(
  selectedDate: Date,
  natalNakshatra: number,
  natalRashi: number,
  location: LocationPreset
): DayTimelineData[] {
  const safeDate = (!selectedDate || isNaN(selectedDate.getTime())) ? new Date() : selectedDate;
  // Start from Sunday of the selected week
  const dayOfWeek = safeDate.getDay(); // 0 = Sunday
  const startSunday = new Date(safeDate);
  startSunday.setDate(safeDate.getDate() - dayOfWeek);

  const weekData: DayTimelineData[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startSunday);
    d.setDate(startSunday.getDate() + i);
    const dayData = calculateDayTimeline(
      d.getFullYear(),
      d.getMonth() + 1,
      d.getDate(),
      natalNakshatra,
      natalRashi,
      location
    );
    weekData.push(dayData);
  }

  return weekData;
}

export interface MonthWeekTimeline {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  rangeLabel: string;
  solarMonthRangeLabel: string;
  isCurrentWeek: boolean;
  days: (DayTimelineData & { isCurrentMonth: boolean })[];
}

export interface MonthTimelineResult {
  weeks: MonthWeekTimeline[];
  monthDays: DayTimelineData[];
  monthName: string;
  distinctMaasams: string;
}

// Compute all weekly continuous timeline rows for a month, plus month days for daily details
export function calculateMonthWeeksTimeline(
  year: number,
  month: number, // 0-11
  natalNakshatra: number,
  natalRashi: number,
  location: LocationPreset
): MonthTimelineResult {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const safeMonth = isNaN(month) || month < 0 || month > 11 ? new Date().getMonth() : month;
  const firstDay = new Date(safeYear, safeMonth, 1);
  const lastDay = new Date(safeYear, safeMonth + 1, 0);
  const daysInMonth = lastDay.getDate();

  // 1. Calculate all days belonging to this month
  const monthDaysMap = new Map<number, DayTimelineData>();
  const monthDays: DayTimelineData[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dayData = calculateDayTimeline(safeYear, safeMonth + 1, d, natalNakshatra, natalRashi, location);
    monthDaysMap.set(d, dayData);
    monthDays.push(dayData);
  }

  // 2. Build aligned Sunday-to-Saturday weeks
  const weeks: MonthWeekTimeline[] = [];
  const curr = new Date(firstDay);
  curr.setDate(1 - curr.getDay()); // Rewind to Sunday

  const now = new Date();
  const nowDayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  let wNum = 1;
  while (curr <= lastDay || curr.getDay() !== 0) {
    const weekDays: (DayTimelineData & { isCurrentMonth: boolean })[] = [];
    const weekStartDate = new Date(curr);

    for (let i = 0; i < 7; i++) {
      const dDate = new Date(curr);
      const isCur = dDate.getMonth() === safeMonth && dDate.getFullYear() === safeYear;
      let dayData: DayTimelineData;
      if (isCur && monthDaysMap.has(dDate.getDate())) {
        dayData = monthDaysMap.get(dDate.getDate())!;
      } else {
        dayData = calculateDayTimeline(
          dDate.getFullYear(),
          dDate.getMonth() + 1,
          dDate.getDate(),
          natalNakshatra,
          natalRashi,
          location
        );
      }
      weekDays.push({ ...dayData, isCurrentMonth: isCur });
      curr.setDate(curr.getDate() + 1);
    }

    const weekEndDate = new Date(weekDays[6].date);
    const isCurrentWeek =
      nowDayStart >= new Date(weekStartDate.getFullYear(), weekStartDate.getMonth(), weekStartDate.getDate()).getTime() &&
      nowDayStart <= new Date(weekEndDate.getFullYear(), weekEndDate.getMonth(), weekEndDate.getDate()).getTime();

    const startStr = weekStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = weekEndDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const rangeLabel = `${startStr} – ${endStr}`;

    const solarMonths = Array.from(new Set(weekDays.map(d => `${d.solarMonthShortTamil} ${d.solarDay}`)));
    const solarMonthRangeLabel = `${solarMonths[0]} – ${solarMonths[solarMonths.length - 1]}`;

    weeks.push({
      weekNumber: wNum++,
      startDate: weekStartDate,
      endDate: weekEndDate,
      rangeLabel,
      solarMonthRangeLabel,
      isCurrentWeek,
      days: weekDays
    });

    if (curr > lastDay && curr.getDay() === 0) break;
  }

  const distinctMaasams = Array.from(
    new Set(monthDays.map((d) => d.solarMonthTamil))
  ).join(' / ');

  const monthName = firstDay.toLocaleDateString('en-US', { month: 'long' });

  return {
    weeks,
    monthDays,
    monthName,
    distinctMaasams
  };
}


