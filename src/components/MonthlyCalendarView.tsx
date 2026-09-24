import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Sparkles } from 'lucide-react';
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
  getLocalizedObservanceBadge,
  VIEW_UI_LABELS,
  getBilingualUI,
} from '../utils/language';

interface MonthlyCalendarViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

export const MonthlyCalendarView: React.FC<MonthlyCalendarViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
  onSelectDay,
}) => {
  const { language } = useLanguage();
  const today = new Date();

  // Ensure selectedDate is valid
  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime()))
    ? today
    : selectedDate;

  const currentYear = validSelectedDate.getFullYear();
  const currentMonth = validSelectedDate.getMonth(); // 0-11
  const currentDay = validSelectedDate.getDate();

  const handlePrevMonth = () => {
    const prevMonthIdx = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYearVal = currentMonth === 0 ? currentYear - 1 : currentYear;
    const maxDays = new Date(prevYearVal, prevMonthIdx + 1, 0).getDate();
    onChangeDate?.(new Date(prevYearVal, prevMonthIdx, Math.min(currentDay, maxDays)));
  };

  const handleNextMonth = () => {
    const nextMonthIdx = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYearVal = currentMonth === 11 ? currentYear + 1 : currentYear;
    const maxDays = new Date(nextYearVal, nextMonthIdx + 1, 0).getDate();
    onChangeDate?.(new Date(nextYearVal, nextMonthIdx, Math.min(currentDay, maxDays)));
  };

  const handleResetCurrentMonth = () => {
    onChangeDate?.(new Date());
  };

  const handleMonthSelect = (newM: number) => {
    const maxDays = new Date(currentYear, newM + 1, 0).getDate();
    onChangeDate?.(new Date(currentYear, newM, Math.min(currentDay, maxDays)));
  };

  const handleYearSelect = (newYear: number) => {
    const safeYr = isNaN(newYear) || newYear < 1000 || newYear > 3000 ? new Date().getFullYear() : newYear;
    const maxDays = new Date(safeYr, currentMonth + 1, 0).getDate();
    onChangeDate?.(new Date(safeYr, currentMonth, Math.min(currentDay, maxDays)));
  };

  // Pre-calculate full panchangam for the currently selected day to display in the banner
  const selectedDayPanchangam = useMemo(() => {
    return calculateDailyPanchangam(validSelectedDate, currentLocation);
  }, [validSelectedDate, currentLocation]);

  // Generate all days for this Gregorian month
  const monthData = useMemo(() => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
    const days: DailyPanchangamData[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      days.push(calculateDailyPanchangam(date, currentLocation));
    }

    // Determine straddled Maasams (Sauramana Solar Months) across this Gregorian month
    const distinctMaasams = Array.from(
      new Set(days.map((day) => `${day.solarMonth.nameSanskrit} (${getLocalizedSolarMonth(day.solarMonth.index, language).name})`))
    );
    const maasamHeader = distinctMaasams.join(' / ');

    // Determine straddled Samvatsaras across this month
    const distinctSamvatsaras = Array.from(
      new Set(days.map((day) => `${day.samvatsara.nameSanskrit} (${getLocalizedSamvatsara(day.samvatsara.index, language)})`))
    );
    const samvatsaraHeader = distinctSamvatsaras.join(' / ');

    // Determine distinct Ayanams & Rithus
    const distinctAyanams = Array.from(new Set(days.map((day) => `${day.ayanam.nameSanskrit} (${getLocalizedAyanam(day.ayanam.nameSanskrit as any, language)})`))).join(' / ');
    const distinctRithus = Array.from(new Set(days.map((day) => `${day.rithu.nameSanskrit} (${getLocalizedRithu(day.rithu.nameSanskrit, language)})`))).join(' / ');

    return {
      days,
      firstDayOfWeek,
      maasamHeader,
      samvatsaraHeader,
      distinctAyanams,
      distinctRithus,
      monthName: new Date(currentYear, currentMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
      }),
    };
  }, [currentYear, currentMonth, currentLocation, language]);

  const weekDayHeaders = useMemo(() => [
    { en: 'Sun', local: getLocalizedVara(0, language).short },
    { en: 'Mon', local: getLocalizedVara(1, language).short },
    { en: 'Tue', local: getLocalizedVara(2, language).short },
    { en: 'Wed', local: getLocalizedVara(3, language).short },
    { en: 'Thu', local: getLocalizedVara(4, language).short },
    { en: 'Fri', local: getLocalizedVara(5, language).short },
    { en: 'Sat', local: getLocalizedVara(6, language).short },
  ], [language]);

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12">
      {/* Month Navigation & Header */}
      <div className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetCurrentMonth}
            className="px-3 py-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer"
          >
            {language === 'ta' ? 'நடப்பு மாதம்' : (language === 'te' ? 'ప్రస్తుత నెల' : (language === 'kn' ? 'ಪ್ರಸ್ತುತ ತಿಂಗಳು' : (language === 'sa' ? 'वर्तमानमासः' : (language === 'ml' ? 'ഈ മാസം' : (language === 'mr' ? 'चालू महिना' : (language === 'bn' ? 'বর্তমান মাস' : 'Current Month'))))))}
          </button>
          <button
            onClick={handleNextMonth}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="ml-2 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#D97757]" />
            <select
              value={currentMonth}
              onChange={(e) => handleMonthSelect(Number(e.target.value))}
              className="text-xs font-semibold text-[#2C2723] border border-[#DDD5C9] bg-white rounded-md px-2 py-1 cursor-pointer"
            >
              {[
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
              ].map((name, i) => (
                <option key={i} value={i}>{name}</option>
              ))}
            </select>
            <select
              value={currentYear}
              onChange={(e) => handleYearSelect(Number(e.target.value))}
              className="text-xs font-bold text-[#2C2723] border border-[#DDD5C9] bg-white rounded-md px-2 py-1 cursor-pointer focus:border-[#D97757] focus:outline-hidden"
              title="Select Year"
            >
              {getYearOptions(currentYear).map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location Notice */}
        <div className="text-right text-xs text-[#8C827A]">
          Calculated for <span className="font-semibold text-[#2C2723]">{currentLocation.name}</span>
        </div>
      </div>

      {/* Selected Day Core Panchangam Elements Banner */}
      <CoreElementsBanner
        panchangam={selectedDayPanchangam}
        selectedDate={validSelectedDate}
        titleSuffix="Selected Day Panchangam"
      />

      {/* Spanning Month Header (Strictly Sauramana Solar Months & Samvatsara) */}
      <div className="bg-linear-to-r from-[#FAF3ED] via-white to-[#FAF3ED] rounded-xl p-4 shadow-xs border border-[#EADBCE]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E0] pb-2.5 mb-2.5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C15F3D] block">
              Sauramana Solar Month:
            </span>
            <h2 className="text-base font-bold text-[#2C2723] mt-0.5">
              {monthData.maasamHeader}
            </h2>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A] block">
              Samvatsaram:
            </span>
            <span className="text-sm font-bold text-[#C15F3D]">
              {monthData.samvatsaraHeader}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-[#3E3832] gap-2">
          <div>
            <span className="font-bold text-[#1F1B18]">
              {language === 'en' ? 'Ayanam:' : 'Ayanam (Solstice):'}
            </span>{' '}
            {monthData.distinctAyanams}
          </div>
          <div>
            <span className="font-bold text-[#1F1B18]">
              {language === 'en' ? 'Rithu (Season):' : 'Rithu (Season):'}
            </span>{' '}
            {monthData.distinctRithus}
          </div>
          <div className="text-[#5C5248] font-medium text-[11px]">
            * {VIEW_UI_LABELS.monthlyNote[language] || VIEW_UI_LABELS.monthlyNote.en}
          </div>
        </div>
      </div>

      {/* Day-Tile Week Grid */}
      <div className="bg-white rounded-xl shadow-2xs border border-[#D9D0C3] overflow-hidden">
        {/* Week Day Header */}
        <div className="grid grid-cols-7 border-b border-[#E2D9CC] bg-[#F7F4EE]">
          {weekDayHeaders.map((w, idx) => (
            <div
              key={idx}
              className={`py-2 text-center border-r border-[#E2D9CC] last:border-r-0 ${
                idx === 0 ? 'text-[#991B1B] bg-red-50/60' : 'text-[#2C2723]'
              }`}
            >
              <span className="block text-xs font-bold text-[#1F1B18]">{w.en}</span>
              <span className="block text-[10px] font-serif font-semibold text-[#5C5248]">{w.local}</span>
            </div>
          ))}
        </div>

        {/* Tiles Grid */}
        <div className="grid grid-cols-7 divide-y divide-[#E2D9CC]">
          {/* Empty spacer cells for first day padding */}
          {Array.from({ length: monthData.firstDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-[155px] bg-[#F9F7F4]/60 border-r border-[#E2D9CC]" />
          ))}

          {/* Actual Day Tiles */}
          {monthData.days.map((pDay, idx) => {
            const dateObj = new Date(pDay.date + 'T12:00:00');
            const dayNum = dateObj.getDate();
            const isToday =
              today.getFullYear() === currentYear &&
              today.getMonth() === currentMonth &&
              today.getDate() === dayNum;
            const isSelected =
              validSelectedDate.getFullYear() === currentYear &&
              validSelectedDate.getMonth() === currentMonth &&
              validSelectedDate.getDate() === dayNum;

            return (
              <div
                key={pDay.date}
                onClick={() => {
                  onChangeDate(dateObj);
                  onSelectDay(dateObj);
                }}
                className={`min-h-[155px] p-2 border-r border-[#E2D9CC] last:border-r-0 hover:bg-[#FDFBF7] transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#FAF3ED] ring-2 ring-[#D97757] ring-inset shadow-xs'
                    : isToday
                    ? 'bg-[#FFF6EF] ring-2 ring-[#B84E29]/60 ring-inset'
                    : ''
                }`}
              >
                {/* Top Row: Day Number, Short Solar Maasam, Special Badges */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-sm font-bold ${
                          isSelected
                            ? 'w-6 h-6 rounded-full bg-[#D97757] text-white flex items-center justify-center text-xs shadow-xs'
                            : isToday
                            ? 'w-6 h-6 rounded-full bg-[#B84E29] text-white flex items-center justify-center text-xs shadow-xs'
                            : 'text-[#1F1B18]'
                        }`}
                      >
                        {dayNum}
                      </span>
                      {/* Short Solar Maasam */}
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#A83D1B]/12 text-[#993415] border border-[#A83D1B]/25">
                        {getLocalizedSolarMonth(pDay.solarMonth.index, language).short} {pDay.solarMonth.dayOfMonth}
                      </span>
                    </div>

                    {/* Observance Pill */}
                    {pDay.isEkadashi && (
                      <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-purple-100 text-purple-950 border border-purple-300">
                        {getLocalizedObservanceBadge('Ekadashi', language)}
                      </span>
                    )}
                    {pDay.isAmavasya && (
                      <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-slate-900 text-white">
                        {getLocalizedObservanceBadge('Amavasya', language)}
                      </span>
                    )}
                    {pDay.isPurnima && (
                      <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-amber-100 text-amber-950 border border-amber-300">
                        {getLocalizedObservanceBadge('Purnima', language)}
                      </span>
                    )}
                    {pDay.isThiruvonam && (
                      <span className="px-1 py-0.2 text-[9px] font-bold rounded bg-emerald-100 text-emerald-950 border border-emerald-300">
                        {getLocalizedObservanceBadge('Thiruvonam', language)}
                      </span>
                    )}
                  </div>

                  {/* Tithi & Nakshatra */}
                  <div className="space-y-0.5 text-[11px] leading-tight">
                    <p className="font-bold text-[#1A1613] truncate">
                      {pDay.tithi.nameSanskrit}{' '}
                      <span className="font-medium text-[#4A423B] font-serif">
                        ({getLocalizedTithiName(pDay.tithi.index, language)})
                      </span>
                    </p>
                    <p className="font-semibold text-[#A83D1B] truncate">
                      {pDay.nakshatra.nameSanskrit}{' '}
                      <span className="font-medium text-[#4A423B] font-serif">
                        ({getLocalizedNakshatra(pDay.nakshatra.index, language)})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Bottom Rows: Rahu Kalam, Yama Gandam, Abhijit Muhurtham with Start & End Times */}
                <div className="mt-2 pt-1.5 border-t border-[#E8DFC0] space-y-0.5 text-[8.5px] font-mono leading-tight">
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
    </div>
  );
};
