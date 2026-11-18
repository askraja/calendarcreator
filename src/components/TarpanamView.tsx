import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  Compass,
  Moon,
  Sun,
  Shield,
  Flame,
  CheckCircle2,
  Info,
  CalendarDays,
  Search,
  Filter,
  CalendarPlus,
  Pencil,
  Trash2,
  X
} from 'lucide-react';
import {
  getAmavasyaListForYear,
  getMaasaPirappuList,
  getMahalayaPakshaDays,
  getEclipseList,
  findShraddhamDay,
  AmavasyaRecord,
  MaasaPirappuRecord,
  MahalayaDayRecord,
  EclipseRecord
} from '../utils/tarpanamData';
import { SOLAR_MONTHS, TITHIS, getYearOptions } from '../utils/panchangamData';
import { calculateDailyPanchangam } from '../utils/astronomy';
import {
  ScheduledShraddhamItem,
  addScheduledShraddham,
  updateScheduledShraddham,
  removeScheduledShraddham,
  getScheduledShraddhamsForYear,
  formatShraddhamOccasionLabel,
  useShraddhamScheduleRevision,
} from '../utils/shraddhamSchedule';
import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedSolarMonth,
  getLocalizedSamvatsara,
  getLocalizedTithi,
  getLocalizedVara,
  getLocalizedEnglishMonth,
  formatLocalizedGregorianDate,
  TARPANAM_SUBTABS_LOCALIZED,
  VIEW_UI_LABELS,
} from '../utils/language';
import {
  TARPANAM_UI,
  FESTIVALS_UI,
  SNDG_UI,
  formatLocalizedTimeRange,
  getLocalizedAmavasyaDetails,
  getLocalizedMaasaPirappuDetails,
  getLocalizedMahalayaDetails,
  getLocalizedEclipseDetails,
} from '../utils/tabLocalization';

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

  // Filter state for "All Tarpanam Dates" subtab
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'amavasya' | 'maasa_pirappu' | 'mahalaya' | 'eclipse'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Persistent Scheduled Shraardhams state & modal
  const shraddhamRev = useShraddhamScheduleRevision();
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [scheduleName, setScheduleName] = useState('');
  const [scheduleSolarMonth, setScheduleSolarMonth] = useState<number | ''>('');
  const [scheduleTithi, setScheduleTithi] = useState<number | ''>('');
  const [scheduleFormError, setScheduleFormError] = useState('');
  const [recentlyAddedBanner, setRecentlyAddedBanner] = useState<{
    rawName: string;
    date: Date;
    dateStr: string;
  } | null>(null);

  const scheduledShraddhams = useMemo(() => {
    return getScheduledShraddhamsForYear(selectedYear, currentLocation);
  }, [selectedYear, currentLocation, shraddhamRev]);

  const modalShraddhamPreview = useMemo(() => {
    if (!isScheduleModalOpen || scheduleSolarMonth === '' || scheduleTithi === '') return null;
    const res = findShraddhamDay(selectedYear, scheduleSolarMonth, scheduleTithi, currentLocation);
    const p = calculateDailyPanchangam(res.date, currentLocation);
    return {
      result: res,
      samvatsaraIndex: p.samvatsara.index,
      samvatsaraNameSanskrit: p.samvatsara.nameSanskrit,
    };
  }, [isScheduleModalOpen, selectedYear, scheduleSolarMonth, scheduleTithi, currentLocation]);

  const openAddScheduleModal = () => {
    setEditingScheduleId(null);
    setScheduleName('');
    setScheduleSolarMonth('');
    setScheduleTithi('');
    setScheduleFormError('');
    setIsScheduleModalOpen(true);
  };

  const openEditScheduleModal = (item: ScheduledShraddhamItem) => {
    setEditingScheduleId(item.id);
    setScheduleName(item.name);
    setScheduleSolarMonth(item.solarMonthIndex);
    setScheduleTithi(item.tithiIndex);
    setScheduleFormError('');
    setIsScheduleModalOpen(true);
  };

  const handleSaveScheduledShraddham = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = scheduleName.trim();
    if (!cleanName) {
      setScheduleFormError(TARPANAM_UI.errNameRequired[language]);
      return;
    }
    if (scheduleSolarMonth === '') {
      setScheduleFormError(TARPANAM_UI.errMaasamRequired[language]);
      return;
    }
    if (scheduleTithi === '') {
      setScheduleFormError(TARPANAM_UI.errTithiRequired[language]);
      return;
    }

    if (editingScheduleId) {
      updateScheduledShraddham(editingScheduleId, {
        name: cleanName,
        solarMonthIndex: scheduleSolarMonth,
        tithiIndex: scheduleTithi,
      });
    } else {
      addScheduledShraddham({
        name: cleanName,
        solarMonthIndex: scheduleSolarMonth,
        tithiIndex: scheduleTithi,
      });
    }

    const res = findShraddhamDay(selectedYear, scheduleSolarMonth, scheduleTithi, currentLocation);
    setRecentlyAddedBanner({
      rawName: cleanName,
      date: res.date,
      dateStr: res.dateStr,
    });
    setIsScheduleModalOpen(false);
    setEditingScheduleId(null);
    setScheduleFormError('');
  };

  const handleRemoveScheduledShraddham = (id: string) => {
    removeScheduledShraddham(id);
  };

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
      const details = getLocalizedAmavasyaDetails(item, language);
      const sMonth = getLocalizedSolarMonth(item.solarMonthIndex ?? 0, language);
      items.push({
        id: `amavasya-${item.id}`,
        dateStr: item.date,
        dateObj: new Date(item.date + 'T12:00:00'),
        category: 'amavasya',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.amavasya[language] || TARPANAM_SUBTABS_LOCALIZED.amavasya.en,
        title: details.title,
        subtitle: `${sMonth.name} • ${TARPANAM_UI.sankalpamLabel[language]} ${details.sankalpamMaasamText}`,
        timing: details.thithiDuration,
        significance: details.significance,
        badgeBg: 'bg-[#D97757]/10 text-[#C15F3D] border-[#D97757]/20',
        badgeText: '#C15F3D',
        tag: TARPANAM_UI.filterAmavasya[language],
      });
    }

    // 2. Maasa Pirappu (Solar Sankranti)
    for (const m of maasaPirappuList) {
      const dStr = m.date || m.approxDate;
      const details = getLocalizedMaasaPirappuDetails(m, language);
      items.push({
        id: `maasa-${m.id}`,
        dateStr: dStr,
        dateObj: new Date(dStr + 'T12:00:00'),
        category: 'maasa_pirappu',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.maasa_pirappu[language] || TARPANAM_SUBTABS_LOCALIZED.maasa_pirappu.en,
        title: details.title,
        subtitle: details.sankalpamPhrase,
        timing: `${TARPANAM_UI.punyakalamLabel[language]} ${details.punyakalam}`,
        significance: details.significance,
        badgeBg: 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/20',
        badgeText: '#B45309',
        tag: TARPANAM_UI.filterMaasaPirappu[language],
      });
    }

    // 3. Mahalaya Paksha (15 sacred ancestral days)
    for (const day of mahalayaDays) {
      const dStr = day.date || day.approxDate;
      const details = getLocalizedMahalayaDetails(day, language);
      const specTitle = details.specialTitle
        ? `${details.specialTitle} (${details.tithiDisplay})`
        : details.tithiDisplay;
      items.push({
        id: `mahalaya-${day.tithiNumber}-${dStr}`,
        dateStr: dStr,
        dateObj: new Date(dStr + 'T12:00:00'),
        category: 'mahalaya',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.mahalaya[language] || TARPANAM_SUBTABS_LOCALIZED.mahalaya.en,
        title: specTitle,
        subtitle: details.specialTitle
          ? `${details.specialTitle} • ${TARPANAM_UI.pitruPakshaDay[language]}`
          : TARPANAM_UI.mahalayaTarpanam[language],
        timing: TARPANAM_UI.aparahnaAfternoon[language],
        significance: details.significance,
        badgeBg: 'bg-[#7E22CE]/10 text-[#7E22CE] border-[#7E22CE]/20',
        badgeText: '#7E22CE',
        tag: TARPANAM_UI.filterMahalaya[language],
      });
    }

    // 4. Grahana Tarpanam (Solar and Lunar Eclipses)
    for (const ec of eclipseList) {
      const details = getLocalizedEclipseDetails(ec, language, currentLocation);
      items.push({
        id: `eclipse-${ec.id}`,
        dateStr: ec.date,
        dateObj: new Date(ec.date + 'T12:00:00'),
        category: 'eclipse',
        categoryLabel: TARPANAM_SUBTABS_LOCALIZED.eclipse[language] || TARPANAM_SUBTABS_LOCALIZED.eclipse.en,
        title: details.typeLabel,
        subtitle: `${TARPANAM_UI.visibilityLabel[language]} ${details.visibleRegions}`,
        timing: `${VIEW_UI_LABELS.tarpanamTime[language] || VIEW_UI_LABELS.tarpanamTime.en} ${details.tarpanamTime} (${TARPANAM_UI.peakLabel[language]} ${details.madhyaKalam})`,
        significance: details.rules,
        badgeBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/20',
        badgeText: '#1D4ED8',
        tag: TARPANAM_UI.filterGrahana[language],
      });
    }

    // Ascending chronological sort by date
    items.sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    return items;
  }, [amavasyaList, maasaPirappuList, mahalayaDays, eclipseList, language, currentLocation]);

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
    <div className="max-w-6xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 sm:gap-4 sm:mb-4">
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
              {TARPANAM_UI.badge[language]}
            </span>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              {TARPANAM_UI.title[language]} ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              {TARPANAM_UI.subtitle[language]}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="text-xs font-semibold text-[#5C554E]">{FESTIVALS_UI.yearLabel[language]}</label>
            <select
              value={selectedYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="text-xs font-bold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2.5 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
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

        {/* 6 Subtabs */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-2 sm:pt-3 border-t border-[#EFE9E0]">
          {subtabKeys.map((tabKey) => {
            const isSelected = activeSubtab === tabKey;
            const tabData = TARPANAM_SUBTABS_LOCALIZED[tabKey];
            const displayText = tabData[language] || tabData.en;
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

      {/* SUBTAB 1: ALL TARPANAM DATES (CHRONOLOGICAL AGGREGATION) */}
      {activeSubtab === 'all_tarpanam' && (
        <div className="space-y-2 sm:space-y-4">
          {/* Header Info & Mandatory Note */}
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4.5 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E] space-y-2 sm:space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#C15F3D] text-sm flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#D97757]" />
                  {TARPANAM_UI.allDatesTitle[language]} ({selectedYear})
                </h3>
                <p className="leading-relaxed font-serif text-[#70675E] mt-0.5">
                  {TARPANAM_UI.allDatesDesc[language]}
                </p>
              </div>
            </div>

            {/* Note explicitly requested by User */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF7ED] border border-[#FDBA74] text-[#9A3412] font-semibold text-xs shadow-2xs">
              <Info className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span>{TARPANAM_UI.shraardhaExcludedNote[language]}</span>
            </div>
          </div>

          {/* Search and Category Filters Bar */}
          <div className="bg-white rounded-xl p-2.5 sm:p-3.5 shadow-2xs border border-[#E8E2D9] space-y-2 sm:space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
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
                  {TARPANAM_UI.filterAll[language]} ({categoryCounts.all})
                </button>
                <button
                  onClick={() => setCategoryFilter('amavasya')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'amavasya'
                      ? 'bg-[#C15F3D] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  {TARPANAM_UI.filterAmavasya[language]} ({categoryCounts.amavasya})
                </button>
                <button
                  onClick={() => setCategoryFilter('maasa_pirappu')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'maasa_pirappu'
                      ? 'bg-[#B45309] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  {TARPANAM_UI.filterMaasaPirappu[language]} ({categoryCounts.maasa_pirappu})
                </button>
                <button
                  onClick={() => setCategoryFilter('mahalaya')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'mahalaya'
                      ? 'bg-[#7E22CE] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  {TARPANAM_UI.filterMahalaya[language]} ({categoryCounts.mahalaya})
                </button>
                <button
                  onClick={() => setCategoryFilter('eclipse')}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                    categoryFilter === 'eclipse'
                      ? 'bg-[#1D4ED8] text-white shadow-2xs'
                      : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                  }`}
                >
                  {TARPANAM_UI.filterGrahana[language]} ({categoryCounts.eclipse})
                </button>
              </div>

              {/* Search input */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8C827A]" />
                <input
                  type="text"
                  placeholder={TARPANAM_UI.searchPlaceholder[language]}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1 border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757] text-[#2C2723]"
                />
              </div>
            </div>
          </div>

          {/* Chronological List of Events */}
          <div className="space-y-1.5 sm:space-y-2.5">
            {filteredAllTarpanamList.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-[#E8E2D9] text-xs text-[#8C827A]">
                {TARPANAM_UI.noTarpanamMatch[language]} ({selectedYear})
              </div>
            ) : (
              filteredAllTarpanamList.map((item, idx) => {
                const dateObj = (!item.dateObj || isNaN(item.dateObj.getTime())) ? new Date() : item.dateObj;
                const monthShort = getLocalizedEnglishMonth(dateObj.getMonth(), language).short;
                const dayNum = dateObj.getDate();
                const weekday = getLocalizedVara(dateObj.getDay(), language).short;
                const fullDateStr = formatLocalizedGregorianDate(dateObj, language, {
                  includeWeekday: true,
                });

                return (
                  <div
                    key={`${item.id}-${idx}`}
                    className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3.5"
                  >
                    {/* Left: Date badge + Details */}
                    <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                      {/* Calendar Date Block */}
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        title={TARPANAM_UI.viewDayTooltip[language]}
                        className="shrink-0 w-14 h-14 rounded-lg bg-[#FAF8F5] border border-[#DDD5C9] flex flex-col items-center justify-center cursor-pointer hover:border-[#D97757] hover:bg-[#FFF7ED] transition-colors"
                      >
                        <span className="text-[10px] font-bold text-[#C15F3D] tracking-wide leading-none truncate max-w-[50px]">
                          {monthShort}
                        </span>
                        <span className="text-lg font-bold text-[#2C2723] leading-tight">
                          {dayNum}
                        </span>
                        <span className="text-[9px] font-medium text-[#8C827A] leading-none truncate max-w-[50px]">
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
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-[#D97757]" />
              {TARPANAM_UI.amavasyaBannerTitle[language]}
            </h3>
            <p className="leading-relaxed font-serif">
              {TARPANAM_UI.amavasyaBannerDesc[language]}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
            {amavasyaList.map((item) => {
              const dateObj = new Date(item.date + 'T12:00:00');
              const details = getLocalizedAmavasyaDetails(item, language);
              const sMonth = getLocalizedSolarMonth(item.solarMonthIndex ?? 0, language);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                        {sMonth.name}
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D] cursor-pointer"
                      >
                        {getLocalizedEnglishMonth(dateObj.getMonth(), language).short} {dateObj.getDate()}
                      </button>
                    </div>

                    <h4 className="text-sm font-bold text-[#2C2723] mb-1">
                      {details.title}
                    </h4>

                    <div className="text-xs text-[#5C554E] space-y-1 mt-2">
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.sankalpamMaasam[language] || VIEW_UI_LABELS.sankalpamMaasam.en}
                        </span>{' '}
                        <strong className="text-[#2C2723] font-serif">{details.sankalpamMaasamText}</strong>
                      </p>
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.tithiTiming[language] || VIEW_UI_LABELS.tithiTiming.en}
                        </span>{' '}
                        <span className="text-[#5C554E]">{details.thithiDuration}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex justify-between items-center">
                    <span className="text-[11px] text-[#8C827A] italic">{TARPANAM_UI.aparahnaTarpanam[language]}</span>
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
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-[#D97757]" />
              {TARPANAM_UI.maasaBannerTitle[language]}
            </h3>
            <p className="leading-relaxed font-serif">
              {TARPANAM_UI.maasaBannerDesc[language]}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
            {maasaPirappuList.map((m) => {
              const dStr = m.date || m.approxDate;
              const dateObj = new Date(dStr + 'T12:00:00');
              const details = getLocalizedMaasaPirappuDetails(m, language);

              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#B45309]/10 text-[#B45309]">
                        {details.title}
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D] cursor-pointer"
                      >
                        {getLocalizedVara(dateObj.getDay(), language).short}, {getLocalizedEnglishMonth(dateObj.getMonth(), language).short} {dateObj.getDate()}
                      </button>
                    </div>

                    <div className="text-xs text-[#5C554E] space-y-1.5 mt-2">
                      <p>
                        <strong className="text-[#2C2723]">{TARPANAM_UI.sankalpamLabel[language]}</strong>{' '}
                        <span className="italic font-serif">{details.sankalpamPhrase}</span>
                      </p>
                      <p>
                        <strong className="text-[#2C2723]">{TARPANAM_UI.punyakalamLabel[language]}</strong>{' '}
                        <span className="font-semibold text-[#B45309]">{details.punyakalam}</span>
                      </p>
                      <p className="text-[11px] text-[#70675E] leading-relaxed pt-1">
                        {details.significance}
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
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97757]" />
              {TARPANAM_UI.mahalayaBannerTitle[language]}
            </h3>
            <p className="leading-relaxed font-serif">
              {TARPANAM_UI.mahalayaBannerDesc[language]}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            {mahalayaDays.map((day) => {
              const dStr = day.date || day.approxDate;
              const dateObj = new Date(dStr + 'T12:00:00');
              const details = getLocalizedMahalayaDetails(day, language);

              return (
                <div
                  key={`${day.tithiNumber}-${dStr}`}
                  className="bg-white rounded-xl p-2.5 sm:p-3.5 shadow-2xs border border-[#E8E2D9] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">
                        {TARPANAM_UI.dayPrefix[language]} {day.tithiNumber}
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D] cursor-pointer"
                      >
                        {getLocalizedEnglishMonth(dateObj.getMonth(), language).short} {dateObj.getDate()}
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-[#2C2723]">
                      {details.tithiDisplay}
                    </h4>

                    {details.specialTitle && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                        ⭐ {details.specialTitle}
                      </span>
                    )}

                    <p className="text-[11px] text-[#70675E] leading-relaxed mt-2 font-serif">
                      {details.significance}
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
        <div className="space-y-2 sm:space-y-4">
          <div className="bg-[#FAF3ED] p-2.5 sm:p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#D97757]" />
              {TARPANAM_UI.eclipseBannerTitle[language]}
            </h3>
            <p className="leading-relaxed font-serif">
              {TARPANAM_UI.eclipseBannerDesc[language]}
            </p>
          </div>

          <div className="space-y-2 sm:space-y-4">
            {eclipseList.map((e) => {
              const dateObj = new Date(e.date + 'T12:00:00');
              const details = getLocalizedEclipseDetails(e, language, currentLocation);

              return (
                <div
                  key={e.id}
                  className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9] space-y-2 sm:space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E0] pb-2.5">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
                        {details.typeLabel}
                      </span>
                      <h4 className="text-sm font-bold text-[#2C2723] mt-1">
                        {formatLocalizedGregorianDate(dateObj, language, {
                          includeWeekday: true,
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

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-1.5 sm:gap-3 text-xs">
                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.sparshaKalam[language] || VIEW_UI_LABELS.sparshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {details.sparshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.madhyaKalam[language] || VIEW_UI_LABELS.madhyaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#C15F3D] mt-0.5 block">
                        {details.madhyaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.mokshaKalam[language] || VIEW_UI_LABELS.mokshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {details.mokshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.tarpanamTime[language] || VIEW_UI_LABELS.tarpanamTime.en}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 mt-0.5 block">
                        {details.tarpanamTime}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#5C554E] pt-1">
                    <p>
                      <strong className="text-[#2C2723]">{TARPANAM_UI.visibilityLabel[language]}</strong> {details.visibleRegions}
                    </p>
                    <p>
                      <strong className="text-[#2C2723]">{TARPANAM_UI.rulesLabel[language]}</strong> {details.rules}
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
        <div className="space-y-2.5 sm:space-y-4">
          {recentlyAddedBanner && (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-2.5 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#14532D]">
              <div className="flex items-start sm:items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <span className="font-bold">
                    {formatShraddhamOccasionLabel(recentlyAddedBanner.rawName, language).primary}
                  </span>{' '}
                  {TARPANAM_UI.savedBannerSaved[language]} ({selectedYear}) {TARPANAM_UI.savedBannerFallsOn[language]}{' '}
                  <span className="font-bold">
                    {formatLocalizedGregorianDate(recentlyAddedBanner.date, language, { includeWeekday: true })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => handleDaySelect(recentlyAddedBanner.date)}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-[#1B6B3A] text-white hover:bg-[#14532D] rounded-md cursor-pointer"
                >
                  {SNDG_UI.viewDay[language]}
                </button>
                <button
                  type="button"
                  onClick={() => setRecentlyAddedBanner(null)}
                  className="p-1 text-[#166534] hover:bg-[#D1FAE5] rounded-md cursor-pointer"
                  aria-label={TARPANAM_UI.dismissAria[language]}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Shraardham Dates Management Section */}
          <div className="bg-white rounded-xl p-3 sm:p-5 shadow-2xs border border-[#E8E2D9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EFE9E0]">
              <div>
                <h3 className="text-sm font-bold text-[#2C2723] flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-[#1B6B3A]" />
                  {TARPANAM_UI.shrardhamDatesTitle[language]} ({selectedYear})
                  <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFDF5] text-[#1B6B3A] border border-[#A7F3D0]">
                    {scheduledShraddhams.length}
                  </span>
                </h3>
                <p className="text-[11px] text-[#70675E] font-serif mt-0.5">
                  {TARPANAM_UI.shrardhamDatesDesc[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={openAddScheduleModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B6B3A] hover:bg-[#14532D] rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                {TARPANAM_UI.shrardhamCalcBtn[language]}
              </button>
            </div>

            {scheduledShraddhams.length === 0 ? (
              <div className="p-4 sm:p-6 text-center bg-[#FAF8F5] rounded-xl border border-dashed border-[#DDD5C9] space-y-2">
                <p className="text-xs font-semibold text-[#5C554E]">
                  {TARPANAM_UI.noShrardhamYet[language]}
                </p>
                <p className="text-[11px] text-[#8C827A] font-serif max-w-md mx-auto">
                  {TARPANAM_UI.noShrardhamDesc[language]}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
                {scheduledShraddhams.map((entry) => {
                  const occasion = formatShraddhamOccasionLabel(entry.item.name, language);
                  const monthInfo = getLocalizedSolarMonth(entry.item.solarMonthIndex, language);
                  const tithiDef = TITHIS.find((t) => t.index === entry.item.tithiIndex);
                  const localizedTithi = getLocalizedTithi(
                    entry.item.tithiIndex,
                    tithiDef?.paksha || 'Shukla',
                    language
                  ).name;
                  const localizedSamvatsara = getLocalizedSamvatsara(
                    entry.samvatsaraIndex,
                    language
                  );
                  const samvatsaraDisplay =
                    language === 'en' ? entry.samvatsaraNameSanskrit : localizedSamvatsara;

                  return (
                    <div
                      key={entry.item.id}
                      className="rounded-xl border border-[#D8E8DC] bg-[#F7FCF8] p-3 sm:p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-[#1B5E32]">
                              {occasion.primary}
                            </h4>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white text-[#1B6B3A] border border-[#CBE4D2] shrink-0">
                            {samvatsaraDisplay}
                          </span>
                        </div>

                        <div className="text-xs font-bold text-[#2C2723]">
                          {formatLocalizedGregorianDate(entry.result.date, language, { includeWeekday: true })}
                        </div>

                        <div className="text-[11px] text-[#5C554E] font-serif">
                          {TARPANAM_UI.ruleLabel[language]} <strong>{monthInfo.name}</strong> {TARPANAM_UI.dayPrefix[language]} {entry.result.solarDay} •{' '}
                          <strong>{localizedTithi}</strong>
                        </div>

                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#5C554E] pt-0.5">
                          <span>
                            <strong>{TARPANAM_UI.kutapaShort[language]}</strong>{' '}
                            {formatLocalizedTimeRange(entry.result.kutapaKalam, language)}
                          </span>
                          <span>
                            <strong>{TARPANAM_UI.aparahnaShort[language]}</strong>{' '}
                            {formatLocalizedTimeRange(entry.result.aparahnaKalam, language)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-[#E2EFE5]">
                        <button
                          type="button"
                          onClick={() => handleDaySelect(entry.result.date)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1B6B3A] hover:bg-[#14532D] rounded-md cursor-pointer"
                        >
                          {SNDG_UI.viewDay[language]}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditScheduleModal(entry.item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#5C554E] bg-white hover:bg-[#F3EFE9] border border-[#DDD5C9] rounded-md cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          {TARPANAM_UI.editBtn[language]}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveScheduledShraddham(entry.item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          {TARPANAM_UI.removeBtn[language]}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Strict Aparahna Kalam Rules */}
          <div className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9] space-y-2 sm:space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C2723]">
              {TARPANAM_UI.shastricRulesTitle[language]}
            </h4>

            <div className="space-y-2 text-xs text-[#5C554E]">
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <p>
                  <strong>{TARPANAM_UI.rule1Title[language]}</strong> {TARPANAM_UI.rule1Body[language]}
                </p>
              </div>

              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <p>
                  <strong>{TARPANAM_UI.rule2Title[language]}</strong> {TARPANAM_UI.rule2Body[language]}
                </p>
              </div>

              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                <p>
                  <strong>{TARPANAM_UI.rule3Title[language]}</strong> {TARPANAM_UI.rule3Body[language]}
                </p>
              </div>
            </div>
          </div>

          {/* Add / Edit Scheduled Shraardham Modal */}
          {isScheduleModalOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-labelledby="shraddham-schedule-modal-title"
            >
              <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-[#E8E2D9] overflow-hidden my-auto max-h-[92vh] flex flex-col">
                <div className="px-4 py-3 bg-[#FAF3ED] border-b border-[#EADBCE] flex items-center justify-between">
                  <h3
                    id="shraddham-schedule-modal-title"
                    className="text-sm font-bold text-[#2C2723] flex items-center gap-1.5"
                  >
                    <CalendarPlus className="w-4 h-4 text-[#1B6B3A]" />
                    {editingScheduleId ? TARPANAM_UI.modalEditTitle[language] : TARPANAM_UI.modalAddTitle[language]}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsScheduleModalOpen(false)}
                    className="p-1 rounded-md text-[#70675E] hover:text-[#2C2723] hover:bg-[#EFE7DF] cursor-pointer"
                    aria-label={TARPANAM_UI.closeModalAria[language]}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleSaveScheduledShraddham}
                  className="p-4 space-y-3 overflow-y-auto"
                >
                  <div>
                    <label
                      htmlFor="shraddham-name-input"
                      className="block text-xs font-semibold text-[#5C554E] mb-1"
                    >
                      {TARPANAM_UI.modalNameLabel[language]}
                    </label>
                    <input
                      id="shraddham-name-input"
                      type="text"
                      value={scheduleName}
                      onChange={(e) => {
                        setScheduleName(e.target.value);
                        if (scheduleFormError) setScheduleFormError('');
                      }}
                      placeholder={TARPANAM_UI.modalNamePlaceholder[language]}
                      autoFocus
                      className="w-full text-xs font-medium text-[#2C2723] px-3 py-2 border border-[#DDD5C9] rounded-lg focus:outline-hidden focus:border-[#1B6B3A]"
                    />
                    {scheduleFormError && (
                      <p className="text-[11px] font-medium text-[#B91C1C] mt-1">
                        {scheduleFormError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="shraddham-maasam-select"
                      className="block text-xs font-semibold text-[#5C554E] mb-1"
                    >
                      {TARPANAM_UI.modalMaasamLabel[language]}
                    </label>
                    <select
                      id="shraddham-maasam-select"
                      value={scheduleSolarMonth}
                      onChange={(e) => {
                        setScheduleSolarMonth(
                          e.target.value === '' ? '' : Number(e.target.value)
                        );
                        if (scheduleFormError) setScheduleFormError('');
                      }}
                      className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:outline-hidden focus:border-[#1B6B3A]"
                    >
                      <option value="">{TARPANAM_UI.modalMaasamPlaceholder[language]}</option>
                      {SOLAR_MONTHS.map((m) => (
                        <option key={m.index} value={m.index}>
                          {m.index + 1}. {getLocalizedSolarMonth(m.index, language).name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="shraddham-tithi-select"
                      className="block text-xs font-semibold text-[#5C554E] mb-1"
                    >
                      {TARPANAM_UI.modalTithiLabel[language]}
                    </label>
                    <select
                      id="shraddham-tithi-select"
                      value={scheduleTithi}
                      onChange={(e) => {
                        setScheduleTithi(
                          e.target.value === '' ? '' : Number(e.target.value)
                        );
                        if (scheduleFormError) setScheduleFormError('');
                      }}
                      className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:outline-hidden focus:border-[#1B6B3A]"
                    >
                      <option value="">{TARPANAM_UI.modalTithiPlaceholder[language]}</option>
                      {TITHIS.map((t) => (
                        <option key={t.index} value={t.index}>
                          {t.index}. {getLocalizedTithi(t.index, t.paksha, language).name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {modalShraddhamPreview && (
                    <div className="p-3 rounded-xl bg-[#F7FCF8] border border-[#D8E8DC] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B6B3A]">
                          {TARPANAM_UI.previewComputedDate[language]} ({selectedYear})
                        </span>
                        <span className="text-[10px] font-bold text-[#1B5E32]">
                          {language === 'en'
                            ? modalShraddhamPreview.samvatsaraNameSanskrit
                            : getLocalizedSamvatsara(modalShraddhamPreview.samvatsaraIndex, language)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#2C2723]">
                        {formatLocalizedGregorianDate(modalShraddhamPreview.result.date, language, { includeWeekday: true })}
                      </div>
                      <div className="text-[11px] text-[#5C554E]">
                        {TARPANAM_UI.kutapaShort[language]}{' '}
                        <strong>{formatLocalizedTimeRange(modalShraddhamPreview.result.kutapaKalam, language)}</strong> •{' '}
                        {TARPANAM_UI.aparahnaShort[language]}{' '}
                        <strong>{formatLocalizedTimeRange(modalShraddhamPreview.result.aparahnaKalam, language)}</strong>
                      </div>
                      <p className="text-[10px] text-[#4E6B57] font-serif pt-0.5">
                        {TARPANAM_UI.previewSavedNote[language]}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EFE9E0]">
                    <button
                      type="button"
                      onClick={() => setIsScheduleModalOpen(false)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#5C554E] bg-[#F7F3EE] hover:bg-[#EDE6DD] rounded-lg cursor-pointer"
                    >
                      {TARPANAM_UI.cancelBtn[language]}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#1B6B3A] hover:bg-[#14532D] rounded-lg shadow-xs cursor-pointer"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      {editingScheduleId ? TARPANAM_UI.saveChangesBtn[language] : TARPANAM_UI.addToScheduleBtn[language]}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
