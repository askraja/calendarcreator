import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  Compass,
  Moon,
  Sun,
  Shield,
  Calculator,
  Flame,
  CheckCircle2,
  Info,
  CalendarDays,
  Search,
  Filter
} from 'lucide-react';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { CoreElementsBanner } from './CoreElementsBanner';
import {
  getAmavasyaListForYear,
  getMaasaPirappuList,
  getMahalayaPakshaDays,
  getEclipseList,
  findShraddhamDay,
  AmavasyaRecord,
  MaasaPirappuRecord,
  MahalayaDayRecord,
  EclipseRecord,
  ShraddhamResult
} from '../utils/tarpanamData';
import { SOLAR_MONTHS, TITHIS, getYearOptions } from '../utils/panchangamData';
import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  TARPANAM_SUBTABS_LOCALIZED,
  getBilingualUI,
  VIEW_UI_LABELS,
  formatBilingual,
  getLocalizedGeneric,
  getLocalizedAmavasyaTitle,
  getLocalizedSankrantiTitle,
  getLocalizedMahalayaSpecial,
  getLocalizedEclipseType
} from '../utils/language';

interface TarpanamViewProps {
  onSelectDate: (date: Date) => void;
  currentLocation?: LocationPreset;
  selectedDate?: Date;
  onChangeDate?: (date: Date) => void;
}

export interface AggregatedTarpanamItem {
  id: string;
  dateStr: string; // YYYY-MM-DD
  dateObj: Date;
  category: 'amavasya' | 'maasa_pirappu' | 'mahalaya' | 'eclipse';
  categoryLabel: string;
  title: string;
  subtitle: string;
  timing: string;
  significance: string;
  badgeBg: string;
  badgeText: string;
  tag: string;
}

