import React, { useMemo } from 'react';
import {
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { buildAnnualSpecialsEntryMap, getStructuredSpecialItemsForDay } from '../utils/specialObservances';
import { useShraddhamScheduleRevision } from '../utils/shraddhamSchedule';
import { useLanguage } from '../context/LanguageContext';
import { SafeDatePicker } from './SafeDatePicker';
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
  getLocalizedLocationName,
  formatLocalizedNazhigai,
  formatLocalizedGregorianDate,
  formatLocalizedClockTime,
  PAKSHA_LOCALIZED,
  PAKSHA_SUB_LOCALIZED,
  SUN_MOON_LABELS,
  MUHURTHAM_TERMS,
  MUHURTHAM_DETAILS_LOCALIZED,
  SPECIAL_TODAY_LABELS,
  GLOBAL_UI_LABELS,
  DAILY_UI_LABELS,
  SNAPSHOT_UI_LABELS,
} from '../utils/language';

interface TodaySnapshotViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (newDate: Date) => void;
}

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

  const shraddhamRev = useShraddhamScheduleRevision();

  // Memoize annual special observances per (year, location) so day navigation is instantaneous
  const annualSpecialsByDate = useMemo(
    () => buildAnnualSpecialsEntryMap(year, currentLocation, language),
    [year, currentLocation, language, shraddhamRev]
  );

  const specialItemsForDay = useMemo(
    () => getStructuredSpecialItemsForDay(annualSpecialsByDate, panchangam, language),
    [annualSpecialsByDate, panchangam, language]
  );

  const isEn = language === 'en';
  const showEnglishSub = !isEn;

  const formattedGregorianDateEn = validSelectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const localizedDateStr = formatLocalizedGregorianDate(validSelectedDate, language, {
    shortMonth: true,
  });
  const localizedLocation = getLocalizedLocationName(currentLocation, language);

  const weekdayEn = validSelectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  const localizedVara = getLocalizedVara(validSelectedDate.getDay(), language);
  const localizedVasara = `${getLocalizedVasara(validSelectedDate.getDay(), language)} ${getLocalizedVasaraSuffix(language)}`;
  const localizedSolarMonth = getLocalizedSolarMonth(panchangam.solarMonth.index, language);
  const sunRashiSanskrit = panchangam.positions.sunRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');
  const moonRashiSanskrit = panchangam.positions.moonRashiNameSanskrit.replace(/\s*\([^)]*\)/g, '');

  const ayanamEnDesc =
    panchangam.ayanam.nameSanskrit === 'Uttarayana'
      ? 'Northward Solar Transit'
      : 'Southward Solar Transit';
  const ayanamLocalDesc =
    panchangam.ayanam.nameSanskrit === 'Uttarayana'
      ? DAILY_UI_LABELS.northTransit[language]
      : DAILY_UI_LABELS.southTransit[language];

  const tithiNazhigai =
    showNazhigai && panchangam.tithi.endTimeNazhigai
      ? ` · ${formatLocalizedNazhigai(panchangam.tithi.endTimeNazhigai, language)}`
      : '';
  const nakshatraNazhigai =
    showNazhigai && panchangam.nakshatra.endTimeNazhigai
      ? ` · ${formatLocalizedNazhigai(panchangam.nakshatra.endTimeNazhigai, language)}`
      : '';
  const yogaNazhigai =
    showNazhigai && panchangam.yoga.endTimeNazhigai
      ? ` · ${formatLocalizedNazhigai(panchangam.yoga.endTimeNazhigai, language)}`
      : '';
  const karanaNazhigai =
    showNazhigai && panchangam.karana.endTimeNazhigai
      ? ` · ${formatLocalizedNazhigai(panchangam.karana.endTimeNazhigai, language)}`
      : '';

  return (
    <div className="max-w-5xl mx-auto pb-4 sm:pb-8">
      <div className="bg-white rounded-xl sm:rounded-2xl border border-[#E5DDD0] shadow-xs overflow-hidden divide-y divide-[#EFE9E0]">
        {/* ROW 1: Date Navigation Arrows + Date/Location */}
        <div className="px-2.5 py-2 sm:px-5 sm:py-3 bg-[#FDFBF7] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2.5">
          <SafeDatePicker
            selectedDate={selectedDate}
            onChangeDate={onChangeDate}
            showQuickJump={true}
            singleLanguageOnly={true}
          />
          <div className="text-right ml-auto tabular-nums">
            <div className="text-xs sm:text-sm font-bold text-[#1F1B18]">
              {isEn ? formattedGregorianDateEn : localizedDateStr}
            </div>
            <div className="text-xs font-semibold text-[#3E3832]">
              {isEn
                ? `${currentLocation.name} (${currentLocation.stateCountry})`
                : localizedLocation}
            </div>
            {showEnglishSub && (
              <div className="text-[11px] font-normal text-[#7A7168] mt-0.5">
                {formattedGregorianDateEn} · {currentLocation.name}
              </div>
            )}
          </div>
        </div>

        {/* ROW 2: Special Observances for the Selected Day (Always Left Label / Right Value) */}
        <div
          className={`px-2.5 py-2 sm:px-5 sm:py-3 ${
            specialItemsForDay.length > 0 ? 'bg-[#FFFBF2]' : 'bg-white'
          }`}
        >
          <div className="flex items-start justify-between gap-2 sm:gap-4">
            <div className="text-left shrink-0 max-w-[42%]">
              <span className="text-xs sm:text-sm font-semibold text-[#8B3216] flex items-center gap-1.5 leading-tight">
                <Sparkles className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
                <span>{SPECIAL_TODAY_LABELS.header[language]}</span>
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-normal text-[#8C827A] pl-5 leading-tight mt-0.5">
                  Special Today
                </span>
              )}
            </div>

            <div className="text-right min-w-0 flex-1">
              {specialItemsForDay.length > 0 ? (
                <ul className="space-y-1">
                  {specialItemsForDay.map((item, idx) => (
                    <li key={idx} className="leading-snug">
                      <span className="block text-sm sm:text-[15px] font-bold text-[#4A1404]">
                        {item.primary}
                      </span>
                      {showEnglishSub && (
                        <span className="block text-[11px] sm:text-xs font-normal text-[#7A7168]">
                          {item.english}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <div>
                  <span className="block text-xs sm:text-sm font-semibold text-[#1F1B18]">
                    {SPECIAL_TODAY_LABELS.empty[language]}
                  </span>
                  {showEnglishSub && (
                    <span className="block text-[11px] font-normal text-[#7A7168] mt-0.5">
                      {SPECIAL_TODAY_LABELS.empty.en}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ROWS 3–13: Core Panchangam Details (Always Left Field Name / Right Details) */}
        <SnapshotRow
          label={GLOBAL_UI_LABELS.samvatsaram[language]}
          labelEnSub={showEnglishSub ? 'Samvatsaram' : undefined}
          primary={
            isEn
              ? panchangam.samvatsara.nameSanskrit
              : getLocalizedSamvatsara(panchangam.samvatsara.index, language)
          }
          meta={isEn ? '60-Year Cycle' : DAILY_UI_LABELS.cycle60[language]}
          englishSub={
            showEnglishSub ? `${panchangam.samvatsara.nameSanskrit} · 60-Year Cycle` : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.ayanam[language]}
          labelEnSub={showEnglishSub ? 'Ayanam' : undefined}
          primary={
            isEn
              ? panchangam.ayanam.nameSanskrit
              : getLocalizedAyanam(panchangam.ayanam.nameSanskrit, language)
          }
          meta={isEn ? ayanamEnDesc : ayanamLocalDesc}
          englishSub={
            showEnglishSub ? `${panchangam.ayanam.nameSanskrit} · ${ayanamEnDesc}` : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.rithu[language]}
          labelEnSub={showEnglishSub ? 'Rithu' : undefined}
          primary={
            isEn
              ? panchangam.rithu.nameSanskrit
              : getLocalizedRithu(panchangam.rithu.nameSanskrit, language)
          }
          meta={isEn ? 'Solar Season' : DAILY_UI_LABELS.solarSeason[language]}
          englishSub={
            showEnglishSub ? `${panchangam.rithu.nameSanskrit} · Solar Season` : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.maasam[language]}
          labelEnSub={showEnglishSub ? 'Maasam' : undefined}
          primary={
            isEn
              ? `${panchangam.solarMonth.nameSanskrit} · Day ${panchangam.solarMonth.dayOfMonth}`
              : `${localizedSolarMonth.name} · ${SNAPSHOT_UI_LABELS.dayLabel[language]} ${panchangam.solarMonth.dayOfMonth}`
          }
          meta={
            isEn
              ? `Sun in ${panchangam.solarMonth.solarSignName}`
              : `${DAILY_UI_LABELS.sunIn[language]} ${getLocalizedRashi(panchangam.positions.sunRashiIndex, language)}`
          }
          englishSub={
            showEnglishSub
              ? `${panchangam.solarMonth.nameSanskrit} · Day ${panchangam.solarMonth.dayOfMonth} · Sun in ${panchangam.solarMonth.solarSignName}`
              : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.paksham[language]}
          labelEnSub={showEnglishSub ? 'Paksham' : undefined}
          primary={`${PAKSHA_LOCALIZED[panchangam.tithi.paksha][language]} (${PAKSHA_SUB_LOCALIZED[panchangam.tithi.paksha][language]})`}
          meta={
            isEn
              ? `Tithi: ${panchangam.tithi.nameSanskrit} · until ${panchangam.tithi.endTime}${tithiNazhigai}`
              : `${GLOBAL_UI_LABELS.tithi[language]}: ${getLocalizedTithiName(panchangam.tithi.index, language)} · ${DAILY_UI_LABELS.until[language]} ${formatLocalizedClockTime(panchangam.tithi.endTime, language)}${tithiNazhigai}`
          }
          englishSub={
            showEnglishSub
              ? `${panchangam.tithi.paksha} Paksha · ${panchangam.tithi.nameSanskrit} until ${panchangam.tithi.endTime}`
              : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.nakshatra[language]}
          labelEnSub={showEnglishSub ? 'Nakshathiram' : undefined}
          primary={
            isEn
              ? panchangam.nakshatra.nameSanskrit
              : getLocalizedNakshatra(panchangam.nakshatra.index, language)
          }
          meta={
            isEn
              ? `Pada ${panchangam.nakshatra.pada} · until ${panchangam.nakshatra.endTime}${nakshatraNazhigai}`
              : `${SNAPSHOT_UI_LABELS.padaWord[language]} ${panchangam.nakshatra.pada} · ${DAILY_UI_LABELS.until[language]} ${formatLocalizedClockTime(panchangam.nakshatra.endTime, language)}${nakshatraNazhigai}`
          }
          englishSub={
            showEnglishSub
              ? `${panchangam.nakshatra.nameSanskrit} · Pada ${panchangam.nakshatra.pada} until ${panchangam.nakshatra.endTime}`
              : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.vara[language]}
          labelEnSub={showEnglishSub ? 'Vaasaram' : undefined}
          primary={
            isEn
              ? `${panchangam.dayOfWeekSanskrit} (${weekdayEn})`
              : `${localizedVara.full} (${localizedVasara})`
          }
          englishSub={
            showEnglishSub ? `${panchangam.dayOfWeekSanskrit} · ${weekdayEn}` : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.yoga[language]}
          labelEnSub={showEnglishSub ? 'Yogam' : undefined}
          primary={
            isEn
              ? panchangam.yoga.nameSanskrit
              : getLocalizedYoga(panchangam.yoga.index, language)
          }
          meta={
            isEn
              ? `until ${panchangam.yoga.endTime}${yogaNazhigai}`
              : `${DAILY_UI_LABELS.until[language]} ${formatLocalizedClockTime(panchangam.yoga.endTime, language)}${yogaNazhigai}`
          }
          englishSub={
            showEnglishSub
              ? `${panchangam.yoga.nameSanskrit} · until ${panchangam.yoga.endTime}`
              : undefined
          }
        />

        <SnapshotRow
          label={GLOBAL_UI_LABELS.karana[language]}
          labelEnSub={showEnglishSub ? 'Karanam' : undefined}
          primary={
            isEn
              ? panchangam.karana.nameSanskrit
              : getLocalizedKarana(panchangam.karana.index, language)
          }
          meta={
            isEn
              ? `until ${panchangam.karana.endTime}${karanaNazhigai}`
              : `${DAILY_UI_LABELS.until[language]} ${formatLocalizedClockTime(panchangam.karana.endTime, language)}${karanaNazhigai}`
          }
          englishSub={
            showEnglishSub
              ? `${panchangam.karana.nameSanskrit} · until ${panchangam.karana.endTime}`
              : undefined
          }
        />

        <SnapshotRow
          label={SNAPSHOT_UI_LABELS.suryaRashi[language]}
          labelEnSub={showEnglishSub ? 'Surya Rashi' : undefined}
          primary={
            isEn
              ? `${sunRashiSanskrit} (${panchangam.positions.sunDegreesInRashi.toFixed(1)}°)`
              : `${getLocalizedRashi(panchangam.positions.sunRashiIndex, language)} (${panchangam.positions.sunDegreesInRashi.toFixed(1)}°)`
          }
          meta={
            isEn
              ? `Sidereal Sun · Ayanamsa ${panchangam.positions.ayanamsa.toFixed(2)}°`
              : `${SNAPSHOT_UI_LABELS.siderealSun[language]} · ${DAILY_UI_LABELS.ayanamsa[language]} ${panchangam.positions.ayanamsa.toFixed(2)}°`
          }
          englishSub={
            showEnglishSub
              ? `${sunRashiSanskrit} (${panchangam.positions.sunDegreesInRashi.toFixed(1)}°) · Sidereal Sun`
              : undefined
          }
        />

        <SnapshotRow
          label={SNAPSHOT_UI_LABELS.chandraRashi[language]}
          labelEnSub={showEnglishSub ? 'Chandra Rashi' : undefined}
          primary={
            isEn
              ? `${moonRashiSanskrit} (${panchangam.positions.moonDegreesInRashi.toFixed(1)}°)`
              : `${getLocalizedRashi(panchangam.positions.moonRashiIndex, language)} (${panchangam.positions.moonDegreesInRashi.toFixed(1)}°)`
          }
          meta={isEn ? 'Sidereal Moon' : SNAPSHOT_UI_LABELS.siderealMoon[language]}
          englishSub={
            showEnglishSub
              ? `${moonRashiSanskrit} (${panchangam.positions.moonDegreesInRashi.toFixed(1)}°) · Sidereal Moon`
              : undefined
          }
        />

        {/* ROW 14: Sunrise & Sunset on a SINGLE row (Left label / Right time) */}
        <div className="grid grid-cols-2 divide-x divide-[#EFE9E0] bg-white">
          <div className="px-2.5 py-2 sm:px-5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="text-left min-w-0">
              <span className="text-xs font-semibold text-[#3E3832] flex items-center gap-1 leading-tight">
                <Sunrise className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="truncate">{SUN_MOON_LABELS.sunrise[language]}</span>
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-normal text-[#8C827A] pl-[18px] leading-tight">
                  Sunrise
                </span>
              )}
            </div>
            <div className="text-right shrink-0">
              <span className="block text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
                {formatLocalizedClockTime(panchangam.times.sunrise, language)}
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-mono font-normal text-[#7A7168] tabular-nums">
                  {panchangam.times.sunrise}
                </span>
              )}
            </div>
          </div>

          <div className="px-2.5 py-2 sm:px-5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="text-left min-w-0">
              <span className="text-xs font-semibold text-[#3E3832] flex items-center gap-1 leading-tight">
                <Sunset className="w-3.5 h-3.5 text-orange-700 shrink-0" />
                <span className="truncate">{SUN_MOON_LABELS.sunset[language]}</span>
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-normal text-[#8C827A] pl-[18px] leading-tight">
                  Sunset
                </span>
              )}
            </div>
            <div className="text-right shrink-0">
              <span className="block text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1F1B18]">
                {formatLocalizedClockTime(panchangam.times.sunset, language)}
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-mono font-normal text-[#7A7168] tabular-nums">
                  {panchangam.times.sunset}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ROW 15: Moonrise & Moonset on a SINGLE row (Left label / Right time) */}
        <div className="grid grid-cols-2 divide-x divide-[#EFE9E0] bg-white">
          <div className="px-2.5 py-2 sm:px-5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="text-left min-w-0">
              <span className="text-xs font-semibold text-[#3E3832] flex items-center gap-1 leading-tight">
                <Moon className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                <span className="truncate">{SUN_MOON_LABELS.moonrise[language]}</span>
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-normal text-[#8C827A] pl-4.5 leading-tight">
                  Moonrise
                </span>
              )}
            </div>
            <div className="text-right shrink-0 max-w-[56%]">
              <span className="block text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1F1B18] leading-tight">
                {formatLocalizedClockTime(panchangam.times.moonrise, language)}
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-mono font-normal text-[#7A7168] tabular-nums leading-tight">
                  {panchangam.times.moonrise}
                </span>
              )}
            </div>
          </div>

          <div className="px-2.5 py-2 sm:px-5 sm:py-3 flex items-center justify-between gap-1.5 sm:gap-3">
            <div className="text-left min-w-0">
              <span className="text-xs font-semibold text-[#3E3832] flex items-center gap-1 leading-tight">
                <Moon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span className="truncate">{SUN_MOON_LABELS.moonset[language]}</span>
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-normal text-[#8C827A] pl-4.5 leading-tight">
                  Moonset
                </span>
              )}
            </div>
            <div className="text-right shrink-0 max-w-[56%]">
              <span className="block text-xs sm:text-sm font-bold font-mono tabular-nums text-[#1F1B18] leading-tight">
                {formatLocalizedClockTime(panchangam.times.moonset, language)}
              </span>
              {showEnglishSub && (
                <span className="block text-[10px] font-mono font-normal text-[#7A7168] tabular-nums leading-tight">
                  {panchangam.times.moonset}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ROWS 16–20: Muhurtham & Kalam Timings */}
        <SnapshotRow
          label={
            isEn
              ? MUHURTHAM_TERMS.brahmaMuhurtham.label
              : MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]
          }
          labelEnSub={showEnglishSub ? MUHURTHAM_TERMS.brahmaMuhurtham.label : undefined}
          primary={`${formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.start, language)} – ${formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.end, language)}`}
          meta={MUHURTHAM_DETAILS_LOCALIZED.brahmaMuhurtham.snapshotDesc[language]}
          englishSub={
            showEnglishSub
              ? `${panchangam.muhurtham.brahmaMuhurtham.start} – ${panchangam.muhurtham.brahmaMuhurtham.end} · ${MUHURTHAM_DETAILS_LOCALIZED.brahmaMuhurtham.snapshotDesc.en}`
              : undefined
          }
          monoPrimary
          tone="auspicious"
        />

        <SnapshotRow
          label={
            isEn
              ? MUHURTHAM_TERMS.abhijitMuhurtham.label
              : MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]
          }
          labelEnSub={showEnglishSub ? MUHURTHAM_TERMS.abhijitMuhurtham.label : undefined}
          primary={`${formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.start, language)} – ${formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.end, language)}`}
          meta={MUHURTHAM_DETAILS_LOCALIZED.abhijitMuhurtham.snapshotDesc[language]}
          englishSub={
            showEnglishSub
              ? `${panchangam.muhurtham.abhijitMuhurtham.start} – ${panchangam.muhurtham.abhijitMuhurtham.end} · ${MUHURTHAM_DETAILS_LOCALIZED.abhijitMuhurtham.snapshotDesc.en}`
              : undefined
          }
          monoPrimary
          tone="auspicious"
        />

        <SnapshotRow
          label={
            isEn
              ? MUHURTHAM_TERMS.rahuKalam.label
              : MUHURTHAM_TERMS.rahuKalam.translations[language]
          }
          labelEnSub={showEnglishSub ? MUHURTHAM_TERMS.rahuKalam.label : undefined}
          primary={`${formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.start, language)} – ${formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.end, language)}`}
          meta={MUHURTHAM_DETAILS_LOCALIZED.rahuKalam.snapshotDesc[language]}
          englishSub={
            showEnglishSub
              ? `${panchangam.muhurtham.rahuKalam.start} – ${panchangam.muhurtham.rahuKalam.end} · ${MUHURTHAM_DETAILS_LOCALIZED.rahuKalam.snapshotDesc.en}`
              : undefined
          }
          monoPrimary
          tone="inauspicious"
        />

        <SnapshotRow
          label={
            isEn
              ? MUHURTHAM_TERMS.yamagandam.label
              : MUHURTHAM_TERMS.yamagandam.translations[language]
          }
          labelEnSub={showEnglishSub ? MUHURTHAM_TERMS.yamagandam.label : undefined}
          primary={`${formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.start, language)} – ${formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.end, language)}`}
          meta={MUHURTHAM_DETAILS_LOCALIZED.yamagandam.snapshotDesc[language]}
          englishSub={
            showEnglishSub
              ? `${panchangam.muhurtham.yamaGandam.start} – ${panchangam.muhurtham.yamaGandam.end} · ${MUHURTHAM_DETAILS_LOCALIZED.yamagandam.snapshotDesc.en}`
              : undefined
          }
          monoPrimary
          tone="caution"
        />

        <SnapshotRow
          label={
            isEn
              ? 'Gulikam'
              : MUHURTHAM_TERMS.gulikaKalam.translations[language]
          }
          labelEnSub={showEnglishSub ? 'Gulika Kalam' : undefined}
          primary={`${formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.start, language)} – ${formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.end, language)}`}
          meta={MUHURTHAM_DETAILS_LOCALIZED.gulikaKalam.snapshotDesc[language]}
          englishSub={
            showEnglishSub
              ? `${panchangam.muhurtham.gulikaKalam.start} – ${panchangam.muhurtham.gulikaKalam.end} · ${MUHURTHAM_DETAILS_LOCALIZED.gulikaKalam.snapshotDesc.en}`
              : undefined
          }
          monoPrimary
        />
      </div>
    </div>
  );
};

