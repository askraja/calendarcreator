import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Table, Sparkles } from 'lucide-react';
import { LocationPreset, DailyPanchangamData } from '../types/panchangam';
import { calculateDailyPanchangam } from '../utils/astronomy';
import { buildMultiYearSpecialsEntryMap, getStructuredSpecialItemsForDay } from '../utils/specialObservances';
import { useShraddhamScheduleRevision } from '../utils/shraddhamSchedule';
import { useLanguage, SupportedLanguage } from '../context/LanguageContext';
import { getYearOptions, SOLAR_MONTHS } from '../utils/panchangamData';
import {
  getLocalizedVasara,
  getLocalizedVasaraSuffix,
  getLocalizedSolarMonth,
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedTithiName,
  getLocalizedNakshatra,
  getLocalizedYoga,
  getLocalizedKarana,
  getLocalizedRashi,
  getLocalizedLocationName,
  formatLocalizedNazhigai,
  formatLocalizedClockTime,
  getLocalizedEnglishMonth,
  MUHURTHAM_TERMS,
  GLOBAL_UI_LABELS,
} from '../utils/language';

interface PanchangamMonthViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

const TABLE_HEADERS: Record<
  SupportedLanguage,
  {
    julianDate: string;
    maasamDate: string;
    nakshatramTithi: string;
    vasaram: string;
    details: string;
    till: string;
    sunrise: string;
    sunset: string;
    tithi: string;
    nakshatram: string;
    yogam: string;
    karanam: string;
    suryaRashi: string;
    chandraRashi: string;
    currentMonth: string;
    currentMaasam: string;
    maasamLabel: string;
    julianLabel: string;
    julianCalendar: string;
    maasamCalendar: string;
    calculatedFor: string;
    todayBadge: string;
    title: string;
  }
