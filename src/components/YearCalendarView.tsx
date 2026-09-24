import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RotateCcw } from 'lucide-react';
import { LocationPreset, DailyPanchangamData } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { useLanguage } from '../context/LanguageContext';
import { CoreElementsBanner } from './CoreElementsBanner';
import { getYearOptions } from '../utils/panchangamData';
import {
  getLocalizedVara,
  getLocalizedSolarMonth,
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedTithiName,
  getLocalizedNakshatra,
} from '../utils/language';

interface YearCalendarViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

export const YearCalendarView: React.FC<YearCalendarViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
  onSelectDay,
}) => {
  const { language } = useLanguage();
  const today = new Date();

  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime()))
    ? today
    : selectedDate;

  const selectedYear = validSelectedDate.getFullYear();

  const handleYearChange = (newYear: number) => {
    const safeYr = isNaN(newYear) || newYear < 1000 || newYear > 3000 ? new Date().getFullYear() : newYear;
    const maxDays = new Date(safeYr, validSelectedDate.getMonth() + 1, 0).getDate();
    const safeDay = Math.min(validSelectedDate.getDate(), maxDays);
    onChangeDate?.(new Date(safeYr, validSelectedDate.getMonth(), safeDay));
  };

  // Pre-calculate full panchangam for the currently selected day to display in the banner
  const selectedDayPanchangam = useMemo(() => {
    return calculateDailyPanchangam(validSelectedDate, currentLocation);
  }, [validSelectedDate, currentLocation]);

  // Top header calculation: spanning Samvatsaras across the entire year (Ugadi/Chithirai transition)
  const yearHeaderData = useMemo(() => {
    // Check Jan 1 and Dec 31
    const jan1 = calculateDailyPanchangam(new Date(selectedYear, 0, 1), currentLocation);
    const dec31 = calculateDailyPanchangam(new Date(selectedYear, 11, 31), currentLocation);

    let samvatsaraTopHeader = `${jan1.samvatsara.nameSanskrit} (${getLocalizedSamvatsara(jan1.samvatsara.index, language)})`;
    if (jan1.samvatsara.index !== dec31.samvatsara.index) {
      samvatsaraTopHeader = `${jan1.samvatsara.nameSanskrit} (${getLocalizedSamvatsara(jan1.samvatsara.index, language)}) / ${dec31.samvatsara.nameSanskrit} (${getLocalizedSamvatsara(dec31.samvatsara.index, language)})`;
    }

    return {
      samvatsaraTopHeader,
    };
  }, [selectedYear, currentLocation, language]);

  // Compute all 12 months for this year
  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, monthIdx) => {
      const daysInMonth = new Date(selectedYear, monthIdx + 1, 0).getDate();
      const firstDayOfWeek = new Date(selectedYear, monthIdx, 1).getDay();
      const monthDays: DailyPanchangamData[] = [];

      for (let d = 1; d <= daysInMonth; d++) {
        monthDays.push(calculateDailyPanchangam(new Date(selectedYear, monthIdx, d), currentLocation));
      }

      // Spanning solar months for this month's card
      const distinctSolarMonths = Array.from(
        new Set(monthDays.map((d) => `${d.solarMonth.nameSanskrit} (${getLocalizedSolarMonth(d.solarMonth.index, language).name})`))
      ).join(' / ');

      // Spanning Samvatsara if straddled in this month
      const distinctSamvatsaras = Array.from(
        new Set(monthDays.map((d) => `${d.samvatsara.nameSanskrit} (${getLocalizedSamvatsara(d.samvatsara.index, language)})`))
      ).join(' / ');

      // Ayanam for this month's card (kept on each month's card as instructed!)
      const distinctAyanams = Array.from(
        new Set(monthDays.map((d) => `${d.ayanam.nameSanskrit} (${getLocalizedAyanam(d.ayanam.nameSanskrit as any, language)})`))
      ).join(' / ');

      // Rithu for this month's card
      const distinctRithus = Array.from(
        new Set(monthDays.map((d) => `${d.rithu.nameSanskrit} (${getLocalizedRithu(d.rithu.nameSanskrit, language)})`))
      ).join(' / ');

      const monthName = new Date(selectedYear, monthIdx, 1).toLocaleDateString('en-US', {
        month: 'long',
      });

      return {
        monthIdx,
        monthName,
        days: monthDays,
        firstDayOfWeek,
        distinctSolarMonths,
        distinctSamvatsaras,
        distinctAyanams,
        distinctRithus,
      };
    });
  }, [selectedYear, currentLocation, language]);

  const yearOptions = getYearOptions(selectedYear);

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-16">
      {/* Year Navigation & Controls */}
      <div className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleYearChange(selectedYear - 1)}
            className="p-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
            title="Previous Year"
            type="button"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={() => onChangeDate(new Date())}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[#2C2723] cursor-pointer flex items-center gap-1"
            type="button"
            title="Current Year / Today"
          >
            <RotateCcw className="w-3 h-3 text-[#D97757]" />
            <span>Today</span>
          </button>

          <button
            onClick={() => handleYearChange(selectedYear + 1)}
            className="p-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] cursor-pointer"
            title="Next Year"
            type="button"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 ml-2">
            <span className="text-xs font-bold text-[#5C554E]">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="text-xs font-bold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2.5 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
              title="Select Year"
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-right text-xs text-[#8C827A]">
          Ephemeris: <span className="font-semibold text-[#2C2723]">{currentLocation.name}</span>
        </div>
      </div>

      {/* Selected Date Core Panchangam Elements Banner */}
      <CoreElementsBanner
        panchangam={selectedDayPanchangam}
        selectedDate={validSelectedDate}
        titleSuffix="Selected Day Panchangam"
      />

      {/* Top Header for Year Calendar:
          1. Shows straddled Samvatsara (separated by ' / ' across the Ugadi/Chithirai transition)
          2. Ayanam field REMOVED from top-level header as explicitly instructed! */}
      <div className="bg-linear-to-r from-[#FAF3ED] via-white to-[#FAF3ED] rounded-xl p-4 shadow-xs border border-[#EADBCE]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A] block">
              {language === 'ta' ? 'ஸம்வத்ஸர சுழற்சி (வருடங்கள்)' : (language === 'te' ? 'సంవత్సర చక్రము (సంవత్సరాలు)' : (language === 'kn' ? 'ಸಂವತ್ಸರ ಚಕ್ರ (ವರ್ಷಗಳು)' : (language === 'sa' ? 'संवत्सर-चक्रम्' : (language === 'ml' ? 'സംവത്സര ചക്രം (വർഷങ്ങൾ)' : (language === 'mr' ? 'संवत्सर चक्र (वर्षे)' : (language === 'bn' ? 'সংবৎসর চক্র (বছরগুলি)' : 'Samvatsara Cycle'))))))}:
            </span>
            <h2 className="text-base font-bold text-[#C15F3D] mt-0.5">
              {yearHeaderData.samvatsaraTopHeader}
            </h2>
          </div>

          <div className="text-right text-xs text-[#5C554E]">
            <span className="font-semibold text-[#2C2723]">Almanac Type:</span> Sri Vaishnava Tamil Solar (Sauramana)
          </div>
        </div>
      </div>

      {/* 12-Month Grid View */}
      <div className="space-y-8">
        {monthsData.map((m) => (
          <div
            key={m.monthIdx}
            className="bg-white rounded-xl shadow-2xs border border-[#E8E2D9] overflow-hidden"
          >
            {/* Month Card Header: Contains Month Name, Spanning Solar Months, Ayanam & Rithu */}
            <div className="bg-[#FAF8F5] p-3.5 border-b border-[#EFE9E0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-sm font-bold text-[#2C2723]">
                  {m.monthName} {selectedYear}
                </h3>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
                  {m.distinctSolarMonths}
                </span>
              </div>

              {/* Ayanam kept on each month's card as instructed! */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C554E]">
                <span>
                  <strong className="text-[#2C2723]">Ayanam:</strong> {m.distinctAyanams}
                </span>
                <span>
                  <strong className="text-[#2C2723]">Rithu:</strong> {m.distinctRithus}
                </span>
              </div>
            </div>

            {/* Days Weekday Bar */}
            <div className="grid grid-cols-7 border-b border-[#EFE9E0] bg-[#FAF9F7] text-[11px] font-bold text-[#5C554E]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((name, idx) => (
                <div key={name} className={`py-1.5 text-center ${idx === 0 ? 'text-red-700' : ''}`}>
                  <span>{name}</span>
                  <span className="block text-[9px] font-normal font-serif">
                    {getLocalizedVara(idx, language).short}
                  </span>
                </div>
              ))}
            </div>

            {/* Day Tiles */}
            <div className="grid grid-cols-7 divide-y divide-[#EFE9E0]">
              {Array.from({ length: m.firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[135px] bg-[#FAF9F7]/30 border-r border-[#EFE9E0]" />
              ))}

              {m.days.map((pDay) => {
                const dateObj = new Date(pDay.date + 'T12:00:00');
                const dayNum = dateObj.getDate();
                const isToday =
                  today.getFullYear() === selectedYear &&
                  today.getMonth() === m.monthIdx &&
                  today.getDate() === dayNum;
                const isSelected =
                  validSelectedDate.getFullYear() === selectedYear &&
                  validSelectedDate.getMonth() === m.monthIdx &&
                  validSelectedDate.getDate() === dayNum;

                return (
                  <div
                    key={pDay.date}
                    onClick={() => {
                      onChangeDate(dateObj);
                      onSelectDay(dateObj);
                    }}
                    className={`min-h-[135px] p-2 border-r border-[#EFE9E0] last:border-r-0 hover:bg-[#FDFBF7] transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#FAF3ED] ring-2 ring-[#D97757] ring-inset shadow-xs'
                        : isToday
                        ? 'bg-[#FFF9F5] ring-2 ring-[#D97757]/60 ring-inset'
                        : ''
                    }`}
                  >
                    <div>
                      {/* Top: Day Num & Short Solar Maasam */}
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1">
                          <span
                            className={`text-xs font-bold ${
                              isSelected
                                ? 'w-5 h-5 rounded-full bg-[#D97757] text-white flex items-center justify-center text-[10px]'
                                : isToday
                                ? 'w-5 h-5 rounded-full bg-[#B84E29] text-white flex items-center justify-center text-[10px]'
                                : 'text-[#2C2723]'
                            }`}
                          >
                            {dayNum}
                          </span>
                          {/* Short Solar Maasam */}
                          <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                            {getLocalizedSolarMonth(pDay.solarMonth.index, language).short} {pDay.solarMonth.dayOfMonth}
                          </span>
                        </div>

                        {pDay.isEkadashi && (
                          <span className="px-1 py-0.2 text-[8px] font-bold rounded bg-purple-100 text-purple-900">
                            Eka
                          </span>
                        )}
                        {pDay.isAmavasya && (
                          <span className="px-1 py-0.2 text-[8px] font-bold rounded bg-slate-800 text-white">
                            Ama
                          </span>
                        )}
                        {pDay.isThiruvonam && (
                          <span className="px-1 py-0.2 text-[8px] font-bold rounded bg-emerald-100 text-emerald-900">
                            Srav
                          </span>
                        )}
                      </div>

                      {/* Tithi & Nakshatra */}
                      <div className="space-y-0.5 text-[10px] leading-tight">
                        <p className="font-bold text-[#1A1613] truncate">
                          {pDay.tithi.nameSanskrit}{' '}
                          <span className="font-medium text-[#4A423B]">
                            ({getLocalizedTithiName(pDay.tithi.index, language)})
                          </span>
                        </p>
                        <p className="font-semibold text-[#A83D1B] truncate font-serif">
                          {pDay.nakshatra.nameSanskrit}{' '}
                          <span className="font-medium text-[#4A423B]">
                            ({getLocalizedNakshatra(pDay.nakshatra.index, language)})
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Bottom: Rahu, Yama, Abhijit with Start and End Times */}
                    <div className="mt-1 pt-1 border-t border-[#E8DFC0] space-y-0.5 text-[8px] font-mono leading-tight">
                      <div className="flex justify-between items-center text-[#8B0000] font-semibold">
                        <span className="font-sans font-bold">Rahu:</span>
                        <span className="tracking-tight">{pDay.muhurtham.rahuKalam.start} - {pDay.muhurtham.rahuKalam.end}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#7C3602] font-semibold">
                        <span className="font-sans font-bold">Yama:</span>
                        <span className="tracking-tight">{pDay.muhurtham.yamaGandam.start} - {pDay.muhurtham.yamaGandam.end}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#0E5828] font-semibold">
                        <span className="font-sans font-bold">Abhijit:</span>
                        <span className="tracking-tight">{pDay.muhurtham.abhijitMuhurtham.start} - {pDay.muhurtham.abhijitMuhurtham.end}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
