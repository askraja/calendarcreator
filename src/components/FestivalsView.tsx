import React, { useState, useEffect, useMemo } from 'react';
import { Search, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';
import { calculateVaishnavaFestivals } from '../utils/festivals';
import { VaishnavaFestival, LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import { getYearOptions } from '../utils/panchangamData';
import {
  FESTIVAL_CATEGORIES_LOCALIZED,
  VIEW_UI_LABELS,
  getLocalizedSolarMonth,
  getLocalizedNakshatra,
  getLocalizedTithi,
  getLocalizedVara,
  ENGLISH_MONTHS_LOCALIZED,
  ALL_FESTIVALS_LOCALIZED,
  getLocalizedEnglishMonth,
  formatLocalizedNazhigai,
  formatLocalizedGregorianDate,
  getLocalizedLocationName,
} from '../utils/language';
import { FESTIVALS_UI } from '../utils/tabLocalization';
import { getLocalizedFestivalDetails } from '../utils/festivalLocalization';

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
        const locDetails = q ? getLocalizedFestivalDetails(fest, language) : null;
        const locMonth = q && fest.solarMonthIndex !== undefined
          ? getLocalizedSolarMonth(fest.solarMonthIndex, language).name.toLowerCase()
          : '';
        const matchesSearch =
          !q ||
          (locDetails && (
            locDetails.name.toLowerCase().includes(q) ||
            locDetails.significance.toLowerCase().includes(q)
          )) ||
          locMonth.includes(q) ||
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
  }, [festivals, searchQuery, selectedCategory, language]);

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
    const formattedDate = formatLocalizedGregorianDate(dateObj, language, {
      shortMonth: true,
      shortWeekday: true,
      includeWeekday: true,
    });
    const festDetails = getLocalizedFestivalDetails(fest, language);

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
        className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
      >
        <div>
          {/* Top Bar */}
          <div className="flex items-start justify-between gap-2 mb-1 sm:mb-2">
            <div>
              <span
                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1 border ${badgeClass}`}
              >
                {FESTIVAL_CATEGORIES_LOCALIZED[fest.category]?.[language] || fest.category}
              </span>
              <h3 className="text-sm font-bold text-[#2C2723] leading-snug">
                {festDetails.name}
              </h3>
            </div>

            <button
              onClick={() => {
                if (onChangeDate) onChangeDate(dateObj);
                onSelectDate(dateObj);
              }}
              className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors shrink-0 cursor-pointer flex items-center gap-1"
              title={FESTIVALS_UI.viewDayTooltip[language]}
            >
              <Calendar className="w-3 h-3 text-[#D97757]" />
              <span>{formattedDate}</span>
            </button>
          </div>

          {/* Vasara, Solar Month, Tithi & Nakshatra */}
          <div className="mt-1.5 pt-1.5 sm:mt-2.5 sm:pt-2 border-t border-[#F0EAE1] space-y-1 sm:space-y-1.5 text-xs text-[#5C554E]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-semibold text-[#2C2723]">
                {getLocalizedVara(fest.dayOfWeekIndex ?? dateObj.getDay(), language).name}
              </span>
              {fest.solarMonthIndex !== undefined && (
                <>
                  <span className="text-[#8C827A]">•</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-bold text-[#C15F3D]">
                    {getLocalizedSolarMonth(fest.solarMonthIndex, language).name} {fest.solarDay || ''}
                  </span>
                </>
              )}
              {(fest.tithiIndex !== undefined || fest.nakshatraIndex !== undefined) && (
                <>
                  <span className="text-[#8C827A]">•</span>
                  <span className="font-medium text-[#2C2723] flex flex-wrap items-center gap-1">
                    {fest.tithiIndex !== undefined && (
                      <span>
                        {getLocalizedTithi(fest.tithiIndex, fest.tithiPaksha || 'Shukla', language).name}
                        {fest.tithiEndTimeNazhigai && (
                          <span className="ml-1 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                            {formatLocalizedNazhigai(fest.tithiEndTimeNazhigai, language)}
                          </span>
                        )}
                      </span>
                    )}
                    {fest.tithiIndex !== undefined && fest.nakshatraIndex !== undefined && <span>•</span>}
                    {fest.nakshatraIndex !== undefined && (
                      <span>
                        {getLocalizedNakshatra(fest.nakshatraIndex, language)}
                        {fest.nakshatraEndTimeNazhigai && (
                          <span className="ml-1 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                            {formatLocalizedNazhigai(fest.nakshatraEndTimeNazhigai, language)}
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                </>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#4A453F] pt-1">
              {festDetails.significance}
            </p>
          </div>
        </div>

        {/* Customs Section */}
        <div className="mt-2 pt-1.5 sm:mt-3 sm:pt-2.5 border-t border-[#F0EAE1] flex flex-col justify-between">
          <div className="text-[11px] text-[#70675E] bg-[#FAF9F7] p-2 sm:p-2.5 rounded-lg border border-[#EFE9E0]">
            <span className="font-semibold text-[#2C2723] mb-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>
                {VIEW_UI_LABELS.customsObservance[language] || VIEW_UI_LABELS.customsObservance.en}
              </span>
            </span>
            <p className="italic font-serif leading-relaxed text-[#5C554E]">{festDetails.customs}</p>
          </div>

          <div className="mt-1.5 sm:mt-2.5 flex items-center justify-end">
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
    <div className="max-w-6xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Combined Header, Filters & Months Bar */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] space-y-1.5 sm:space-y-2.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 sm:gap-2.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
                {FESTIVALS_UI.badge[language]}
              </span>
              <span className="text-[11px] text-[#8C827A]">
                • {language === 'en'
                  ? `${currentLocation.name} (${currentLocation.stateCountry})`
                  : getLocalizedLocationName(currentLocation, language)}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[#2C2723] mt-0.5 leading-snug">
              {FESTIVALS_UI.title[language]} ({selectedYear})
            </h2>
            <p className="text-[11px] text-[#8C827A] font-serif leading-snug">
              {FESTIVALS_UI.subtitle[language]}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-64">
              <Search className="w-3.5 h-3.5 text-[#8C827A] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={VIEW_UI_LABELS.searchFestivals?.[language] || VIEW_UI_LABELS.searchFestivals?.en}
                className="w-full text-xs pl-8 pr-2.5 py-1.5 border border-[#DDD5C9] rounded-lg bg-[#FAF8F5] focus:border-[#D97757] focus:outline-none text-[#2C2723]"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <label className="text-xs font-semibold text-[#5C554E]">{FESTIVALS_UI.yearLabel[language]}</label>
              <select
                value={selectedYear}
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="text-xs font-bold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
                title={FESTIVALS_UI.selectYear[language]}
              >
                {getYearOptions(selectedYear).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-1.5 sm:pt-2 border-t border-[#EFE9E0]">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#D97757] text-white shadow-xs font-bold'
                  : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border border-[#DDD5C9]'
              }`}
            >
              <span>
                {FESTIVAL_CATEGORIES_LOCALIZED[cat]?.[language] || cat}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                selectedCategory === cat ? 'bg-black/25 text-white' : 'bg-[#EFE9E0] text-[#70675E]'
              }`}>
                {categoryCounts[cat] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {/* Months Subtiles & Single Subtile of All Festivals */}
        <div className="pt-1.5 sm:pt-2 border-t border-[#EFE9E0] space-y-1.5 sm:space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#D97757]" />
              <h3 className="text-xs font-bold text-[#2C2723] uppercase tracking-wide">
                {FESTIVALS_UI.monthsHeading[language]}
              </h3>
              <span className="text-[11px] text-[#8C827A]">
                • {selectedMonth === 'all'
                  ? `${ALL_FESTIVALS_LOCALIZED[language] || ALL_FESTIVALS_LOCALIZED.en} (${filteredFestivals.length})`
                  : `${getLocalizedEnglishMonth(selectedMonth, language).name} ${selectedYear} (${currentMonthFestivals.length})`}
              </span>
            </div>

            {selectedMonth !== 'all' && (
              <button
                onClick={() => setSelectedMonth('all')}
                className="text-xs font-semibold text-[#C15F3D] hover:underline cursor-pointer flex items-center gap-1 transition-colors"
              >
                <span>
                  {FESTIVALS_UI.viewPrefix[language]} {ALL_FESTIVALS_LOCALIZED[language] || ALL_FESTIVALS_LOCALIZED.en} ({filteredFestivals.length})
                </span>
              </button>
            )}
          </div>

          {/* Responsive Grid of Subtiles: Single Subtile for All Festivals + 12 Monthly Subtiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-13 gap-1 sm:gap-1.5">
            {/* 1. Single Subtile of All Festivals */}
            <button
              type="button"
              onClick={() => setSelectedMonth('all')}
              className={`group relative flex flex-col items-center justify-center p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                selectedMonth === 'all'
                  ? 'bg-[#D97757] text-white border-[#C15F3D] shadow-xs font-bold ring-2 ring-[#D97757]/30'
                  : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border-[#DDD5C9]'
              }`}
              title={FESTIVALS_UI.viewAllTitle[language]}
            >
              <span className="text-[11px] font-bold leading-tight truncate max-w-full">
                {ALL_FESTIVALS_LOCALIZED[language] || ALL_FESTIVALS_LOCALIZED.en}
              </span>
              <span className="text-[10px] font-normal leading-tight opacity-80 truncate max-w-full">
                {selectedYear}
              </span>
              <span
                className={`text-[10px] mt-1 px-1.5 py-0.5 rounded-full font-bold transition-all ${
                  selectedMonth === 'all'
                    ? 'bg-black/25 text-white'
                    : 'bg-[#FAF5EF] text-[#C15F3D] border border-[#EADBCE]'
                }`}
              >
                {filteredFestivals.length}
              </span>
            </button>

            {/* 2. Subtiles per Calendar Month (Jan - Dec) */}
            {ENGLISH_MONTHS_LOCALIZED.map((m) => {
              const isSelected = selectedMonth === m.index;
              const count = monthCounts[m.index] || 0;
              const locMonth = getLocalizedEnglishMonth(m.index, language);

              return (
                <button
                  key={m.index}
                  type="button"
                  onClick={() => setSelectedMonth(m.index)}
                  className={`group relative flex flex-col items-center justify-center p-1.5 rounded-lg border text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#D97757] text-white border-[#C15F3D] shadow-xs font-bold ring-2 ring-[#D97757]/30'
                      : count > 0
                        ? 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border-[#DDD5C9]'
                        : 'bg-white/60 text-[#8C827A] hover:bg-[#FAF8F5] border-[#E8E2D9]'
                  }`}
                  title={`${locMonth.name} ${selectedYear} (${count} ${count === 1 ? FESTIVALS_UI.festivalSingular[language] : FESTIVALS_UI.festivalPlural[language]})`}
                >
                  <span className="text-[11px] font-bold leading-tight truncate max-w-full">
                    {locMonth.name}
                  </span>
                  <span className="text-[10px] font-normal leading-tight opacity-80 truncate max-w-full">
                    {locMonth.short}
                  </span>
                  <span
                    className={`text-[10px] mt-1 px-1.5 py-0.5 rounded-full font-bold transition-all ${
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
      </div>

      {/* Festival Cards: Grouped by Month in "All Festivals" Tab, or filtered for the active month */}
      {selectedMonth === 'all' ? (
        filteredFestivals.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-xs text-[#8C827A] border border-[#E8E2D9]">
            {FESTIVALS_UI.noFestivalsYear[language]} ({selectedYear})
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-6">
            {festivalsGroupedByMonth.map((group) => {
              const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
              return (
                <div key={group.monthIndex} className="space-y-2 sm:space-y-3">
                  {/* Month Section Header */}
                  <div className="bg-[#FAF8F5] rounded-xl p-2 sm:p-3 border border-[#E8E2D9] flex items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Calendar className="w-4 h-4 text-[#D97757]" />
                      <h3 className="text-sm font-bold text-[#2C2723]">
                        {locMonth.name} {selectedYear}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                        {group.festivals.length} {group.festivals.length === 1 ? FESTIVALS_UI.festivalSingular[language] : FESTIVALS_UI.festivalPlural[language]}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelectedMonth(group.monthIndex)}
                      className="px-2 sm:px-2.5 py-1 rounded-md text-xs font-semibold text-[#C15F3D] hover:bg-white hover:shadow-2xs border border-transparent hover:border-[#DDD5C9] transition-all cursor-pointer flex items-center gap-1"
                      title={`${FESTIVALS_UI.openWord[language]} ${locMonth.name}`}
                    >
                      <span>{FESTIVALS_UI.openWord[language]} {locMonth.name}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Cards Grid for this Month */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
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
              {FESTIVALS_UI.noFestivalsMonth[language]} ({getLocalizedEnglishMonth(selectedMonth, language).name} {selectedYear})
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FAF8F5] hover:bg-[#F0EAE1] text-[#C15F3D] border border-[#DDD5C9] cursor-pointer"
              >
                {FESTIVALS_UI.clearFilters[language]}
              </button>
              <button
                onClick={() => setSelectedMonth('all')}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#D97757] hover:bg-[#C15F3D] text-white cursor-pointer"
              >
                {FESTIVALS_UI.viewAllFestivals[language]}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
            {currentMonthFestivals.map(renderFestivalCard)}
          </div>
        )
      )}
    </div>
  );
};


