import React, { useState, useMemo } from 'react';
import {
  Compass,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Sunrise,
  Sunset,
  Sparkles,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { buildAnnualSpecialsEntryMap, getStructuredSpecialItemsForDay } from '../utils/specialObservances';
import { speakSankalpam } from '../utils/sankalpamSpeech';
import { useLanguage } from '../context/LanguageContext';
import { SafeDatePicker } from './SafeDatePicker';
import { CoreElementsBanner } from './CoreElementsBanner';
import {
  getLocalizedNakshatra,
  getLocalizedSamvatsara,
  getLocalizedSolarMonth,
  getLocalizedVara,
  getLocalizedSankalpamMeaning,
  getTransliteratedMantra,
  getLocalizedVasara,
  getLocalizedVasaraSuffix,
  getLocalizedLocationName,
  formatLocalizedGregorianDate,
  formatLocalizedClockTime,
  formatLocalizedDuration,
  SANKALPAM_SECTION_LABELS,
  SANKALPAM_FORMULA_LOCALIZED,
  SUN_MOON_LABELS,
  MUHURTHAM_TERMS,
  MUHURTHAM_DETAILS_LOCALIZED,
  SPECIAL_TODAY_LABELS,
  GLOBAL_UI_LABELS,
  DAILY_UI_LABELS,
} from '../utils/language';

interface DailyViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (newDate: Date) => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
}) => {
  const { language } = useLanguage();
  const validSelectedDate = (!selectedDate || isNaN(selectedDate.getTime())) ? new Date() : selectedDate;
  const year = validSelectedDate.getFullYear();

  const panchangam = useMemo(() => {
    return calculateDailyPanchangam(validSelectedDate, currentLocation);
  }, [validSelectedDate, currentLocation]);

  const annualSpecialsByDate = useMemo(
    () => buildAnnualSpecialsEntryMap(year, currentLocation, language),
    [year, currentLocation, language]
  );

  const specialItemsForDay = useMemo(
    () => getStructuredSpecialItemsForDay(annualSpecialsByDate, panchangam, language),
    [annualSpecialsByDate, panchangam, language]
  );

  const [isReciting, setIsReciting] = useState(false);
  const [cancelSpeech, setCancelSpeech] = useState<(() => void) | null>(null);

  const handleReciteSankalpam = () => {
    if (!panchangam) return;

    if (isReciting && cancelSpeech) {
      cancelSpeech();
      setIsReciting(false);
      setCancelSpeech(null);
      return;
    }

    setIsReciting(true);
    const cancelFn = speakSankalpam(
      panchangam.sankalpamText.ttsRecitation,
      () => setIsReciting(true),
      () => {
        setIsReciting(false);
        setCancelSpeech(null);
      },
      () => {
        setIsReciting(false);
        setCancelSpeech(null);
      }
    );
    setCancelSpeech(() => cancelFn);
  };

  const formattedGregorianDate = useMemo(() => {
    if (language === 'en') {
      return validSelectedDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return formatLocalizedGregorianDate(validSelectedDate, language);
  }, [validSelectedDate, language]);

  const { localizedMeaning, localizedMantra } = useMemo(() => {
    const dayDate = new Date(panchangam.date + 'T12:00:00');
    const dayOfWeekIdx = isNaN(dayDate.getDay()) ? 0 : dayDate.getDay();
    const vasaraNames = ['Bhanu', 'Indu', 'Bhauma', 'Saumya', 'Guru', 'Bhrigu', 'Sthira'];
    const elements = {
      samvatsaraIndex: panchangam.samvatsara.index,
      samvatsaraNameSanskrit: panchangam.samvatsara.nameSanskrit,
      ayanamSanskrit: panchangam.ayanam.nameSanskrit,
      rithuSanskrit: panchangam.rithu.nameSanskrit,
      solarMonthIndex: panchangam.solarMonth.index,
      solarMonthNameSanskrit: panchangam.solarMonth.nameSanskrit,
      paksha: panchangam.tithi.paksha,
      tithiIndex: panchangam.tithi.index,
      tithiNameSanskrit: panchangam.tithi.nameSanskrit,
      vasaraIndex: dayOfWeekIdx,
      vasaraNameSanskrit: vasaraNames[dayOfWeekIdx],
      nakshatraIndex: panchangam.nakshatra.index,
      nakshatraNameSanskrit: panchangam.nakshatra.nameSanskrit,
    };
    return {
      localizedMeaning: getLocalizedSankalpamMeaning(elements, language),
      localizedMantra: getTransliteratedMantra(panchangam.sankalpamText.sanskrit, elements, language),
    };
  }, [panchangam, language]);

  const isSingleNonEn = language !== 'en';
  const localizedLocation = getLocalizedLocationName(currentLocation, language);

  return (
    <div className="max-w-6xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Date Navigation & Controls Bar */}
      <div className="bg-white rounded-xl p-2 sm:p-3.5 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
        <SafeDatePicker
          selectedDate={selectedDate}
          onChangeDate={onChangeDate}
          showQuickJump={true}
          singleLanguageOnly={true}
        />

        <div className="text-right">
          <h2 className="text-xs sm:text-sm font-semibold text-[#2C2723] tracking-tight">
            {formattedGregorianDate}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#8C827A] font-serif">
            {isSingleNonEn
              ? `${getLocalizedVasara(validSelectedDate.getDay(), language)} ${getLocalizedVasaraSuffix(language)} • ${getLocalizedVara(validSelectedDate.getDay(), language).full}`
              : `${panchangam.dayOfWeekSanskrit} • ${getLocalizedVara(validSelectedDate.getDay(), language).full}`}
          </p>
        </div>
      </div>

      {/* Special Today Tile (above Core Panchangam Elements) */}
      <div
        className={`rounded-xl px-2.5 py-2 sm:px-4 sm:py-3 shadow-2xs border flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 ${
          specialItemsForDay.length > 0
            ? 'bg-[#FFFBF2] border-amber-200/90'
            : 'bg-white border-[#E8E2D9]'
        }`}
      >
        <span className="text-xs font-bold uppercase tracking-wider text-[#8B3216] flex items-center gap-1.5 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
          <span>{SPECIAL_TODAY_LABELS.header[language]}</span>
        </span>

        <div className="sm:text-right flex-1">
          {specialItemsForDay.length > 0 ? (
            <ul className="space-y-1">
              {specialItemsForDay.map((item, idx) => (
                <li key={idx} className="text-xs sm:text-sm font-semibold text-[#6E1C07] leading-snug">
                  {item.primary}
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-[#7A7168]">
              {SPECIAL_TODAY_LABELS.empty[language]}
            </span>
          )}
        </div>
      </div>

      {/* MANDATORY CORE PANCHANGAM ELEMENTS BANNER */}
      <CoreElementsBanner
        panchangam={panchangam}
        selectedDate={selectedDate}
        titleSuffix={
          isSingleNonEn
            ? GLOBAL_UI_LABELS.sauramanaTradition[language]
            : 'Sauramana Solar Tradition'
        }
        showExtendedElements={true}
        singleLanguageOnly={true}
      />

      {/* Sun/Moon Timings & Kalam / Muhurtham Intervals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-4 items-start">
        {/* Sun & Moon Times */}
        <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#D9D0C3] space-y-2 sm:space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5248] flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              {SUN_MOON_LABELS.timingsHeader[language]} ({localizedLocation})
            </span>
          </h3>

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <div className="p-1.5 sm:p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
              <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                <Sunrise className="w-3 h-3 text-amber-700 shrink-0" />
                <span>{SUN_MOON_LABELS.sunrise[language]}</span>
              </div>
              <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                {formatLocalizedClockTime(panchangam.times.sunrise, language)}
              </span>
            </div>

            <div className="p-1.5 sm:p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
              <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                <Sunset className="w-3 h-3 text-orange-700 shrink-0" />
                <span>{SUN_MOON_LABELS.sunset[language]}</span>
              </div>
              <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                {formatLocalizedClockTime(panchangam.times.sunset, language)}
              </span>
            </div>

            <div className="p-1.5 sm:p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
              <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                <Moon className="w-3 h-3 text-indigo-700 shrink-0" />
                <span>{SUN_MOON_LABELS.moonrise[language]}</span>
              </div>
              <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                {formatLocalizedClockTime(panchangam.times.moonrise, language)}
              </span>
            </div>

            <div className="p-1.5 sm:p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
              <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                <Moon className="w-3 h-3 text-slate-600 shrink-0" />
                <span>{SUN_MOON_LABELS.moonset[language]}</span>
              </div>
              <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                {formatLocalizedClockTime(panchangam.times.moonset, language)}
              </span>
            </div>
          </div>

          <div className="text-[11px] text-[#5C5248] pt-1 flex flex-wrap justify-between gap-2 border-t border-[#E8DFC0]">
            <span>
              {SUN_MOON_LABELS.solarNoon[language]}:{' '}
              <b className="text-[#1F1B18]">
                {formatLocalizedClockTime(panchangam.times.solarNoon, language)}
              </b>
            </span>
            <span>
              {SUN_MOON_LABELS.dayLength[language]}:{' '}
              <b className="text-[#1F1B18]">
                {formatLocalizedDuration(panchangam.times.dayLengthMinutes, language)}
              </b>
            </span>
          </div>
        </div>

        {/* Muhurthams & Inauspicious Periods */}
        <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#D9D0C3] space-y-1.5 sm:space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5248] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#B84E29] shrink-0" />
            <span>{GLOBAL_UI_LABELS.kalamMuhurtham[language]}</span>
          </h3>

          {/* Brahma Muhurtham */}
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-indigo-50/80 border border-indigo-300 text-xs gap-2">
            <div>
              <span className="font-bold text-indigo-950 block">
                {isSingleNonEn
                  ? MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]
                  : MUHURTHAM_TERMS.brahmaMuhurtham.label}
              </span>
              <span className="text-[10px] text-indigo-800 font-medium">
                {MUHURTHAM_DETAILS_LOCALIZED.brahmaMuhurtham.desc[language]}
              </span>
            </div>
            <span className="font-mono font-semibold text-indigo-950 shrink-0">
              {formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.start, language)} –{' '}
              {formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.end, language)}
            </span>
          </div>

          {/* Rahu Kalam */}
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-red-50/70 border border-red-200/60 text-xs gap-2">
            <div>
              <span className="font-bold text-red-900 block">
                {isSingleNonEn
                  ? MUHURTHAM_TERMS.rahuKalam.translations[language]
                  : MUHURTHAM_TERMS.rahuKalam.label}
              </span>
              <span className="text-[10px] text-red-700 font-medium">
                {MUHURTHAM_DETAILS_LOCALIZED.rahuKalam.desc[language]}
              </span>
            </div>
            <span className="font-mono font-semibold text-red-950 shrink-0">
              {formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.start, language)} –{' '}
              {formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.end, language)}
            </span>
          </div>

          {/* Yama Gandam */}
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-amber-50/80 border border-amber-200/60 text-xs gap-2">
            <div>
              <span className="font-bold text-amber-900 block">
                {isSingleNonEn
                  ? MUHURTHAM_TERMS.yamagandam.translations[language]
                  : MUHURTHAM_TERMS.yamagandam.label}
              </span>
              <span className="text-[10px] text-amber-700 font-medium">
                {MUHURTHAM_DETAILS_LOCALIZED.yamagandam.desc[language]}
              </span>
            </div>
            <span className="font-mono font-semibold text-amber-950 shrink-0">
              {formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.start, language)} –{' '}
              {formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.end, language)}
            </span>
          </div>

          {/* Gulika Kalam */}
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-[#FAF8F5] border border-[#D9D0C3] text-xs gap-2">
            <div>
              <span className="font-bold text-[#1F1B18] block">
                {isSingleNonEn
                  ? MUHURTHAM_TERMS.gulikaKalam.translations[language]
                  : MUHURTHAM_TERMS.gulikaKalam.label}
              </span>
              <span className="text-[10px] text-[#5C5248] font-medium">
                {MUHURTHAM_DETAILS_LOCALIZED.gulikaKalam.desc[language]}
              </span>
            </div>
            <span className="font-mono font-semibold text-[#1F1B18] shrink-0">
              {formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.start, language)} –{' '}
              {formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.end, language)}
            </span>
          </div>

          {/* Abhijit Muhurtham */}
          <div className="flex items-center justify-between p-1.5 sm:p-2 rounded bg-emerald-50/90 border border-emerald-300 text-xs gap-2">
            <div>
              <span className="font-bold text-emerald-950 block">
                {isSingleNonEn
                  ? MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]
                  : MUHURTHAM_TERMS.abhijitMuhurtham.label}
              </span>
              <span className="text-[10px] text-emerald-800 font-medium">
                {MUHURTHAM_DETAILS_LOCALIZED.abhijitMuhurtham.desc[language]}
              </span>
            </div>
            <span className="font-mono font-bold text-emerald-950 shrink-0">
              {formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.start, language)} –{' '}
              {formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.end, language)}
            </span>
          </div>
        </div>
      </div>

      {/* SANKALPAM PLAYER & RECITATION BANNER */}
      <div className="bg-white rounded-xl p-2.5 sm:p-5 shadow-2xs border border-[#E8E2D9] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D97757]/5 rounded-full -mr-10 -mt-10 blur-xl pointer-events-none" />

        <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-4 mb-2 sm:mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/15 text-[#C15F3D]">
                {SANKALPAM_SECTION_LABELS[language]?.badge}
              </span>
              <span className="text-xs text-[#8C827A] font-serif">
                {SANKALPAM_SECTION_LABELS[language]?.sub}
              </span>
            </div>
            <h3 className="text-base font-semibold text-[#2C2723] mt-1">
              {SANKALPAM_SECTION_LABELS[language]?.title}
            </h3>
          </div>

          {/* Sankalpam Speaker Button */}
          <button
            onClick={handleReciteSankalpam}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer ${
              isReciting
                ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
                : 'bg-[#D97757] hover:bg-[#C15F3D] text-white'
            }`}
            title={DAILY_UI_LABELS.tooltipRecite[language]}
          >
            {isReciting ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>{SANKALPAM_SECTION_LABELS[language]?.stopButton}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>{SANKALPAM_SECTION_LABELS[language]?.reciteButton}</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic Formula Text */}
        <div className="bg-[#FAF7F2] px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-lg border border-[#D9D0C3] mb-2 sm:mb-3">
          <p className="text-xs font-mono text-[#4A423B] font-medium">
            {SANKALPAM_FORMULA_LOCALIZED[language]}
          </p>
        </div>

        {/* Appropriately Framed Sankalpam Recitation */}
        <div className="relative rounded-xl border-2 border-[#B84E29]/50 bg-linear-to-br from-[#FFFDF9] via-[#FAF4EB] to-[#FFF8F0] p-2.5 sm:p-4 mb-2 sm:mb-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-[#DDCDBE]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B84E29]"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6E2A12]">
                {SANKALPAM_SECTION_LABELS[language]?.recitationCardHeader}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#8B3216]">
              {isSingleNonEn
                ? `${getLocalizedSamvatsara(panchangam.samvatsara.index, language)} • ${
                    getLocalizedSolarMonth(panchangam.solarMonth.index, language).name
                  } (${panchangam.solarMonth.dayOfMonth}) • ${getLocalizedVasara(
                    validSelectedDate.getDay(),
                    language
                  )} ${getLocalizedVasaraSuffix(language)} • ${getLocalizedNakshatra(
                    panchangam.nakshatra.index,
                    language
                  )}`
                : `${panchangam.samvatsara.nameSanskrit} • ${panchangam.solarMonth.nameSanskrit} (${
                    panchangam.solarMonth.dayOfMonth
                  }) • ${getLocalizedVasara(validSelectedDate.getDay(), language)} • ${getLocalizedNakshatra(
                    panchangam.nakshatra.index,
                    language
                  )}`}
            </span>
          </div>

          <div className="relative pl-1 pr-2 py-0.5">
            <p className="text-sm md:text-[15px] font-bold text-[#6E1C07] tracking-wide leading-relaxed font-serif">
              {isSingleNonEn ? localizedMantra : `"${panchangam.sankalpamText.ttsRecitation}"`}
            </p>
          </div>
        </div>

        {/* Sanskrit & Localized Transliteration / Meaning */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 text-xs text-[#2C2723]">
          <div className="p-2 sm:p-3 bg-[#FAF7F2] rounded-lg border border-[#D9D0C3]">
            <span className="font-bold text-[#1F1B18] block mb-1">
              {SANKALPAM_SECTION_LABELS[language]?.mantraLabel}
            </span>
            <p className="font-serif leading-relaxed text-[#1F1B18] font-medium">
              {localizedMantra}
            </p>
          </div>
          <div className="p-2 sm:p-3 bg-[#FAF7F2] rounded-lg border border-[#D9D0C3]">
            <span className="font-bold text-[#1F1B18] block mb-1">
              {SANKALPAM_SECTION_LABELS[language]?.meaningLabel}
            </span>
            <p className="font-serif leading-relaxed text-[#3E3832] font-medium">
              {localizedMeaning}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