interface SnapshotRowProps {
  label: string;
  labelEnSub?: string;
  primary: string;
  meta?: string;
  englishSub?: string;
  monoPrimary?: boolean;
  tone?: 'default' | 'auspicious' | 'inauspicious' | 'caution';
}

const SnapshotRow: React.FC<SnapshotRowProps> = ({
  label,
  labelEnSub,
  primary,
  meta,
  englishSub,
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
      className={`px-2.5 py-2 sm:px-5 sm:py-2.5 ${toneSurface} flex items-center justify-between gap-2 sm:gap-4`}
    >
      <div className="text-left shrink-0 max-w-[44%]">
        <span className="block text-xs sm:text-sm font-semibold text-[#3E3832] leading-tight">
          {label}
        </span>
        {labelEnSub && labelEnSub !== label && (
          <span className="block text-[10px] font-normal text-[#8C827A] leading-tight mt-0.5">
            {labelEnSub}
          </span>
        )}
      </div>

      <div className="text-right min-w-0 flex-1">
        <div
          className={`text-sm sm:text-[15px] font-bold leading-snug tabular-nums ${primaryColor} ${
            monoPrimary ? 'font-mono' : ''
          }`}
        >
          {primary}
        </div>
        {meta && (
          <div className="text-[11px] sm:text-xs font-medium text-[#3E3832] tabular-nums leading-snug">
            {meta}
          </div>
        )}
        {englishSub && (
          <div className="text-[11px] sm:text-xs font-normal text-[#7A7168] tabular-nums leading-snug mt-0.5">
            {englishSub}
          </div>
        )}
      </div>
    </div>
  );
};
