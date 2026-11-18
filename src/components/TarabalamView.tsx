import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Moon,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  Calendar,
  Clock,
  Layers,
  CalendarDays,
  ArrowDown
} from 'lucide-react';
import { LocationPreset, TaraQuality, TimelineInterval, DayTimelineData } from '../types/panchangam';
import { NAKSHATRAS, RASHIS } from '../utils/panchangamData';
import {
  calculateDayTimeline,
  calculateWeekTimeline,
  calculateMonthWeeksTimeline,
  MonthWeekTimeline
} from '../utils/tarabalam';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedNakshatra,
  getLocalizedRashi,
  getLocalizedVara,
  getLocalizedSolarMonth,
  getLocalizedTara,
  getLocalizedChandra,
  getLocalizedCombinedQuality,
  getLocalizedGeneric,
  getLocalizedTithi,
  formatLocalizedNazhigai,
  formatElapsedMinutesAsNazhigai
} from '../utils/language';

interface TarabalamViewProps {
  currentLocation: LocationPreset;
  onSelectDay: (date: Date) => void;
  selectedDate?: Date;
  onChangeDate?: (date: Date) => void;
}

type TimelineLayer = 'combined' | 'tarabalam' | 'chandrabalam' | 'dual';
type ViewMode = 'all-weeks' | 'calendar' | 'single-week';

