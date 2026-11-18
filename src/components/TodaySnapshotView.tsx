import React, { useMemo } from 'react';
import {
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { buildAnnualSpecialsMap, getSpecialItemsForDay } from '../utils/specialObservances';
import { useLanguage, SupportedLanguage } from '../context/LanguageContext';
import { SafeDatePicker } from './SafeDatePicker';
import {
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  getLocalizedNakshatra,
  getLocalizedVara,
  getLocalizedYoga,
  getLocalizedKarana,
  getLocalizedRashi,
  formatLocalizedNazhigai,
  SUN_MOON_LABELS,
  MUHURTHAM_TERMS,
} from '../utils/language';

interface TodaySnapshotViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (newDate: Date) => void;
}

const PAKSHA_LOCALIZED: Record<'Shukla' | 'Krishna', Record<SupportedLanguage, string>> = {
  Shukla: {
    en: 'Waxing Moon',
    ta: 'சுக்கில பக்ஷம்',
    sa: 'शुक्लपक्षः',
    te: 'శుక్లపక్షము',
    kn: 'ಶುಕ್ಲಪಕ್ಷ',
    ml: 'ശുക്ലപക്ഷം',
    mr: 'शुक्लपक्ष',
    bn: 'শুক্লপক্ষ',
  },
  Krishna: {
    en: 'Waning Moon',
    ta: 'கிருஷ்ண பக்ஷம்',
    sa: 'कृष्णपक्षः',
    te: 'కృష్ణపక్షము',
    kn: 'ಕೃಷ್ಣಪಕ್ಷ',
    ml: 'കൃഷ്ണപക്ഷം',
    mr: 'कृष्णपक्ष',
    bn: 'কৃষ্ণপক্ষ',
  },
};