export const TarpanamView: React.FC<TarpanamViewProps> = ({
  onSelectDate,
  currentLocation = LOCATION_PRESETS[0],
  selectedDate = new Date(),
  onChangeDate,
}) => {
  const { language } = useLanguage();
  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime())) ? new Date() : selectedDate;
  const initialYear = validSelectedDate.getFullYear();
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [activeSubtab, setActiveSubtab] = useState<
    'all_tarpanam' | 'amavasya' | 'maasa_pirappu' | 'mahalaya' | 'eclipse' | 'shraddham'
  >('all_tarpanam');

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

  // Pre-calculate full panchangam for the currently selected day to display in the banner
  const selectedDayPanchangam = useMemo(() => {
    return calculateDailyPanchangam(validSelectedDate, currentLocation);
  }, [validSelectedDate, currentLocation]);

  // Filter state for "All Tarpanam Dates" subtab
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'amavasya' | 'maasa_pirappu' | 'mahalaya' | 'eclipse'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Shraddham custom calculator state - Default to Karthigai (#8) and Krishna Chaturthi (#19)
  const [calcSolarMonth, setCalcSolarMonth] = useState<number>(7); // 7 = Karthigai (Vrischika)
  const [calcTithi, setCalcTithi] = useState<number>(19); // 19 = Krishna Chaturthi

  const amavasyaList = useMemo(() => {
    const list = getAmavasyaListForYear(selectedYear, currentLocation);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedYear, currentLocation]);

  const maasaPirappuList = useMemo(() => {
    const list = getMaasaPirappuList(selectedYear, currentLocation);
    return list.sort((a, b) => (a.date || a.approxDate).localeCompare(b.date || b.approxDate));
  }, [selectedYear, currentLocation]);

  const mahalayaDays = useMemo(() => {
    const list = getMahalayaPakshaDays(selectedYear, currentLocation);
    return list.sort((a, b) => (a.date || a.approxDate).localeCompare(b.date || b.approxDate));
  }, [selectedYear, currentLocation]);

  const eclipseList = useMemo(() => {
    const list = getEclipseList(selectedYear, currentLocation);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedYear, currentLocation]);

  // Aggregated Master List of All Tarpanam Dates in ascending chronological order
  const allTarpanamList = useMemo<AggregatedTarpanamItem[]>(() => {
    const items: AggregatedTarpanamItem[] = [];

    // 1. Amavasya Tarpanam (12 per year)
    for (const item of amavasyaList) {
      const amavasyaTitle = getLocalizedAmavasyaTitle(item.solarMonthIndex, language);
      const sMonth = getLocalizedSolarMonth(item.solarMonthIndex ?? 0, language);
      items.push({
        id: `amavasya-${item.id}`,
        dateStr: item.date,
        dateObj: new Date(item.date + 'T12:00:00'),
        category: 'amavasya',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.amavasya[language] || 'Amavasya Tarpanam',
        title: amavasyaTitle.bilingual,
        subtitle: `${sMonth.name} (${sMonth.sanskrit}) • Sankalpam: ${item.sankalpamMaasam} maasE`,
        timing: item.thithiDuration,
        significance: item.specialSignificance || 'Aparahna Pitru Tarpanam with sesame seeds, Darbha, and water.',
        badgeBg: 'bg-[#D97757]/10 text-[#C15F3D] border-[#D97757]/20',
        badgeText: '#C15F3D',
        tag: 'Amavasya',
      });
    }

    // 2. Maasa Pirappu (Solar Sankranti)
    for (const m of maasaPirappuList) {
      const dStr = m.date || m.approxDate;
      const sankrantiTitle = getLocalizedSankrantiTitle(m.solarMonthIndex, language);
      items.push({
        id: `maasa-${m.id}`,
        dateStr: dStr,
        dateObj: new Date(dStr + 'T12:00:00'),
        category: 'maasa_pirappu',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.maasa_pirappu[language] || 'Maasa Pirappu',
        title: sankrantiTitle.bilingual,
        subtitle: m.sankalpamPhrase,
        timing: `Punyakalam: ${m.punyakalam}`,
        significance: m.significance,
        badgeBg: 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/20',
        badgeText: '#B45309',
        tag: 'Maasa Pirappu',
      });
    }

    // 3. Mahalaya Paksha (15 sacred ancestral days)
    for (const day of mahalayaDays) {
      const dStr = day.date || day.approxDate;
      const specTitle = day.specialTitle
        ? `${day.specialTitle} (${day.tithiName})`
        : `${day.tithiName} (${day.tithiTamil})`;
      items.push({
        id: `mahalaya-${day.tithiNumber}-${dStr}`,
        dateStr: dStr,
        dateObj: new Date(dStr + 'T12:00:00'),
        category: 'mahalaya',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.mahalaya[language] || 'Mahalaya Paksha',
        title: specTitle,
        subtitle: day.specialTitle ? `${day.specialTitle} • Pitru Paksha Day` : 'Mahalaya Paksha Tarpanam',
        timing: 'Aparahna Kalam (Afternoon)',
        significance: day.significance,
        badgeBg: 'bg-[#7E22CE]/10 text-[#7E22CE] border-[#7E22CE]/20',
        badgeText: '#7E22CE',
        tag: 'Mahalaya',
      });
    }

    // 4. Grahana Tarpanam (Solar and Lunar Eclipses)
    for (const ec of eclipseList) {
      const eclipseTypeObj = getLocalizedEclipseType(ec.type, language);
      items.push({
        id: `eclipse-${ec.id}`,
        dateStr: ec.date,
        dateObj: new Date(ec.date + 'T12:00:00'),
        category: 'eclipse',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.eclipse[language] || 'Grahana Tarpanam',
        title: `${ec.type} (${eclipseTypeObj.bilingual})`,
        subtitle: `Visible Regions: ${ec.visibleRegions}`,
        timing: `Tarpanam Time: ${ec.tarpanamTime} (Peak: ${ec.madhyaKalam})`,
        significance: ec.rules,
        badgeBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
        badgeText: '#1D4ED8',
        tag: 'Grahana',
      });
    }

    // Ascending chronological sort by date
    items.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    return items;
  }, [amavasyaList, maasaPirappuList, mahalayaDays, eclipseList, language]);

  // Filtered list based on category pill and search query
  const filteredAllTarpanamList = useMemo(() => {
    return allTarpanamList.filter((item) => {
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.dateStr.includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.significance.toLowerCase().includes(q) ||
        item.timing.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q)
      );
    });
  }, [allTarpanamList, categoryFilter, searchQuery]);

  // Category counts
  const categoryCounts = useMemo(() => {
    return {
      all: allTarpanamList.length,
      amavasya: allTarpanamList.filter((i) => i.category === 'amavasya').length,
      maasa_pirappu: allTarpanamList.filter((i) => i.category === 'maasa_pirappu').length,
      mahalaya: allTarpanamList.filter((i) => i.category === 'mahalaya').length,
      eclipse: allTarpanamList.filter((i) => i.category === 'eclipse').length,
    };
  }, [allTarpanamList]);

  // Authentic Shastric Shraddham calculator using astronomical ephemeris and Aparahna Vyapini
  const calculatedShraddhamResult: ShraddhamResult = useMemo(() => {
    return findShraddhamDay(selectedYear, calcSolarMonth, calcTithi, currentLocation);
  }, [selectedYear, calcSolarMonth, calcTithi, currentLocation]);

  // Subtab keys: "All Tarpanam Dates" first, individual tarpanams in the middle, and "Shraardham Calculator" as the LAST subtab
  const subtabKeys: Array<'all_tarpanam' | 'amavasya' | 'maasa_pirappu' | 'mahalaya' | 'eclipse' | 'shraddham'> = [
    'all_tarpanam',
    'amavasya',
    'maasa_pirappu',
    'mahalaya',
    'eclipse',
    'shraddham',
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
              Pitru Karyam & Tarpanam
            </span>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              Tarpanam & Shraardham Almanac ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              Comprehensive guide for All Tarpanam Dates, Amavasya, Maasa Pirappu, Mahalaya Paksha, Grahana, and Annual Shraardham (Aparahna Vyapini).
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

        {/* 6 Subtabs - fully responsive wrap layout with Shraardham Calculator as the last subtab */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFE9E0]">
          {subtabKeys.map((tabKey) => {
            const isSelected = activeSubtab === tabKey;
            const tabData = TARPANAM_SUBTABS_LOCALIZED[tabKey];
            const enText = tabData.en;
            const localText = tabData[language] || tabData.en;
            const displayText = language === 'en' ? enText : `${enText} (${localText})`;
            return (
              <button
                key={tabKey}
                onClick={() => setActiveSubtab(tabKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D97757] text-white shadow-2xs ring-1 ring-[#C15F3D]'
                    : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                }`}
              >
                {displayText}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Core Panchangam Elements Banner */}
      <CoreElementsBanner
        panchangam={selectedDayPanchangam}
        selectedDate={validSelectedDate}
        titleSuffix="Pitru Karyam & Tarpanam"
      />

      {/* SUBTAB 1: ALL TARPANAM DATES (CHRONOLOGICAL AGGREGATION) */}
      {activeSubtab === 'all_tarpanam' && (
        <div className="space-y-4">
          {/* Header Info & Mandatory Note */}
          <div className="bg-[#FAF3ED] p-4.5 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#C15F3D] text-sm flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#D97757]" />
                  All Tarpanam Dates — Master Chronological Almanac ({selectedYear})
                </h3>
                <p className="leading-relaxed font-serif text-[#70675E] mt-0.5">
                  Ascending chronological compilation of all prescribed pitru tarpanam days across {selectedYear}:{' '}
                  <strong>Amavasya Tarpanam</strong>, <strong>Maasa Pirappu (Sankranti)</strong>,{' '}
                  <strong>Mahalaya Paksha (15 Days)</strong>, and <strong>Grahana (Eclipse) Tarpanam</strong>.
                </p>
              </div>
            </div>

            {/* Note explicitly requested by User */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] font-semibold text-xs shadow-2xs">
              <Info className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span>Note: Shraardha Tarpanam dates not included</span>
            </div>
          </div>

          {/* Search and Category Filters Bar */}
          <div className="bg-white rounded-xl p-3.5 shadow-2xs border border-[#E8E2D9] space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'all'
                      ? 'bg-[#2C2723] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  All ({categoryCounts.all})
                </button>
                <button
                  onClick={() => setCategoryFilter('amavasya')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'amavasya'
                      ? 'bg-[#C15F3D] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  Amavasya ({categoryCounts.amavasya})
                </button>
                <button
                  onClick={() => setCategoryFilter('maasa_pirappu')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'maasa_pirappu'
                      ? 'bg-[#B45309] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  Maasa Pirappu ({categoryCounts.maasa_pirappu})
                </button>
                <button
                  onClick={() => setCategoryFilter('mahalaya')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'mahalaya'
                      ? 'bg-[#7E22CE] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  Mahalaya ({categoryCounts.mahalaya})
                </button>
                <button
                  onClick={() => setCategoryFilter('eclipse')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'eclipse'
                      ? 'bg-[#1D4ED8] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  Grahana ({categoryCounts.eclipse})
                </button>
              </div>

              {/* Search input */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8C827A]" />
                <input
                  type="text"
                  placeholder="Filter by month, name, tithi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1 border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757] text-[#2C2723]"
                />
              </div>
            </div>
          </div>

          {/* Chronological List of Events */}
          <div className="space-y-2.5">
            {filteredAllTarpanamList.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-[#E8E2D9] text-xs text-[#8C827A]">
                No Tarpanam dates match your current filter or search criteria for {selectedYear}.
              </div>
            ) : (
              filteredAllTarpanamList.map((item, idx) => {
                const dateObj = (!item.dateObj || isNaN(item.dateObj.getTime())) ? new Date() : item.dateObj;
                const monthShort = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
                const dayNum = dateObj.getDate();
                const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                const fullDateStr = dateObj.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                });

                return (
                  <div
                    key={`${item.id}-${idx}`}
                    className="bg-white rounded-xl p-3.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
                  >
                    {/* Left: Date badge + Details */}
                    <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                      {/* Calendar Date Block */}
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        title="Click to view daily panchangam"
                        className="shrink-0 w-14 h-14 rounded-lg bg-[#FAF8F5] border border-[#DDD5C9] flex flex-col items-center justify-center cursor-pointer hover:border-[#D97757] hover:bg-[#FFF7ED] transition-colors"
                      >
                        <span className="text-[10px] font-bold text-[#C15F3D] uppercase tracking-wide leading-none">
                          {monthShort}
                        </span>
                        <span className="text-lg font-bold text-[#2C2723] leading-tight">
                          {dayNum}
                        </span>
                        <span className="text-[9px] font-medium text-[#8C827A] leading-none">
                          {weekday}
                        </span>
                      </button>

                      {/* Content Details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${item.badgeBg}`}>
                            {item.tag}
                          </span>
                          <span className="text-xs text-[#8C827A] font-medium hidden sm:inline">
                            {fullDateStr}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-[#2C2723] leading-snug">
                          {item.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C554E]">
                          {item.subtitle && (
                            <span className="text-[#70675E] font-medium">
                              {item.subtitle}
                            </span>
                          )}
                          {item.timing && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#8B4513]">
                              <Clock className="w-3 h-3 text-[#D97757]" />
                              {item.timing}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-[#70675E] font-serif line-clamp-2">
                          {item.significance}
                        </p>
                      </div>
                    </div>

                    {/* Right: Action button */}
                    <div className="shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer transition-colors"
                      >
                        {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: AMAVASYA */}
      {activeSubtab === 'amavasya' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-[#D97757]" />
              Amavasya Tarpanam Vidhi & Significance
            </h3>
            <p className="leading-relaxed font-serif">
              In Sri Vaishnava sampradaya, Amavasya tarpanam is performed by those who have lost their father.
              The duty is performed during Aparahna kalam with Pavitram, Darbha, Sesame seeds (Ellu / Til), and water.
              Aadi Amavasya, Purattasi (Mahalaya) Amavasya, and Thai Amavasya are the 3 supreme Amavasyas of the year.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {amavasyaList.map((item) => {
              const dateObj = new Date(item.date + 'T12:00:00');
              const amavasyaTitle = getLocalizedAmavasyaTitle(item.solarMonthIndex, language);
              const sMonth = getLocalizedSolarMonth(item.solarMonthIndex ?? 0, language);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                        {sMonth.name} ({sMonth.sanskrit})
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D]"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    <h4 className="text-sm font-bold text-[#2C2723] mb-1">
                      {amavasyaTitle.bilingual}
                    </h4>

                    <div className="text-xs text-[#5C554E] space-y-1 mt-2">
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.sankalpamMaasam[language] || VIEW_UI_LABELS.sankalpamMaasam.en}
                        </span>{' '}
                        <strong className="text-[#2C2723] font-serif">{item.sankalpamMaasam} maasE</strong>
                      </p>
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.tithiTiming[language] || VIEW_UI_LABELS.tithiTiming.en}
                        </span>{' '}
                        <span className="text-[#5C554E]">{item.thithiDuration}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex justify-between items-center">
                    <span className="text-[11px] text-[#8C827A] italic">Aparahna Tarpanam</span>
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-2.5 py-1 text-xs font-medium text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: MAASA PIRAPPU (SANKRANTI) */}
      {activeSubtab === 'maasa_pirappu' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-[#D97757]" />
              Solar Ingress (Maasa Sankranti) Punyakalam
            </h3>
            <p className="leading-relaxed font-serif">
              When the Sun transits into a new zodiac sign, that moment is called <strong>Sankranti / Maasa Pirappu</strong>.
              The preceding or succeeding 16 Ghatikas (approx 6 hours and 24 minutes) constitute the sacred <em>Punyakalam</em>.
              Pitru Tarpanam performed during Punyakalam provides immense spiritual merit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {maasaPirappuList.map((m) => {
              const dStr = m.date || m.approxDate;
              const dateObj = new Date(dStr + 'T12:00:00');
              const sankrantiTitle = getLocalizedSankrantiTitle(m.solarMonthIndex, language);

              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#B45309]/10 text-[#B45309]">
                        {sankrantiTitle.bilingual}
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D]"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    <div className="text-xs text-[#5C554E] space-y-1.5 mt-2">
                      <p>
                        <strong className="text-[#2C2723]">Sankalpam:</strong>{' '}
                        <span className="italic font-serif">{m.sankalpamPhrase}</span>
                      </p>
                      <p>
                        <strong className="text-[#2C2723]">Punyakalam:</strong>{' '}
                        <span className="font-semibold text-[#B45309]">{m.punyakalam}</span>
                      </p>
                      <p className="text-[11px] text-[#70675E] leading-relaxed pt-1">
                        {m.significance}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex justify-end">
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-2.5 py-1 text-xs font-medium text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 4: MAHALAYA PAKSHA (15 DAYS) */}
      {activeSubtab === 'mahalaya' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97757]" />
              {language === 'en'
                ? 'The Sacred Fortnight of Mahalaya Paksha'
                : `The Sacred Fortnight of Mahalaya Paksha (${TARPANAM_SUBTABS_LOCALIZED.mahalaya[language] || 'மஹாளய பக்ஷம்'})`}
            </h3>
            <p className="leading-relaxed font-serif">
              Mahalaya Paksham begins on the 1st day after the Full Moon (Pournami) day in Kanya Maasa (Purattasi) and culminates on Sarva Pitru Mahalaya Amavasya.
              Ancestors from Pitruloka descend to earth to receive sacred libations of water and sesame seeds (Til Tarpanam). Performing tarpanam on these sacred fortnight days satisfies all pitrus up to seven generations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {mahalayaDays.map((day) => {
              const dStr = day.date || day.approxDate;
              const dateObj = new Date(dStr + 'T12:00:00');
              const specObj = getLocalizedMahalayaSpecial(day.specialTitle, language);

              return (
                <div
                  key={`${day.tithiNumber}-${dStr}`}
                  className="bg-white rounded-xl p-3.5 shadow-2xs border border-[#E8E2D9] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">
                        Day {day.tithiNumber}
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D]"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-[#2C2723]">
                      {day.tithiName} ({day.tithiTamil})
                    </h4>

                    {specObj && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        ⭐ {specObj.bilingual}
                      </span>
                    )}

                    <p className="text-[11px] text-[#70675E] leading-relaxed mt-2 font-serif">
                      {day.significance}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#F0EAE1] flex justify-end">
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-2 py-0.5 text-[11px] font-medium text-white bg-[#D97757] hover:bg-[#C15F3D] rounded shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 5: ECLIPSE (GRAHANA TARPANAM) */}
      {activeSubtab === 'eclipse' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#D97757]" />
              {language === 'en'
                ? 'Grahana Tarpanam & Sutak Rules'
                : `Grahana Tarpanam & Sutak Rules (${TARPANAM_SUBTABS_LOCALIZED.eclipse[language] || 'கிரகண தர்ப்பணம்'})`}
            </h3>
            <p className="leading-relaxed font-serif">
              An eclipse is an extraordinarily potent moment for Pitru Tarpanam, Gayatri Japa, and Mantropadesam.
              Any charity, snanam, or tarpanam done during an eclipse yields a million-fold (Ananta-koti) spiritual fruit.
            </p>
          </div>

          <div className="space-y-4">
            {eclipseList.map((e) => {
              const dateObj = new Date(e.date + 'T12:00:00');
              const eclipseTypeObj = getLocalizedEclipseType(e.type, language);

              return (
                <div
                  key={e.id}
                  className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E0] pb-2.5">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
                        {eclipseTypeObj.bilingual}
                      </span>
                      <h4 className="text-sm font-bold text-[#2C2723] mt-1">
                        {dateObj.toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </h4>
                    </div>

                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.sparshaKalam[language] || VIEW_UI_LABELS.sparshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {e.sparshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.madhyaKalam[language] || VIEW_UI_LABELS.madhyaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#C15F3D] mt-0.5 block">
                        {e.madhyaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.mokshaKalam[language] || VIEW_UI_LABELS.mokshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {e.mokshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.tarpanamTime[language] || VIEW_UI_LABELS.tarpanamTime.en}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 mt-0.5 block">
                        {e.tarpanamTime}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#5C554E] pt-1">
                    <p>
                      <strong className="text-[#2C2723]">Visibility:</strong> {e.visibleRegions}
                    </p>
                    <p>
                      <strong className="text-[#2C2723]">Rules:</strong> {e.rules}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 6: SHRAARDHAM CALCULATOR (MOVED AS THE LAST SUBTAB AS REQUESTED) */}
      {activeSubtab === 'shraddham' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[#D97757]" />
              Annual Shraardham Shastric Calculator (Aparahna Vyapini)
            </h3>
            <p className="leading-relaxed font-serif">
              Annual Shraardham (Pratyabdika Shraardham) is calculated according to the astronomical positions of the Sun and Moon based on the deceased parent's death Solar Month (Sauramana Maasam) and Death Tithi.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Input Form */}
            <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#EFE9E0]">
                <Calculator className="w-4 h-4 text-[#D97757]" />
                <h3 className="text-sm font-bold text-[#2C2723]">
                  Annual Shraardham Calculator
                </h3>
              </div>

              <p className="text-xs text-[#8C827A] font-serif">
                Select your parent's departed Solar Month and Death Tithi to locate the exact day and Aparahna timings.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Departed Solar Month:
                </label>
                <select
                  value={calcSolarMonth}
                  onChange={(e) => setCalcSolarMonth(Number(e.target.value))}
                  className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:border-[#D97757]"
                >
                  {SOLAR_MONTHS.map((m) => (
                    <option key={m.index} value={m.index}>
                      {m.index + 1}. {m.sanskrit} ({getLocalizedSolarMonth(m.index, language).name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Departed Tithi:
                </label>
                <select
                  value={calcTithi}
                  onChange={(e) => setCalcTithi(Number(e.target.value))}
                  className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:border-[#D97757]"
                >
                  {TITHIS.map((t) => (
                    <option key={t.index} value={t.index}>
                      {t.index}. {t.paksha} {t.sanskrit} ({getLocalizedTithiName(t.index, language)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EDE5DA] text-xs text-[#5C554E] space-y-1">
                <span className="font-bold text-[#C15F3D] block">Vedic Selection Rule:</span>
                <p className="text-[11px] font-serif leading-relaxed">
                  In Sauramana tradition, the annual Shraardham is performed on the day when the thithi prevails during <strong>Aparahna Vyapini</strong> (afternoon) in the respective Solar Month.
                </p>
              </div>
            </div>

            {/* Calculated Result Card & Vedic Shraardham Guidelines */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-linear-to-r from-[#FAF3ED] to-white rounded-xl p-5 shadow-xs border border-[#EADBCE]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C15F3D] block">
                  Calculated Shraardham Day for {selectedYear}:
                </span>
                <h3 className="text-base font-bold text-[#2C2723] mt-1">
                  {calculatedShraddhamResult.dateFormatted}
                </h3>
                <p className="text-xs text-[#70675E] font-serif mt-0.5">
                  Solar Month: <strong>{getLocalizedSolarMonth(calculatedShraddhamResult.solarMonth.index, language).name}</strong> ({calculatedShraddhamResult.solarMonth.sanskrit}) Day {calculatedShraddhamResult.solarDay} • Tithi: <strong>{calculatedShraddhamResult.tithi.paksha} {getLocalizedTithiName(calculatedShraddhamResult.tithi.index, language)}</strong> ({calculatedShraddhamResult.tithi.sanskrit})
                </p>
                <p className="text-[11px] text-[#A65335] mt-1 font-medium">
                  Rule Applied: <strong>{calculatedShraddhamResult.shastraRule}</strong>
                </p>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#EFE9E0]">
                  <div className="p-2.5 bg-white rounded-lg border border-[#EDE5DA]">
                    <span className="text-[10px] font-bold uppercase text-[#8C827A] block">
                      {VIEW_UI_LABELS.kutapaMuhurtham[language] || VIEW_UI_LABELS.kutapaMuhurtham.en}
                    </span>
                    <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                      {calculatedShraddhamResult.kutapaKalam}
                    </span>
                    <span className="text-[10px] text-[#8C827A]">Most sacred window for Pinda Pradanam</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-[#EDE5DA]">
                    <span className="text-[10px] font-bold uppercase text-[#8C827A] block">
                      {VIEW_UI_LABELS.aparahnaMuhurtham[language] || VIEW_UI_LABELS.aparahnaMuhurtham.en}
                    </span>
                    <span className="text-xs font-bold text-[#C15F3D] mt-0.5 block">
                      {calculatedShraddhamResult.aparahnaKalam}
                    </span>
                    <span className="text-[10px] text-[#8C827A]">Mandatory thithi vyapti requirement</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => onSelectDate(calculatedShraddhamResult.date)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-xs cursor-pointer"
                  >
                    {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                  </button>
                </div>
              </div>

              {/* Strict Aparahna Kalam Rules */}
              <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C2723]">
                  Fundamental Shastric Rules of Shraardham
                </h4>

                <div className="space-y-2 text-xs text-[#5C554E]">
                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Division of the Day into 5 Parts:</strong> A civil day from sunrise to sunset is divided into 5 equal portions: <em>Pratah (morning), Sangava (forenoon), Madhyahna (midday), Aparahna (afternoon), and Sayahna (evening)</em>.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Aparahna Supremacy:</strong> Shraardham MUST be performed on the day when the tithi exists during the 4th portion (Aparahna). If the tithi spans two days, the day having maximum Aparahna overlap is selected.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Kutapa & Rohina Muhurthas:</strong> Kutapa (the 8th muhurtha of the day, around 11:40 AM) dispels all sins; pitrus are said to eagerly await offerings during this hour.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
