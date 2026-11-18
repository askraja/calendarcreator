import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getYearOptions } from '../utils/panchangamData';
import {
  GLOBAL_UI_LABELS,
  DAILY_UI_LABELS,
  getLocalizedEnglishMonth,
} from '../utils/language';

interface SafeDatePickerProps {
  selectedDate: Date;
  onChangeDate: (newDate: Date) => void;
  showQuickJump?: boolean;
  singleLanguageOnly?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const SafeDatePicker: React.FC<SafeDatePickerProps> = ({
  selectedDate,
  onChangeDate,
  showQuickJump = true,
  singleLanguageOnly = false,
}) => {
  const { language } = useLanguage();
  const isSingleNonEn = singleLanguageOnly && language !== 'en';

  // Ensure selectedDate is valid
  const validDate = (!selectedDate || isNaN(selectedDate.getTime()))
    ? new Date()
    : selectedDate;

  const currentYear = validDate.getFullYear();
  const currentMonth = validDate.getMonth(); // 0-11
  const currentDay = validDate.getDate();

  // Max days in the currently selected month and year
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const handlePrevDay = () => {
    const prev = new Date(validDate);
    prev.setDate(prev.getDate() - 1);
    onChangeDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(validDate);
    next.setDate(next.getDate() + 1);
    onChangeDate(next);
  };

  const handleToday = () => {
    onChangeDate(new Date());
  };

  const handleMonthChange = (newMonth: number) => {
    const maxDays = new Date(currentYear, newMonth + 1, 0).getDate();
    const safeDay = Math.min(currentDay, maxDays);
    onChangeDate(new Date(currentYear, newMonth, safeDay));
  };

  const handleDayChange = (newDay: number) => {
    onChangeDate(new Date(currentYear, currentMonth, newDay));
  };

  const handleYearSelect = (newYear: number) => {
    const maxDays = new Date(newYear, currentMonth + 1, 0).getDate();
    const safeDay = Math.min(currentDay, maxDays);
    onChangeDate(new Date(newYear, currentMonth, safeDay));
  };

  const yearOptions = getYearOptions(currentYear);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      {/* Prev / Today / Next Buttons */}
      <div className="flex items-center gap-1">
        <button
          onClick={handlePrevDay}
          className="p-1 sm:p-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
          title={isSingleNonEn ? DAILY_UI_LABELS.tooltipPrevDay[language] : 'Previous Day'}
          type="button"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>

        <button
          onClick={handleToday}
          className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[11px] sm:text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer flex items-center gap-1"
          type="button"
          title={isSingleNonEn ? DAILY_UI_LABELS.tooltipToday[language] : 'Reset to Today'}
        >
          <RotateCcw className="w-3 h-3 text-[#D97757]" />
          <span>{isSingleNonEn ? GLOBAL_UI_LABELS.today[language] : 'Today'}</span>
        </button>

        <button
          onClick={handleNextDay}
          className="p-1 sm:p-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
          title={isSingleNonEn ? DAILY_UI_LABELS.tooltipNextDay[language] : 'Next Day'}
          type="button"
        >
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>

      {/* Date Dropdown Selectors: Month, Day, Single Year Dropdown */}
      {showQuickJump && (
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
          {/* Month Dropdown */}
          <select
            value={currentMonth}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            className="text-xs font-semibold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
            title={isSingleNonEn ? DAILY_UI_LABELS.tooltipMonth[language] : 'Select Month'}
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={i} value={i}>
                {isSingleNonEn ? getLocalizedEnglishMonth(i, language).name : name}
              </option>
            ))}
          </select>

          {/* Day Dropdown */}
          <select
            value={currentDay}
            onChange={(e) => handleDayChange(Number(e.target.value))}
            className="text-xs font-semibold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer w-14"
            title={isSingleNonEn ? DAILY_UI_LABELS.tooltipDay[language] : 'Select Day'}
          >
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Single Year Dropdown */}
          <select
            value={currentYear}
            onChange={(e) => handleYearSelect(Number(e.target.value))}
            className="text-xs font-bold text-[#2C2723] bg-white border border-[#DDD5C9] rounded-md px-2 py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
            title={isSingleNonEn ? DAILY_UI_LABELS.tooltipYear[language] : 'Select Year'}
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
