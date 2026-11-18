import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, Calendar, BookOpen, Star, Info, Heart, Building2, Search, Filter, Compass, UserCheck, ArrowRight } from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import {
  AZHVARS,
  KEY_ACHARYAS,
  getMonthlyThiruvonamDays,
  MUTT_PONTIFFS,
  calculatePontiffAnniversaries,
  calculateAzhvarAnniversaries,
  calculateAcharyaAnniversaries,
  MuttInstitution
} from '../utils/sndgData';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import { getYearOptions } from '../utils/panchangamData';
import {
  SNDG_SUBTABS_LOCALIZED,
  getBilingualUI,
  VIEW_UI_LABELS,
  formatBilingual,
  getLocalizedMutt,
  getLocalizedPontiff,
  getLocalizedAzhvar,
  getLocalizedAcharya,
  getLocalizedGeneric,
  getLocalizedVara,
  getLocalizedSolarMonth,
  getLocalizedNakshatra,
  getLocalizedTithi,
  getLocalizedEnglishMonth,
  formatLocalizedNazhigai
} from '../utils/language';

interface SNDGViewProps {
  onSelectDate: (date: Date) => void;
  currentLocation?: LocationPreset;
  selectedDate?: Date;
  onChangeDate?: (date: Date) => void;
}

export const SNDGView: React.FC<SNDGViewProps> = ({
  onSelectDate,
  currentLocation = LOCATION_PRESETS[0],
  selectedDate = new Date(),
  onChangeDate,
}) => {
  const { language } = useLanguage();
  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime())) ? new Date() : selectedDate;
  const initialYear = validSelectedDate.getFullYear();
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [activeSubtab, setActiveSubtab] = useState<'thiruvonam' | 'azhvars' | 'acharyas' | 'pontiffs'>('pontiffs');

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

  const handleDaySelect = (d: Date) => {
    onChangeDate?.(d);
    onSelectDate(d);
  };
  
  // Pontiff sub-filters
  const [selectedMuttFilter, setSelectedMuttFilter] = useState<'all' | MuttInstitution>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyCurrentPontiffs, setOnlyCurrentPontiffs] = useState(false);

  // Thiruvonam days dynamically calculated and sorted chronologically
  const thiruvonamDays = useMemo(() => {
    return getMonthlyThiruvonamDays(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  // Azhvar anniversaries dynamically calculated and sorted chronologically
  const azhvarAnniversaries = useMemo(() => {
    return calculateAzhvarAnniversaries(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  // Acharya anniversaries dynamically calculated and sorted chronologically
  const acharyaAnniversaries = useMemo(() => {
    return calculateAcharyaAnniversaries(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  // Compute exact calculated anniversary dates for the chosen year
  const pontiffAnniversaries = useMemo(() => {
    return calculatePontiffAnniversaries(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  // Filtered pontiffs - strictly chronological
  const filteredPontiffs = useMemo(() => {
    return pontiffAnniversaries
      .filter(item => {
        if (selectedMuttFilter !== 'all' && item.pontiff.mutt !== selectedMuttFilter) return false;
        if (onlyCurrentPontiffs && !item.pontiff.isCurrentPontiff) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.pontiff.nameEnglish.toLowerCase().includes(q) || item.pontiff.nameTamil.includes(q);
          const matchPattam = item.pontiff.pattam.toLowerCase().includes(q) || item.pontiff.pattamTamil.includes(q);
          const matchMutt = item.pontiff.muttNameEnglish.toLowerCase().includes(q) || item.pontiff.muttNameTamil.includes(q);
          const matchStar = item.pontiff.nakshatraEnglish.toLowerCase().includes(q) || item.pontiff.nakshatraTamil.includes(q);
          const matchMonth = item.pontiff.solarMonthEnglish.toLowerCase().includes(q) || item.pontiff.solarMonthTamil.includes(q);
          return matchName || matchPattam || matchMutt || matchStar || matchMonth;
        }
        return true;
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [pontiffAnniversaries, selectedMuttFilter, onlyCurrentPontiffs, searchQuery]);

  const muttCounts = useMemo(() => {
    return {
      all: pontiffAnniversaries.length,
      andavan: pontiffAnniversaries.filter(p => p.pontiff.mutt === 'andavan').length,
      ahobila: pontiffAnniversaries.filter(p => p.pontiff.mutt === 'ahobila').length,
      parakala: pontiffAnniversaries.filter(p => p.pontiff.mutt === 'parakala').length,
      current: pontiffAnniversaries.filter(p => p.pontiff.isCurrentPontiff).length
    };
  }, [pontiffAnniversaries]);

  const groupItemsByMonth = <T,>(items: T[], getDateObj: (item: T) => Date) => {
    const groups: { monthIndex: number; items: T[] }[] = [];
    for (let m = 0; m < 12; m++) {
      const mItems = items.filter((item) => getDateObj(item).getMonth() === m);
      if (mItems.length > 0) {
        groups.push({ monthIndex: m, items: mItems });
      }
    }
    return groups;
  };

  const pontiffsGroupedByMonth = useMemo(
    () => groupItemsByMonth(filteredPontiffs, (item) => item.date),
    [filteredPontiffs]
  );

  const thiruvonamGroupedByMonth = useMemo(
    () =>
      groupItemsByMonth(thiruvonamDays, (row) => new Date(row.date + 'T12:00:00')),
    [thiruvonamDays]
  );

  const azhvarsGroupedByMonth = useMemo(
    () => groupItemsByMonth(azhvarAnniversaries, (item) => item.date),
    [azhvarAnniversaries]
  );

  const acharyasGroupedByMonth = useMemo(
    () => groupItemsByMonth(acharyaAnniversaries, (item) => item.date),
    [acharyaAnniversaries]
  );

  return (
    <div className="max-w-6xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
                Sri Vaishnava Sampradaya
              </span>
              <span className="text-xs text-[#8C827A] font-serif">
                SNDG
              </span>
            </div>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              Seattle 4000 Divyaprabandha Ghoshti ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              Observances for Thiruvonam, 12 Azhvars, Poorvacharyas, and Pontiffs of Andavan Ashramam, Ahobila Mutt, and Parakala Mutt.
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

        {/* Subtabs */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2 pt-2 sm:mt-4 sm:pt-3 border-t border-[#EFE9E0]">
          <button
            onClick={() => setActiveSubtab('pontiffs')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubtab === 'pontiffs'
                ? 'bg-[#D97757] text-white shadow-2xs'
                : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1]'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>
              {language === 'en'
                ? SNDG_SUBTABS_LOCALIZED.pontiffs.en
                : `${SNDG_SUBTABS_LOCALIZED.pontiffs.en} (${SNDG_SUBTABS_LOCALIZED.pontiffs[language] || SNDG_SUBTABS_LOCALIZED.pontiffs.en})`}
            </span>
          </button>

          <button
            onClick={() => setActiveSubtab('thiruvonam')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubtab === 'thiruvonam'
                ? 'bg-[#D97757] text-white shadow-2xs'
                : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1]'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>
              {language === 'en'
                ? SNDG_SUBTABS_LOCALIZED.thiruvonam.en
                : `${SNDG_SUBTABS_LOCALIZED.thiruvonam.en} (${SNDG_SUBTABS_LOCALIZED.thiruvonam[language] || SNDG_SUBTABS_LOCALIZED.thiruvonam.en})`}
            </span>
          </button>

          <button
            onClick={() => setActiveSubtab('azhvars')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubtab === 'azhvars'
                ? 'bg-[#D97757] text-white shadow-2xs'
                : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {language === 'en'
                ? SNDG_SUBTABS_LOCALIZED.azhvars.en
                : `${SNDG_SUBTABS_LOCALIZED.azhvars.en} (${SNDG_SUBTABS_LOCALIZED.azhvars[language] || SNDG_SUBTABS_LOCALIZED.azhvars.en})`}
            </span>
          </button>

          <button
            onClick={() => setActiveSubtab('acharyas')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubtab === 'acharyas'
                ? 'bg-[#D97757] text-white shadow-2xs'
                : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {language === 'en'
                ? SNDG_SUBTABS_LOCALIZED.acharyas.en
                : `${SNDG_SUBTABS_LOCALIZED.acharyas.en} (${SNDG_SUBTABS_LOCALIZED.acharyas[language] || SNDG_SUBTABS_LOCALIZED.acharyas.en})`}
            </span>
          </button>
        </div>
      </div>

      {/* Subtab 4: Mutt & Ashramam Pontiffs Subsection */}
      {activeSubtab === 'pontiffs' && (
        <div className="space-y-2 sm:space-y-4">
          {/* Informational Guidance Banner */}
          <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 sm:gap-4">
              <div>
                <h3 className="font-bold text-[#2C2723] text-sm flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#D97757]" />
                  <span>Pontiffs of Srimath Andavan Ashramam, Sri Ahobila Mutt & Sri Parakala Mutt</span>
                </h3>
                <p className="text-xs text-[#70675E] font-serif mt-1 leading-relaxed">
                  Identifies the exact annual <strong>Thirunakshathiram (Avatara Jayanthi)</strong> anniversary days 
                  for the revered Peetadhipathis, calculated dynamically using solar transit (Sauramana Maasam) and Suryodaya Vyapini Nakshatra for <strong>{selectedYear}</strong>.
                </p>
              </div>

              {/* Institution Breakdown Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                  {getLocalizedMutt('andavan', language).bilingual} ({muttCounts.andavan})
                </span>
                <span className="px-2.5 py-1 rounded-md bg-red-50 text-red-800 border border-red-200 font-medium">
                  {getLocalizedMutt('ahobila', language).bilingual} ({muttCounts.ahobila})
                </span>
                <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200 font-medium">
                  {getLocalizedMutt('parakala', language).bilingual} ({muttCounts.parakala})
                </span>
              </div>
            </div>

            {/* Filter Controls Row */}
            <div className="mt-2 pt-2 sm:mt-4 sm:pt-3 border-t border-[#EFE9E0] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              {/* Institution Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setSelectedMuttFilter('all')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selectedMuttFilter === 'all'
                      ? 'bg-[#2C2723] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#DDD5C9]'
                  }`}
                >
                  All Institutions ({muttCounts.all})
                </button>

                <button
                  onClick={() => setSelectedMuttFilter('andavan')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selectedMuttFilter === 'andavan'
                      ? 'bg-emerald-700 text-white shadow-2xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                  }`}
                >
                  Andavan Ashramam ({muttCounts.andavan})
                </button>

                <button
                  onClick={() => setSelectedMuttFilter('ahobila')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selectedMuttFilter === 'ahobila'
                      ? 'bg-red-700 text-white shadow-2xs'
                      : 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-200'
                  }`}
                >
                  Ahobila Mutt ({muttCounts.ahobila})
                </button>

                <button
                  onClick={() => setSelectedMuttFilter('parakala')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    selectedMuttFilter === 'parakala'
                      ? 'bg-indigo-700 text-white shadow-2xs'
                      : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  Parakala Mutt ({muttCounts.parakala})
                </button>
              </div>

              {/* Search & Current Pontiffs Toggle */}
              <div className="flex items-center gap-2 flex-wrap">
                <label className="flex items-center gap-1.5 text-xs text-[#5C554E] cursor-pointer bg-[#FAF8F5] px-2.5 py-1 rounded-md border border-[#DDD5C9] hover:bg-[#F0EAE1]">
                  <input
                    type="checkbox"
                    checked={onlyCurrentPontiffs}
                    onChange={(e) => setOnlyCurrentPontiffs(e.target.checked)}
                    className="accent-[#D97757] rounded"
                  />
                  <span className="font-semibold text-[#2C2723]">Current Pontiffs Only ({muttCounts.current})</span>
                </label>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8C827A]" />
                  <input
                    type="text"
                    placeholder="Search pontiff, star, month..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-2.5 py-1 text-xs border border-[#DDD5C9] rounded-md bg-[#FAF8F5] focus:outline-none focus:border-[#D97757] w-48 text-[#2C2723]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Grouped by Month */}
          {filteredPontiffs.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center text-xs text-[#8C827A] border border-[#E8E2D9]">
              No pontiffs matched your search or filter criteria.
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-6">
              {pontiffsGroupedByMonth.map((group) => {
                const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
                return (
                  <div key={group.monthIndex} className="space-y-2 sm:space-y-3">
                    <div className="bg-[#FAF8F5] rounded-xl p-2 sm:p-3 border border-[#E8E2D9] flex items-center justify-between gap-2 sm:gap-3">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <Calendar className="w-4 h-4 text-[#D97757]" />
                        <h3 className="text-sm font-bold text-[#2C2723]">
                          {locMonth.name} {selectedYear}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                          {group.items.length} {group.items.length === 1 ? 'Observance' : 'Observances'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
                      {group.items.map((item) => {
                const isAndavan = item.pontiff.mutt === 'andavan';
                const isAhobila = item.pontiff.mutt === 'ahobila';
                const isParakala = item.pontiff.mutt === 'parakala';

                const muttBadgeClass = isAndavan
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : isAhobila
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200';

                return (
                  <div
                    key={item.pontiff.id}
                    className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${muttBadgeClass}`}>
                            {getLocalizedMutt(item.pontiff.mutt, language).bilingual}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FAF8F5] text-[#5C554E] border border-[#EDE5DA]">
                            {getLocalizedGeneric(item.pontiff.pattam, item.pontiff.pattamTamil, language)}
                          </span>
                        </div>

                        {item.pontiff.isCurrentPontiff && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 text-amber-700" />
                            <span>
                              {VIEW_UI_LABELS.currentPontiff[language] || VIEW_UI_LABELS.currentPontiff.en}
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Pontiff Name */}
                      <h3 className="text-sm font-bold text-[#2C2723] leading-snug">
                        {getLocalizedPontiff(item.pontiff.nameEnglish, item.pontiff.nameTamil, language).bilingual}
                      </h3>

                      {/* Traditional Janma Star & Month */}
                      <div className="mt-2.5 pt-2 border-t border-[#F0EAE1] flex items-center justify-between text-xs">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.traditionalStar[language] || VIEW_UI_LABELS.traditionalStar.en}
                        </span>
                        <span className="font-bold text-[#2C2723]">
                          {item.pontiff.solarMonthIndex !== undefined
                            ? getLocalizedSolarMonth(item.pontiff.solarMonthIndex, language).name
                            : getLocalizedGeneric(item.pontiff.solarMonthEnglish, item.pontiff.solarMonthTamil, language)} • {item.pontiff.nakshatraIndex !== undefined
                            ? getLocalizedNakshatra(item.pontiff.nakshatraIndex, language)
                            : getLocalizedGeneric(item.pontiff.nakshatraEnglish, item.pontiff.nakshatraTamil, language)}
                        </span>
                      </div>

                      {/* Highlight Box: Calculated Thirunakshathiram for the Selected Year */}
                      <div className="mt-2 p-2 sm:mt-3 sm:p-3 rounded-lg bg-[#FAF5EE] border border-[#E8DCCB] space-y-1 sm:space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#8A3B14] flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#D97757]" />
                            <span>
                              {selectedYear} {VIEW_UI_LABELS.thirunakshathiramDay[language] || VIEW_UI_LABELS.thirunakshathiramDay.en}
                            </span>
                          </span>
                          <span className="text-[11px] font-semibold text-[#8C827A]">
                            {item.dayOfWeekIndex !== undefined
                              ? getLocalizedVara(item.dayOfWeekIndex, language).name
                              : getLocalizedGeneric(item.dayOfWeek, item.dayOfWeek, language)}
                          </span>
                        </div>

                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-bold text-[#2C2723]">
                            {item.date.toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </span>
                          <span className="text-xs font-bold text-[#C15F3D]">
                            {item.solarMonthIndex !== undefined
                              ? getLocalizedSolarMonth(item.solarMonthIndex, language).name
                              : getLocalizedGeneric(item.pontiff.solarMonthEnglish, item.solarMonthTamil, language)} {item.solarDay}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-2 text-[11px] text-[#5C554E] pt-1 border-t border-[#E8DCCB]/60">
                          <div>
                            {VIEW_UI_LABELS.starAtSunrise[language] || VIEW_UI_LABELS.starAtSunrise.en}{' '}
                            <strong>
                              {item.nakshatraIndex !== undefined
                                ? getLocalizedNakshatra(item.nakshatraIndex, language)
                                : getLocalizedGeneric(item.pontiff.nakshatraEnglish, item.nakshatraTamil, language)}
                            </strong>
                            {item.nakshatraEndTimeNazhigai && (
                              <span className="block mt-0.5">
                                <span className="inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                                  {formatLocalizedNazhigai(item.nakshatraEndTimeNazhigai, language)}
                                </span>
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            {VIEW_UI_LABELS.tithiLabel[language] || VIEW_UI_LABELS.tithiLabel.en}{' '}
                            <strong>
                              {item.tithiIndex !== undefined
                                ? getLocalizedTithi(item.tithiIndex, item.tithiPaksha || 'Shukla', language).name
                                : getLocalizedTithi(1, 'Shukla', language).name}
                            </strong>
                            {item.tithiEndTimeNazhigai && (
                              <span className="block mt-0.5">
                                <span className="inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                                  {formatLocalizedNazhigai(item.tithiEndTimeNazhigai, language)}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Significance Note */}
                      <p className="text-xs leading-relaxed text-[#5C554E] mt-3 font-serif">
                        {item.pontiff.significance}
                      </p>

                      {/* Thaniyan Snippet if available */}
                      {item.pontiff.thaniyanSummary && (
                        <div className="mt-2.5 text-[11px] text-[#70675E] bg-[#FAF8F5] p-2 rounded border border-[#EFE9E0] italic font-serif">
                          <span className="font-bold text-[#2C2723] not-italic block mb-0.5">
                            {VIEW_UI_LABELS.thaniyanLabel[language] || VIEW_UI_LABELS.thaniyanLabel.en}
                          </span>
                          {item.pontiff.thaniyanSummary}
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="mt-2 pt-2 sm:mt-4 sm:pt-2.5 border-t border-[#F0EAE1] flex items-center justify-between">
                      <span className="text-[10px] text-[#8C827A]">
                        {item.pontiff.muttNameEnglish}
                      </span>
                      <button
                        onClick={() => handleDaySelect(item.date)}
                        className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#C15F3D] cursor-pointer flex items-center gap-1 transition-colors"
                      >
                        <span>View Day</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Subtab 1: Monthly Thiruvonam Table */}
      {activeSubtab === 'thiruvonam' && (
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-[#D97757]" />
              Sacred Significance of Thiruvonam (Shravana Nakshatra)
            </h3>
            <p className="leading-relaxed font-serif">
              Thiruvonam is the divine Janma Nakshatra of <strong>Lord Srinivasa (Balaji)</strong>, 
              <strong>Lord Oppiliappan</strong>, and <strong>Thoopul Nigamantha Mahadesikan (Swami Desikan)</strong>.
              In Srivaishnava homes and Divya Desams, Shravana Vratam is observed with specialized Aradhana, recitation of
              Desika Stotras, Divya Prabandham, and Lighting of the sacred Shravana Deepam at dusk.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-2xs border border-[#E8E2D9] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#2C2723]">
                <thead className="bg-[#FAF8F5] border-b border-[#EFE9E0] text-[11px] font-bold text-[#5C554E] uppercase">
                  <tr>
                    <th className="py-1.5 sm:py-2.5 px-2 sm:px-4">Solar Maasam</th>
                    <th className="py-1.5 sm:py-2.5 px-2 sm:px-4">Gregorian Date</th>
                    <th className="py-1.5 sm:py-2.5 px-2 sm:px-4">Temple Observances</th>
                    <th className="py-1.5 sm:py-2.5 px-2 sm:px-4">SNDG Srivaishnava Vidhi</th>
                    <th className="py-1.5 sm:py-2.5 px-2 sm:px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9E0]">
                  {thiruvonamGroupedByMonth.map((group) => {
                    const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
                    return (
                      <React.Fragment key={group.monthIndex}>
                        <tr className="bg-[#FAF3ED] border-y border-[#EADBCE]">
                          <td colSpan={5} className="py-1.5 sm:py-2 px-2 sm:px-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#D97757]" />
                              <span className="text-xs font-bold text-[#2C2723]">
                                {locMonth.name} {selectedYear}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-[#C15F3D] border border-[#EADBCE]">
                                {group.items.length}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {group.items.map((row, idx) => {
                          const dateObj = new Date(row.date + 'T12:00:00');
                          const localizedMonth = row.solarMonthIndex !== undefined
                            ? `${getLocalizedSolarMonth(row.solarMonthIndex, language).name} ${row.solarDay || ''}`
                            : row.solarMonthTamil;
                          const localizedVara = getLocalizedVara(dateObj.getDay(), language).short;

                          return (
                            <tr key={`${group.monthIndex}-${idx}`} className="hover:bg-[#FDFBF7] transition-colors">
                              <td className="py-2 sm:py-3 px-2 sm:px-4 font-bold text-[#C15F3D]">
                                {localizedMonth}
                              </td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 font-semibold text-[#2C2723]">
                                {localizedVara}, {dateObj.toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#5C554E]">
                                <span className="font-semibold text-[#2C2723] block">{row.templeObservances}</span>
                                <span className="text-[11px] text-[#8C827A] font-serif block">Special Deepam at dusk</span>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                                  {row.nakshatraEndTimeNazhigai && (
                                    <span className="inline-block font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                                      {getLocalizedNakshatra(22, language)}: {row.nakshatraEndTime ? `${row.nakshatraEndTime} • ` : ''}{formatLocalizedNazhigai(row.nakshatraEndTimeNazhigai, language)}
                                    </span>
                                  )}
                                  {row.tithiIndex !== undefined && row.tithiEndTimeNazhigai && (
                                    <span className="inline-block font-mono font-semibold text-[#5C554E] bg-[#FAF8F5] border border-[#E0D6C8] px-1.5 py-0.2 rounded">
                                      {getLocalizedTithi(row.tithiIndex, row.tithiPaksha || 'Shukla', language).name}: {formatLocalizedNazhigai(row.tithiEndTimeNazhigai, language)}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-[#5C554E]">
                                {row.notes}
                              </td>
                              <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                                <button
                                  onClick={() => handleDaySelect(dateObj)}
                                  className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#C15F3D] cursor-pointer"
                                >
                                  View Day
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: The 12 Azhvars (Chronological Order) */}
      {activeSubtab === 'azhvars' && (
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-3.5 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E] flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="font-bold text-[#C15F3D]">The 12 Azhvars — Chronological Avatara Thirunakshathirams ({selectedYear})</span>
              <p className="text-[11px] text-[#70675E] font-serif">
                Dates calculated based on each Azhvar's Janma Nakshatra and Solar Month for {selectedYear} in strict chronological order.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#EFE7DE] text-[11px] font-bold text-[#5C554E]">
              {language === 'en' ? '12 Azhvars' : '12 Azhvars / 12 ஆழ்வார்கள்'}
            </span>
          </div>

          <div className="space-y-3 sm:space-y-6">
            {azhvarsGroupedByMonth.map((group) => {
              const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
              return (
                <div key={group.monthIndex} className="space-y-2 sm:space-y-3">
                  <div className="bg-[#FAF8F5] rounded-xl p-2 sm:p-3 border border-[#E8E2D9] flex items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Calendar className="w-4 h-4 text-[#D97757]" />
                      <h3 className="text-sm font-bold text-[#2C2723]">
                        {locMonth.name} {selectedYear}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                        {group.items.length} {group.items.length === 1 ? 'Azhvar' : 'Azhvars'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
                    {group.items.map((item) => {
              const { azhvar, date, dayOfWeek, dayOfWeekIndex, solarMonthIndex, solarMonthTamil, solarDay, nakshatraIndex, nakshatraTamil, nakshatraEndTime, nakshatraEndTimeNazhigai, tithiIndex, tithiPaksha, tithiEndTimeNazhigai } = item;
              const localizedMonthName = solarMonthIndex !== undefined
                ? getLocalizedSolarMonth(solarMonthIndex, language).name
                : getLocalizedSolarMonth(azhvar.solarMonthIndex, language).name;
              const localizedVara = dayOfWeekIndex !== undefined
                ? getLocalizedVara(dayOfWeekIndex, language).name
                : getLocalizedGeneric(dayOfWeek, dayOfWeek, language);
              const localizedStarName = nakshatraIndex !== undefined
                ? getLocalizedNakshatra(nakshatraIndex, language)
                : getLocalizedGeneric(azhvar.birthNakshatraSanskrit, nakshatraTamil, language);

              return (
                <div
                  key={azhvar.index}
                  className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header Date Banner */}
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0EAE1]">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                        Azhvar #{azhvar.index}
                      </span>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#2C2723] block">
                          {date.toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span className="text-[10px] text-[#8C827A]">
                          {localizedMonthName} {solarDay} • {localizedVara}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#2C2723]">
                          {getLocalizedAzhvar(azhvar.index, azhvar.nameEnglish, azhvar.nameTamil, language).bilingual}
                        </h3>
                      </div>

                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#FAF8F5] text-[#5C554E] border border-[#EDE5DA] text-right">
                        {getLocalizedSolarMonth(azhvar.solarMonthIndex, language).name} • {getLocalizedNakshatra(azhvar.nakshatraIndex, language)}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#5C554E] mt-3">
                      <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.traditionalStar[language] || VIEW_UI_LABELS.traditionalStar.en}
                        </span>
                        <span className="font-bold text-[#2C2723] text-right">
                          {localizedStarName}
                          {nakshatraEndTime && (
                            <span className="text-[10px] text-[#8C827A] block font-normal">
                              upto {nakshatraEndTime}
                              {nakshatraEndTimeNazhigai && (
                                <span className="ml-1 inline-block font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                                  {formatLocalizedNazhigai(nakshatraEndTimeNazhigai, language)}
                                </span>
                              )}
                            </span>
                          )}
                        </span>
                      </div>

                      {tithiIndex !== undefined && (
                        <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                          <span className="text-[#8C827A]">
                            {VIEW_UI_LABELS.tithiLabel[language] || VIEW_UI_LABELS.tithiLabel.en}
                          </span>
                          <span className="font-semibold text-[#2C2723] text-right">
                            {getLocalizedTithi(tithiIndex, tithiPaksha || 'Shukla', language).name}
                            {tithiEndTimeNazhigai && (
                              <span className="ml-1.5 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                                {formatLocalizedNazhigai(tithiEndTimeNazhigai, language)}
                              </span>
                            )}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.birthPlace[language] || VIEW_UI_LABELS.birthPlace.en}
                        </span>
                        <span className="font-medium text-[#2C2723] text-right">{azhvar.avataraSthalam}</span>
                      </div>

                      <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.pasuramCount[language] || VIEW_UI_LABELS.pasuramCount.en}
                        </span>
                        <span className="font-bold text-[#C15F3D]">{azhvar.pasuramCount} Pasurams</span>
                      </div>

                      <div className="pt-2">
                        <span className="text-[11px] font-semibold text-[#2C2723] block mb-0.5">
                          {VIEW_UI_LABELS.keyWorks[language] || VIEW_UI_LABELS.keyWorks.en}
                        </span>
                        <p className="text-[11px] font-serif text-[#70675E] italic">
                          {azhvar.works}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#F0EAE1] flex items-center justify-between">
                    <span className="text-[10px] text-[#8C827A]">
                      {VIEW_UI_LABELS.amsham[language] || VIEW_UI_LABELS.amsham.en}: <strong className="text-[#2C2723]">{azhvar.deityAmsham}</strong>
                    </span>
                    <button
                      onClick={() => handleDaySelect(date)}
                      className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#C15F3D] cursor-pointer"
                    >
                      View Day
                    </button>
                  </div>
                </div>
              );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtab 3: Poorvacharyas (Chronological Order) */}
      {activeSubtab === 'acharyas' && (
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-3.5 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E] flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="font-bold text-[#C15F3D]">Sri Vaishnava Poorvacharyas — Chronological Thirunakshathirams ({selectedYear})</span>
              <p className="text-[11px] text-[#70675E] font-serif">
                Exact anniversary dates for Sri Ramanuja, Swami Desikan, Nathamunigal, Alavandar, Koorathazhvan, Manavala Mamunigal, and other Poorvacharyas in {selectedYear}.
              </p>
            </div>
            <button
              onClick={() => setActiveSubtab('pontiffs')}
              className="px-3 py-1.5 rounded-md bg-[#D97757] hover:bg-[#C15F3D] text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>View Mutt Pontiffs</span>
            </button>
          </div>

          <div className="space-y-3 sm:space-y-6">
            {acharyasGroupedByMonth.map((group) => {
              const locMonth = getLocalizedEnglishMonth(group.monthIndex, language);
              return (
                <div key={group.monthIndex} className="space-y-2 sm:space-y-3">
                  <div className="bg-[#FAF8F5] rounded-xl p-2 sm:p-3 border border-[#E8E2D9] flex items-center justify-between gap-2 sm:gap-3">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Calendar className="w-4 h-4 text-[#D97757]" />
                      <h3 className="text-sm font-bold text-[#2C2723]">
                        {locMonth.name} {selectedYear}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                        {group.items.length} {group.items.length === 1 ? 'Acharya' : 'Acharyas'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
                    {group.items.map((item) => {
              const { acharya, date, dayOfWeek, dayOfWeekIndex, solarMonthIndex, solarMonthTamil, solarDay, nakshatraIndex, nakshatraTamil, nakshatraEndTime, nakshatraEndTimeNazhigai, tithiIndex, tithiPaksha, tithiEndTimeNazhigai } = item;
              const localizedMonthName = solarMonthIndex !== undefined
                ? getLocalizedSolarMonth(solarMonthIndex, language).name
                : getLocalizedSolarMonth(acharya.solarMonthIndex, language).name;
              const localizedVara = dayOfWeekIndex !== undefined
                ? getLocalizedVara(dayOfWeekIndex, language).name
                : getLocalizedGeneric(dayOfWeek, dayOfWeek, language);
              const localizedStarName = nakshatraIndex !== undefined
                ? getLocalizedNakshatra(nakshatraIndex, language)
                : getLocalizedGeneric(acharya.birthNakshatraSanskrit, nakshatraTamil, language);

              return (
                <div
                  key={acharya.id}
                  className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header Date Banner */}
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F0EAE1]">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                        {getLocalizedSolarMonth(acharya.solarMonthIndex, language).name} • {getLocalizedNakshatra(acharya.nakshatraIndex, language)}
                      </span>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#2C2723] block">
                          {date.toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span className="text-[10px] text-[#8C827A]">
                          {localizedMonthName} {solarDay} • {localizedVara}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#2C2723]">
                          {getLocalizedAcharya(acharya.id, acharya.nameEnglish, acharya.nameTamil, language).bilingual}
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#5C554E] mt-3">
                      <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.traditionalStar[language] || VIEW_UI_LABELS.traditionalStar.en}
                        </span>
                        <span className="font-bold text-[#2C2723] text-right">
                          {localizedStarName}
                          {nakshatraEndTime && (
                            <span className="text-[10px] text-[#8C827A] block font-normal">
                              upto {nakshatraEndTime}
                              {nakshatraEndTimeNazhigai && (
                                <span className="ml-1 inline-block font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                                  {formatLocalizedNazhigai(nakshatraEndTimeNazhigai, language)}
                                </span>
                              )}
                            </span>
                          )}
                        </span>
                      </div>

                      {tithiIndex !== undefined && (
                        <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                          <span className="text-[#8C827A]">
                            {VIEW_UI_LABELS.tithiLabel[language] || VIEW_UI_LABELS.tithiLabel.en}
                          </span>
                          <span className="font-semibold text-[#2C2723] text-right">
                            {getLocalizedTithi(tithiIndex, tithiPaksha || 'Shukla', language).name}
                            {tithiEndTimeNazhigai && (
                              <span className="ml-1.5 inline-block text-[10px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 rounded">
                                {formatLocalizedNazhigai(tithiEndTimeNazhigai, language)}
                              </span>
                            )}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between py-1 border-b border-[#F0EAE1]">
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.solarMonth[language] || VIEW_UI_LABELS.solarMonth.en}
                        </span>
                        <span className="font-medium text-[#2C2723]">
                          {getLocalizedSolarMonth(acharya.solarMonthIndex, language).name}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-[#4A453F] pt-2">
                        {acharya.significance}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] space-y-2">
                    <div className="text-[11px] text-[#70675E] bg-[#FAF9F7] p-2 rounded">
                      <span className="font-semibold text-[#2C2723] block mb-0.5">
                        {VIEW_UI_LABELS.keyWorks[language] || VIEW_UI_LABELS.keyWorks.en}
                      </span>
                      <p className="italic font-serif">{acharya.keyWorks}</p>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleDaySelect(date)}
                        className="px-3 py-1 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                      >
                        {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en} →
                      </button>
                    </div>
                  </div>
                </div>
              );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