export const TarabalamView: React.FC<TarabalamViewProps> = ({
  currentLocation,
  onSelectDay,
  selectedDate: propSelectedDate,
  onChangeDate,
}) => {
  const { language } = useLanguage();
  const today = new Date();
  const validSelectedDate = (!propSelectedDate || isNaN(propSelectedDate.getTime())) ? today : propSelectedDate;
  const [selectedDate, setSelectedDate] = useState<Date>(validSelectedDate);
  const [viewMode, setViewMode] = useState<ViewMode>('all-weeks');
  const [timelineLayer, setTimelineLayer] = useState<TimelineLayer>('combined');

  // Month view states
  const [currentYear, setCurrentYear] = useState(validSelectedDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(validSelectedDate.getMonth()); // 0-11

  useEffect(() => {
    if (propSelectedDate && !isNaN(propSelectedDate.getTime())) {
      setSelectedDate(propSelectedDate);
      setCurrentYear(propSelectedDate.getFullYear());
      setCurrentMonth(propSelectedDate.getMonth());
    }
  }, [propSelectedDate]);

  // Natal Star: Default to 22 (Shravana / Thiruvonam)
  const [natalNakshatra, setNatalNakshatra] = useState<number>(22);
  // Natal Rashi: Default to 9 (Makara / Capricorn)
  const [natalRashi, setNatalRashi] = useState<number>(9);

  // Filter for daily details section
  const [dayFilter, setDayFilter] = useState<'all' | 'favorable' | number>('all');

  // Hovered / selected interval for detailed inspector
  const [activeInterval, setActiveInterval] = useState<{
    interval: TimelineInterval;
    date: Date;
    dayOfWeek: string;
    sunriseMinutesFromMidnight?: number;
  } | null>(null);

  // Compute all weekly continuous timeline bars of the month + all month days
  const monthWeeksData = useMemo(() => {
    return calculateMonthWeeksTimeline(
      currentYear,
      currentMonth,
      natalNakshatra,
      natalRashi,
      currentLocation
    );
  }, [currentYear, currentMonth, currentLocation, natalNakshatra, natalRashi]);

  // Compute single week timeline data for focused week mode
  const singleWeekData = useMemo(() => {
    return calculateWeekTimeline(selectedDate, natalNakshatra, natalRashi, currentLocation);
  }, [selectedDate, natalNakshatra, natalRashi, currentLocation]);

  const singleWeekStart = singleWeekData[0]?.date || selectedDate;
  const singleWeekEnd = singleWeekData[6]?.date || selectedDate;
  const singleWeekRangeLabel = `${singleWeekStart.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })} – ${singleWeekEnd.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })}`;

  const singleWeekMaasams = Array.from(
    new Set(singleWeekData.map((d) => `${getLocalizedSolarMonth(d.solarMonthIndex ?? 0, language).name} (${getLocalizedSolarMonth(d.solarMonthIndex ?? 0, language).short})`))
  ).join(' / ');

  // Filtered days for Daily Details section below
  const filteredDays = useMemo(() => {
    if (dayFilter === 'all') return monthWeeksData.monthDays;
    if (typeof dayFilter === 'number') {
      const targetWeek = monthWeeksData.weeks.find((w) => w.weekNumber === dayFilter);
      return targetWeek ? targetWeek.days.filter((d) => d.isCurrentMonth) : monthWeeksData.monthDays;
    }
    if (dayFilter === 'favorable') {
      return monthWeeksData.monthDays.filter((d) =>
        d.intervals.some((inv) => inv.combinedQuality === 'very-good' || inv.combinedQuality === 'good')
      );
    }
    return monthWeeksData.monthDays;
  }, [monthWeeksData, dayFilter]);

  // Month data for classic calendar grid view
  const monthCalendarData = useMemo(() => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
    const tiles: {
      date: Date;
      dayNum: number;
      dayTimeline: DayTimelineData;
    }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      const dayTimeline = monthWeeksData.monthDays[d - 1] || calculateDayTimeline(
        currentYear,
        currentMonth + 1,
        d,
        natalNakshatra,
        natalRashi,
        currentLocation
      );
      tiles.push({
        date,
        dayNum: d,
        dayTimeline,
      });
    }

    return {
      tiles,
      firstDayOfWeek,
    };
  }, [currentYear, currentMonth, monthWeeksData, natalNakshatra, natalRashi, currentLocation]);

  // Color mapping for quality
  const getQualityColor = (quality: TaraQuality) => {
    const uttamam = language === 'ta' ? 'உத்தமம்' : (language === 'te' ? 'ఉత్తమము' : (language === 'kn' ? 'ಉತ್ತಮ' : (language === 'sa' ? 'उत्तमम्' : (language === 'ml' ? 'ഉത്തമം' : (language === 'mr' ? 'उत्तम' : (language === 'bn' ? 'উত্তম' : 'Excellent'))))));
    const nanru = language === 'ta' ? 'நன்று' : (language === 'te' ? 'శుభము' : (language === 'kn' ? 'ಶುಭ' : (language === 'sa' ? 'शुभम्' : (language === 'ml' ? 'ശുഭം' : (language === 'mr' ? 'शुभ' : (language === 'bn' ? 'শুভ' : 'Favorable'))))));
    const madhyamam = language === 'ta' ? 'மத்திமம்' : (language === 'te' ? 'మధ్యమము' : (language === 'kn' ? 'ಮಧ್ಯಮ' : (language === 'sa' ? 'मध्यमम्' : (language === 'ml' ? 'മധ്യമം' : (language === 'mr' ? 'मध्यम' : (language === 'bn' ? 'মধ্যম' : 'Caution'))))));
    const asubham = language === 'ta' ? 'அசுபம்' : (language === 'te' ? 'అశుభము' : (language === 'kn' ? 'ಅಶುಭ' : (language === 'sa' ? 'अशुभम्' : (language === 'ml' ? 'അശുഭം' : (language === 'mr' ? 'अशुभ' : (language === 'bn' ? 'অশুভ' : 'Inauspicious'))))));

    switch (quality) {
      case 'very-good':
        return {
          bg: 'bg-emerald-800',
          hoverBg: 'hover:bg-emerald-700',
          text: 'text-white',
          border: 'border-emerald-900',
          hex: '#065f46',
          label: `Very Good (${uttamam})`
        };
      case 'good':
        return {
          bg: 'bg-emerald-600',
          hoverBg: 'hover:bg-emerald-500',
          text: 'text-white',
          border: 'border-emerald-700',
          hex: '#059669',
          label: `Good / Favorable (${nanru})`
        };
      case 'bad':
        return {
          bg: 'bg-amber-400',
          hoverBg: 'hover:bg-amber-300',
          text: 'text-amber-950',
          border: 'border-amber-500',
          hex: '#f59e0b',
          label: `Caution / Moderate (${madhyamam})`
        };
      case 'very-bad':
        return {
          bg: 'bg-red-800',
          hoverBg: 'hover:bg-red-700',
          text: 'text-white',
          border: 'border-red-900',
          hex: '#991b1b',
          label: `Inauspicious / Avoid (${asubham})`
        };
      default:
        return {
          bg: 'bg-slate-300',
          hoverBg: 'hover:bg-slate-400',
          text: 'text-slate-800',
          border: 'border-slate-400',
          hex: '#cbd5e1',
          label: 'Neutral'
        };
    }
  };

  // Helper to determine active color based on active timeline layer
  const getIntervalQuality = (interval: TimelineInterval, layer: TimelineLayer): TaraQuality => {
    if (layer === 'tarabalam') return interval.taraQuality;
    if (layer === 'chandrabalam') return interval.chandraQuality;
    return interval.combinedQuality;
  };

  // Smooth scroll to day detail card
  const handleSelectDayAndScroll = (date: Date, dateStr: string) => {
    setSelectedDate(date);
    onChangeDate?.(date);
    if (dayFilter !== 'all' && typeof dayFilter === 'number') {
      const targetWeek = monthWeeksData.weeks.find((w) => w.weekNumber === dayFilter);
      const inCurrentWeek = targetWeek?.days.some(d => d.dateStr === dateStr);
      if (!inCurrentWeek) {
        setDayFilter('all');
      }
    }
    setTimeout(() => {
      const el = document.getElementById(`day-detail-${dateStr}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 50);
  };

  // Month navigation
  const handlePrevMonth = () => {
    let nextY = currentYear;
    let nextM = currentMonth - 1;
    if (nextM < 0) {
      nextM = 11;
      nextY -= 1;
    }
    setCurrentYear(nextY);
    setCurrentMonth(nextM);
    const maxDays = new Date(nextY, nextM + 1, 0).getDate();
    const safeDay = Math.min(validSelectedDate.getDate(), maxDays);
    const newD = new Date(nextY, nextM, safeDay);
    setSelectedDate(newD);
    onChangeDate?.(newD);
  };

  const handleNextMonth = () => {
    let nextY = currentYear;
    let nextM = currentMonth + 1;
    if (nextM > 11) {
      nextM = 0;
      nextY += 1;
    }
    setCurrentYear(nextY);
    setCurrentMonth(nextM);
    const maxDays = new Date(nextY, nextM + 1, 0).getDate();
    const safeDay = Math.min(validSelectedDate.getDate(), maxDays);
    const newD = new Date(nextY, nextM, safeDay);
    setSelectedDate(newD);
    onChangeDate?.(newD);
  };

  const handleTodayMonth = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    setSelectedDate(now);
    onChangeDate?.(now);
  };

  // Single Week navigation
  const handlePrevWeek = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 7);
    setSelectedDate(prev);
    setCurrentYear(prev.getFullYear());
    setCurrentMonth(prev.getMonth());
    onChangeDate?.(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 7);
    setSelectedDate(next);
    setCurrentYear(next.getFullYear());
    setCurrentMonth(next.getMonth());
    onChangeDate?.(next);
  };

  // Current time position in minutes (0 to 1440)
  const currentMinuteOfDay = today.getHours() * 60 + today.getMinutes();
  const current24hStr = `${today.getHours().toString().padStart(2, '0')}:${today.getMinutes().toString().padStart(2, '0')}`;
  const isCurrentMonthYear = today.getFullYear() === currentYear && today.getMonth() === currentMonth;

  return (
    <div className="max-w-7xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-16">
      {/* 1. Header & Natal Input Panel */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#D97757]/10 flex items-center justify-center text-[#C15F3D]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#2C2723] flex items-center gap-2">
                <span>Tarabalam & Chandrabalam Timeline</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/15 text-[#C15F3D]">
                  24h Format (00:00–24:00)
                </span>
              </h2>
              <p className="text-xs text-[#8C827A] font-serif">
                Continuous weekly favorability bars for the entire month followed by detailed daily schedules.
              </p>
            </div>
          </div>

          {/* Input Controls for Natal Star & Natal Moon Sign */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Janma Nakshatra Select */}
            <div className="flex items-center gap-2 bg-[#FBF9F5] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
              <Star className="w-3.5 h-3.5 text-[#D97757]" />
              <label className="text-xs font-semibold text-[#5C554E]">Janma Nakshatra:</label>
              <select
                value={natalNakshatra}
                onChange={(e) => setNatalNakshatra(Number(e.target.value))}
                className="text-xs font-bold text-[#C15F3D] bg-transparent border-none focus:outline-hidden cursor-pointer"
              >
                {NAKSHATRAS.map((nak) => (
                  <option key={nak.index} value={nak.index}>
                    {nak.index}. {nak.sanskrit} ({getLocalizedNakshatra(nak.index, language)})
                  </option>
                ))}
              </select>
            </div>

            {/* Janma Moon Sign Select */}
            <div className="flex items-center gap-2 bg-[#FBF9F5] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
              <label className="text-xs font-semibold text-[#5C554E]">Janma Rashi:</label>
              <select
                value={natalRashi}
                onChange={(e) => setNatalRashi(Number(e.target.value))}
                className="text-xs font-bold text-indigo-900 bg-transparent border-none focus:outline-hidden cursor-pointer"
              >
                {RASHIS.map((r) => (
                  <option key={r.index} value={r.index}>
                    {r.sanskrit} ({getLocalizedRashi(r.index, language)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Shastric Quality Color Legend */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mt-2 pt-2 sm:mt-3 sm:pt-3 border-t border-[#EFE9E0] text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#2C2723]">Quality Identifiers:</span>
            <span className="text-[11px] text-[#8C827A] font-serif">(24-hour timeline scale)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded bg-emerald-800 text-white font-bold flex items-center gap-1.5 shadow-2xs">
              <CheckCircle className="w-3 h-3 shrink-0" />
              <span>
                Very Good (Dark Green) • {language === 'ta' ? 'உத்தமம்' : (language === 'te' ? 'ఉత్తమము' : (language === 'kn' ? 'ಉತ್ತಮ' : (language === 'sa' ? 'उत्तमम्' : (language === 'ml' ? 'ഉത്തമം' : (language === 'mr' ? 'उत्तम' : (language === 'bn' ? 'উত্তম' : 'Excellent'))))))} [3, 6, 10, 11]
              </span>
            </span>
            <span className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold flex items-center gap-1.5 shadow-2xs">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span>
                Good (Green) • {language === 'ta' ? 'நன்று' : (language === 'te' ? 'శుభము' : (language === 'kn' ? 'ಶುಭ' : (language === 'sa' ? 'शुभम्' : (language === 'ml' ? 'ശുഭം' : (language === 'mr' ? 'शुभ' : (language === 'bn' ? 'শুভ' : 'Good'))))))} [1, 7]
              </span>
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-400 text-amber-950 font-bold flex items-center gap-1.5 shadow-2xs">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>
                Caution (Yellow) • {language === 'ta' ? 'மத்திமம்' : (language === 'te' ? 'మధ్యమము' : (language === 'kn' ? 'ಮಧ್ಯಮ' : (language === 'sa' ? 'मध्यमम्' : (language === 'ml' ? 'മധ്യമം' : (language === 'mr' ? 'मध्यम' : (language === 'bn' ? 'মধ্যম' : 'Medium'))))))} [2, 5, 9]
              </span>
            </span>
            <span className="px-2.5 py-1 rounded bg-red-800 text-white font-bold flex items-center gap-1.5 shadow-2xs">
              <XCircle className="w-3 h-3 shrink-0" />
              <span>
                Inauspicious (Dark Red) • {language === 'ta' ? 'அசுபம்' : (language === 'te' ? 'అశుభము' : (language === 'kn' ? 'ಅಶುಭ' : (language === 'sa' ? 'अशुभम्' : (language === 'ml' ? 'അശുഭം' : (language === 'mr' ? 'अशुभ' : (language === 'bn' ? 'অশুভ' : 'Inauspicious'))))))} [8, 4, 12]
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Navigation Bar & View Mode Switcher */}
      <div className="bg-white rounded-xl p-2.5 sm:p-3.5 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        {/* Left: Month / Week Navigation */}
        <div className="flex items-center gap-2 flex-wrap">
          {viewMode === 'single-week' ? (
            <>
              <button
                onClick={handlePrevWeek}
                title="Previous Week"
                className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleTodayMonth}
                className="px-2.5 py-1 rounded-md border border-[#DDD5C9] bg-[#FAF8F5] hover:bg-[#F0EAE1] text-xs font-semibold text-[#C15F3D] cursor-pointer"
              >
                This Week
              </button>
              <button
                onClick={handleNextWeek}
                title="Next Week"
                className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-[#2C2723] px-2">
                Week: {singleWeekRangeLabel}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF3ED] border border-[#EADBCE] text-[#C15F3D] font-medium">
                {singleWeekMaasams}
              </span>
            </>
          ) : (
            <>
              <button
                onClick={handlePrevMonth}
                title="Previous Month"
                className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleTodayMonth}
                className="px-2.5 py-1 rounded-md border border-[#DDD5C9] bg-[#FAF8F5] hover:bg-[#F0EAE1] text-xs font-semibold text-[#C15F3D] cursor-pointer"
              >
                This Month
              </button>
              <button
                onClick={handleNextMonth}
                title="Next Month"
                className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold text-[#2C2723] px-2">
                {monthWeeksData.monthName} {currentYear}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF3ED] border border-[#EADBCE] text-[#C15F3D] font-medium">
                {monthWeeksData.distinctMaasams}
              </span>
            </>
          )}
        </div>

        {/* Center/Right: Layer Selector & View Toggle */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Timeline Layer Selector */}
          <div className="flex items-center gap-1 bg-[#F5EFE6] p-1 rounded-lg border border-[#DDD5C9] text-xs">
            <span className="text-[11px] font-semibold text-[#5C554E] px-1.5">Timeline Bar:</span>
            <button
              onClick={() => setTimelineLayer('combined')}
              className={`px-2.5 py-1 rounded font-bold cursor-pointer transition-all ${
                timelineLayer === 'combined'
                  ? 'bg-[#D97757] text-white shadow-2xs'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              Combined
            </button>
            <button
              onClick={() => setTimelineLayer('tarabalam')}
              className={`px-2 py-1 rounded font-medium cursor-pointer transition-all ${
                timelineLayer === 'tarabalam'
                  ? 'bg-[#D97757] text-white shadow-2xs'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              Tarabalam
            </button>
            <button
              onClick={() => setTimelineLayer('chandrabalam')}
              className={`px-2 py-1 rounded font-medium cursor-pointer transition-all ${
                timelineLayer === 'chandrabalam'
                  ? 'bg-[#D97757] text-white shadow-2xs'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              Chandrabalam
            </button>
            <button
              onClick={() => setTimelineLayer('dual')}
              className={`px-2 py-1 rounded font-medium cursor-pointer transition-all ${
                timelineLayer === 'dual'
                  ? 'bg-[#D97757] text-white shadow-2xs'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              Dual Stacked
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-lg border border-[#DDD5C9] text-xs">
            <button
              onClick={() => setViewMode('all-weeks')}
              title="All Weekly Bars of the month first, then daily details below"
              className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === 'all-weeks'
                  ? 'bg-[#2C2723] text-white'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Weekly Bars + Daily Details</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              title="Classic monthly calendar tile grid"
              className={`px-3 py-1 rounded font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === 'calendar'
                  ? 'bg-[#2C2723] text-white'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendar Grid</span>
            </button>
            <button
              onClick={() => setViewMode('single-week')}
              title="Focus on a single 7-day week"
              className={`px-2.5 py-1 rounded font-medium flex items-center gap-1.5 cursor-pointer transition-all ${
                viewMode === 'single-week'
                  ? 'bg-[#2C2723] text-white'
                  : 'text-[#5C554E] hover:text-[#2C2723]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Single Week</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PRIMARY MODE: ALL WEEKLY BARS OF THE MONTH FIRST + DAILY DETAILS BELOW */}
      {/* ========================================================================= */}
      {viewMode === 'all-weeks' && (
        <div className="space-y-2.5 sm:space-y-6">
          {/* SECTION 1: ALL WEEKLY TIMELINE BARS OF THE MONTH */}
          <div className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9] space-y-2.5 sm:space-y-4">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between pb-2 sm:pb-3 border-b border-[#F0EAE1] gap-1.5 sm:gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#D97757]" />
                  <h3 className="text-sm sm:text-base font-bold text-[#2C2723]">
                    Weekly Timeline Bars of the Month — {monthWeeksData.monthName} {currentYear}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                    {monthWeeksData.weeks.length} Weeks
                  </span>
                </div>
                <p className="text-xs text-[#70675E] font-serif mt-0.5">
                  Showing all weekly rows of {monthWeeksData.monthName} first with continuous 7-day synchronized 24-hour favorability bars (00:00–24:00). Click any day or interval to inspect.
                </p>
              </div>

              {isCurrentMonthYear && (
                <div className="flex items-center gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full font-mono">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  <span>Current Time: <strong>{current24hStr}</strong> (24h)</span>
                </div>
              )}
            </div>

            {/* Stack of All Weekly Rows in the Month */}
            <div className="space-y-2 sm:space-y-4">
              {monthWeeksData.weeks.map((week: MonthWeekTimeline) => (
                <div
                  key={week.weekNumber}
                  className={`border rounded-xl p-2 sm:p-3 shadow-2xs transition-all ${
                    week.isCurrentWeek
                      ? 'border-[#D97757]/60 bg-[#FFFDF9] ring-1 ring-[#D97757]/20'
                      : 'border-[#E5DFD5] bg-[#FAF9F7]'
                  }`}
                >
                  {/* Week Header Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#EAE3D9]">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#2C2723] bg-[#EFE9DF] px-2 py-0.5 rounded">
                        Week {week.weekNumber}
                      </span>
                      <span className="text-xs font-bold text-[#5C554E]">
                        {week.rangeLabel}
                      </span>
                      <span className="text-xs text-[#C15F3D] font-serif">
                        ({getLocalizedSolarMonth(week.days[0]?.solarMonthIndex ?? 0, language).short} {week.days[0]?.solarDay} – {getLocalizedSolarMonth(week.days[week.days.length - 1]?.solarMonthIndex ?? 0, language).short} {week.days[week.days.length - 1]?.solarDay})
                      </span>
                      {week.isCurrentWeek && (
                        <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.2 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                          Current Week
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setDayFilter(week.weekNumber);
                        const firstMonthDay = week.days.find((d) => d.isCurrentMonth) || week.days[0];
                        handleSelectDayAndScroll(firstMonthDay.date, firstMonthDay.dateStr);
                      }}
                      className="text-[11px] font-semibold text-[#C15F3D] hover:text-[#A04526] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <ArrowDown className="w-3 h-3" />
                      <span>Scroll to Week {week.weekNumber} Daily Details</span>
                    </button>
                  </div>

                  {/* 7-Day Aligned Columns (Day Header + 24h Timeline Bar) */}
                  <div className="overflow-x-auto">
                    <div className="min-w-[760px]">
                      {/* Day Headers Grid */}
                      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
                        {week.days.map((dayData, dIdx) => {
                          const isDayToday =
                            today.getFullYear() === dayData.date.getFullYear() &&
                            today.getMonth() === dayData.date.getMonth() &&
                            today.getDate() === dayData.date.getDate();

                          const isSelected =
                            selectedDate.getFullYear() === dayData.date.getFullYear() &&
                            selectedDate.getMonth() === dayData.date.getMonth() &&
                            selectedDate.getDate() === dayData.date.getDate();

                          return (
                            <div
                              key={dIdx}
                              onClick={() => handleSelectDayAndScroll(dayData.date, dayData.dateStr)}
                              className={`text-center py-1.5 px-1 rounded-lg border cursor-pointer transition-all ${
                                isDayToday
                                  ? 'bg-[#FFF6EF] border-[#D97757] ring-1 ring-[#D97757]/40 shadow-2xs'
                                  : isSelected
                                  ? 'bg-[#F4EBE1] border-[#C15F3D]'
                                  : !dayData.isCurrentMonth
                                  ? 'bg-[#F5F2EB]/60 border-[#E8E2D7] opacity-60'
                                  : 'bg-white border-[#EAE3D9] hover:border-[#D97757]/60'
                              }`}
                              title={`Click to view daily details for ${dayData.dayOfWeekShort}, ${dayData.dateStr}`}
                            >
                              <div className="flex items-center justify-center gap-1">
                                <span className={`text-xs font-bold ${isDayToday ? 'text-[#C15F3D]' : 'text-[#2C2723]'}`}>
                                  {dayData.dayOfWeekShort}
                                </span>
                                <span className="text-[10px] text-[#8C827A]">
                                  ({getLocalizedVara(dayData.date.getDay(), language).short})
                                </span>
                              </div>
                              <div className="text-[11px] font-bold text-[#2C2723]">
                                {dayData.date.getDate()} {dayData.date.toLocaleDateString('en-US', { month: 'short' })}
                              </div>
                              <div className="text-[9.5px] text-[#C15F3D] font-serif truncate">
                                {getLocalizedSolarMonth(dayData.solarMonthIndex ?? 0, language).short} {dayData.solarDay}
                              </div>
                              <div className="text-[9px] text-[#70675E] truncate">
                                {getLocalizedNakshatra(dayData.nakshatraIndex ?? 0, language)}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* 24-Hour Continuous Timeline Bar (7 synchronized day blocks) */}
                      <div className="grid grid-cols-7 gap-1.5">
                        {week.days.map((dayData, dIdx) => {
                          const isDayToday =
                            today.getFullYear() === dayData.date.getFullYear() &&
                            today.getMonth() === dayData.date.getMonth() &&
                            today.getDate() === dayData.date.getDate();

                          return (
                            <div key={dIdx} className="relative">
                              {/* 24-Hour Timeline Bar for this Day */}
                              <div className="h-9 rounded-lg flex overflow-hidden border border-[#D5CCC0] shadow-2xs bg-white relative">
                                {dayData.intervals.map((interval, iIdx) => {
                                  const durationMin = interval.endMinutes - interval.startMinutes;
                                  const widthPct = Math.max(1, (durationMin / 1440) * 100);
                                  const quality = getIntervalQuality(interval, timelineLayer);
                                  const colors = getQualityColor(quality);

                                  const isHovered =
                                    activeInterval?.interval.startTime24 === interval.startTime24 &&
                                    activeInterval?.date.getDate() === dayData.date.getDate() &&
                                    activeInterval?.date.getMonth() === dayData.date.getMonth();

                                  return (
                                    <div
                                      key={iIdx}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveInterval({
                                          interval,
                                          date: dayData.date,
                                          dayOfWeek: dayData.dayOfWeekShort,
                                          sunriseMinutesFromMidnight: dayData.sunriseMinutesFromMidnight,
                                        });
                                        handleSelectDayAndScroll(dayData.date, dayData.dateStr);
                                      }}
                                      onMouseEnter={() =>
                                        setActiveInterval({
                                          interval,
                                          date: dayData.date,
                                          dayOfWeek: dayData.dayOfWeekShort,
                                          sunriseMinutesFromMidnight: dayData.sunriseMinutesFromMidnight,
                                        })
                                      }
                                      style={{ width: `${widthPct}%` }}
                                      title={`${dayData.dayOfWeekShort} ${interval.startTime24}–${interval.endTime24} (${formatElapsedMinutesAsNazhigai(interval.startMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language)} – ${formatElapsedMinutesAsNazhigai(interval.endMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language, interval.endMinutes === 1440)}) | ${colors.label}`}
                                      className={`h-full relative group cursor-pointer transition-all ${colors.bg} ${colors.hoverBg} ${
                                        isHovered ? 'ring-2 ring-white ring-inset z-10 brightness-110' : ''
                                      } flex flex-col justify-center items-center px-0.5`}
                                    >
                                      {widthPct > 28 && (
                                        <span className={`text-[9px] font-bold ${colors.text} truncate max-w-full font-mono text-center leading-tight`}>
                                          {interval.startTime24}–{interval.endTime24}
                                        </span>
                                      )}
                                      {widthPct > 40 && (
                                        <span className={`text-[8px] ${colors.text} opacity-90 truncate max-w-full font-serif`}>
                                          {timelineLayer === 'chandrabalam'
                                            ? interval.chandraHouse + 'th Rashi'
                                            : interval.taraNameSanskrit}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}

                                {/* Live Current Time Needle if Today */}
                                {isDayToday && (
                                  <div
                                    style={{ left: `${(currentMinuteOfDay / 1440) * 100}%` }}
                                    className="absolute top-0 bottom-0 w-[2px] bg-red-500 shadow-md z-20 pointer-events-none"
                                  >
                                    <div className="w-2 h-2 rounded-full bg-red-600 -translate-x-[3px] -translate-y-1" />
                                  </div>
                                )}
                              </div>

                              {/* 24-Hour Time Markers Underneath (00:00, 06:00, 12:00, 18:00, 24:00) */}
                              <div className="flex justify-between text-[8px] font-mono text-[#8C827A] mt-0.5 px-0.5">
                                <span>00:00</span>
                                <span>06:00</span>
                                <span>12:00</span>
                                <span>18:00</span>
                                <span>24:00</span>
                              </div>

                              {/* Transitions indicator below */}
                              <div className="mt-0.5 flex flex-wrap gap-0.5">
                                {dayData.intervals.map((inv, idx) => {
                                  if (idx === 0) return null;
                                  return (
                                    <span
                                      key={idx}
                                      className="text-[8px] font-mono font-bold bg-[#EFE9DF] text-[#5C554E] px-1 rounded"
                                      title={`Transition at ${inv.startTime24}`}
                                    >
                                      ⚑ {inv.startTime24}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Floating / Active Interval Inspector Bar */}
            {activeInterval ? (
              <div className="p-3 bg-[#FAF3ED] rounded-xl border border-[#EADBCE] flex flex-wrap items-center justify-between gap-3 text-xs animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3.5 h-3.5 rounded-full shrink-0 ${
                      getQualityColor(getIntervalQuality(activeInterval.interval, timelineLayer)).bg
                    }`}
                  />
                  <div>
                    <span className="font-bold text-[#2C2723]">
                      Selected Window: {activeInterval.dayOfWeek} {activeInterval.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • {activeInterval.interval.startTime24} to {activeInterval.interval.endTime24}
                      <span className="ml-1.5 inline-block text-[10.5px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                        {formatElapsedMinutesAsNazhigai(
                          activeInterval.interval.startMinutes - (activeInterval.sunriseMinutesFromMidnight ?? 360),
                          language
                        )}{' '}
                        –{' '}
                        {formatElapsedMinutesAsNazhigai(
                          activeInterval.interval.endMinutes - (activeInterval.sunriseMinutesFromMidnight ?? 360),
                          language,
                          activeInterval.interval.endMinutes === 1440
                        )}
                      </span>
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#5C554E] mt-0.5 text-[11.5px]">
                      <span>
                        <strong className="text-[#C15F3D]">Combined:</strong> {getLocalizedCombinedQuality(activeInterval.interval.combinedQuality, language).bilingual}
                      </span>
                      <span>
                        <strong className="text-[#C15F3D]">Tarabalam:</strong> {getLocalizedTara(activeInterval.interval.taraNumber, language).bilingual} • Star: {getLocalizedNakshatra(activeInterval.interval.nakshatraIndex, language)}
                      </span>
                      <span>
                        <strong className="text-indigo-700">Chandrabalam:</strong> {getLocalizedChandra(activeInterval.interval.chandraHouse, language).bilingual} • Sign: {getLocalizedRashi(activeInterval.interval.rashiIndex, language)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const dtStr = `${activeInterval.date.getFullYear()}-${(activeInterval.date.getMonth() + 1).toString().padStart(2, '0')}-${activeInterval.date.getDate().toString().padStart(2, '0')}`;
                      handleSelectDayAndScroll(activeInterval.date, dtStr);
                    }}
                    className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-bold text-[#C15F3D] cursor-pointer flex items-center gap-1"
                  >
                    <ArrowDown className="w-3 h-3" />
                    <span>View Day Detail</span>
                  </button>
                  <button
                    onClick={() => onSelectDay(activeInterval.date)}
                    className="px-3 py-1 rounded bg-[#D97757] hover:bg-[#C15F3D] text-white font-bold text-xs shadow-2xs cursor-pointer"
                  >
                    View Day Panchangam →
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center text-[11px] text-[#8C827A] font-serif italic py-1">
                Click or hover any segment in the weekly bars above to inspect the combined Tarabalam & Chandrabalam breakdown.
              </div>
            )}
          </div>

          {/* SECTION 2: DAILY DETAIL BREAKDOWN LISTED BELOW ALL WEEKLY BARS */}
          <div className="space-y-2 sm:space-y-4">
            <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#2C2723]">
                  Daily Detailed Breakdown — {monthWeeksData.monthName} {currentYear}
                </h3>
                <p className="text-xs text-[#70675E] font-serif mt-0.5">
                  Full 24-hour timeline schedules, star transitions, and Muhurtham timings for all days of {monthWeeksData.monthName}.
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="text-[11px] font-semibold text-[#5C554E] mr-1">Filter:</span>
                <button
                  onClick={() => setDayFilter('all')}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-all ${
                    dayFilter === 'all'
                      ? 'bg-[#2C2723] text-white'
                      : 'bg-[#FAF8F5] text-[#5C554E] border border-[#DDD5C9] hover:bg-[#F0EAE1]'
                  }`}
                >
                  All Days ({monthWeeksData.monthDays.length})
                </button>
                {monthWeeksData.weeks.map((w) => (
                  <button
                    key={w.weekNumber}
                    onClick={() => setDayFilter(w.weekNumber)}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-all ${
                      dayFilter === w.weekNumber
                        ? 'bg-[#D97757] text-white'
                        : 'bg-[#FAF8F5] text-[#5C554E] border border-[#DDD5C9] hover:bg-[#F0EAE1]'
                    }`}
                  >
                    Week {w.weekNumber}
                  </button>
                ))}
                <button
                  onClick={() => setDayFilter('favorable')}
                  className={`px-2.5 py-1 rounded-md font-bold cursor-pointer transition-all ${
                    dayFilter === 'favorable'
                      ? 'bg-emerald-800 text-white'
                      : 'bg-[#FAF8F5] text-[#5C554E] border border-[#DDD5C9] hover:bg-[#F0EAE1]'
                  }`}
                >
                  Favorable Only
                </button>
              </div>
            </div>

            {/* List of Day Detail Cards */}
            <div className="space-y-2 sm:space-y-3">
              {filteredDays.map((dayData, dIdx) => {
                const isDayToday =
                  today.getFullYear() === dayData.date.getFullYear() &&
                  today.getMonth() === dayData.date.getMonth() &&
                  today.getDate() === dayData.date.getDate();

                const isSelected =
                  selectedDate.getFullYear() === dayData.date.getFullYear() &&
                  selectedDate.getMonth() === dayData.date.getMonth() &&
                  selectedDate.getDate() === dayData.date.getDate();

                return (
                  <div
                    key={dIdx}
                    id={`day-detail-${dayData.dateStr}`}
                    className={`bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border transition-all ${
                      isDayToday
                        ? 'border-[#D97757] bg-[#FFFDFC] ring-2 ring-[#D97757]/30'
                        : isSelected
                        ? 'border-[#C15F3D] ring-2 ring-[#C15F3D]/20'
                        : 'border-[#E8E2D9] hover:border-[#D97757]/60'
                    }`}
                  >
                    {/* Row Top Header: Date & Nakshatra */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2.5 border-b border-[#F0EAE1]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-sm font-bold ${
                            isDayToday
                              ? 'px-2 py-0.5 rounded-full bg-[#D97757] text-white text-xs'
                              : 'text-[#2C2723]'
                          }`}
                        >
                          {getLocalizedVara(dayData.dayOfWeekIndex ?? dayData.date.getDay(), language).short}, {dayData.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#D97757]/10 text-[#C15F3D]">
                          {getLocalizedSolarMonth(dayData.solarMonthIndex ?? 0, language).name} {dayData.solarDay} ({getLocalizedVara(dayData.dayOfWeekIndex ?? dayData.date.getDay(), language).name})
                        </span>
                        <span className="text-xs text-[#70675E] font-serif">
                          Star: <strong>{getLocalizedNakshatra(dayData.nakshatraIndex ?? 0, language)}</strong> ({dayData.nakshatraSanskrit})
                          {dayData.nakshatraEndTimeNazhigai && (
                            <span className="ml-1 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                              {formatLocalizedNazhigai(dayData.nakshatraEndTimeNazhigai, language)}
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-[#70675E] font-serif">
                          • Tithi: <strong>{getLocalizedTithi(dayData.tithiIndex ?? 1, dayData.tithiPaksha || 'Shukla', language).name}</strong>
                          {dayData.tithiEndTimeNazhigai && (
                            <span className="ml-1 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                              {formatLocalizedNazhigai(dayData.tithiEndTimeNazhigai, language)}
                            </span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs font-mono flex-wrap">
                        <span className="text-red-700 bg-red-50/80 px-2 py-0.5 rounded border border-red-100">
                          Rahu: <strong>{dayData.rahuKalam24.start}–{dayData.rahuKalam24.end}</strong>
                        </span>
                        <span className="text-emerald-800 bg-emerald-50/80 px-2 py-0.5 rounded border border-emerald-100">
                          Abhijit: <strong>{dayData.abhijit24.start}–{dayData.abhijit24.end}</strong>
                        </span>
                        <button
                          onClick={() => onSelectDay(dayData.date)}
                          className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-bold text-[#C15F3D] cursor-pointer"
                        >
                          View Panchangam →
                        </button>
                      </div>
                    </div>

                    {/* High-Resolution 24-Hour Timeline Bar */}
                    <div className="space-y-1.5">
                      {/* Layer Title */}
                      <div className="flex items-center justify-between text-[11px] text-[#70675E]">
                        <span className="font-semibold text-[#2C2723] flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-[#D97757]" />
                          <span>
                            {timelineLayer === 'combined' && 'Combined Favorability Bar (Tarabalam + Chandrabalam)'}
                            {timelineLayer === 'tarabalam' && 'Tarabalam (Star Strength) Bar'}
                            {timelineLayer === 'chandrabalam' && 'Chandrabalam (Moon Sign) Bar'}
                            {timelineLayer === 'dual' && 'Dual Comparative Synchronized Bars'}
                          </span>
                        </span>
                        <span className="font-mono text-[10px]">24-Hour Timeline (00:00 to 24:00)</span>
                      </div>

                      {/* DUAL MODE OR SINGLE BAR */}
                      {timelineLayer === 'dual' ? (
                        <div className="space-y-2">
                          {/* 1. Tarabalam Bar */}
                          <div>
                            <span className="text-[10px] font-bold text-[#C15F3D] uppercase tracking-wider block mb-0.5">
                              Tarabalam Bar:
                            </span>
                            <div className="h-8 rounded-lg flex overflow-hidden border border-[#DDD5C9] bg-[#F7F3EE] shadow-2xs">
                              {dayData.intervals.map((inv, idx) => {
                                const widthPct = Math.max(1, ((inv.endMinutes - inv.startMinutes) / 1440) * 100);
                                const col = getQualityColor(inv.taraQuality);
                                return (
                                  <div
                                    key={idx}
                                    style={{ width: `${widthPct}%` }}
                                    className={`h-full ${col.bg} ${col.text} flex items-center justify-between px-2 text-[10px] font-bold border-r border-white/20 last:border-r-0`}
                                    title={`Tarabalam: ${getLocalizedTara(inv.taraNumber, language).bilingual} [${inv.startTime24}–${inv.endTime24}]`}
                                  >
                                    <span className="truncate">{getLocalizedTara(inv.taraNumber, language).bilingual}</span>
                                    <span className="font-mono text-[9px] opacity-90">{inv.startTime24}–{inv.endTime24}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* 2. Chandrabalam Bar */}
                          <div>
                            <span className="text-[10px] font-bold text-indigo-900 uppercase tracking-wider block mb-0.5">
                              Chandrabalam Bar:
                            </span>
                            <div className="h-8 rounded-lg flex overflow-hidden border border-[#DDD5C9] bg-[#F7F3EE] shadow-2xs">
                              {dayData.intervals.map((inv, idx) => {
                                const widthPct = Math.max(1, ((inv.endMinutes - inv.startMinutes) / 1440) * 100);
                                const col = getQualityColor(inv.chandraQuality);
                                return (
                                  <div
                                    key={idx}
                                    style={{ width: `${widthPct}%` }}
                                    className={`h-full ${col.bg} ${col.text} flex items-center justify-between px-2 text-[10px] font-bold border-r border-white/20 last:border-r-0`}
                                    title={`Chandrabalam: ${getLocalizedChandra(inv.chandraHouse, language).bilingual} [${inv.startTime24}–${inv.endTime24}]`}
                                  >
                                    <span className="truncate">{getLocalizedChandra(inv.chandraHouse, language).bilingual}</span>
                                    <span className="font-mono text-[9px] opacity-90">{inv.startTime24}–{inv.endTime24}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* SINGLE UNIFIED TIMELINE BAR */
                        <div className="relative">
                          <div className="h-10 rounded-lg flex overflow-hidden border border-[#D5CCC0] shadow-2xs relative bg-[#F7F3EE]">
                            {dayData.intervals.map((inv, idx) => {
                              const widthPct = Math.max(1, ((inv.endMinutes - inv.startMinutes) / 1440) * 100);
                              const q = getIntervalQuality(inv, timelineLayer);
                              const col = getQualityColor(q);

                              return (
                                <div
                                  key={idx}
                                  style={{ width: `${widthPct}%` }}
                                  onClick={() =>
                                    setActiveInterval({
                                      interval: inv,
                                      date: dayData.date,
                                      dayOfWeek: dayData.dayOfWeekShort,
                                      sunriseMinutesFromMidnight: dayData.sunriseMinutesFromMidnight,
                                    })
                                  }
                                  className={`h-full ${col.bg} ${col.hoverBg} ${col.text} flex items-center justify-between px-2.5 text-xs font-bold border-r border-white/25 last:border-r-0 cursor-pointer transition-all hover:brightness-105`}
                                  title={`${inv.startTime24}–${inv.endTime24} (${formatElapsedMinutesAsNazhigai(inv.startMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language)} – ${formatElapsedMinutesAsNazhigai(inv.endMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language, inv.endMinutes === 1440)}) | ${getLocalizedCombinedQuality(inv.combinedQuality, language).bilingual} | Tara: ${getLocalizedTara(inv.taraNumber, language).bilingual} | Chandra: ${getLocalizedChandra(inv.chandraHouse, language).bilingual}`}
                                >
                                  <div className="truncate flex items-center gap-1.5">
                                    <span className="truncate font-semibold">
                                      {timelineLayer === 'chandrabalam'
                                        ? getLocalizedChandra(inv.chandraHouse, language).bilingual
                                        : timelineLayer === 'tarabalam'
                                        ? getLocalizedTara(inv.taraNumber, language).bilingual
                                        : `${inv.taraNameSanskrit} + ${getLocalizedChandra(inv.chandraHouse, language).bilingual}`}
                                    </span>
                                    {widthPct > 20 && (
                                      <span className="text-[10px] opacity-90 font-normal">
                                        ({getLocalizedCombinedQuality(inv.combinedQuality, language).local})
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono text-[10.5px] opacity-95 shrink-0 ml-1.5 bg-black/20 px-1.5 py-0.5 rounded">
                                    {inv.startTime24} – {inv.endTime24}
                                  </span>
                                </div>
                              );
                            })}

                            {/* Live Current Time marker if today */}
                            {isDayToday && (
                              <div
                                style={{ left: `${(currentMinuteOfDay / 1440) * 100}%` }}
                                className="absolute top-0 bottom-0 w-[2px] bg-red-600 z-20 pointer-events-none"
                              >
                                <div className="w-2.5 h-2.5 rounded-full bg-red-600 -translate-x-[4px] -translate-y-1 ring-2 ring-white" />
                              </div>
                            )}
                          </div>

                          {/* 24-Hour Markers Axis Bar */}
                          <div className="flex justify-between text-[9px] font-mono text-[#8C827A] mt-1 px-1">
                            <span>00:00</span>
                            <span>03:00</span>
                            <span>06:00</span>
                            <span>09:00</span>
                            <span>12:00</span>
                            <span>15:00</span>
                            <span>18:00</span>
                            <span>21:00</span>
                            <span>24:00</span>
                          </div>
                        </div>
                      )}

                      {/* Transition Breakdown Badges */}
                      <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#5C554E] text-[11px]">Timeline Windows:</span>
                        {dayData.intervals.map((inv, idx) => {
                          const q = getIntervalQuality(inv, timelineLayer);
                          const col = getQualityColor(q);
                          const sunriseMin = dayData.sunriseMinutesFromMidnight ?? 360;

                          return (
                            <div
                              key={idx}
                              className={`px-2.5 py-1 rounded-md border text-[11px] flex flex-wrap items-center gap-1.5 bg-white ${col.border}`}
                            >
                              <span className={`w-2 h-2 rounded-full ${col.bg}`} />
                              <span className="font-mono font-bold text-[#2C2723]">
                                {inv.startTime24} – {inv.endTime24}
                              </span>
                              <span className="font-mono text-[10px] font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                                {formatElapsedMinutesAsNazhigai(inv.startMinutes - sunriseMin, language)} – {formatElapsedMinutesAsNazhigai(inv.endMinutes - sunriseMin, language, inv.endMinutes === 1440)}
                              </span>
                              <span className="text-[#70675E]">
                                {inv.taraNameSanskrit} ({inv.taraQuality}) • {inv.chandraHouse}th House
                              </span>
                              <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold ${col.bg} ${col.text}`}>
                                {col.label.split(' • ')[0]}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CLASSIC MONTHLY CALENDAR GRID VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'calendar' && (
        <div className="bg-white rounded-xl shadow-2xs border border-[#E8E2D9] overflow-hidden">
          {/* Header Days */}
          <div className="grid grid-cols-7 border-b border-[#EFE9E0] bg-[#FAF8F5] text-xs font-bold text-[#5C554E]">
            {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
              const vara = getLocalizedVara(dayIdx, language);
              return (
                <div
                  key={dayIdx}
                  className={`py-2 text-center ${dayIdx === 0 ? 'text-red-700 bg-red-50/40' : ''}`}
                >
                  {vara.short} ({vara.name})
                </div>
              );
            })}
          </div>

          {/* Tiles */}
          <div className="grid grid-cols-7 divide-y divide-[#EFE9E0]">
            {Array.from({ length: monthCalendarData.firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[175px] bg-[#FAF9F7]/40 border-r border-[#EFE9E0]" />
            ))}

            {monthCalendarData.tiles.map((tile) => {
              const isToday =
                today.getFullYear() === currentYear &&
                today.getMonth() === currentMonth &&
                today.getDate() === tile.dayNum;

              return (
                <div
                  key={tile.dayNum}
                  onClick={() => onSelectDay(tile.date)}
                  className={`min-h-[195px] p-2 border-r border-[#EFE9E0] last:border-r-0 hover:bg-[#FDFBF7] transition-all cursor-pointer flex flex-col justify-between ${
                    isToday ? 'bg-[#FFF9F5] ring-2 ring-[#D97757] ring-inset' : ''
                  }`}
                >
                  <div>
                    {/* Top Row: Date, Short Tamil Maasam */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-sm font-bold ${
                            isToday
                              ? 'w-6 h-6 rounded-full bg-[#D97757] text-white flex items-center justify-center text-xs'
                              : 'text-[#2C2723]'
                          }`}
                        >
                          {tile.dayNum}
                        </span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                          {getLocalizedSolarMonth(tile.dayTimeline.solarMonthIndex ?? 0, language).short} {tile.dayTimeline.solarDay}
                        </span>
                      </div>

                      <span className="text-[10px] text-[#8C827A] truncate font-serif">
                        {getLocalizedNakshatra(tile.dayTimeline.nakshatraIndex ?? 0, language)}
                      </span>
                    </div>

                    {/* Integrated 24-Hour Timeline Bar on Day Tile */}
                    <div className="my-1.5">
                      <div className="text-[9px] font-bold text-[#5C554E] uppercase tracking-wider flex items-center justify-between mb-0.5">
                        <span>24h Timeline Bar:</span>
                        <span className="text-[8.5px] font-mono text-[#8C827A]">00:00–24:00</span>
                      </div>
                      <div className="h-4 rounded overflow-hidden flex border border-[#DDD5C9] shadow-2xs">
                        {tile.dayTimeline.intervals.map((inv, idx) => {
                          const widthPct = Math.max(1, ((inv.endMinutes - inv.startMinutes) / 1440) * 100);
                          const q = getIntervalQuality(inv, timelineLayer);
                          const col = getQualityColor(q);
                          return (
                            <div
                              key={idx}
                              style={{ width: `${widthPct}%` }}
                              className={`h-full ${col.bg} border-r border-white/20 last:border-r-0`}
                              title={`${inv.startTime24}–${inv.endTime24} (${formatElapsedMinutesAsNazhigai(inv.startMinutes - (tile.dayTimeline.sunriseMinutesFromMidnight ?? 360), language)} – ${formatElapsedMinutesAsNazhigai(inv.endMinutes - (tile.dayTimeline.sunriseMinutesFromMidnight ?? 360), language, inv.endMinutes === 1440)}) | ${getLocalizedCombinedQuality(inv.combinedQuality, language).bilingual}`}
                            />
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-[8px] font-mono text-[#8C827A] mt-0.5">
                        <span>00:00</span>
                        <span>12:00</span>
                        <span>24:00</span>
                      </div>
                    </div>

                    {/* Tarabalam Segments with 24h Time */}
                    <div className="space-y-1 mb-1.5 text-[9.5px]">
                      {tile.dayTimeline.intervals.map((inv, sIdx) => {
                        const q = getIntervalQuality(inv, timelineLayer);
                        const col = getQualityColor(q);
                        return (
                          <div
                            key={sIdx}
                            className={`px-1.5 py-0.5 rounded flex items-center justify-between ${col.bg} ${col.text}`}
                          >
                            <span className="truncate max-w-[70px] font-medium">
                              {getLocalizedTara(inv.taraNumber, language).name}
                            </span>
                            <span className="font-mono text-[8.5px]">
                              {inv.startTime24}–{inv.endTime24}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom: Rahu Kalam & Abhijit (24h) */}
                  <div className="mt-1 pt-1 border-t border-[#F0EAE1] flex items-center justify-between text-[8.5px] font-mono">
                    <span className="text-red-800">Rahu: {tile.dayTimeline.rahuKalam24.start}</span>
                    <span className="text-emerald-800">Abhijit: {tile.dayTimeline.abhijit24.start}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. SINGLE FOCUSED WEEK VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'single-week' && (
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9]">
            <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-[#F0EAE1] mb-2 sm:mb-3 flex-wrap gap-1.5 sm:gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-[#D97757]" />
                <h3 className="text-sm font-bold text-[#2C2723]">
                  Single Week Timeline Bar ({singleWeekRangeLabel})
                </h3>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full font-mono">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                <span>Current Time: <strong>{current24hStr}</strong> (24h)</span>
              </div>
            </div>

            {/* Unified 7-Day Bar Container */}
            <div className="relative border border-[#E5DFD5] rounded-xl bg-[#FAF9F7] p-1.5 sm:p-2.5 overflow-x-auto">
              <div className="grid grid-cols-7 gap-1.5 mb-2 min-w-[760px]">
                {singleWeekData.map((dayData, dIdx) => {
                  const isDayToday =
                    today.getFullYear() === dayData.date.getFullYear() &&
                    today.getMonth() === dayData.date.getMonth() &&
                    today.getDate() === dayData.date.getDate();

                  return (
                    <div
                      key={dIdx}
                      className={`text-center py-1.5 px-1 rounded-lg border transition-all ${
                        isDayToday
                          ? 'bg-[#FFF6EF] border-[#D97757] shadow-2xs'
                          : 'bg-white border-[#EAE3D9]'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <span className={`text-xs font-bold ${isDayToday ? 'text-[#C15F3D]' : 'text-[#2C2723]'}`}>
                          {dayData.dayOfWeekShort}
                        </span>
                        <span className="text-[10px] text-[#8C827A]">
                          ({getLocalizedVara(dayData.dayOfWeekIndex ?? dayData.date.getDay(), language).name})
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#2C2723]">
                        {dayData.date.getDate()} {dayData.date.toLocaleDateString('en-US', { month: 'short' })}
                      </div>
                      <div className="text-[10px] text-[#C15F3D] font-serif">
                        {getLocalizedSolarMonth(dayData.solarMonthIndex ?? 0, language).short} {dayData.solarDay}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-7 gap-1.5 min-w-[760px] relative">
                {singleWeekData.map((dayData, dIdx) => (
                  <div key={dIdx} className="relative">
                    <div className="h-10 rounded-lg flex overflow-hidden border border-[#D5CCC0] shadow-2xs bg-white relative">
                      {dayData.intervals.map((interval, iIdx) => {
                        const durationMin = interval.endMinutes - interval.startMinutes;
                        const widthPct = Math.max(1, (durationMin / 1440) * 100);
                        const quality = getIntervalQuality(interval, timelineLayer);
                        const colors = getQualityColor(quality);

                        return (
                          <div
                            key={iIdx}
                            onClick={() =>
                              setActiveInterval({
                                interval,
                                date: dayData.date,
                                dayOfWeek: dayData.dayOfWeekShort,
                                sunriseMinutesFromMidnight: dayData.sunriseMinutesFromMidnight,
                              })
                            }
                            title={`${interval.startTime24}–${interval.endTime24} (${formatElapsedMinutesAsNazhigai(interval.startMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language)} – ${formatElapsedMinutesAsNazhigai(interval.endMinutes - (dayData.sunriseMinutesFromMidnight ?? 360), language, interval.endMinutes === 1440)}) | ${colors.label}`}
                            style={{ width: `${widthPct}%` }}
                            className={`h-full relative group cursor-pointer transition-all ${colors.bg} ${colors.hoverBg} flex flex-col justify-center items-center px-0.5`}
                          >
                            {widthPct > 28 && (
                              <span className={`text-[9.5px] font-bold ${colors.text} truncate max-w-full font-mono text-center leading-tight`}>
                                {interval.startTime24}–{interval.endTime24}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
