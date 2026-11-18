import React, { useState } from 'react';
import { Sparkles, Calendar, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { DailyPanchangamData, HoraSlot } from '../types/panchangam';
import { useLanguage } from '../context/LanguageContext';
import { getActiveHoraForLocation } from '../utils/astronomy';
import {
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  getLocalizedNakshatra,
  getLocalizedVara,
  getLocalizedVasara,
  getLocalizedVasaraSuffix,
  getLocalizedYoga,
  getLocalizedKarana,
  getLocalizedRashi,
  getLocalizedHoraPlanet,
  getLocalizedHoraNature,
  formatLocalizedNazhigai,
  formatElapsedMinutesAsNazhigai,
  GLOBAL_UI_LABELS,
  DAILY_UI_LABELS,
  SUN_MOON_LABELS,
  PAKSHA_LOCALIZED,
  PAKSHA_SUB_LOCALIZED,
  formatLocalizedGregorianDate,
  formatLocalizedClockTime,
  getLocalizedNakshatraDeity,
} from '../utils/language';

interface CoreElementsBannerProps {
  panchangam: DailyPanchangamData;
  selectedDate: Date;
  titleSuffix?: string;
  showExtendedElements?: boolean;
  singleLanguageOnly?: boolean;
}

export const CoreElementsBanner: React.FC<CoreElementsBannerProps> = ({
  panchangam,
  selectedDate,
  titleSuffix,
  showExtendedElements = false,
  singleLanguageOnly = false,
}) => {
  const { language, showNazhigai } = useLanguage();
  const [showHoraSchedule, setShowHoraSchedule] = useState(false);

  const isSingleNonEn = singleLanguageOnly && language !== 'en';

  const formattedDate = isSingleNonEn
    ? formatLocalizedGregorianDate(selectedDate, language, { shortMonth: true, shortWeekday: true })
    : selectedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

  const localizedVara = getLocalizedVara(selectedDate.getDay(), language);

  const { activeHora, isTodayInLocation, isPreSunrise } = showExtendedElements
    ? getActiveHoraForLocation(panchangam.horas, panchangam.date, panchangam.timezone)
    : { activeHora: null, isTodayInLocation: false, isPreSunrise: false };

  const displayHora: HoraSlot | undefined = activeHora || panchangam.sunriseHora;
  const sunriseMinForHora = panchangam.horas?.[0]?.startMinutesFromMidnight ?? 360;

  const getHoraNatureStyle = (nature: HoraSlot['nature']) => {
    if (nature === 'Benefic') {
      return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    }
    if (nature === 'Moderate') {
      return 'bg-amber-100 text-amber-900 border-amber-300';
    }
    return 'bg-rose-100 text-rose-900 border-rose-300';
  };

  return (
    <div className="bg-linear-to-r from-[#FAF3ED] via-[#FDFBF7] to-[#FAF3ED] rounded-xl p-2 sm:p-3.5 shadow-xs border border-[#E9DFD3]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C15F3D] mb-1.5 sm:mb-2 flex items-center justify-between flex-wrap gap-1 sm:gap-2">
        <span className="flex items-center gap-1.5 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#D97757]" />
          {isSingleNonEn ? (
            <span>{GLOBAL_UI_LABELS.coreElementsHeader[language]}</span>
          ) : (
            <span>
              Core Panchangam Elements ({language === 'ta' ? 'பஞ்சாங்க அங்கம்' : (language === 'sa' ? 'पञ्चाङ्गाङ्गम्' : (language === 'te' ? 'పంచాంగ అంగములు' : (language === 'kn' ? 'ಪಂಚಾಂಗ ಅಂಗಗಳು' : (language === 'ml' ? 'പഞ്ചാംഗ അംഗങ്ങൾ' : (language === 'mr' ? 'पंचांग अंगे' : (language === 'bn' ? 'পঞ্চাঙ্গ অঙ্গ' : 'Core Elements'))))))})
            </span>
          )}
          {titleSuffix && (
            <span className={`text-[#8C827A] font-normal tracking-normal ${isSingleNonEn ? '' : 'lowercase'}`}>
              • {titleSuffix}
            </span>
          )}
        </span>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#70675E]">
          <Calendar className="w-3.5 h-3.5 text-[#D97757]" />
          <span className="font-bold text-[#2C2723]">{formattedDate}</span>
          <span className="text-[#8C827A]">({localizedVara.full})</span>
        </div>
      </div>

      <div
        className={`grid grid-cols-2 sm:grid-cols-4 ${
          showExtendedElements ? 'lg:grid-cols-6' : 'lg:grid-cols-8'
        } gap-1.5 sm:gap-2`}
      >
        {/* 1. Samvatsaram */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.samvatsaram[language] : 'Samvatsaram'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedSamvatsara(panchangam.samvatsara.index, language)}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.samvatsara.nameSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {getLocalizedSamvatsara(panchangam.samvatsara.index, language)}
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E]">
            {isSingleNonEn ? DAILY_UI_LABELS.cycle60[language] : '60-Yr Cycle'}
          </span>
        </div>

        {/* 2. Ayanam */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.ayanam[language] : 'Ayanam'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedAyanam(panchangam.ayanam.nameSanskrit as any, language)}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.ayanam.nameSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {getLocalizedAyanam(panchangam.ayanam.nameSanskrit as any, language)}
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {panchangam.ayanam.nameSanskrit === 'Uttarayana'
              ? isSingleNonEn
                ? DAILY_UI_LABELS.northTransit[language]
                : 'Northward Transit'
              : isSingleNonEn
              ? DAILY_UI_LABELS.southTransit[language]
              : 'Southward Transit'}
          </span>
        </div>

        {/* 3. Rithu */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.rithu[language] : 'Rithu (Season)'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedRithu(panchangam.rithu.nameSanskrit, language)}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.rithu.nameSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {getLocalizedRithu(panchangam.rithu.nameSanskrit, language)}
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E]">
            {isSingleNonEn ? DAILY_UI_LABELS.solarSeason[language] : 'Solar Season'}
          </span>
        </div>

        {/* 4. Maasam (Solar Month) */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border-2 border-[#B84E29]/60 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase text-[#A83D1B] tracking-wider">
              {isSingleNonEn ? GLOBAL_UI_LABELS.maasam[language] : 'Maasam'}
            </span>
            <span className="text-[8px] px-1 py-0.2 bg-[#A83D1B]/15 text-[#8B3216] rounded font-bold">
              {isSingleNonEn ? DAILY_UI_LABELS.solarBadge[language] : 'Solar'}
            </span>
          </div>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedSolarMonth(panchangam.solarMonth.index, language).name} ({panchangam.solarMonth.dayOfMonth})
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.solarMonth.nameSanskrit} ({panchangam.solarMonth.dayOfMonth})
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-bold text-[#A83D1B] truncate">
                  {getLocalizedSolarMonth(panchangam.solarMonth.index, language).name} ({panchangam.solarMonth.dayOfMonth})
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {isSingleNonEn
              ? `${DAILY_UI_LABELS.sunIn[language]} ${getLocalizedRashi(panchangam.positions.sunRashiIndex, language)}`
              : `Sun in ${panchangam.solarMonth.solarSignName}`}
          </span>
        </div>

        {/* 5. Paksham */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.paksham[language] : 'Paksham'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {PAKSHA_LOCALIZED[panchangam.tithi.paksha][language]}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.tithi.paksha} Paksha
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {language === 'ta'
                    ? panchangam.tithi.pakshaTamil
                    : PAKSHA_LOCALIZED[panchangam.tithi.paksha][language]}
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E]">
            {isSingleNonEn
              ? PAKSHA_SUB_LOCALIZED[panchangam.tithi.paksha][language]
              : panchangam.tithi.paksha === 'Shukla'
              ? 'Waxing Moon'
              : 'Waning Moon'}
          </span>
        </div>

        {/* 6. Tithi */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.tithi[language] : 'Tithi'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedTithiName(panchangam.tithi.index, language)}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.tithi.nameSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {getLocalizedTithiName(panchangam.tithi.index, language)}
                </span>
              </>
            )}
          </div>
          <div className="space-y-0.5">
            <span className="block text-[8px] text-[#70675E] truncate">
              {isSingleNonEn ? DAILY_UI_LABELS.until[language] : 'until'}{' '}
              {formatLocalizedClockTime(panchangam.tithi.endTime, isSingleNonEn ? language : 'en')}
            </span>
            {showNazhigai && (
              <span className="inline-block text-[9px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                {formatLocalizedNazhigai(panchangam.tithi.endTimeNazhigai, language)}
              </span>
            )}
          </div>
        </div>

        {/* 7. Nakshatram */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.nakshatra[language] : 'Nakshatram'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {getLocalizedNakshatra(panchangam.nakshatra.index, language)}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.nakshatra.nameSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {getLocalizedNakshatra(panchangam.nakshatra.index, language)}
                </span>
              </>
            )}
          </div>
          <div className="space-y-0.5">
            {panchangam.nakshatra.rulingDeity && (
              <span className="block text-[9px] font-medium text-[#5C5248] leading-tight">
                {isSingleNonEn ? DAILY_UI_LABELS.deity[language] : 'Deity:'}{' '}
                {isSingleNonEn
                  ? getLocalizedNakshatraDeity(panchangam.nakshatra.index, panchangam.nakshatra.rulingDeity, language)
                  : panchangam.nakshatra.rulingDeity}
              </span>
            )}
            <span className="block text-[8px] text-[#70675E] truncate">
              {panchangam.nakshatra.pada
                ? `${isSingleNonEn ? DAILY_UI_LABELS.pada[language] : 'P'}${panchangam.nakshatra.pada} • `
                : ''}
              {isSingleNonEn ? DAILY_UI_LABELS.until[language] : 'until'}{' '}
              {formatLocalizedClockTime(panchangam.nakshatra.endTime, isSingleNonEn ? language : 'en')}
            </span>
            {showNazhigai && (
              <span className="inline-block text-[9px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                {formatLocalizedNazhigai(panchangam.nakshatra.endTimeNazhigai, language)}
              </span>
            )}
          </div>
        </div>

        {/* 8. Vasara (Day of Week) */}
        <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            {isSingleNonEn ? GLOBAL_UI_LABELS.vara[language] : 'Vasara (Vara)'}
          </span>
          <div className="my-1">
            {isSingleNonEn ? (
              <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                {localizedVara.full}
              </span>
            ) : (
              <>
                <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                  {panchangam.dayOfWeekSanskrit}
                </span>
                <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                  {localizedVara.name}
                </span>
              </>
            )}
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {isSingleNonEn
              ? `${getLocalizedVasara(selectedDate.getDay(), language)} ${getLocalizedVasaraSuffix(language)}`
              : localizedVara.full}
          </span>
        </div>

        {showExtendedElements && (
          <>
            {/* 9. Yoga */}
            <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
              <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
                {isSingleNonEn ? GLOBAL_UI_LABELS.yoga[language] : 'Yoga'}
              </span>
              <div className="my-1">
                {isSingleNonEn ? (
                  <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                    {getLocalizedYoga(panchangam.yoga.index, language)}
                  </span>
                ) : (
                  <>
                    <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                      {panchangam.yoga.nameSanskrit}
                    </span>
                    <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                      {getLocalizedYoga(panchangam.yoga.index, language)}
                    </span>
                  </>
                )}
              </div>
              <div className="space-y-0.5">
                <span className="block text-[8px] text-[#70675E] truncate">
                  {isSingleNonEn ? DAILY_UI_LABELS.until[language] : 'until'}{' '}
                  {formatLocalizedClockTime(panchangam.yoga.endTime, isSingleNonEn ? language : 'en')}
                </span>
                {showNazhigai && (
                  <span className="inline-block text-[9px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                    {formatLocalizedNazhigai(panchangam.yoga.endTimeNazhigai, language)}
                  </span>
                )}
              </div>
            </div>

            {/* 10. Karana */}
            <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
              <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
                {isSingleNonEn ? GLOBAL_UI_LABELS.karana[language] : 'Karana'}
              </span>
              <div className="my-1">
                {isSingleNonEn ? (
                  <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                    {getLocalizedKarana(panchangam.karana.index, language)}
                  </span>
                ) : (
                  <>
                    <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                      {panchangam.karana.nameSanskrit}
                    </span>
                    <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                      {getLocalizedKarana(panchangam.karana.index, language)}
                    </span>
                  </>
                )}
              </div>
              <div className="space-y-0.5">
                <span className="block text-[8px] text-[#70675E] truncate">
                  {isSingleNonEn ? DAILY_UI_LABELS.until[language] : 'until'}{' '}
                  {formatLocalizedClockTime(panchangam.karana.endTime, isSingleNonEn ? language : 'en')}
                </span>
                {showNazhigai && (
                  <span className="inline-block text-[9px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1.5 py-0.2 rounded">
                    {formatLocalizedNazhigai(panchangam.karana.endTimeNazhigai, language)}
                  </span>
                )}
              </div>
            </div>

            {/* 11. Surya Rashi & Chandra Rashi */}
            {(() => {
              const sunRashiSanskrit = panchangam.positions.sunRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');
              const moonRashiSanskrit = panchangam.positions.moonRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');
              const sunLocal = getLocalizedRashi(panchangam.positions.sunRashiIndex, language);
              const moonLocal = getLocalizedRashi(panchangam.positions.moonRashiIndex, language);
              return (
                <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
                  <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
                    {isSingleNonEn ? GLOBAL_UI_LABELS.rashiPositions[language] : 'Surya & Chandra Rashi'}
                  </span>
                  <div className="my-1 space-y-1">
                    <div
                      className="leading-tight"
                      title={
                        isSingleNonEn
                          ? `${sunLocal} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`
                          : `Surya: ${sunRashiSanskrit}${language !== 'en' ? ` (${sunLocal})` : ''} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`
                      }
                    >
                      {isSingleNonEn ? (
                        <span className="block text-[11px] font-bold text-[#1F1B18] truncate">
                          ☀ {sunLocal} ({panchangam.positions.sunDegreesInRashi.toFixed(1)}°)
                        </span>
                      ) : (
                        <>
                          <span className="block text-[11px] font-bold text-[#1F1B18] truncate">
                            ☀ {sunRashiSanskrit} ({panchangam.positions.sunDegreesInRashi.toFixed(1)}°)
                          </span>
                          {language !== 'en' && (
                            <span className="block text-[10px] font-semibold text-[#A83D1B] font-serif truncate">
                              {sunLocal}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <div
                      className="leading-tight"
                      title={
                        isSingleNonEn
                          ? `${moonLocal} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`
                          : `Chandra: ${moonRashiSanskrit}${language !== 'en' ? ` (${moonLocal})` : ''} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`
                      }
                    >
                      {isSingleNonEn ? (
                        <span className="block text-[11px] font-bold text-[#1F1B18] truncate">
                          ☽ {moonLocal} ({panchangam.positions.moonDegreesInRashi.toFixed(1)}°)
                        </span>
                      ) : (
                        <>
                          <span className="block text-[11px] font-bold text-[#1F1B18] truncate">
                            ☽ {moonRashiSanskrit} ({panchangam.positions.moonDegreesInRashi.toFixed(1)}°)
                          </span>
                          {language !== 'en' && (
                            <span className="block text-[10px] font-semibold text-[#A83D1B] font-serif truncate">
                              {moonLocal}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <span className="text-[8px] text-[#70675E] truncate">
                    {isSingleNonEn ? DAILY_UI_LABELS.ayanamsa[language] : 'Ayanamsa'} {panchangam.positions.ayanamsa.toFixed(2)}°
                  </span>
                </div>
              );
            })()}

            {/* 12. Hora (Planetary Hour) */}
            {displayHora && (
              <div className="bg-white/95 backdrop-blur-xs p-1.5 sm:p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider truncate">
                    {isSingleNonEn
                      ? activeHora
                        ? DAILY_UI_LABELS.activeHora[language]
                        : DAILY_UI_LABELS.sunriseHora[language]
                      : activeHora
                      ? 'Active Hora'
                      : 'Sunrise Hora'}
                  </span>
                  <span
                    className={`text-[8px] px-1 py-0.2 rounded border font-bold shrink-0 ${getHoraNatureStyle(
                      displayHora.nature
                    )}`}
                  >
                    #{displayHora.horaNumber}
                  </span>
                </div>
                <div className="my-1">
                  {isSingleNonEn ? (
                    <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                      {getLocalizedHoraPlanet(displayHora.planet, language)}
                    </span>
                  ) : (
                    <>
                      <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
                        {displayHora.planetSanskrit} ({displayHora.planet})
                      </span>
                      <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
                        {getLocalizedHoraPlanet(displayHora.planet, language)}
                      </span>
                    </>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[8px] text-[#70675E] truncate">
                      {isPreSunrise && isTodayInLocation
                        ? `${isSingleNonEn ? DAILY_UI_LABELS.starts[language] : 'Starts'} ${formatLocalizedClockTime(
                            displayHora.start,
                            isSingleNonEn ? language : 'en'
                          )}`
                        : `${formatLocalizedClockTime(displayHora.start, isSingleNonEn ? language : 'en')}–${formatLocalizedClockTime(
                            displayHora.end,
                            isSingleNonEn ? language : 'en'
                          )}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHoraSchedule(prev => !prev)}
                      className="text-[8px] font-bold text-[#C15F3D] hover:text-[#8B3216] hover:underline flex items-center gap-0.5 shrink-0 cursor-pointer"
                      title={
                        isSingleNonEn
                          ? DAILY_UI_LABELS.all24HorasTitle[language]
                          : 'View all 24 Day & Night Planetary Horas'
                      }
                    >
                      <span>{isSingleNonEn ? DAILY_UI_LABELS.hours24[language] : '24h'}</span>
                      {showHoraSchedule ? (
                        <ChevronUp className="w-2.5 h-2.5" />
                      ) : (
                        <ChevronDown className="w-2.5 h-2.5" />
                      )}
                    </button>
                  </div>
                  {showNazhigai && (
                    <span className="inline-block text-[8.5px] font-mono font-semibold text-[#8B3216] bg-[#FFF4E8] border border-[#E8C9A8] px-1 py-0.2 rounded leading-tight">
                      {formatElapsedMinutesAsNazhigai(
                        displayHora.startMinutesFromMidnight - sunriseMinForHora,
                        language,
                        false
                      )}{' '}
                      –{' '}
                      {formatElapsedMinutesAsNazhigai(
                        displayHora.endMinutesFromMidnight - sunriseMinForHora,
                        language,
                        displayHora.horaNumber === 24
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Expandable 24-Hora Schedule inside Core Panchangam Elements Card */}
      {showExtendedElements && showHoraSchedule && panchangam.horas?.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#E6DACB]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248] flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#D97757]" />
              {isSingleNonEn
                ? `${DAILY_UI_LABELS.all24HorasTitle[language]} (${SUN_MOON_LABELS.sunrise[language]} ${formatLocalizedClockTime(
                    panchangam.times.sunrise,
                    language
                  )} ${DAILY_UI_LABELS.toWord[language]} ${DAILY_UI_LABELS.nextSunrise[language]})`
                : `24 Planetary Horas (Sunrise ${panchangam.times.sunrise} to Next Sunrise)`}
            </span>
            <div className="flex items-center gap-2 text-[9px] font-medium">
              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                {getLocalizedHoraNature('Benefic', language)}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                {getLocalizedHoraNature('Moderate', language)}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-300">
                {getLocalizedHoraNature('Malefic', language)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Day Horas (1-12) */}
            <div className="bg-white/90 rounded-lg border border-[#DDD5C9] p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#A83D1B] mb-1.5">
                {isSingleNonEn
                  ? `${DAILY_UI_LABELS.dayHorasLabel[language]} (${SUN_MOON_LABELS.sunrise[language]} ${formatLocalizedClockTime(
                      panchangam.times.sunrise,
                      language
                    )} – ${SUN_MOON_LABELS.sunset[language]} ${formatLocalizedClockTime(panchangam.times.sunset, language)})`
                  : `Day Horas (Sunrise ${panchangam.times.sunrise} – Sunset ${panchangam.times.sunset})`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {panchangam.horas.slice(0, 12).map(slot => {
                  const isActive = activeHora?.horaNumber === slot.horaNumber;
                  return (
                    <div
                      key={slot.horaNumber}
                      className={`p-1.5 rounded border text-[10px] ${
                        isActive
                          ? 'ring-2 ring-[#D97757] bg-[#FFF8F2] border-[#D97757]'
                          : 'bg-[#FAF7F2] border-[#E6DDD0]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-[#1F1B18] truncate">
                          {slot.horaNumber}. {isSingleNonEn ? getLocalizedHoraPlanet(slot.planet, language) : slot.planetSanskrit}
                        </span>
                        <span
                          className={`text-[8px] px-1 rounded border font-semibold ${getHoraNatureStyle(
                            slot.nature
                          )}`}
                        >
                          {slot.nature === 'Benefic' ? '★' : slot.nature === 'Moderate' ? '●' : '▲'}
                        </span>
                      </div>
                      {!isSingleNonEn && (
                        <div className="text-[9px] text-[#A83D1B] font-serif truncate">
                          {getLocalizedHoraPlanet(slot.planet, language)}
                        </div>
                      )}
                      <div className="text-[9px] font-mono text-[#5C5248] truncate">
                        {formatLocalizedClockTime(slot.start, isSingleNonEn ? language : 'en')} –{' '}
                        {formatLocalizedClockTime(slot.end, isSingleNonEn ? language : 'en')}
                      </div>
                      {showNazhigai && (
                        <div className="text-[8.5px] font-mono font-semibold text-[#8B3216] truncate mt-0.5">
                          {formatElapsedMinutesAsNazhigai(
                            slot.startMinutesFromMidnight - sunriseMinForHora,
                            language,
                            false
                          )}{' '}
                          –{' '}
                          {formatElapsedMinutesAsNazhigai(
                            slot.endMinutesFromMidnight - sunriseMinForHora,
                            language,
                            false
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Night Horas (13-24) */}
            <div className="bg-white/90 rounded-lg border border-[#DDD5C9] p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 mb-1.5">
                {isSingleNonEn
                  ? `${DAILY_UI_LABELS.nightHorasLabel[language]} (${SUN_MOON_LABELS.sunset[language]} ${formatLocalizedClockTime(
                      panchangam.times.sunset,
                      language
                    )} – ${DAILY_UI_LABELS.nextSunrise[language]})`
                  : `Night Horas (Sunset ${panchangam.times.sunset} – Next Sunrise)`}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {panchangam.horas.slice(12, 24).map(slot => {
                  const isActive = activeHora?.horaNumber === slot.horaNumber;
                  return (
                    <div
                      key={slot.horaNumber}
                      className={`p-1.5 rounded border text-[10px] ${
                        isActive
                          ? 'ring-2 ring-[#D97757] bg-[#FFF8F2] border-[#D97757]'
                          : 'bg-[#F8F7FA] border-[#E2DFEA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-[#1F1B18] truncate">
                          {slot.horaNumber}. {isSingleNonEn ? getLocalizedHoraPlanet(slot.planet, language) : slot.planetSanskrit}
                        </span>
                        <span
                          className={`text-[8px] px-1 rounded border font-semibold ${getHoraNatureStyle(
                            slot.nature
                          )}`}
                        >
                          {slot.nature === 'Benefic' ? '★' : slot.nature === 'Moderate' ? '●' : '▲'}
                        </span>
                      </div>
                      {!isSingleNonEn && (
                        <div className="text-[9px] text-[#A83D1B] font-serif truncate">
                          {getLocalizedHoraPlanet(slot.planet, language)}
                        </div>
                      )}
                      <div className="text-[9px] font-mono text-[#5C5248] truncate">
                        {formatLocalizedClockTime(slot.start, isSingleNonEn ? language : 'en')} –{' '}
                        {formatLocalizedClockTime(slot.end, isSingleNonEn ? language : 'en')}
                      </div>
                      {showNazhigai && (
                        <div className="text-[8.5px] font-mono font-semibold text-[#8B3216] truncate mt-0.5">
                          {formatElapsedMinutesAsNazhigai(
                            slot.startMinutesFromMidnight - sunriseMinForHora,
                            language,
                            false
                          )}{' '}
                          –{' '}
                          {formatElapsedMinutesAsNazhigai(
                            slot.endMinutesFromMidnight - sunriseMinForHora,
                            language,
                            slot.horaNumber === 24
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