> = {
  en: {
    julianDate: 'Julian Date (MM/DD)',
    maasamDate: 'Maasam Date',
    nakshatramTithi: 'Nakshathiram / Tithi',
    vasaram: 'Vasaram',
    details:
      'Nakshathiram & Tithi Nazhigai, Yogam, Karanam, Surya & Chandra Rashi, Sunrise & Sunset, Muhurtham & Kalam, Special Today',
    till: 'till',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    tithi: 'Tithi',
    nakshatram: 'Nakshatram',
    yogam: 'Yogam',
    karanam: 'Karanam',
    suryaRashi: 'Surya Rashi',
    chandraRashi: 'Chandra Rashi',
    currentMonth: 'Current Month',
    currentMaasam: 'Current Maasam',
    maasamLabel: 'Maasam',
    julianLabel: 'Julian',
    julianCalendar: 'Julian Calendar',
    maasamCalendar: 'Maasam Calendar',
    calculatedFor: 'Calculated for',
    todayBadge: 'Today',
    title: 'Monthly Panchangam Table',
  },
  ta: {
    julianDate: 'தேதி',
    maasamDate: 'மாதம் / தேதி',
    nakshatramTithi: 'நட்சத்திரம் / திதி',
    vasaram: 'வாஸரம்',
    details:
      'நட்சத்திரம் & திதி நாழிகை, யோகம், கரணம், சூரிய & சந்திர ராசி, உதயம் & அஸ்தமனம், முகூர்த்தம் & காலம், விசேஷங்கள்',
    till: 'வரை',
    sunrise: 'உதயம்',
    sunset: 'அஸ்தமனம்',
    tithi: 'திதி',
    nakshatram: 'நட்சத்திரம்',
    yogam: 'யோகம்',
    karanam: 'கரணம்',
    suryaRashi: 'சூரிய ராசி',
    chandraRashi: 'சந்திர ராசி',
    currentMonth: 'நடப்பு மாதம்',
    currentMaasam: 'நடப்பு தமிழ் மாதம்',
    maasamLabel: 'மாதம்',
    julianLabel: 'ஆங்கிலம்',
    julianCalendar: 'ஆங்கில நாட்காட்டி',
    maasamCalendar: 'தமிழ் மாத நாட்காட்டி',
    calculatedFor: 'கணிக்கப்பட்ட இடம்',
    todayBadge: 'இன்று',
    title: 'மாதாந்திர பஞ்சாங்க அட்டவணை',
  },
  sa: {
    julianDate: 'दिनाङ्कः',
    maasamDate: 'सौरमासः',
    nakshatramTithi: 'नक्षत्रम् / तिथिः',
    vasaram: 'वासरः',
    details:
      'नक्षत्र-तिथि-नाडिकाः, योगः, करणम्, सूर्य-चन्द्र-राशी, सूर्योदयः सूर्यास्तश्च, मुहूर्त-कालाः, विशेषाः',
    till: 'पर्यन्तम्',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    tithi: 'तिथिः',
    nakshatram: 'नक्षत्रम्',
    yogam: 'योगः',
    karanam: 'करणम्',
    suryaRashi: 'सूर्यराशिः',
    chandraRashi: 'चन्द्रराशिः',
    currentMonth: 'वर्तमानमासः',
    currentMaasam: 'वर्तमान-सौरमासः',
    maasamLabel: 'सौरमासः',
    julianLabel: 'आङ्ग्लमासः',
    julianCalendar: 'आङ्ग्लपञ्चाङ्गम्',
    maasamCalendar: 'सौरमासपञ्चाङ्गम्',
    calculatedFor: 'गणनास्थानम्',
    todayBadge: 'अद्य',
    title: 'मासिक-पञ्चाङ्ग-सारणी',
  },
  te: {
    julianDate: 'తేదీ',
    maasamDate: 'మాసము / తేదీ',
    nakshatramTithi: 'నక్షత్రము / తిథి',
    vasaram: 'వాసరము',
    details:
      'నక్షత్రము & తిథి నాడికలు, యోగము, కరణము, సూర్య & చంద్ర రాశులు, సూర్యోదయము & అస్తమయము, ముహూర్త & కాలములు, విశేషాలు',
    till: 'వరకు',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    tithi: 'తిథి',
    nakshatram: 'నక్షత్రము',
    yogam: 'యోగము',
    karanam: 'కరణము',
    suryaRashi: 'సూర్య రాశి',
    chandraRashi: 'చంద్ర రాశి',
    currentMonth: 'ప్రస్తుత నెల',
    currentMaasam: 'ప్రస్తుత సౌర మాసం',
    maasamLabel: 'మాసం',
    julianLabel: 'జూలియన్',
    julianCalendar: 'జూలియన్ క్యాలెండర్',
    maasamCalendar: 'మాస క్యాలెండర్',
    calculatedFor: 'గణించిన ప్రదేశం',
    todayBadge: 'నేడు',
    title: 'మాస పంచాంగ పట్టిక',
  },
  kn: {
    julianDate: 'ದಿನಾಂಕ',
    maasamDate: 'ಮಾಸ / ದಿನಾಂಕ',
    nakshatramTithi: 'ನಕ್ಷತ್ರ / ತಿಥಿ',
    vasaram: 'ವಾಸರ',
    details:
      'ನಕ್ಷತ್ರ & ತಿಥಿ ಗಳಿಗೆ, ಯೋಗ, ಕರಣ, ಸೂರ್ಯ & ಚಂದ್ರ ರಾಶಿ, ಸೂರ್ಯೋದಯ & ಸೂರ್ಯಾಸ್ತ, ಮುಹೂರ್ತ & ಕಾಲಗಳು, ವಿಶೇಷಗಳು',
    till: 'ವರೆಗೆ',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    tithi: 'ತಿಥಿ',
    nakshatram: 'ನಕ್ಷತ್ರ',
    yogam: 'ಯೋಗ',
    karanam: 'ಕರಣ',
    suryaRashi: 'ಸೂರ್ಯ ರಾಶಿ',
    chandraRashi: 'ಚಂದ್ರ ರಾಶಿ',
    currentMonth: 'ಪ್ರಸ್ತುತ ತಿಂಗಳು',
    currentMaasam: 'ಪ್ರಸ್ತುತ ಸೌರ ಮಾಸ',
    maasamLabel: 'ಮಾಸ',
    julianLabel: 'ಜೂಲಿಯನ್',
    julianCalendar: 'ಜೂಲಿಯನ್ ಕ್ಯಾಲೆಂಡರ್',
    maasamCalendar: 'ಮಾಸ ಕ್ಯಾಲೆಂಡರ್',
    calculatedFor: 'ಲೆಕ್ಕಹಾಕಿದ ಸ್ಥಳ',
    todayBadge: 'ಇಂದು',
    title: 'ಮಾಸಿಕ ಪಂಚಾಂಗ ಪಟ್ಟಿ',
  },
  ml: {
    julianDate: 'തീയതി',
    maasamDate: 'മാസം / തീയതി',
    nakshatramTithi: 'നക്ഷത്രം / തിഥി',
    vasaram: 'വാസരം',
    details:
      'നക്ഷത്രം & തിഥി നാഴിക, യോഗം, കരണം, സൂര്യ-ചന്ദ്ര രാശി, ഉദയാസ്തമയം, മുഹൂർത്തം & കാലങ്ങൾ, വിശേഷങ്ങൾ',
    till: 'വരെ',
    sunrise: 'സൂര്യോദയം',
    sunset: 'സൂര്യാസ്തമയം',
    tithi: 'തിഥി',
    nakshatram: 'നക്ഷത്രം',
    yogam: 'യോഗം',
    karanam: 'കരണം',
    suryaRashi: 'സൂര്യ രാശി',
    chandraRashi: 'ചന്ദ്ര രാശി',
    currentMonth: 'ഈ മാസം',
    currentMaasam: 'നിലവിലെ സൗരമാസം',
    maasamLabel: 'മാസം',
    julianLabel: 'ജൂലിയൻ',
    julianCalendar: 'ജൂലിയൻ കലണ്ടർ',
    maasamCalendar: 'മാസ കലണ്ടർ',
    calculatedFor: 'കണക്കാക്കിയ സ്ഥലം',
    todayBadge: 'ഇന്ന്',
    title: 'മാസ പഞ്ചാംഗ പട്ടിക',
  },
  mr: {
    julianDate: 'दिनांक',
    maasamDate: 'मास / दिनांक',
    nakshatramTithi: 'नक्षत्र / तिथी',
    vasaram: 'वासर',
    details:
      'नक्षत्र व तिथी घटिका, योग, करण, सूर्य व चंद्र राशी, सूर्योदय व सूर्यास्त, मुहूर्त व काळ, विशेष',
    till: 'पर्यंत',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    tithi: 'तिथी',
    nakshatram: 'नक्षत्र',
    yogam: 'योग',
    karanam: 'करण',
    suryaRashi: 'सूर्य राशी',
    chandraRashi: 'चंद्र राशी',
    currentMonth: 'चालू महिना',
    currentMaasam: 'चालू सौर मास',
    maasamLabel: 'मास',
    julianLabel: 'ज्युलियन',
    julianCalendar: 'ज्युलियन दिनदर्शिका',
    maasamCalendar: 'मास दिनदर्शिका',
    calculatedFor: 'गणना स्थान',
    todayBadge: 'आज',
    title: 'मासिक पंचांग तक्ता',
  },
  bn: {
    julianDate: 'তারিখ',
    maasamDate: 'মাস / তারিখ',
    nakshatramTithi: 'নক্ষত্র / তিথি',
    vasaram: 'বাসর',
    details:
      'নক্ষত্র ও তিথি দণ্ড, যোগ, করণ, সূর্য ও চন্দ্র রাশি, সূর্যোদয় ও সূর্যাস্ত, মুহূর্ত ও কাল, বিশেষ দিন',
    till: 'পর্যন্ত',
    sunrise: 'সূর্যোদয়',
    sunset: 'সূর্যাস্ত',
    tithi: 'তিথি',
    nakshatram: 'নক্ষত্র',
    yogam: 'যোগ',
    karanam: 'করণ',
    suryaRashi: 'সূর্য রাশি',
    chandraRashi: 'চন্দ্র রাশি',
    currentMonth: 'বর্তমান মাস',
    currentMaasam: 'বর্তমান সৌর মাস',
    maasamLabel: 'মাস',
    julianLabel: 'জুলিয়ান',
    julianCalendar: 'জুলিয়ান বর্ষপঞ্জি',
    maasamCalendar: 'মাস বর্ষপঞ্জি',
    calculatedFor: 'গণনাস্থল',
    todayBadge: 'আজ',
    title: 'মাসিক পঞ্জিকা সারণি',
  },
};

