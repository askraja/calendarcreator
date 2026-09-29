import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Calendar, Sparkles, BookOpen, Clock, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { calculateVaishnavaFestivals } from '../utils/festivals';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { VaishnavaFestival, LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import { CoreElementsBanner } from './CoreElementsBanner';
import { getYearOptions } from '../utils/panchangamData';
import {
  FESTIVAL_CATEGORIES_LOCALIZED,
  VIEW_UI_LABELS,
  getLocalizedFestival,
  getLocalizedSolarMonth,
  getLocalizedNakshatra,
  getLocalizedTithi,
  getLocalizedVara,
  getLocalizedGeneric,
  ENGLISH_MONTHS_LOCALIZED,
  ALL_FESTIVALS_LOCALIZED,
  getLocalizedEnglishMonth,
} from '../utils/language';

interface FestivalsViewProps {
  onSelectDate: (date: Date) => void;
  currentLocation?: LocationPreset;
  selectedDate?: Date;
  onChangeDate?: (date: Date) => void;
}

export const FestivalsView: React.FC<FestivalsViewProps> = ({
  onSelectDate,
  currentLocation = LOCATION_PRESETS[0],
  selectedDate = new Date(),
  onChangeDate,
}) => {
  const { language } = useLanguage();
  const now = new Date();
  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime())) ? now : selectedDate;
  const initialYear = validSelectedDate.getFullYear();
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  // Default to the current English calendar month (0 to 11) whenever the tab is opened
  const [selectedMonth, setSelectedMonth] = useState<'all' | number>(() => now.getMonth());

  useEffect(() => {
    setSelectedYear(validSelectedDate.getFullYear());
  }, [validSelectedDate.getFullYear()]);

  const handleYearChange = (newYear: number) => {
    const safeYr = isNaN(newYear) || newYear < 1000 || newYear > 3000 ? new Date().getFullYear() : newYear;
    setSelectedYear(safeYr);
    const maxDays = new Date(safeYr, validSelectedDate.getMonth() + 1, 0).getDate();
    const safeDay = Math.min(validSelectedDate.getDate(), maxDays);
    onChangeDate?.(new Date(safeYr, validSelectedDate.getMonth(), safeDay));
  };

  // Pre-calculate full panchangam for the currently selected day to display in the banner
  const selectedDayPanchangam = useMemo(() => {
    return calculateDailyPanchangam(validSelectedDate, currentLocation);
  }, [validSelectedDate, currentLocation]);

  const festivals = useMemo(() => {
    return calculateVaishnavaFestivals(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  const getFestivalMonth = (dateStr: string): number => {
    const parts = dateStr.split('-');
    return parts.length >= 2 ? parseInt(parts[1], 10) - 1 : 0;
  };

  const filteredFestivals = useMemo(() => {
    return festivals
      .filter((fest) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          fest.nameEnglish.toLowerCase().includes(q) ||
          fest.nameTamil.toLowerCase().includes(q) ||
          fest.solarMonth.toLowerCase().includes(q) ||
          fest.tithiOrStar.toLowerCase().includes(q) ||
          fest.significance.toLowerCase().includes(q) ||
          (fest.aliases && fest.aliases.some((a) => a.toLowerCase().includes(q)));

        const matchesCat =
          selectedCategory === 'All' ||
          fest.category === selectedCategory ||
          (fest.secondaryCategories && fest.secondaryCategories.includes(selectedCategory as any));

        return matchesSearch && matchesCat;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [festivals, searchQuery, selectedCategory]);

  // Count festivals per month matching current search & category
  const monthCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (let i = 0; i < 12; i++) {
      counts[i] = 0;
    }
    filteredFestivals.forEach((fest) => {
      const m = getFestivalMonth(fest.date);
      if (m >= 0 && m < 12) {
        counts[m] = (counts[m] || 0) + 1;
      }
    });
    return counts;
  }, [filteredFestivals]);

  // Festivals grouped by English month for the "All Festivals" view
  const festivalsGroupedByMonth = useMemo(() => {
    const groups: { monthIndex: number; festivals: VaishnavaFestival[] }[] = [];
    for (let i = 0; i < 12; i++) {
      const mFestivals = filteredFestivals.filter((f) => getFestivalMonth(f.date) === i);
      if (mFestivals.length > 0) {
        groups.push({ monthIndex: i, festivals: mFestivals });
      }
    }
    return groups;
  }, [filteredFestivals]);

  // Festivals for the currently selected month tab
  const currentMonthFestivals = useMemo(() => {
    if (selectedMonth === 'all') return filteredFestivals;
    return filteredFestivals.filter((f) => getFestivalMonth(f.date) === selectedMonth);
  }, [filteredFestivals, selectedMonth]);

  const categories = ['All', 'Bhagavan', 'Utsavam', 'Vratam', 'Ekadashi', 'Sankranti', 'Azhvar', 'Acharya'];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: festivals.length };
    categories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = festivals.filter(
          (f) => f.category === cat || f.secondaryCategories?.includes(cat as any)
        ).length;
      }
    });
    return counts;
  }, [festivals]);

  const renderFestivalCard = (fest: VaishnavaFestival) => {
    const rawDate = new Date(fest.date + 'T12:00:00');
    const dateObj = isNaN(rawDate.getTime()) ? new Date() : rawDate;
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    // Badge styling by category
    let badgeClass = 'bg-[#D97757]/10 text-[#C15F3D] border-[#D97757]/20';
    if (fest.category === 'Ekadashi') {
      badgeClass = 'bg-purple-50 text-purple-900 border-purple-200';
    } else if (fest.category === 'Sankranti') {
      badgeClass = 'bg-amber-50 text-amber-900 border-amber-200';
    } else if (fest.category === 'Vratam') {
      badgeClass = 'bg-emerald-50 text-emerald-900 border-emerald-200';
    } else if (fest.category === 'Utsavam') {
      badgeClass = 'bg-rose-50 text-rose-900 border-rose-200';
    } else if (fest.category === 'Bhagavan') {
      badgeClass = 'bg-blue-50 text-blue-900 border-blue-200';
    } else if (fest.category === 'Azhvar') {
      badgeClass = 'bg-teal-50 text-teal-900 border-teal-200';
    } else if (fest.category === 'Acharya') {
      badgeClass = 'bg-indigo-50 text-indigo-900 border-indigo-200';
    }

    return (
      <div
        key={fest.id}
        className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
      >
        <div>
          {/* Top Bar */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1 border ${badgeClass}`}
              >
                {language === 'en'
                  ? fest.category
                  : `${fest.category} (${FESTIVAL_CATEGORIES_LOCALIZED[fest.category]?.[language] || fest.category})`}
              </span>
              <h3 className="text-sm font-bold text-[#2C2723] leading-snug">
                {getLocalizedFestival(fest.nameEnglish, fest.nameTamil, language).bilingual}
              </h3>
            </div>

            <button
              onClick={() => {
                if (onChangeDate) onChangeDate(dateObj);
                onSelectDate(dateObj);
              }}
              className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors shrink-0 cursor-pointer flex items-center gap-1"
              title="View this day in Daily Panchangam"
            >
              <Calendar className="w-3 h-3 text-[#D97757]" />
              <span>{getLocalizedVara(fest.dayOfWeekIndex ?? dateObj.getDay(), language).short}, {formattedDate}</span>
            </button>
          </div>

          {/* Vasara, Solar Month, Tithi & Nakshatra */}
          <div className="mt-2.5 pt-2 border-t border-[#F0EAE1] space-y-1.5 text-xs text-[#5C554E]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-semibold text-[#2C2723]">
                {getLocalizedVara(fest.dayOfWeekIndex ?? dateObj.getDay(), language).name}
              </span>
              <span className="text-[#8C827A]">•</span>
              <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-bold text-[#C15F3D]">
                {fest.solarMonthIndex !== undefined
                  ? `${getLocalizedSolarMonth(fest.solarMonthIndex, language).name} ${fest.solarDay || ''}`
                  : getLocalizedGeneric(fest.solarMonth, fest.solarMonth, language)}
              </span>
              <span className="text-[#8C827A]">•</span>
              <span className="font-medium text-[#2C2723]">
                {fest.tithiIndex !== undefined
                  ? getLocalizedTithi(fest.tithiIndex, fest.tithiPaksha || 'Shukla', language).name
                  : ''}
                {fest.tithiIndex !== undefined && fest.nakshatraIndex !== undefined ? ' • ' : ''}
                {fest.nakshatraIndex !== undefined
                  ? getLocalizedNakshatra(fest.nakshatraIndex, language)
                  : (fest.tithiIndex === undefined ? getLocalizedGeneric(fest.tithiOrStar, fest.tithiOrStar, language) : '')}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#4A453F] pt-1">
              {fest.significance}
            </p>
          </div>
        </div>

        {/* Customs Section */}
        <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex flex-col justify-between">
          <div className="text-[11px] text-[#70675E] bg-[#FAF9F7] p-2.5 rounded-lg border border-[#EFE9E0]">
            <span className="font-semibold text-[#2C2723] mb-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>
                {VIEW_UI_LABELS.customsObservance[language] || VIEW_UI_LABELS.customsObservance.en}
              </span>
            </span>
            <p className="italic font-serif leading-relaxed text-[#5C554E]">{fest.customs}</p>
          </div>

          <div className="mt-2.5 flex items-center justify-end">
            <button
              onClick={() => {
                if (onChangeDate) onChangeDate(dateObj);
                onSelectDate(dateObj);
              }}
              className="text-xs font-semibold text-[#C15F3D] hover:text-[#A84B29] cursor-pointer flex items-center gap-1 transition-colors"
            >
              <span>
                {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
              </span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-12">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
                Vaishnavite Almanac & Sampradaya Days
              </span>
              <span className="text-xs text-[#8C827A]">
                • {currentLocation.name} ({currentLocation.stateCountry})
              </span>
            </div>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              Sri Vaishnava Critical Festivals & Sacred Days ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              Comprehensive observances for Bhogi, Pongal, Kanu, Karadayar Nonbu, Maasi Maham, Upakarmas, Navarathri, Deepavali, Srirangam Pagal Pathu & Ira Pathu, Vaikuntha Ekadashi, Sri Jayanthi, and Panguni Uthiram.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-semibold text-[#5C554E]">Year:</label>
            <select
              value={selectedYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="text-xs font-bold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2.5 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
              title="Select Year"
            >
              {getYearOptions(selectedYear).map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Input Row */}
        <div className="pt-3 border-t border-[#EFE9E0]">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-[#8C827A] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={VIEW_UI_LABELS.searchFestivals?.[language] || VIEW_UI_LABELS.searchFestivals?.en || 'Search Pongal, Upakarma, Navarathri, Srirangam, Jayanthi...'}
              className="w-full text-xs pl-8 pr-3 py-2 border border-[#DDD5C9] rounded-lg bg-[#FAF8F5] focus:border-[#D97757] focus:outline-none text-[#2C2723]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#D97757] text-white shadow-xs font-bold'
                  : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border border-[#DDD5C9]'
              }`}
            >
              <span>
                {language === 'en'
                  ? cat
                  : `${cat} (${FESTIVAL_CATEGORIES_LOCALIZED[cat]?.[language] || cat})`}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                selectedCategory === cat ? 'bg-black/25 text-white' : 'bg-[#EFE9E0] text-[#70675E]'
              }`}>
                {categoryCounts[cat] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* English Month Subtiles & Single Subtile of All Festivals */}
      <div className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#D97757]" />
            <h3 className="text-xs font-bold text-[#2C2723] uppercase tracking-wide">
              {language === 'ta' ? 'ஆங்கில மாத வாரியான பிரிவுகள்' : 'English Month Subtiles'}
            </h3>
            <span className="text-[11px] text-[#8C827A]">
              • {selectedMonth === 'all'
                ? `${ALL_FESTIVALS_LOCALIZED[language] || 'All Festivals'} (${filteredFestivals.length})`
                : `${getLocalizedEnglishMonth(selectedMonth, language).name} ${selectedYear} (${currentMonthFestivals.length})`}
            </span>
          </div>

          {selectedMonth !== 'all' && (
            <button
              onClick={() => setSelectedMonth('all')}
              className="text-xs font-semibold text-[#C15F3D] hover:underline cursor-pointer flex items-center gap-1 transition-colors"
            >
              <span>← View {ALL_FESTIVALS_LOCALIZED[language] || 'All Festivals'} ({filteredFestivals.length})</span>
            </button>
          )}
        </div>

        {/* Responsive Grid of Subtiles: Single Subtile for All Festivals + 12 Monthly Subtiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-13 gap-1.5 sm:gap-2">
          {/* 1. Single Subtile of All Festivals */}
          <button
            type="button"
            onClick={() => setSelectedMonth('all')}
            className={`group relative flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
              selectedMonth === 'all'
                ? 'bg-[#D97757] text-white border-[#C15F3D] shadow-xs font-bold ring-2 ring-[#D97757]/30'
                : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border-[#DDD5C9]'
            }`}
            title="View all festivals across all months"
          >
            <span className="text-xs font-bold leading-tight truncate max-w-full">
              {ALL_FESTIVALS_LOCALIZED[language] || 'All Festivals'}
            </span>
            <span className="text-[10px] font-normal leading-tight opacity-80 truncate max-w-full">
              {selectedYear}
            </span>
            <span
              className={`text-[10px] mt-1.5 px-2 py-0.5 rounded-full font-bold transition-all ${
                selectedMonth === 'all'
                  ? 'bg-black/25 text-white'
                  : 'bg-[#FAF5EF] text-[#C15F3D] border border-[#EADBCE]'
              }`}
            >
              {filteredFestivals.length}
            </span>
          </button>

          {/* 2. Subtiles per English Month (Jan - Dec) */}
          {ENGLISH_MONTHS_LOCALIZED.map((m) => {
            const isSelected = selectedMonth === m.index;
            const count = monthCounts[m.index] || 0;
            const locMonth = getLocalizedEnglishMonth(m.index, language);

            return (
              <button
                key={m.index}
                type="button"
                onClick={() => setSelectedMonth(m.index)}
                className={`group relative flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D97757] text-white border-[#C15F3D] shadow-xs font-bold ring-2 ring-[#D97757]/30'
                    : count > 0
                      ? 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border-[#DDD5C9]'
                      : 'bg-white/60 text-[#8C827A] hover:bg-[#FAF8F5] border-[#E8E2D9]'
                }`}
                title={`${locMonth.name} ${selectedYear} (${count} festivals)`}
              >
                <span className="text-xs font-bold leading-tight truncate max-w-full">
                  {locMonth.name}
                </span>
                <span className="text-[10px] font-normal leading-tight opacity-80 truncate max-w-full">
                  {m.short}
                </span>
                <span
                  className={`text-[10px] mt-1.5 px-2 py-0.5 rounded-full font-bold transition-all ${
                    isSelected
                      ? 'bg-black/25 text-white'
                      : count > 0
                        ? 'bg-white text-[#C15F3D] border border-[#DDD5C9]'
                        : 'bg-[#F2ECE3] text-[#A3998F]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Core Panchangam Elements Banner */}
      <CoreElementsBanner
        panchangam={selectedDayPanchangam}
        selectedDate={validSelectedDate}
        titleSuffix="Vaishnavite Sacred Days"
      />

      {/* Specific Month Tab Header (when an individual month is selected) */}
      {selectedMonth !== 'all' && (
        <div className="bg-white rounded-xl p-3.5 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedMonth((prev) => (typeof prev === 'number' ? (prev === 0 ? 11 : prev - 1) : 0))}
              className="p-1.5 rounded-lg border border-[#DDD5C9] bg-[#FAF8F5] hover:bg-[#F0EAE1] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#2C2723]">
                  {getLocalizedEnglishMonth(selectedMonth, language).name} {selectedYear}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                  {currentMonthFestivals.length} {currentMonthFestivals.length === 1 ? 'Festival' : 'Festivals'}
                </span>
              </div>
              <p className="text-[11px] text-[#8C827A] mt-0.5">
                Sri Vaishnava observances occurring in {ENGLISH_MONTHS_LOCALIZED[selectedMonth].name} {selectedYear}
              </p>
            </div>

            <button
              onClick={() => setSelectedMonth((prev) => (typeof prev === 'number' ? (prev === 11 ? 0 : prev + 1) : 0))}
              className="p-1.5 rounded-lg border border-[#DDD5C9] bg-[#FAF8F5] hover:bg-[#F0EAE1] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setSelectedMonth('all')}
            className="px-3 py-1.5 rounded-lg border border-[#DDD5C9] bg-[#FAF8F5] hover:bg-[#F0EAE1] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>View All Months ({filteredFestivals.length})</span>
          </button>
        </div>
      )}

      {/* Festival Cards: Grouped by Month in "All Festivals" Tab, or filtered for the active month */}
      {selectedMonth === 'all' ? (
        filteredFestivals.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-xs text-[#8C827A] border border-[#E8E2D9]">
            No festivals found matching your search or category filter for {selectedYear}.
          </div>
        ) : (
          <div className="space-y-6">
            {festivalsGroupedByMonth.map((group) => {
              const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
              return (
                <div key={group.monthIndex} className="space-y-3">
                  {/* Month Section Header */}
                  <div className="bg-[#FAF8F5] rounded-xl p-3 border border-[#E8E2D9] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-[#D97757]" />
                      <h3 className="text-sm font-bold text-[#2C2723]">
                        {locMonth.name} {selectedYear}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                        {group.festivals.length} {group.festivals.length === 1 ? 'Festival' : 'Festivals'}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedMonth(group.monthIndex)}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold text-[#C15F3D] hover:bg-white hover:shadow-2xs border border-transparent hover:border-[#DDD5C9] transition-all cursor-pointer flex items-center gap-1"
                      title={`Open ${ENGLISH_MONTHS_LOCALIZED[group.monthIndex].name} Tab`}
                    >
                      <span>Open {ENGLISH_MONTHS_LOCALIZED[group.monthIndex].name} Tab</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Cards Grid for this Month */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {group.festivals.map(renderFestivalCard)}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Individual Month Tab View */
        currentMonthFestivals.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-xs text-[#8C827A] border border-[#E8E2D9] space-y-3">
            <p>
              No festivals found in {getLocalizedEnglishMonth(selectedMonth, language).name} {selectedYear} matching your criteria.
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FAF8F5] hover:bg-[#F0EAE1] text-[#C15F3D] border border-[#DDD5C9] cursor-pointer"
              >
                Clear Search & Filters
              </button>
              <button
                onClick={() => setSelectedMonth('all')}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#D97757] hover:bg-[#C15F3D] text-white cursor-pointer"
              >
                View All Festivals
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentMonthFestivals.map(renderFestivalCard)}
          </div>
        )
      )}
    </div>
  );
};


