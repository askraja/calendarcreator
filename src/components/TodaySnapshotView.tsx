import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Languages,
  MapPin,
  Search,
  Sunrise,
  Sunset,
  Moon,
  Sparkles,
  Check,
  Loader2,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { getFestivalsForYear } from '../utils/festivals';
import {
  calculateAzhvarAnniversaries,
  calculateAcharyaAnniversaries,
  calculatePontiffAnniversaries,
} from '../utils/sndgData';
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../context/LanguageContext';
import { SafeDatePicker } from './SafeDatePicker';
import {
  searchOfflineCities,
  resolveCityGeoLocation,
  isSameLocation,
} from '../utils/locations';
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
  getLocalizedObservanceBadge,
  formatLocalizedNazhigai,
  SUN_MOON_LABELS,
  MUHURTHAM_TERMS,
} from '../utils/language';

interface TodaySnapshotViewProps {
  currentLocation: LocationPreset;
  savedDefaultLocation: LocationPreset | null;
  onSelectLocation: (loc: LocationPreset) => void;
  onToggleDefaultLocation: (makeDefault: boolean, loc: LocationPreset) => void;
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
  savedDefaultLocation,
  onSelectLocation,
  onToggleDefaultLocation,
  selectedDate,
  onChangeDate,
}) => {
  const { language, setLanguage, showNazhigai } = useLanguage();
  const validSelectedDate =
    !selectedDate || isNaN(selectedDate.getTime()) ? new Date() : selectedDate;
  const year = validSelectedDate.getFullYear();

  const panchangam = useMemo(
    () => calculateDailyPanchangam(validSelectedDate, currentLocation),
    [validSelectedDate, currentLocation]
  );

  // Memoize annual special observances per (year, location) so day navigation is instantaneous
  const annualSpecialsByDate = useMemo(() => {
    const map = new Map<string, string[]>();
    const pushItem = (dateStr: string, label: string) => {
      if (!dateStr || !label) return;
      const existing = map.get(dateStr) || [];
      if (!existing.some((x) => x.toLowerCase() === label.toLowerCase())) {
        existing.push(label);
        map.set(dateStr, existing);
      }
    };

    try {
      const festivals = getFestivalsForYear(year, currentLocation);
      for (const f of festivals) {
        const display =
          language === 'ta' && f.nameTamil
            ? `${f.nameEnglish} (${f.nameTamil})`
            : f.nameEnglish;
        pushItem(f.date, display);
      }
    } catch {
      // Safe fallback
    }

    try {
      const azhvars = calculateAzhvarAnniversaries(year, currentLocation);
      for (const a of azhvars) {
        pushItem(a.dateStr, `${a.azhvar.nameEnglish} Thirunakshatram`);
      }
      const acharyas = calculateAcharyaAnniversaries(year, currentLocation);
      for (const c of acharyas) {
        pushItem(c.dateStr, `${c.acharya.nameEnglish} Thirunakshatram`);
      }
      const pontiffs = calculatePontiffAnniversaries(year, currentLocation);
      for (const p of pontiffs) {
        pushItem(p.dateStr, `${p.pontiff.nameEnglish} (${p.pontiff.muttNameEnglish})`);
      }
    } catch {
      // Safe fallback
    }

    return map;
  }, [year, currentLocation, language]);

  const specialItemsForDay = useMemo(() => {
    const combined: string[] = [];
    const seenLower = new Set<string>();

    const addUnique = (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      const key = cleaned.toLowerCase();
      if (seenLower.has(key)) return;
      // Avoid duplicating substring overlap like "Ekadashi" when "Vaishnava Ekadashi..." already covers it
      for (const existing of seenLower) {
        if (existing.includes(key) || key.includes(existing)) {
          return;
        }
      }
      seenLower.add(key);
      combined.push(cleaned);
    };

    const annualForDate = annualSpecialsByDate.get(panchangam.date) || [];
    for (const item of annualForDate) {
      addUnique(item);
    }

    for (const obs of panchangam.specialObservances || []) {
      addUnique(getLocalizedObservanceBadge(obs, language));
    }

    return combined;
  }, [annualSpecialsByDate, panchangam.date, panchangam.specialObservances, language]);

  // City / Geo-Location Input State
  const [cityQuery, setCityQuery] = useState<string>(currentLocation.name);
  const [suggestions, setSuggestions] = useState<LocationPreset[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [isSearchingCity, setIsSearchingCity] = useState<boolean>(false);
  const [cityStatusMessage, setCityStatusMessage] = useState<string | null>(null);
  const cityContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCityQuery(currentLocation.name);
    setCityStatusMessage(null);
  }, [currentLocation]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (cityContainerRef.current && !cityContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isCurrentDefault = isSameLocation(currentLocation, savedDefaultLocation);

  const handleCityInputChange = (val: string) => {
    setCityQuery(val);
    setCityStatusMessage(null);
    const matches = searchOfflineCities(val, 8);
    setSuggestions(matches);
    setShowSuggestions(true);
  };

  const handlePickCity = (loc: LocationPreset) => {
    onSelectLocation(loc);
    setCityQuery(loc.name);
    setShowSuggestions(false);
    setCityStatusMessage(null);
  };

  const handleCitySearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cityQuery.trim();
    if (!trimmed) return;

    setIsSearchingCity(true);
    setCityStatusMessage(null);
    try {
      const results = await resolveCityGeoLocation(trimmed);
      if (results.length === 0) {
        setSuggestions([]);
        setShowSuggestions(false);
        setCityStatusMessage(`No coordinates found for "${trimmed}". Try a nearby major city.`);
      } else if (results.length === 1 || results[0].name.toLowerCase() === trimmed.toLowerCase()) {
        handlePickCity(results[0]);
      } else {
        setSuggestions(results);
        setShowSuggestions(true);
      }
    } finally {
      setIsSearchingCity(false);
    }
  };

  const handleDefaultCheckboxChange = (checked: boolean) => {
    onToggleDefaultLocation(checked, currentLocation);
  };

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
    <div className="max-w-5xl mx-auto pb-8">
      <div className="bg-white rounded-2xl border border-[#E5DDD0] shadow-xs overflow-hidden divide-y divide-[#EFE9E0]">
        {/* ROW 1: Date Navigation Arrows + Date Dropdowns + Language Selector */}
        <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 bg-[#FDFBF7] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-col gap-1 min-w-0">
            <SafeDatePicker
              selectedDate={selectedDate}
              onChangeDate={onChangeDate}
              showQuickJump={true}
            />
            <div className="text-xs text-[#5C5248] font-medium pl-0.5 tabular-nums">
              {formattedGregorianDate}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <label htmlFor="snapshot-language-select" className="sr-only">
              Select Language
            </label>
            <div className="flex items-center bg-white border border-[#DDD5C9] rounded-lg px-2.5 min-h-[42px] sm:min-h-[38px] shadow-2xs text-xs text-[#2C2723]">
              <Languages className="w-4 h-4 text-[#D97757] mr-2 shrink-0" />
              <select
                id="snapshot-language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                className="bg-transparent border-none text-xs sm:text-sm font-medium text-[#2C2723] focus:outline-hidden cursor-pointer pr-1"
                title="Choose Display Language"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ROW 2: Geo Location City Entry + Default Location Checkbox */}
        <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 bg-[#FAF8F5]/70" ref={cityContainerRef}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <form
              onSubmit={handleCitySearchSubmit}
              className="relative flex-1 flex items-center gap-1.5"
            >
              <div className="relative flex-1">
                <MapPin className="w-4 h-4 text-[#D97757] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={cityQuery}
                  onFocus={() => {
                    setSuggestions(searchOfflineCities(cityQuery, 8));
                    setShowSuggestions(true);
                  }}
                  onChange={(e) => handleCityInputChange(e.target.value)}
                  placeholder="Enter city name (e.g. Chennai, Seattle, Cupertino)"
                  aria-label="Enter city name for Panchangam location"
                  className="w-full min-h-[44px] sm:min-h-[38px] pl-9 pr-3 text-sm sm:text-xs font-medium text-[#1F1B18] bg-white border border-[#DDD5C9] rounded-lg focus:border-[#D97757] focus:outline-hidden"
                />

                {showSuggestions && suggestions.length > 0 && (
                  <ul
                    role="listbox"
                    className="absolute z-40 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white border border-[#DDD5C9] rounded-lg shadow-lg divide-y divide-[#F3EDE4]"
                  >
                    {suggestions.map((city) => (
                      <li key={city.id}>
                        <button
                          type="button"
                          onClick={() => handlePickCity(city)}
                          className="w-full text-left px-3 py-2.5 text-xs hover:bg-[#FAF3ED] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="font-semibold text-[#1F1B18]">
                            {city.name}
                            <span className="font-normal text-[#70675E]"> · {city.stateCountry}</span>
                          </span>
                          <span className="text-[11px] font-mono text-[#8C827A] tabular-nums shrink-0">
                            {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="submit"
                disabled={isSearchingCity}
                className="min-h-[44px] sm:min-h-[38px] px-3.5 rounded-lg bg-[#D97757] hover:bg-[#C15F3D] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                title="Look up city coordinates"
              >
                {isSearchingCity ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-3.5 h-3.5" />
                )}
                <span>Set City</span>
              </button>
            </form>

            {/* Default location checkbox */}
            <label
              htmlFor="snapshot-default-location-checkbox"
              className="flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-2.5 py-1 rounded-lg border border-[#E5DDD0] bg-white cursor-pointer select-none shrink-0"
            >
              <input
                id="snapshot-default-location-checkbox"
                type="checkbox"
                checked={isCurrentDefault}
                onChange={(e) => handleDefaultCheckboxChange(e.target.checked)}
                className="w-4 h-4 accent-[#C15F3D] rounded cursor-pointer"
              />
              <span className="text-xs font-medium text-[#2C2723] whitespace-nowrap">
                Set as default location
              </span>
              {isCurrentDefault && (
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
              )}
            </label>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[#70675E] tabular-nums">
            <span>
              Active: <strong className="text-[#2C2723]">{currentLocation.name}</strong> ({currentLocation.stateCountry}) ·{' '}
              {currentLocation.latitude.toFixed(2)}°N, {currentLocation.longitude.toFixed(2)}°E · {currentLocation.timezone}
            </span>
            {cityStatusMessage && (
              <span className="text-[#991B1B] font-medium">{cityStatusMessage}</span>
            )}
          </div>
        </div>

        {/* ROW 3: Special Observances for the Selected Day */}
        <div
          className={`px-3.5 py-3 sm:px-5 sm:py-3.5 ${
            specialItemsForDay.length > 0 ? 'bg-[#FFFBF2]' : 'bg-white'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-4">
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
          <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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

          <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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
          <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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

          <div className="px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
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
      className={`px-3.5 py-2.5 sm:px-5 sm:py-3 ${toneSurface} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4`}
    >
      <div className="flex items-baseline gap-2 min-w-0">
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