export const TodaySnapshotView: React.FC<TodaySnapshotViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
}) => {
  const { language, showNazhigai } = useLanguage();
  const validSelectedDate =
    !selectedDate || isNaN(selectedDate.getTime()) ? new Date() : selectedDate;
  const year = validSelectedDate.getFullYear();

  const panchangam = useMemo(
    () => calculateDailyPanchangam(validSelectedDate, currentLocation),
    [validSelectedDate, currentLocation]
  );

  // Memoize annual special observances per (year, location) so day navigation is instantaneous
  const annualSpecialsByDate = useMemo(
    () => buildAnnualSpecialsMap(year, currentLocation, language),
    [year, currentLocation, language]
  );

  const specialItemsForDay = useMemo(
    () => getSpecialItemsForDay(annualSpecialsByDate, panchangam, language),
    [annualSpecialsByDate, panchangam, language]
  );

  const formattedGregorianDate = validSelectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const localizedVara = getLocalizedVara(validSelectedDate.getDay(), language);
  const localizedSolarMonth = getLocalizedSolarMonth(panchangam.solarMonth.index, language);
  const sunRashiSanskrit = panchangam.positions.sunRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');
  const moonRashiSanskrit = panchangam.positions.moonRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');

  const showLocalizedSecondary = language !== 'en';

  return (
    <div className="max-w-5xl mx-auto pb-4 sm:pb-8">
      <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E5DDD0] shadow-xs overflow-hidden divide-y divide-[#EFE9E0]">
        {/* ROW 1: Date Navigation Arrows + Date Dropdowns */}
        <div className="px-2.5 py-2 sm:px-5 sm:py-3 bg-[#FDFBF7] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2.5">
          <SafeDatePicker
            selectedDate={selectedDate}
            onChangeDate={onChangeDate}
            showQuickJump={true}
          />
          <div className="text-xs sm:text-right text-[#5C5248] font-medium tabular-nums">
            <div>{formattedGregorianDate}</div>
            <div className="text-[11px] text-[#7A7168]">
              {currentLocation.name} ({currentLocation.stateCountry})
            </div>
          </div>
        </div>

        {/* ROW 3: Special Observances for the Selected Day */}
        <div
          className={`px-2.5 py-2 sm:px-5 sm:py-3 ${
            specialItemsForDay.length > 0 ? 'bg-[#FFFBF2]' : 'bg-white'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#8B3216] flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
              <span>Special Today</span>
            </span>

            <div className="sm:text-right flex-1">
              {specialItemsForDay.length > 0 ? (
                <ul className="space-y-1">
                  {specialItemsForDay.map((item, idx) => (
                    <li key={idx} className="text-sm font-semibold text-[#6E1C07] leading-snug">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-xs text-[#7A7168]">
                  Regular Panchangam day — no special vratham or utsavam
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ROWS 4–14: Core Panchangam Details (1 row each for mobile readability) */}
        <SnapshotRow
          label="Samvatsaram"
          primary={panchangam.samvatsara.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedSamvatsara(panchangam.samvatsara.index, language)
              : undefined
          }
          detail="60-Year Cycle"
        />

        <SnapshotRow
          label="Ayanam"
          primary={panchangam.ayanam.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedAyanam(panchangam.ayanam.nameSanskrit, language)
              : undefined
          }
          detail={
            panchangam.ayanam.nameSanskrit === 'Uttarayana'
              ? 'Northward Solar Transit'
              : 'Southward Solar Transit'
          }
        />

        <SnapshotRow
          label="Rithu"
          primary={panchangam.rithu.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedRithu(panchangam.rithu.nameSanskrit, language)
              : undefined
          }
          detail="Solar Season"
        />

        <SnapshotRow
          label="Maasam"
          primary={`${panchangam.solarMonth.nameSanskrit} · Day ${panchangam.solarMonth.dayOfMonth}`}
          localized={
            showLocalizedSecondary
              ? `${localizedSolarMonth.name} (${panchangam.solarMonth.dayOfMonth})`
              : undefined
          }
          detail={`Sun in ${panchangam.solarMonth.solarSignName}`}
        />

        <SnapshotRow
          label="Paksham"
          primary={`${panchangam.tithi.paksha} Paksha`}
          localized={
            showLocalizedSecondary
              ? PAKSHA_LOCALIZED[panchangam.tithi.paksha][language]
              : PAKSHA_LOCALIZED[panchangam.tithi.paksha].en
          }
          detail={`Tithi: ${panchangam.tithi.nameSanskrit}${
            showLocalizedSecondary
              ? ` (${getLocalizedTithiName(panchangam.tithi.index, language)})`
              : ''
          } · until ${panchangam.tithi.endTime}${
            showNazhigai && panchangam.tithi.endTimeNazhigai
              ? ` · ${formatLocalizedNazhigai(panchangam.tithi.endTimeNazhigai, language)}`
              : ''
          }`}
        />

        <SnapshotRow
          label="Nakshathiram"
          primary={panchangam.nakshatra.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedNakshatra(panchangam.nakshatra.index, language)
              : undefined
          }
          detail={`Pada ${panchangam.nakshatra.pada} · until ${panchangam.nakshatra.endTime}${
            showNazhigai && panchangam.nakshatra.endTimeNazhigai
              ? ` · ${formatLocalizedNazhigai(panchangam.nakshatra.endTimeNazhigai, language)}`
              : ''
          }`}
        />

        <SnapshotRow
          label="Vaasaram"
          primary={panchangam.dayOfWeekSanskrit}
          localized={showLocalizedSecondary ? localizedVara.full : undefined}
          detail={validSelectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
        />

        <SnapshotRow
          label="Yogam"
          primary={panchangam.yoga.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedYoga(panchangam.yoga.index, language)
              : undefined
          }
          detail={`until ${panchangam.yoga.endTime}${
            showNazhigai && panchangam.yoga.endTimeNazhigai
              ? ` · ${formatLocalizedNazhigai(panchangam.yoga.endTimeNazhigai, language)}`
              : ''
          }`}
        />

        <SnapshotRow
          label="Karanam"
          primary={panchangam.karana.nameSanskrit}
          localized={
            showLocalizedSecondary
              ? getLocalizedKarana(panchangam.karana.index, language)
              : undefined
          }
          detail={`until ${panchangam.karana.endTime}${
            showNazhigai && panchangam.karana.endTimeNazhigai
              ? ` · ${formatLocalizedNazhigai(panchangam.karana.endTimeNazhigai, language)}`
              : ''
          }`}
        />

        <SnapshotRow
          label="Surya Rashi"
          primary={`${sunRashiSanskrit} (${panchangam.positions.sunDegreesInRashi.toFixed(1)}°)`}
          localized={
            showLocalizedSecondary
              ? getLocalizedRashi(panchangam.positions.sunRashiIndex, language)
              : undefined
          }
          detail={`Sidereal Sun · Ayanamsa ${panchangam.positions.ayanamsa.toFixed(2)}°`}
        />

        <SnapshotRow
          label="Chandra Rashi"
          primary={`${moonRashiSanskrit} (${panchangam.positions.moonDegreesInRashi.toFixed(1)}°)`}
          localized={
            showLocalizedSecondary
              ? getLocalizedRashi(panchangam.positions.moonRashiIndex, language)
              : undefined
          }
          detail="Sidereal Moon"
        />

        {/* ROW 15: Sunrise & Sunset on a SINGLE row */}
        <div className="grid grid-cols-2 divide-x divide-[#EFE9E0] bg-white">
          <div className="px-2.5 py-1.5 sm:px-5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
            <span className="text-xs font-semibold text-[#5C5248] flex items-center gap-1.5">
              <Sunrise className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span>
                Sunrise
                {showLocalizedSecondary ? ` · ${SUN_MOON_LABELS.sunrise[language]}` : ''}
              </span>
            </span>
            <span className="text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
              {panchangam.times.sunrise}
            </span>
          </div>

          <div className="px-2.5 py-1.5 sm:px-5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
            <span className="text-xs font-semibold text-[#5C5248] flex items-center gap-1.5">
              <Sunset className="w-3.5 h-3.5 text-orange-700 shrink-0" />
              <span>
                Sunset
                {showLocalizedSecondary ? ` · ${SUN_MOON_LABELS.sunset[language]}` : ''}
              </span>
            </span>
            <span className="text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
              {panchangam.times.sunset}
            </span>
          </div>
        </div>

        {/* ROW 16: Moonrise & Moonset on a SINGLE row */}
        <div className="grid grid-cols-2 divide-x divide-[#EFE9E0] bg-white">
          <div className="px-2.5 py-1.5 sm:px-5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
            <span className="text-xs font-semibold text-[#5C5248] flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
              <span>
                Moonrise
                {showLocalizedSecondary ? ` · ${SUN_MOON_LABELS.moonrise[language]}` : ''}
              </span>
            </span>
            <span className="text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
              {panchangam.times.moonrise}
            </span>
          </div>

          <div className="px-2.5 py-1.5 sm:px-5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-1">
            <span className="text-xs font-semibold text-[#5C5248] flex items-center gap-1.5">
              <Moon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>
                Moonset
                {showLocalizedSecondary ? ` · ${SUN_MOON_LABELS.moonset[language]}` : ''}
              </span>
            </span>
            <span className="text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
              {panchangam.times.moonset}
            </span>
          </div>
        </div>

        {/* ROWS 17–21: Muhurtham & Kalam Timings */}
        <SnapshotRow
          label="Brahma Muhurtham"
          primary={`${panchangam.muhurtham.brahmaMuhurtham.start} – ${panchangam.muhurtham.brahmaMuhurtham.end}`}
          localized={
            showLocalizedSecondary
              ? MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]
              : undefined
          }
          detail="Auspicious · Pre-dawn meditation & prayer"
          monoPrimary
          tone="auspicious"
        />

        <SnapshotRow
          label="Abhijit Muhurtham"
          primary={`${panchangam.muhurtham.abhijitMuhurtham.start} – ${panchangam.muhurtham.abhijitMuhurtham.end}`}
          localized={
            showLocalizedSecondary
              ? MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]
              : undefined
          }
          detail="Auspicious · Midday window"
          monoPrimary
          tone="auspicious"
        />

        <SnapshotRow
          label="Rahu Kalam"
          primary={`${panchangam.muhurtham.rahuKalam.start} – ${panchangam.muhurtham.rahuKalam.end}`}
          localized={
            showLocalizedSecondary
              ? MUHURTHAM_TERMS.rahuKalam.translations[language]
              : undefined
          }
          detail="Inauspicious · Avoid new beginnings"
          monoPrimary
          tone="inauspicious"
        />

        <SnapshotRow
          label="Yama Gandam"
          primary={`${panchangam.muhurtham.yamaGandam.start} – ${panchangam.muhurtham.yamaGandam.end}`}
          localized={
            showLocalizedSecondary
              ? MUHURTHAM_TERMS.yamagandam.translations[language]
              : undefined
          }
          detail="Inauspicious · Avoid travel & signing"
          monoPrimary
          tone="caution"
        />

        <SnapshotRow
          label="Gulikam"
          primary={`${panchangam.muhurtham.gulikaKalam.start} – ${panchangam.muhurtham.gulikaKalam.end}`}
          localized={
            showLocalizedSecondary
              ? MUHURTHAM_TERMS.gulikaKalam.translations[language]
              : undefined
          }
          detail="Neutral · Repetitive tasks"
          monoPrimary
        />
      </div>
    </div>
  );
};

interface SnapshotRowProps {
  label: string;
  primary: string;
  localized?: string;
  detail?: string;
  monoPrimary?: boolean;
  tone?: 'default' | 'auspicious' | 'inauspicious' | 'caution';
}

const SnapshotRow: React.FC<SnapshotRowProps> = ({
  label,
  primary,
  localized,
  detail,
  monoPrimary = false,
  tone = 'default',
}) => {
  const toneSurface =
    tone === 'auspicious'
      ? 'bg-emerald-50/35'
      : tone === 'inauspicious'
      ? 'bg-red-50/35'
      : tone === 'caution'
      ? 'bg-amber-50/35'
      : 'bg-white';

  const primaryColor =
    tone === 'auspicious'
      ? 'text-emerald-950'
      : tone === 'inauspicious'
      ? 'text-red-950'
      : tone === 'caution'
      ? 'text-amber-950'
      : 'text-[#1F1B18]';

  return (
    <div
      className={`px-2.5 py-1.5 sm:px-5 sm:py-2.5 ${toneSurface} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4`}
    >
      <div className="flex items-baseline gap-1.5 sm:gap-2 min-w-0">
        <span className="text-xs sm:text-sm font-semibold text-[#5C5248] shrink-0">
          {label}
        </span>
        {localized && (
          <span className="text-xs font-serif font-semibold text-[#A83D1B] truncate">
            · {localized}
          </span>
        )}
      </div>

      <div className="sm:text-right min-w-0">
        <div
          className={`text-sm sm:text-[15px] font-bold leading-snug tabular-nums ${primaryColor} ${
            monoPrimary ? 'font-mono' : ''
          }`}
        >
          {primary}
        </div>
        {detail && (
          <div className="text-[11px] sm:text-xs text-[#70675E] tabular-nums leading-snug">
            {detail}
          </div>
        )}
      </div>
    </div>
  );
};