export const PanchangamMonthView: React.FC<PanchangamMonthViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
  onSelectDay,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const labels = TABLE_HEADERS[language] || TABLE_HEADERS.en;
  const localizedLocation = getLocalizedLocationName(currentLocation, language);
  const [maasamDisplay, setMaasamDisplay] = useState<boolean>(true);
  const today = new Date();

  const validSelectedDate =
    !selectedDate || isNaN(selectedDate.getTime()) ? today : selectedDate;

  const currentYear = validSelectedDate.getFullYear();
  const currentMonth = validSelectedDate.getMonth();
  const currentDay = validSelectedDate.getDate();

  const anchorPanchangam = useMemo(
    () => calculateDailyPanchangam(validSelectedDate, currentLocation),
    [validSelectedDate, currentLocation]
  );
  const activeMaasamIndex = anchorPanchangam.solarMonth.index;

  const monthRows = useMemo(() => {
    const rows: Array<{
      dateObj: Date;
      dayNum: number;
      mmdd: string;
      dayOfWeek: number;
      panchangam: DailyPanchangamData;
    }> = [];

    if (maasamDisplay) {
      // Locate Day 1 of the active Maasam cleanly by stepping back to dayOfMonth === 1
      let startCursor = new Date(
        currentYear,
        currentMonth,
        currentDay - Math.max(0, anchorPanchangam.solarMonth.dayOfMonth - 1)
      );

      for (let guard = 0; guard < 5; guard++) {
        const prev = new Date(
          startCursor.getFullYear(),
          startCursor.getMonth(),
          startCursor.getDate() - 1
        );
        const prevP = calculateDailyPanchangam(prev, currentLocation);
        if (prevP.solarMonth.index !== activeMaasamIndex) {
          break;
        }
        startCursor = prev;
      }

      for (let offset = 0; offset < 34; offset++) {
        const dateObj = new Date(
          startCursor.getFullYear(),
          startCursor.getMonth(),
          startCursor.getDate() + offset
        );
        const panchangam = calculateDailyPanchangam(dateObj, currentLocation);
        if (offset > 0 && panchangam.solarMonth.index !== activeMaasamIndex) {
          break;
        }
        const mmdd = `${String(dateObj.getMonth() + 1).padStart(2, '0')}/${String(
          dateObj.getDate()
        ).padStart(2, '0')}`;
        rows.push({
          dateObj,
          dayNum: dateObj.getDate(),
          mmdd,
          dayOfWeek: dateObj.getDay(),
          panchangam,
        });
      }
    } else {
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dateObj = new Date(currentYear, currentMonth, d);
        const panchangam = calculateDailyPanchangam(dateObj, currentLocation);
        const mmdd = `${String(currentMonth + 1).padStart(2, '0')}/${String(d).padStart(
          2,
          '0'
        )}`;
        rows.push({
          dateObj,
          dayNum: d,
          mmdd,
          dayOfWeek: dateObj.getDay(),
          panchangam,
        });
      }
    }

    const maasamHeader = Array.from(
      new Set(
        rows.map((r) =>
          isEn
            ? r.panchangam.solarMonth.nameSanskrit
            : getLocalizedSolarMonth(r.panchangam.solarMonth.index, language).name
        )
      )
    ).join(' / ');

    const samvatsaraHeader = Array.from(
      new Set(
        rows.map((r) =>
          isEn
            ? r.panchangam.samvatsara.nameSanskrit
            : getLocalizedSamvatsara(r.panchangam.samvatsara.index, language)
        )
      )
    ).join(' / ');

    const distinctAyanams = Array.from(
      new Set(
        rows.map((r) =>
          isEn
            ? r.panchangam.ayanam.nameSanskrit
            : getLocalizedAyanam(
                r.panchangam.ayanam.nameSanskrit as 'Uttarayana' | 'Dakshinayana',
                language
              )
        )
      )
    ).join(' / ');

    const distinctRithus = Array.from(
      new Set(
        rows.map((r) =>
          isEn
            ? r.panchangam.rithu.nameSanskrit
            : getLocalizedRithu(r.panchangam.rithu.nameSanskrit, language)
        )
      )
    ).join(' / ');

    return {
      rows,
      maasamHeader,
      samvatsaraHeader,
      distinctAyanams,
      distinctRithus,
    };
  }, [
    maasamDisplay,
    currentYear,
    currentMonth,
    currentDay,
    activeMaasamIndex,
    anchorPanchangam.solarMonth.dayOfMonth,
    currentLocation,
    language,
    isEn,
  ]);

  const shraddhamRev = useShraddhamScheduleRevision();

  const specialsByDate = useMemo(() => {
    const years = monthRows.rows.map((r) => r.dateObj.getFullYear());
    return buildMultiYearSpecialsEntryMap(
      years.length > 0 ? years : [currentYear],
      currentLocation,
      language
    );
  }, [monthRows.rows, currentYear, currentLocation, language, shraddhamRev]);

  const handlePrevPeriod = () => {
    if (maasamDisplay) {
      const firstRowDate = monthRows.rows[0]?.dateObj || validSelectedDate;
      const lastDayOfPrevMaasam = new Date(
        firstRowDate.getFullYear(),
        firstRowDate.getMonth(),
        firstRowDate.getDate() - 1
      );
      const prevP = calculateDailyPanchangam(lastDayOfPrevMaasam, currentLocation);
      const firstDayOfPrevMaasam = new Date(
        lastDayOfPrevMaasam.getFullYear(),
        lastDayOfPrevMaasam.getMonth(),
        lastDayOfPrevMaasam.getDate() - Math.max(0, prevP.solarMonth.dayOfMonth - 1)
      );
      onChangeDate(firstDayOfPrevMaasam);
      return;
    }
    const prevMonthIdx = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYearVal = currentMonth === 0 ? currentYear - 1 : currentYear;
    const maxDays = new Date(prevYearVal, prevMonthIdx + 1, 0).getDate();
    onChangeDate(new Date(prevYearVal, prevMonthIdx, Math.min(currentDay, maxDays)));
  };

  const handleNextPeriod = () => {
    if (maasamDisplay) {
      const lastRowDate =
        monthRows.rows[monthRows.rows.length - 1]?.dateObj || validSelectedDate;
      const firstDayOfNextMaasam = new Date(
        lastRowDate.getFullYear(),
        lastRowDate.getMonth(),
        lastRowDate.getDate() + 1
      );
      onChangeDate(firstDayOfNextMaasam);
      return;
    }
    const nextMonthIdx = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYearVal = currentMonth === 11 ? currentYear + 1 : currentYear;
    const maxDays = new Date(nextYearVal, nextMonthIdx + 1, 0).getDate();
    onChangeDate(new Date(nextYearVal, nextMonthIdx, Math.min(currentDay, maxDays)));
  };

  const handleResetCurrent = () => {
    onChangeDate(new Date());
  };

  const handleMonthSelect = (newM: number) => {
    const maxDays = new Date(currentYear, newM + 1, 0).getDate();
    onChangeDate(new Date(currentYear, newM, Math.min(currentDay, maxDays)));
  };

  const handleYearSelect = (newYear: number) => {
    const safeYr =
      isNaN(newYear) || newYear < 1000 || newYear > 3000
        ? new Date().getFullYear()
        : newYear;
    const maxDays = new Date(safeYr, currentMonth + 1, 0).getDate();
    onChangeDate(new Date(safeYr, currentMonth, Math.min(currentDay, maxDays)));
  };

  const handleMaasamSelect = (newMaasamIdx: number) => {
    // Solar year runs Mesha (0, Apr) .. Meena (11, Mar)
    const solarBaseYear =
      activeMaasamIndex >= 9 && currentMonth <= 3 ? currentYear - 1 : currentYear;
    const targetGregYear = newMaasamIdx >= 9 ? solarBaseYear + 1 : solarBaseYear;
    const targetGregMonth = (newMaasamIdx + 3) % 12;
    // Day 25 cleanly lands inside the target Sauramana Maasam
    const sampleDate = new Date(targetGregYear, targetGregMonth, 25);
    const sampleP = calculateDailyPanchangam(sampleDate, currentLocation);
    if (sampleP.solarMonth.index === newMaasamIdx) {
      const day1 = new Date(
        sampleDate.getFullYear(),
        sampleDate.getMonth(),
        sampleDate.getDate() - Math.max(0, sampleP.solarMonth.dayOfMonth - 1)
      );
      onChangeDate(day1);
    } else {
      onChangeDate(sampleDate);
    }
  };

  const monthTitle = getLocalizedEnglishMonth(currentMonth, language);
  const firstRowMmdd = monthRows.rows[0]?.mmdd;
  const lastRowMmdd = monthRows.rows[monthRows.rows.length - 1]?.mmdd;

  const julianSelectorControl = (
    <div className="flex items-center gap-1.5 bg-[#FAF7F2] border border-[#DDD5C9] rounded-md px-2 py-1">
      <CalendarIcon className="w-3.5 h-3.5 text-[#D97757] shrink-0" />
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#70675E] hidden sm:inline">
        {labels.julianLabel}:
      </span>
      <select
        value={currentMonth}
        onChange={(e) => handleMonthSelect(Number(e.target.value))}
        className="text-xs font-semibold text-[#2C2723] bg-transparent border-none cursor-pointer focus:outline-hidden"
        title={labels.julianLabel}
      >
        {Array.from({ length: 12 }, (_, i) => {
          const monthLoc = getLocalizedEnglishMonth(i, language);
          return (
            <option key={i} value={i}>
              {isEn ? monthLoc.en : monthLoc.name}
            </option>
          );
        })}
      </select>
      <select
        value={currentYear}
        onChange={(e) => handleYearSelect(Number(e.target.value))}
        className="text-xs font-bold text-[#2C2723] bg-transparent border-none cursor-pointer focus:outline-hidden"
        title={GLOBAL_UI_LABELS.samvatsaram[language]}
      >
        {getYearOptions(currentYear).map((yr) => (
          <option key={yr} value={yr}>
            {yr}
          </option>
        ))}
      </select>
    </div>
  );

  const maasamSelectorControl = (
    <div className="flex items-center gap-1.5 bg-[#FFF8F2] border border-[#E5CDB6] rounded-md px-2 py-1">
      <Sparkles className="w-3.5 h-3.5 text-[#C15F3D] shrink-0" />
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B3216] hidden sm:inline">
        {labels.maasamLabel}:
      </span>
      <select
        value={activeMaasamIndex}
        onChange={(e) => handleMaasamSelect(Number(e.target.value))}
        className="text-xs font-semibold text-[#2C2723] bg-transparent border-none cursor-pointer focus:outline-hidden"
        title={labels.maasamLabel}
      >
        {SOLAR_MONTHS.map((m) => (
          <option key={m.index} value={m.index}>
            {isEn ? m.sanskrit : getLocalizedSolarMonth(m.index, language).name}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Month / Maasam Navigation & Header */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handlePrevPeriod}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title={maasamDisplay ? labels.maasamCalendar : labels.julianCalendar}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetCurrent}
            className="px-3 py-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer"
          >
            {maasamDisplay ? labels.currentMaasam : labels.currentMonth}
          </button>
          <button
            onClick={handleNextPeriod}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title={maasamDisplay ? labels.maasamCalendar : labels.julianCalendar}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Month Navigation Selector displays Maasam when toggle is ON, or Julian Month when OFF; both navigation selectors stay present */}
          <div className="ml-0 sm:ml-1 flex flex-wrap items-center gap-2">
            {maasamDisplay ? (
              <>
                {maasamSelectorControl}
                {julianSelectorControl}
              </>
            ) : (
              <>
                {julianSelectorControl}
                {maasamSelectorControl}
              </>
            )}
          </div>
        </div>

        {/* Right side: Calendar Mode Dropdown (Julian Calendar / Maasam Calendar) + Location */}
        <div className="flex flex-wrap items-center gap-3 ml-auto">
          <div className="flex items-center gap-1.5 bg-[#FFF8F2] border border-[#E5CDB6] rounded-md px-2.5 py-1 shadow-2xs">
            <CalendarIcon className="w-3.5 h-3.5 text-[#C15F3D] shrink-0" />
            <label htmlFor="monthly-calendar-mode-select" className="sr-only">
              {labels.maasamCalendar} / {labels.julianCalendar}
            </label>
            <select
              id="monthly-calendar-mode-select"
              value={maasamDisplay ? 'maasam' : 'julian'}
              onChange={(e) => setMaasamDisplay(e.target.value === 'maasam')}
              className="text-xs font-semibold text-[#2C2723] bg-transparent border-none cursor-pointer focus:outline-hidden"
              title={`${labels.julianCalendar} / ${labels.maasamCalendar}`}
            >
              <option value="julian">{labels.julianCalendar}</option>
              <option value="maasam">{labels.maasamCalendar}</option>
            </select>
          </div>

          <div className="text-right text-xs text-[#8C827A]">
            {labels.calculatedFor}{' '}
            <span className="font-semibold text-[#2C2723]">{localizedLocation}</span>
          </div>
        </div>
      </div>

      {/* Month Summary Banner */}
      <div className="bg-linear-to-r from-[#FAF3ED] via-white to-[#FAF3ED] rounded-xl p-2.5 sm:p-4 shadow-xs border border-[#EADBCE]">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-[#EFE9E0] pb-1.5 mb-1.5 sm:pb-2.5 sm:mb-2.5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C15F3D] flex items-center gap-1.5">
              <Table className="w-3.5 h-3.5 text-[#D97757]" />
              <span>
                {labels.title} —{' '}
                {maasamDisplay && firstRowMmdd && lastRowMmdd
                  ? `${monthRows.maasamHeader} (${firstRowMmdd} – ${lastRowMmdd})`
                  : `${isEn ? monthTitle.en : monthTitle.name} ${currentYear}`}
              </span>
            </span>
            <h2 className="text-base font-bold text-[#2C2723] mt-0.5">
              {monthRows.maasamHeader}
            </h2>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A] block">
              {GLOBAL_UI_LABELS.samvatsaram[language]}:
            </span>
            <span className="text-sm font-bold text-[#C15F3D]">
              {monthRows.samvatsaraHeader}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-[#3E3832] gap-2">
          <div>
            <span className="font-bold text-[#1F1B18]">{GLOBAL_UI_LABELS.ayanam[language]}:</span>{' '}
            {monthRows.distinctAyanams}
          </div>
          <div>
            <span className="font-bold text-[#1F1B18]">{GLOBAL_UI_LABELS.rithu[language]}:</span>{' '}
            {monthRows.distinctRithus}
          </div>
        </div>
      </div>

      {/* Monthly Panchangam Table */}
      <div className="bg-white rounded-xl shadow-2xs border border-[#D9D0C3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F4EE] border-b border-[#E2D9CC] text-[11px] font-bold uppercase tracking-wider text-[#5C5248]">
                <th
                  rowSpan={2}
                  className="py-1.5 sm:py-2.5 px-1.5 sm:px-3 border-r border-[#E2D9CC] whitespace-nowrap align-middle w-[66px] sm:w-[110px]"
                >
                  {labels.julianDate}
                </th>
                <th className="py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-[#E2D9CC]">
                  {labels.maasamDate}
                </th>
                <th className="py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-[#E2D9CC]">
                  {labels.nakshatramTithi}
                </th>
                <th className="py-1.5 sm:py-2 px-1.5 sm:px-3">{labels.vasaram}</th>
              </tr>
              <tr className="bg-[#FAF8F4] border-b border-[#D8CFC2] text-[10px] font-semibold text-[#7A7065]">
                <th colSpan={3} className="py-0.5 sm:py-1 px-1.5 sm:px-3 tracking-normal normal-case">
                  {labels.details}
                </th>
              </tr>
            </thead>
            {monthRows.rows.map(({ dateObj, dayNum, mmdd, dayOfWeek, panchangam }, idx) => {
              const isToday =
                today.getFullYear() === dateObj.getFullYear() &&
                today.getMonth() === dateObj.getMonth() &&
                today.getDate() === dayNum;
              const isSunday = dayOfWeek === 0;

              const tithiName = isEn
                ? `${panchangam.tithi.paksha} ${panchangam.tithi.nameSanskrit}`
                : getLocalizedTithiName(panchangam.tithi.index, language);
              const tithiNa = formatLocalizedNazhigai(
                panchangam.tithi.endTimeNazhigai,
                language
              );

              const nakName = isEn
                ? panchangam.nakshatra.nameSanskrit
                : getLocalizedNakshatra(panchangam.nakshatra.index, language);
              const nakNa = formatLocalizedNazhigai(
                panchangam.nakshatra.endTimeNazhigai,
                language
              );

              const yogaName = isEn
                ? panchangam.yoga.nameSanskrit
                : getLocalizedYoga(panchangam.yoga.index, language);
              const yogaNa = formatLocalizedNazhigai(
                panchangam.yoga.endTimeNazhigai,
                language
              );

              const karanaName = isEn
                ? panchangam.karana.nameSanskrit
                : getLocalizedKarana(panchangam.karana.index, language);
              const karanaNa = formatLocalizedNazhigai(
                panchangam.karana.endTimeNazhigai,
                language
              );

              const sunRashiClean = panchangam.positions.sunRashiNameSanskrit.replace(
                /\s*\([^)]*\)/g,
                ''
              );
              const moonRashiClean = panchangam.positions.moonRashiNameSanskrit.replace(
                /\s*\([^)]*\)/g,
                ''
              );
              const sunRashiDisplay = isEn
                ? `${sunRashiClean} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`
                : `${getLocalizedRashi(
                    panchangam.positions.sunRashiIndex,
                    language
                  )} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`;
              const moonRashiDisplay = isEn
                ? `${moonRashiClean} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`
                : `${getLocalizedRashi(
                    panchangam.positions.moonRashiIndex,
                    language
                  )} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`;

              const maasamLocal = getLocalizedSolarMonth(
                panchangam.solarMonth.index,
                language
              ).name;

              const vasaraFull = `${getLocalizedVasara(dayOfWeek, language)} ${getLocalizedVasaraSuffix(
                language
              )}`;
              const specialItems = getStructuredSpecialItemsForDay(
                specialsByDate,
                panchangam,
                language
              ).map((entry) => entry.primary);
              const hasSpecial = specialItems.length > 0;

              const dayBlockTone = isToday
                ? 'bg-[#FFF5EC] hover:bg-[#FFECDC]'
                : hasSpecial
                ? 'bg-[#EFF8F1] hover:bg-[#E2F3E6]'
                : isSunday
                ? 'bg-red-50/35 hover:bg-red-50/60'
                : idx % 2 === 1
                ? 'bg-[#FCFBF8] hover:bg-[#F6F1E9]'
                : 'bg-white hover:bg-[#FAF7F2]';

              return (
                <tbody
                  key={mmdd}
                  onClick={() => onSelectDay(dateObj)}
                  className={`cursor-pointer transition-colors text-xs ${dayBlockTone}`}
                  title={`${MUHURTHAM_TERMS.sankalpam.translations[language]} — ${mmdd}/${dateObj.getFullYear()}`}
                >
                  {/* Sub-row 1: Julian Date (rowSpan=2) | Maasam Date | Nakshathiram / Tithi | Vasaram */}
                  <tr className="align-top">
                    <td
                      rowSpan={2}
                      className={`py-1.5 sm:py-2.5 px-1.5 sm:px-3 border-r border-b border-[#D8CFC2] font-mono font-bold whitespace-nowrap align-top ${
                        hasSpecial
                          ? 'border-l-[3px] border-l-[#1B5E20] bg-[#E3F3E6] text-[#14532D]'
                          : 'bg-black/[0.015] text-[#1F1B18]'
                      }`}
                    >
                      <span className="block">{mmdd}</span>
                      {isToday && (
                        <span className="mt-0.5 sm:mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-sans font-bold uppercase bg-[#D97757] text-white">
                          {labels.todayBadge}
                        </span>
                      )}
                    </td>

                    <td className="pt-1.5 pb-1 sm:pt-2.5 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                      <span className="font-semibold text-[#1F1B18] block">
                        {isEn
                          ? `${panchangam.solarMonth.nameSanskrit} ${panchangam.solarMonth.dayOfMonth}`
                          : `${maasamLocal} ${panchangam.solarMonth.dayOfMonth}`}
                      </span>
                    </td>

                    <td className="pt-1.5 pb-1 sm:pt-2.5 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                      <span className="font-semibold text-[#1F1B18] block leading-snug">
                        {nakName}
                      </span>
                      <span className="text-[11px] font-medium text-[#5C5248] block leading-snug mt-0.5">
                        {tithiName}
                      </span>
                    </td>

                    <td className="pt-1.5 pb-1 sm:pt-2.5 sm:pb-1.5 px-1.5 sm:px-3 border-b border-dashed border-[#ECE4D8] align-top">
                      <span
                        className={`font-semibold block ${
                          isSunday ? 'text-[#991B1B]' : 'text-[#1F1B18]'
                        }`}
                      >
                        {isEn ? panchangam.dayOfWeekSanskrit : vasaraFull}
                      </span>
                    </td>
                  </tr>

                  {/* Sub-row 2: Nakshathiram & Tithi Nazhigais, Yogam, Karanam, Rashis, Sunrise/Sunset, Muhurtham/Kalam & Special Today */}
                  <tr>
                    <td
                      colSpan={3}
                      className="pt-1 pb-1.5 sm:pt-1.5 sm:pb-2.5 px-1.5 sm:px-3 border-b border-[#D8CFC2] text-[11px] sm:text-[11.5px] leading-snug sm:leading-relaxed text-[#2C2723]"
                    >
                      <div>
                        <span className="font-semibold text-[#8B3216]">{labels.nakshatram}:</span>{' '}
                        {nakNa} ({labels.till}{' '}
                        {formatLocalizedClockTime(panchangam.nakshatra.endTime, language)}),{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.tithi}:</span>{' '}
                        {tithiNa} ({labels.till}{' '}
                        {formatLocalizedClockTime(panchangam.tithi.endTime, language)}),{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.yogam}:</span>{' '}
                        {yogaName} ({yogaNa}, {labels.till}{' '}
                        {formatLocalizedClockTime(panchangam.yoga.endTime, language)}),{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.karanam}:</span>{' '}
                        {karanaName} ({karanaNa}, {labels.till}{' '}
                        {formatLocalizedClockTime(panchangam.karana.endTime, language)}),{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.suryaRashi}:</span>{' '}
                        {sunRashiDisplay},{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.chandraRashi}:</span>{' '}
                        {moonRashiDisplay},{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.sunrise}:</span>{' '}
                        {formatLocalizedClockTime(panchangam.times.sunrise, language)},{' '}
                        <span className="font-semibold text-[#8B3216]">{labels.sunset}:</span>{' '}
                        {formatLocalizedClockTime(panchangam.times.sunset, language)}
                      </div>
                      <div className="mt-0.5">
                        <span className="font-semibold text-[#3730A3]">
                          {MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]}:
                        </span>{' '}
                        {formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.start, language)}–
                        {formatLocalizedClockTime(panchangam.muhurtham.brahmaMuhurtham.end, language)},{' '}
                        <span className="font-semibold text-[#991B1B]">
                          {MUHURTHAM_TERMS.rahuKalam.translations[language]}:
                        </span>{' '}
                        {formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.start, language)}–
                        {formatLocalizedClockTime(panchangam.muhurtham.rahuKalam.end, language)},{' '}
                        <span className="font-semibold text-[#92400E]">
                          {MUHURTHAM_TERMS.yamagandam.translations[language]}:
                        </span>{' '}
                        {formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.start, language)}–
                        {formatLocalizedClockTime(panchangam.muhurtham.yamaGandam.end, language)},{' '}
                        <span className="font-semibold text-[#4A423B]">
                          {MUHURTHAM_TERMS.gulikaKalam.translations[language]}:
                        </span>{' '}
                        {formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.start, language)}–
                        {formatLocalizedClockTime(panchangam.muhurtham.gulikaKalam.end, language)},{' '}
                        <span className="font-semibold text-[#065F46]">
                          {MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]}:
                        </span>{' '}
                        {formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.start, language)}–
                        {formatLocalizedClockTime(panchangam.muhurtham.abhijitMuhurtham.end, language)}
                        {specialItems.length > 0 && (
                          <span className="inline-flex flex-wrap items-center gap-1 ml-1 align-baseline">
                            {specialItems.map((item, sIdx) => (
                              <span
                                key={sIdx}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D4EEDC] border border-[#7EC492] font-bold text-[#1B5E20] leading-tight"
                              >
                                <Sparkles className="w-2.5 h-2.5 text-[#1B5E20] shrink-0" />
                                <span>{item}</span>
                              </span>
                            ))}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </table>
        </div>
      </div>
    </div>
  );
};
