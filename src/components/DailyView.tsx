import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Moon,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Sunrise,
  Sunset,
  Info,
  CheckCircle2,
  BookmarkCheck
} from 'lucide-react';
import { DailyPanchangamData, LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { speakSankalpam } from '../utils/sankalpamSpeech';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  getLocalizedNakshatra,
  getLocalizedVara,
  getLocalizedRashi,
  getLocalizedYoga,
  getLocalizedKarana,
  getLocalizedObservanceBadge,
  getLocalizedSankalpamMeaning,
  getTransliteratedMantra,
  getLocalizedVasara,
  getLocalizedVasaraSuffix,
  SANKALPAM_VASARAS,
  SANKALPAM_SECTION_LABELS,
  SUN_MOON_LABELS,
  MUHURTHAM_TERMS,
  VIEW_UI_LABELS,
  getBilingualUI,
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
  const [panchangam, setPanchangam] = useState<DailyPanchangamData | null>(null);
  const [isReciting, setIsReciting] = useState(false);
  const [cancelSpeech, setCancelSpeech] = useState<(() => void) | null>(null);

  useEffect(() => {
    const data = calculateDailyPanchangam(selectedDate, currentLocation);
    setPanchangam(data);
  }, [selectedDate, currentLocation]);

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    onChangeDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    onChangeDate(next);
  };

  const handleToday = () => {
    onChangeDate(new Date());
  };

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

  if (!panchangam) {
    return (
      <div className="p-8 text-center text-[#5C554E]">
        Calculating astronomical ephemeris...
      </div>
    );
  }

  const formattedGregorianDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-6xl mx-auto space-y-3 sm:space-y-5 pb-12">
      {/* Date Navigation & Controls Bar */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <button
            onClick={handlePrevDay}
            className="p-1 sm:p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleToday}
            className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handleNextDay}
            className="p-1 sm:p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="ml-1 sm:ml-2 flex items-center gap-1.5 sm:gap-2">
            <CalendarIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D97757]" />
            <input
              type="date"
              value={panchangam.date}
              onChange={(e) => {
                if (e.target.value) {
                  const [y, m, d] = e.target.value.split('-').map(Number);
                  onChangeDate(new Date(y, m - 1, d));
                }
              }}
              className="text-xs font-medium text-[#2C2723] border border-[#DDD5C9] rounded-md px-2 py-0.5 sm:px-2.5 sm:py-1 focus:border-[#D97757] focus:outline-hidden cursor-pointer"
            />
          </div>
        </div>

        <div className="text-right">
          <h2 className="text-xs sm:text-sm font-semibold text-[#2C2723] tracking-tight">
            {formattedGregorianDate}
          </h2>
          <p className="text-[11px] sm:text-xs text-[#8C827A] font-serif">
            {panchangam.dayOfWeekSanskrit} • {getLocalizedVara(selectedDate.getDay(), language).full}
          </p>
        </div>
      </div>

      {/* MANDATORY HEADER ROW: Samvatsaram, Ayanam, Rithu, Maasam, Paksham, Tithi, Nakshatram */}
      <div className="bg-linear-to-r from-[#FAF3ED] via-[#FDFBF7] to-[#FAF3ED] rounded-xl p-4 shadow-xs border border-[#E9DFD3]">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C15F3D] mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Core Panchangam Elements ({language === 'ta' ? 'பஞ்சாங்க அங்கம்' : (language === 'sa' ? 'पञ्चाङ्गाङ्गम्' : (language === 'te' ? 'పంచాంగ అంగములు' : (language === 'kn' ? 'ಪಂಚಾಂಗ ಅಂಗಗಳು' : (language === 'ml' ? 'പഞ്ചാംഗ അംഗങ്ങൾ' : (language === 'mr' ? 'पंचांग अंगे' : (language === 'bn' ? 'পঞ্চাঙ্গ অঙ্গ' : 'Core Elements'))))))})
          </span>
          <span className="text-[10px] text-[#8C827A] font-normal lowercase tracking-normal">
            Sauramana Solar Tradition
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {/* Samvatsaram */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Samvatsaram
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.samvatsara.nameSanskrit}
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {getLocalizedSamvatsara(panchangam.samvatsara.index, language)}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">60-Yr Jupiter Cycle</span>
          </div>

          {/* Ayanam */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Ayanam
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.ayanam.nameSanskrit}
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {getLocalizedAyanam(panchangam.ayanam.nameSanskrit as any, language)}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">
              {panchangam.ayanam.nameSanskrit === 'Uttarayana' ? 'Northward Solar Transit' : 'Southward Solar Transit'}
            </span>
          </div>

          {/* Rithu */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Rithu (Season)
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.rithu.nameSanskrit}
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {getLocalizedRithu(panchangam.rithu.nameSanskrit, language)}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">Solar Rithu</span>
          </div>

          {/* Maasam (STRICTLY Sauramana Solar Month) */}
          <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border-2 border-[#B84E29]/60 flex flex-col justify-between shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-[#A83D1B] tracking-wider">
                Maasam ({language === 'ta' ? 'மாதம்' : (language === 'sa' ? 'मासः' : (language === 'te' ? 'మాసము' : (language === 'kn' ? 'ಮಾಸ' : (language === 'ml' ? 'മാസം' : (language === 'mr' ? 'महिना' : (language === 'bn' ? 'মাস' : 'Month'))))))})
              </span>
              <span className="text-[9px] px-1.5 py-0.2 bg-[#A83D1B]/15 text-[#8B3216] rounded font-bold">
                Solar
              </span>
            </div>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.solarMonth.nameSanskrit} ({panchangam.solarMonth.dayOfMonth})
              </span>
              <span className="block text-xs font-serif text-[#A83D1B] font-bold">
                {getLocalizedSolarMonth(panchangam.solarMonth.index, language).name} ({panchangam.solarMonth.dayOfMonth})
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">Sun in {panchangam.solarMonth.solarSignName}</span>
          </div>

          {/* Paksham */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Paksham
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.tithi.paksha} Paksha
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {language === 'ta'
                  ? panchangam.tithi.pakshaTamil
                  : panchangam.tithi.paksha === 'Shukla'
                  ? language === 'sa'
                    ? 'शुक्लपक्षः'
                    : language === 'te'
                    ? 'శుక్లపక్షము'
                    : language === 'kn'
                    ? 'ಶುಕ್ಲಪಕ್ಷ'
                    : language === 'ml'
                    ? 'ശുക്ലപക്ഷം'
                    : language === 'mr'
                    ? 'शुक्लपक्ष'
                    : language === 'bn'
                    ? 'শুক্লপক্ষ'
                    : 'Waxing Moon'
                  : language === 'sa'
                  ? 'कृष्णपक्षः'
                  : language === 'te'
                  ? 'కృష్ణపక్షము'
                  : language === 'kn'
                    ? 'ಕೃಷ್ಣಪಕ್ಷ'
                    : language === 'ml'
                    ? 'കൃഷ്ണപക്ഷം'
                    : language === 'mr'
                    ? 'कृष्णपक्ष'
                    : language === 'bn'
                    ? 'কৃষ্ণপক্ষ'
                    : 'Waning Moon'}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">
              {panchangam.tithi.paksha === 'Shukla' ? 'Waxing Moon' : 'Waning Moon'}
            </span>
          </div>

          {/* Tithi */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Tithi ({language === 'ta' ? 'திதி' : (language === 'sa' ? 'तिथिः' : (language === 'te' ? 'తిథి' : (language === 'kn' ? 'ತಿಥಿ' : (language === 'ml' ? 'തിഥി' : (language === 'mr' ? 'तिथी' : (language === 'bn' ? 'তিথি' : 'Tithi'))))))})
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.tithi.nameSanskrit}
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {getLocalizedTithiName(panchangam.tithi.index, language)}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">until {panchangam.tithi.endTime}</span>
          </div>

          {/* Nakshatram */}
          <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
            <span className="text-[10px] font-bold uppercase text-[#5C5248] tracking-wider">
              Nakshatram ({language === 'ta' ? 'நட்சத்திரம்' : (language === 'sa' ? 'नक्षत्रम्' : (language === 'te' ? 'నక్షత్రము' : (language === 'kn' ? 'ನಕ್ಷತ್ರ' : (language === 'ml' ? 'നക്ഷത്രം' : (language === 'mr' ? 'नक्षत्र' : (language === 'bn' ? 'নক্ষত্র' : 'Star'))))))})
            </span>
            <div className="my-1">
              <span className="block text-sm font-bold text-[#1F1B18]">
                {panchangam.nakshatra.nameSanskrit}
              </span>
              <span className="block text-xs font-serif font-semibold text-[#A83D1B]">
                {getLocalizedNakshatra(panchangam.nakshatra.index, language)}
              </span>
            </div>
            <span className="text-[9px] text-[#5C5248] font-medium">
              {panchangam.nakshatra.pada ? `Pada ${panchangam.nakshatra.pada} • ` : ''}until {panchangam.nakshatra.endTime}
            </span>
          </div>
        </div>
      </div>

      {/* SANKALPAM PLAYER & RECITATION BANNER */}
      <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D97757]/5 rounded-full -mr-10 -mt-10 blur-xl pointer-events-none" />
        
        <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/15 text-[#C15F3D]">
                {SANKALPAM_SECTION_LABELS[language]?.badge || 'Dina Sankalpam'}
              </span>
              <span className="text-xs text-[#8C827A] font-serif">
                {SANKALPAM_SECTION_LABELS[language]?.sub || 'Recite before Sandhyavandanam, Aradhana, or Karma'}
              </span>
            </div>
            <h3 className="text-base font-semibold text-[#2C2723] mt-1">
              {SANKALPAM_SECTION_LABELS[language]?.title || 'Daily Sri Vaishnava Vedic Sankalpam'}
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
            title="Recite Sankalpam using Indian Male Voice"
          >
            {isReciting ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>{SANKALPAM_SECTION_LABELS[language]?.stopButton || 'Stop Recitation'}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>{SANKALPAM_SECTION_LABELS[language]?.reciteButton || 'Recite Sankalpam'}</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic Formula Text */}
        <div className="bg-[#FAF7F2] px-3.5 py-2.5 rounded-lg border border-[#D9D0C3] mb-3">
          <p className="text-xs font-mono text-[#4A423B] font-medium">
            recitation formula: &lt;samvatsaram&gt; nāma samvatsarE, &lt;ayanam&gt; (DakshinaayanE / UttaraayanE), &lt;rithu&gt; rithow, &lt;maasam&gt; maasE, &lt;paksham&gt; pakshE, &lt;tithi&gt;-yam, Śubha-thithow ({VIEW_UI_LABELS.shubaThithow[language] || VIEW_UI_LABELS.shubaThithow.en}), &lt;vasara&gt; vāsarE, &lt;nakshatram&gt; nakshatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham
          </p>
        </div>

        {/* Appropriately Framed Sankalpam Recitation */}
        <div className="relative rounded-xl border-2 border-[#B84E29]/50 bg-linear-to-br from-[#FFFDF9] via-[#FAF4EB] to-[#FFF8F0] p-4 mb-3 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#DDCDBE]">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#B84E29]"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6E2A12]">
                {SANKALPAM_SECTION_LABELS[language]?.recitationCardHeader || "Today's Sankalpam Recitation"}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#8B3216]">
              {panchangam.samvatsara.nameSanskrit} • {panchangam.solarMonth.nameSanskrit} ({panchangam.solarMonth.dayOfMonth}) • {getLocalizedVasara(selectedDate.getDay(), language)} • {getLocalizedNakshatra(panchangam.nakshatra.index, language)}
            </span>
          </div>

          <div className="relative pl-1 pr-2 py-0.5">
            <p className="text-sm md:text-[15px] font-bold text-[#6E1C07] tracking-wide leading-relaxed font-serif">
              "{panchangam.sankalpamText.ttsRecitation}"
            </p>
          </div>
        </div>

        {/* Sanskrit & Localized Transliteration / Meaning */}
        {(() => {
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
          const localizedMeaning = getLocalizedSankalpamMeaning(elements, language);
          const localizedMantra = getTransliteratedMantra(panchangam.sankalpamText.sanskrit, elements, language);

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-[#2C2723]">
              <div className="p-3 bg-[#FAF7F2] rounded-lg border border-[#D9D0C3]">
                <span className="font-bold text-[#1F1B18] block mb-1">
                  {SANKALPAM_SECTION_LABELS[language]?.mantraLabel || 'संस्कृत मन्त्रम् (Sanskrit):'}
                </span>
                <p className="font-serif leading-relaxed text-[#1F1B18] font-medium">
                  {localizedMantra}
                </p>
              </div>
              <div className="p-3 bg-[#FAF7F2] rounded-lg border border-[#D9D0C3]">
                <span className="font-bold text-[#1F1B18] block mb-1">
                  {SANKALPAM_SECTION_LABELS[language]?.meaningLabel || 'Meaning:'}
                </span>
                <p className="font-serif leading-relaxed text-[#3E3832] font-medium">
                  {localizedMeaning}
                </p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Special Observances (if any today) */}
      {panchangam.specialObservances.length > 0 && (
        <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 flex items-center gap-3">
          <BookmarkCheck className="w-5 h-5 text-amber-700 shrink-0" />
          <div className="flex-1">
            <span className="text-xs font-bold text-amber-900 mr-2">
              {SANKALPAM_SECTION_LABELS[language]?.specialObservanceHeader || 'Special Observance Today:'}
            </span>
            <div className="inline-flex flex-wrap gap-2 mt-0.5">
              {panchangam.specialObservances.map((obs, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 text-xs font-semibold bg-white text-amber-800 rounded-md border border-amber-300 shadow-2xs"
                >
                  {getLocalizedObservanceBadge(obs, language)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Primary 5 Limbs (Panchangam) & Sun/Moon Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: 5 Limbs (Vara, Tithi, Nakshatra, Yoga, Karana) */}
        <div className="lg:col-span-2 bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#EFE9E0]">
            <h3 className="text-sm font-semibold text-[#2C2723] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D97757]" />
              Five Limbs of the Day ({language === 'ta' ? 'பஞ்ச அங்கங்கள்' : (language === 'sa' ? 'पञ्चाङ्गम्' : (language === 'te' ? 'పంచాంగములు' : (language === 'kn' ? 'ಪಂಚಾಂಗಗಳು' : (language === 'ml' ? 'പഞ്ചാംഗങ്ങൾ' : (language === 'mr' ? 'पंचांग अंगे' : (language === 'bn' ? 'পঞ্চাঙ্গ অঙ্গ' : 'Five Limbs'))))))})
            </h3>
            <span className="text-xs text-[#8C827A]">Ephemeris at Sunrise</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Vara (Weekday) */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                1. Vara ({language === 'ta' ? 'வாரம் / கிழமை' : (language === 'sa' ? 'वासरः' : (language === 'te' ? 'వారము' : (language === 'kn' ? 'ವಾರ' : (language === 'ml' ? 'വാരം' : (language === 'mr' ? 'वार' : (language === 'bn' ? 'বার' : 'Weekday'))))))})
              </span>
              <h4 className="text-sm font-bold text-[#1F1B18] mt-0.5">
                {panchangam.dayOfWeekSanskrit}
              </h4>
              <p className="text-xs text-[#A83D1B] font-serif font-semibold">
                {getLocalizedVara(selectedDate.getDay(), language).full} ({getLocalizedVasara(selectedDate.getDay(), language)} {getLocalizedVasaraSuffix(language)})
              </p>
            </div>

            {/* 2. Tithi */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                  2. Tithi ({language === 'ta' ? 'திதி' : (language === 'sa' ? 'तिथिः' : (language === 'te' ? 'తిథి' : (language === 'kn' ? 'ತಿಥಿ' : (language === 'ml' ? 'തിഥി' : (language === 'mr' ? 'तिथी' : (language === 'bn' ? 'তিথি' : 'Tithi'))))))})
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-[#A83D1B]/15 text-[#8B3216]">
                  {panchangam.tithi.paksha} Paksha
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#1F1B18] mt-0.5">
                {panchangam.tithi.nameSanskrit} ({getLocalizedTithiName(panchangam.tithi.index, language)})
              </h4>
              <p className="text-xs text-[#3E3832]">
                Ends: <span className="font-bold text-[#1F1B18]">{panchangam.tithi.endTime}</span>
              </p>
              {panchangam.tithi.nextTithiNameSanskrit && (
                <p className="text-[11px] text-[#5C5248] font-medium mt-0.5">
                  Followed by {panchangam.tithi.nextTithiNameSanskrit}
                </p>
              )}
            </div>

            {/* 3. Nakshatra (Explicitly Sathayam spelling) */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                  3. Nakshatra ({language === 'ta' ? 'நட்சத்திரம்' : (language === 'sa' ? 'नक्षत्रम्' : (language === 'te' ? 'నక్షత్రము' : (language === 'kn' ? 'ನಕ್ಷತ್ರ' : (language === 'ml' ? 'നക്ഷത്രം' : (language === 'mr' ? 'नक्षत्र' : (language === 'bn' ? 'নক্ষত্র' : 'Star'))))))})
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-emerald-100 text-emerald-950 border border-emerald-300">
                  Pada {panchangam.nakshatra.pada}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[#1F1B18] mt-0.5">
                {panchangam.nakshatra.nameSanskrit} ({getLocalizedNakshatra(panchangam.nakshatra.index, language)})
              </h4>
              <p className="text-xs text-[#3E3832]">
                Ends: <span className="font-bold text-[#1F1B18]">{panchangam.nakshatra.endTime}</span>
              </p>
              {panchangam.nakshatra.rulingDeity && (
                <p className="text-[11px] text-[#5C5248] font-medium mt-0.5">
                  Deity: {panchangam.nakshatra.rulingDeity}
                </p>
              )}
            </div>

            {/* 4. Yoga */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                4. Yoga ({language === 'ta' ? 'யோகம்' : (language === 'sa' ? 'योगः' : (language === 'te' ? 'యోగము' : (language === 'kn' ? 'ಯೋಗ' : (language === 'ml' ? 'യോഗം' : (language === 'mr' ? 'योग' : (language === 'bn' ? 'যোগ' : 'Yoga'))))))})
              </span>
              <h4 className="text-sm font-bold text-[#1F1B18] mt-0.5">
                {panchangam.yoga.nameSanskrit}
              </h4>
              <p className="text-xs text-[#A83D1B] font-serif font-semibold">
                {getLocalizedYoga(panchangam.yoga.index, language)}
              </p>
            </div>

            {/* 5. Karana */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                5. Karana ({language === 'ta' ? 'கரணம்' : (language === 'sa' ? 'करणम्' : (language === 'te' ? 'కరణము' : (language === 'kn' ? 'ಕರಣ' : (language === 'ml' ? 'കരണം' : (language === 'mr' ? 'करण' : (language === 'bn' ? 'করণ' : 'Karana'))))))})
              </span>
              <h4 className="text-sm font-bold text-[#1F1B18] mt-0.5">
                {panchangam.karana.nameSanskrit}
              </h4>
              <p className="text-xs text-[#A83D1B] font-serif font-semibold">
                {getLocalizedKarana(panchangam.karana.index, language)}
              </p>
            </div>

            {/* Solar Month Sign Position */}
            <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#D9D0C3]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5C5248]">
                Surya Rashi & Chandra Rashi
              </span>
              <p className="text-xs font-semibold text-[#1F1B18] mt-0.5">
                Surya: {panchangam.positions.sunRashiNameSanskrit} ({getLocalizedRashi(panchangam.positions.sunRashiIndex, language)}) ({panchangam.positions.sunDegreesInRashi.toFixed(1)}°)
              </p>
              <p className="text-xs font-semibold text-[#1F1B18]">
                Chandra: {panchangam.positions.moonRashiNameSanskrit} ({getLocalizedRashi(panchangam.positions.moonRashiIndex, language)}) ({panchangam.positions.moonDegreesInRashi.toFixed(1)}°)
              </p>
              <p className="text-[10px] text-[#5C5248] font-medium mt-0.5">
                Lahiri Ayanamsa: {panchangam.positions.ayanamsa.toFixed(4)}°
              </p>
            </div>
          </div>
        </div>

        {/* Right Col: Sunrise, Sunset, Moonrise & Muhurtham Times */}
        <div className="space-y-4">
          {/* Sun & Moon Times */}
          <div className="bg-white rounded-xl p-4 shadow-2xs border border-[#D9D0C3] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5248] flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              {SUN_MOON_LABELS.timingsHeader?.[language] || 'Sun & Moon Timings'} ({currentLocation.name})
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
                <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                  <Sunrise className="w-3 h-3 text-amber-700" />
                  <span>{SUN_MOON_LABELS.sunrise?.[language] || 'Sunrise'}</span>
                </div>
                <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                  {panchangam.times.sunrise}
                </span>
              </div>

              <div className="p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
                <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                  <Sunset className="w-3 h-3 text-orange-700" />
                  <span>{SUN_MOON_LABELS.sunset?.[language] || 'Sunset'}</span>
                </div>
                <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                  {panchangam.times.sunset}
                </span>
              </div>

              <div className="p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
                <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                  <Moon className="w-3 h-3 text-indigo-700" />
                  <span>{SUN_MOON_LABELS.moonrise?.[language] || 'Moonrise'}</span>
                </div>
                <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                  {panchangam.times.moonrise}
                </span>
              </div>

              <div className="p-2 bg-[#FBF9F5] rounded border border-[#D9D0C3]">
                <div className="flex items-center gap-1 text-[#5C5248] text-[10px] font-semibold">
                  <Moon className="w-3 h-3 text-slate-600" />
                  <span>{SUN_MOON_LABELS.moonset?.[language] || 'Moonset'}</span>
                </div>
                <span className="text-xs font-bold text-[#1F1B18] block mt-0.5">
                  {panchangam.times.moonset}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-[#5C5248] pt-1 flex justify-between border-t border-[#E8DFC0]">
              <span>{SUN_MOON_LABELS.solarNoon?.[language] || 'Solar Noon'}: <b className="text-[#1F1B18]">{panchangam.times.solarNoon}</b></span>
              <span>{SUN_MOON_LABELS.dayLength?.[language] || 'Day Length'}: <b className="text-[#1F1B18]">{Math.floor(panchangam.times.dayLengthMinutes / 60)}h {Math.round(panchangam.times.dayLengthMinutes % 60)}m</b></span>
            </div>
          </div>

          {/* Muhurthams & Inauspicious Periods */}
          <div className="bg-white rounded-xl p-4 shadow-2xs border border-[#D9D0C3] space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C5248] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#B84E29]" />
              Kalam & Muhurtham Intervals
            </h3>

            {/* Brahma Muhurtham */}
            <div className="flex items-center justify-between p-2 rounded bg-indigo-50/80 border border-indigo-300 text-xs">
              <div>
                <span className="font-bold text-indigo-950 block">
                  Brahma Muhurtham ({MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]})
                </span>
                <span className="text-[10px] text-indigo-800 font-medium">Pre-dawn meditation & prayer</span>
              </div>
              <span className="font-mono font-semibold text-indigo-950">
                {panchangam.muhurtham.brahmaMuhurtham.start} – {panchangam.muhurtham.brahmaMuhurtham.end}
              </span>
            </div>

            {/* Rahu Kalam */}
            <div className="flex items-center justify-between p-2 rounded bg-red-50/70 border border-red-200/60 text-xs">
              <div>
                <span className="font-bold text-red-900 block">
                  Rahu Kalam ({MUHURTHAM_TERMS.rahuKalam.translations[language]})
                </span>
                <span className="text-[10px] text-red-700 font-medium">Inauspicious — avoid starts</span>
              </div>
              <span className="font-mono font-semibold text-red-950">
                {panchangam.muhurtham.rahuKalam.start} – {panchangam.muhurtham.rahuKalam.end}
              </span>
            </div>

            {/* Yama Gandam */}
            <div className="flex items-center justify-between p-2 rounded bg-amber-50/80 border border-amber-200/60 text-xs">
              <div>
                <span className="font-bold text-amber-900 block">
                  Yama Gandam ({MUHURTHAM_TERMS.yamagandam.translations[language]})
                </span>
                <span className="text-[10px] text-amber-700 font-medium">Avoid travel and signing</span>
              </div>
              <span className="font-mono font-semibold text-amber-950">
                {panchangam.muhurtham.yamaGandam.start} – {panchangam.muhurtham.yamaGandam.end}
              </span>
            </div>

            {/* Gulika Kalam */}
            <div className="flex items-center justify-between p-2 rounded bg-[#FAF8F5] border border-[#D9D0C3] text-xs">
              <div>
                <span className="font-bold text-[#1F1B18] block">
                  Gulika Kalam ({MUHURTHAM_TERMS.gulikaKalam.translations[language]})
                </span>
                <span className="text-[10px] text-[#5C5248] font-medium">Favorable for repetitive work</span>
              </div>
              <span className="font-mono font-semibold text-[#1F1B18]">
                {panchangam.muhurtham.gulikaKalam.start} – {panchangam.muhurtham.gulikaKalam.end}
              </span>
            </div>

            {/* Abhijit Muhurtham */}
            <div className="flex items-center justify-between p-2 rounded bg-emerald-50/90 border border-emerald-300 text-xs">
              <div>
                <span className="font-bold text-emerald-950 block">
                  Abhijit Muhurtham ({MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]})
                </span>
                <span className="text-[10px] text-emerald-800 font-medium">Highly auspicious daytime window</span>
              </div>
              <span className="font-mono font-bold text-emerald-950">
                {panchangam.muhurtham.abhijitMuhurtham.start} – {panchangam.muhurtham.abhijitMuhurtham.end}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
