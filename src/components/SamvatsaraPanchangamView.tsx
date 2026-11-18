import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileDown,
  Loader2,
  RotateCcw,
  CalendarRange,
  Sparkles,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { getSamvatsaraForDate } from '../utils/astronomy';
import { buildMultiYearSpecialsMap, getSpecialItemsForDay } from '../utils/specialObservances';
import { useShraddhamScheduleRevision } from '../utils/shraddhamSchedule';
import { useLanguage, SupportedLanguage } from '../context/LanguageContext';
import { getYearOptions } from '../utils/panchangamData';
import {
  buildSamvatsaraDataset,
  getSamvatsaraStartYearForDate,
} from '../utils/samvatsaraData';
import { downloadSamvatsaraPdf } from '../utils/samvatsaraPdf';
import {
  getLocalizedVara,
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
  formatLocalizedNazhigai,
  MUHURTHAM_TERMS,
} from '../utils/language';

interface SamvatsaraPanchangamViewProps {
  currentLocation: LocationPreset;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

const VIEW_LABELS: Record<
  SupportedLanguage,
  {
    title: string;
    samvatsaramLabel: string;
    currentSamvatsaram: string;
    exportPdf: string;
    exportingPdf: string;
    exportPdfTitle: string;
    maasamsCount: string;
    daysCount: string;
    jumpToMaasam: string;
    expandAll: string;
    collapseAll: string;
    julianDate: string;
    maasamDate: string;
    dayOfWeek: string;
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
  }
> = {
  en: {
    title: 'Samvatsara Panchangam',
    samvatsaramLabel: 'Samvatsaram',
    currentSamvatsaram: 'Current Samvatsaram',
    exportPdf: 'Export PDF',
    exportingPdf: 'Generating PDF...',
    exportPdfTitle: 'Download full Samvatsara Panchangam as PDF (1 page per Maasam)',
    maasamsCount: '12 Maasams',
    daysCount: 'Days',
    jumpToMaasam: 'Jump to Maasam',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
    julianDate: 'Julian Date (MM/DD)',
    maasamDate: 'Maasam Date',
    dayOfWeek: 'Day of Week',
    vasaram: 'Vasaram',
    details:
      'Tithi, Nakshatram, Yogam, Karanam, Surya & Chandra Rashi, Sunrise & Sunset, Muhurtham & Kalam, Special Today',
    till: 'till',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    tithi: 'Tithi',
    nakshatram: 'Nakshatram',
    yogam: 'Yogam',
    karanam: 'Karanam',
    suryaRashi: 'Surya Rashi',
    chandraRashi: 'Chandra Rashi',
  },
  ta: {
    title: 'ஸம்வத்ஸர பஞ்சாங்கம்',
    samvatsaramLabel: 'ஸம்வத்ஸரம்',
    currentSamvatsaram: 'நடப்பு ஸம்வத்ஸரம்',
    exportPdf: 'PDF பதிவிறக்கம்',
    exportingPdf: 'PDF உருவாகிறது...',
    exportPdfTitle: 'முழு ஸம்வத்ஸர பஞ்சாங்கத்தை PDF ஆக பதிவிறக்கவும் (மாதத்திற்கு 1 பக்கம்)',
    maasamsCount: '12 மாதங்கள்',
    daysCount: 'நாட்கள்',
    jumpToMaasam: 'மாதத்திற்குச் செல்ல',
    expandAll: 'அனைத்தையும் விரி',
    collapseAll: 'அனைத்தையும் சுருக்கு',
    julianDate: 'தேதி (MM/DD)',
    maasamDate: 'மாதம் / தேதி',
    dayOfWeek: 'கிழமை',
    vasaram: 'வாஸரம்',
    details:
      'திதி, நட்சத்திரம், யோகம், கரணம், சூரிய & சந்திர ராசி, உதயம் & அஸ்தமனம், முகூர்த்தம் & காலம், விசேஷங்கள்',
    till: 'வரை',
    sunrise: 'உதயம்',
    sunset: 'அஸ்தமனம்',
    tithi: 'திதி',
    nakshatram: 'நட்சத்திரம்',
    yogam: 'யோகம்',
    karanam: 'கரணம்',
    suryaRashi: 'சூரிய ராசி',
    chandraRashi: 'சந்திர ராசி',
  },
  sa: {
    title: 'संवत्सर-पञ्चाङ्गम्',
    samvatsaramLabel: 'संवत्सरः',
    currentSamvatsaram: 'वर्तमान-संवत्सरः',
    exportPdf: 'PDF निर्यातः',
    exportingPdf: 'PDF निर्मीयते...',
    exportPdfTitle: 'सम्पूर्णं संवत्सर-पञ्चाङ्गं PDF रूपेण प्राप्तुम् (प्रतिमासम् १ पृष्ठम्)',
    maasamsCount: '१२ मासाः',
    daysCount: 'दिनानि',
    jumpToMaasam: 'मास-चयनम्',
    expandAll: 'सर्वं विस्तारयतु',
    collapseAll: 'सर्वं संकोचयतु',
    julianDate: 'दिनाङ्कः (MM/DD)',
    maasamDate: 'सौरमासः',
    dayOfWeek: 'दिनम्',
    vasaram: 'वासरः',
    details:
      'तिथिः, नक्षत्रम्, योगः, करणम्, सूर्य-चन्द्र-राशी, सूर्योदयः सूर्यास्तश्च, मुहूर्त-कालाः, विशेषाः',
    till: 'पर्यन्तम्',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    tithi: 'तिथिः',
    nakshatram: 'नक्षत्रम्',
    yogam: 'योगः',
    karanam: 'करणम्',
    suryaRashi: 'सूर्यराशिः',
    chandraRashi: 'चन्द्रराशिः',
  },
  te: {
    title: 'సంవత్సర పంచాంగము',
    samvatsaramLabel: 'సంవత్సరము',
    currentSamvatsaram: 'ప్రస్తుత సంవత్సరము',
    exportPdf: 'PDF డౌన్‌లోడ్',
    exportingPdf: 'PDF తయారవుతోంది...',
    exportPdfTitle: 'పూర్తి సంవత్సర పంచాంగాన్ని PDFగా డౌన్‌లోడ్ చేయండి (మాసానికి 1 పేజీ)',
    maasamsCount: '12 మాసాలు',
    daysCount: 'రోజులు',
    jumpToMaasam: 'మాసానికి వెళ్ళండి',
    expandAll: 'అన్నీ విస్తరించు',
    collapseAll: 'అన్నీ కుదించు',
    julianDate: 'తేదీ (MM/DD)',
    maasamDate: 'మాసము / తేదీ',
    dayOfWeek: 'వారము',
    vasaram: 'వాసరము',
    details:
      'తిథి, నక్షత్రము, యోగము, కరణము, సూర్య & చంద్ర రాశులు, సూర్యోదయము & అస్తమయము, ముహూర్త & కాలములు, విశేషాలు',
    till: 'వరకు',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    tithi: 'తిథి',
    nakshatram: 'నక్షత్రము',
    yogam: 'యోగము',
    karanam: 'కరణము',
    suryaRashi: 'సూర్య రాశి',
    chandraRashi: 'చంద్ర రాశి',
  },
  kn: {
    title: 'ಸಂವತ್ಸರ ಪಂಚಾಂಗ',
    samvatsaramLabel: 'ಸಂವತ್ಸರ',
    currentSamvatsaram: 'ಪ್ರಸ್ತುತ ಸಂವತ್ಸರ',
    exportPdf: 'PDF ಡೌನ್‌ಲೋಡ್',
    exportingPdf: 'PDF ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    exportPdfTitle: 'ಪೂರ್ಣ ಸಂವತ್ಸರ ಪಂಚಾಂಗವನ್ನು PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (ಮಾಸಕ್ಕೆ 1 ಪುಟ)',
    maasamsCount: '12 ಮಾಸಗಳು',
    daysCount: 'ದಿನಗಳು',
    jumpToMaasam: 'ಮಾಸಕ್ಕೆ ಹೋಗಿ',
    expandAll: 'ಎಲ್ಲಾ ವಿಸ್ತರಿಸಿ',
    collapseAll: 'ಎಲ್ಲಾ ಕುಗ್ಗಿಸಿ',
    julianDate: 'ದಿನಾಂಕ (MM/DD)',
    maasamDate: 'ಮಾಸ / ದಿನಾಂಕ',
    dayOfWeek: 'ವಾರ',
    vasaram: 'ವಾಸರ',
    details:
      'ತಿಥಿ, ನಕ್ಷತ್ರ, ಯೋಗ, ಕರಣ, ಸೂರ್ಯ & ಚಂದ್ರ ರಾಶಿ, ಸೂರ್ಯೋದಯ & ಸೂರ್ಯಾಸ್ತ, ಮುಹೂರ್ತ & ಕಾಲಗಳು, ವಿಶೇಷಗಳು',
    till: 'ವರೆಗೆ',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    tithi: 'ತಿಥಿ',
    nakshatram: 'ನಕ್ಷತ್ರ',
    yogam: 'ಯೋಗ',
    karanam: 'ಕರಣ',
    suryaRashi: 'ಸೂರ್ಯ ರಾಶಿ',
    chandraRashi: 'ಚಂದ್ರ ರಾಶಿ',
  },
  ml: {
    title: 'സംവത്സര പഞ്ചാംഗം',
    samvatsaramLabel: 'സംവത്സരം',
    currentSamvatsaram: 'നിലവിലെ സംവത്സരം',
    exportPdf: 'PDF ഡൗൺലോഡ്',
    exportingPdf: 'PDF തയ്യാറാക്കുന്നു...',
    exportPdfTitle: 'മുഴുവൻ സംവത്സര പഞ്ചാംഗവും PDF ആയി ഡൗൺലോഡ് ചെയ്യുക (മാസത്തിന് 1 പേജ്)',
    maasamsCount: '12 മാസങ്ങൾ',
    daysCount: 'ദിവസങ്ങൾ',
    jumpToMaasam: 'മാസത്തിലേക്ക് പോകുക',
    expandAll: 'എല്ലാം വികസിപ്പിക്കുക',
    collapseAll: 'എല്ലാം ചുരുക്കുക',
    julianDate: 'തീയതി (MM/DD)',
    maasamDate: 'മാസം / തീയതി',
    dayOfWeek: 'ആഴ്ച',
    vasaram: 'വാസരം',
    details:
      'തിഥി, നക്ഷത്രം, യോഗം, കരണം, സൂര്യ-ചന്ദ്ര രാശി, ഉദയാസ്തമയം, മുഹൂർത്തം & കാലങ്ങൾ, വിശേഷങ്ങൾ',
    till: 'വരെ',
    sunrise: 'സൂര്യോദയം',
    sunset: 'സൂര്യാസ്തമയം',
    tithi: 'തിഥി',
    nakshatram: 'നക്ഷത്രം',
    yogam: 'യോഗം',
    karanam: 'കരണം',
    suryaRashi: 'സൂര്യ രാശി',
    chandraRashi: 'ചന്ദ്ര രാശി',
  },
  mr: {
    title: 'संवत्सर पंचांग',
    samvatsaramLabel: 'संवत्सर',
    currentSamvatsaram: 'चालू संवत्सर',
    exportPdf: 'PDF डाउनलोड',
    exportingPdf: 'PDF तयार होत आहे...',
    exportPdfTitle: 'संपूर्ण संवत्सर पंचांग PDF म्हणून डाउनलोड करा (प्रत्येक मासासाठी १ पृष्ठ)',
    maasamsCount: '१२ मास',
    daysCount: 'दिवस',
    jumpToMaasam: 'मासावर जा',
    expandAll: 'सर्व उघडा',
    collapseAll: 'सर्व बंद करा',
    julianDate: 'दिनांक (MM/DD)',
    maasamDate: 'मास / दिनांक',
    dayOfWeek: 'वार',
    vasaram: 'वासर',
    details:
      'तिथी, नक्षत्र, योग, करण, सूर्य व चंद्र राशी, सूर्योदय व सूर्यास्त, मुहूर्त व काळ, विशेष',
    till: 'पर्यंत',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    tithi: 'तिथी',
    nakshatram: 'नक्षत्र',
    yogam: 'योग',
    karanam: 'करण',
    suryaRashi: 'सूर्य राशी',
    chandraRashi: 'चंद्र राशी',
  },
  bn: {
    title: 'সংবৎসর পঞ্জিকা',
    samvatsaramLabel: 'সংবৎসর',
    currentSamvatsaram: 'বর্তমান সংবৎসর',
    exportPdf: 'PDF ডাউনলোড',
    exportingPdf: 'PDF তৈরি হচ্ছে...',
    exportPdfTitle: 'সম্পূর্ণ সংবৎসর পঞ্জিকা PDF হিসেবে ডাউনলোড করুন (প্রতি মাসের জন্য ১ পৃষ্ঠা)',
    maasamsCount: '১২ মাস',
    daysCount: 'দিন',
    jumpToMaasam: 'মাসে যান',
    expandAll: 'সব খুলুন',
    collapseAll: 'সব বন্ধ করুন',
    julianDate: 'তারিখ (MM/DD)',
    maasamDate: 'মাস / তারিখ',
    dayOfWeek: 'বার',
    vasaram: 'বাসর',
    details:
      'তিথি, নক্ষত্র, যোগ, করণ, সূর্য ও চন্দ্র রাশি, সূর্যোদয় ও সূর্যাস্ত, মুহূর্ত ও কাল, বিশেষ দিন',
    till: 'পর্যন্ত',
    sunrise: 'সূর্যোদয়',
    sunset: 'সূর্যাস্ত',
    tithi: 'তিথি',
    nakshatram: 'নক্ষত্র',
    yogam: 'যোগ',
    karanam: 'করণ',
    suryaRashi: 'সূর্য রাশি',
    chandraRashi: 'চন্দ্র রাশি',
  },
};

export const SamvatsaraPanchangamView: React.FC<SamvatsaraPanchangamViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
  onSelectDay,
}) => {
  const { language } = useLanguage();
  const labels = VIEW_LABELS[language] || VIEW_LABELS.en;
  const today = new Date();

  const validSelectedDate =
    !selectedDate || isNaN(selectedDate.getTime()) ? today : selectedDate;

  const samvatsaraStartYear = useMemo(
    () => getSamvatsaraStartYearForDate(validSelectedDate, currentLocation),
    [validSelectedDate, currentLocation]
  );

  const dataset = useMemo(
    () => buildSamvatsaraDataset(samvatsaraStartYear, currentLocation),
    [samvatsaraStartYear, currentLocation]
  );

  const shraddhamRev = useShraddhamScheduleRevision();

  const specialsByDate = useMemo(
    () =>
      buildMultiYearSpecialsMap(
        [dataset.startYear, dataset.endYear],
        currentLocation,
        language
      ),
    [dataset.startYear, dataset.endYear, currentLocation, language, shraddhamRev]
  );

  const [collapsedMaasams, setCollapsedMaasams] = useState<Record<number, boolean>>({});
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const handleSelectSamvatsaraYear = (targetStartYear: number) => {
    const safeYr =
      isNaN(targetStartYear) || targetStartYear < 1000 || targetStartYear > 3000
        ? getSamvatsaraStartYearForDate(new Date(), currentLocation)
        : targetStartYear;
    // Land on May 1 of the chosen Samvatsaram start year so Chithirai–Panguni stays unambiguously anchored
    onChangeDate(new Date(safeYr, 4, 1));
  };

  const handleResetCurrentSamvatsaram = () => {
    onChangeDate(new Date());
  };

  const toggleMaasamCollapse = (maasamIndex: number) => {
    setCollapsedMaasams((prev) => ({
      ...prev,
      [maasamIndex]: !prev[maasamIndex],
    }));
  };

  const handleExpandAll = () => {
    setCollapsedMaasams({});
  };

  const handleCollapseAll = () => {
    const next: Record<number, boolean> = {};
    dataset.maasams.forEach((m) => {
      next[m.maasamIndex] = true;
    });
    setCollapsedMaasams(next);
  };

  const handleJumpToMaasam = (maasamIndex: number) => {
    setCollapsedMaasams((prev) => ({ ...prev, [maasamIndex]: false }));
    const el = document.getElementById(`samvatsara-maasam-${maasamIndex}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExportPdf = () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    window.setTimeout(() => {
      try {
        downloadSamvatsaraPdf(dataset, currentLocation);
      } finally {
        setIsExportingPdf(false);
      }
    }, 25);
  };

  const yearOptions = getYearOptions(samvatsaraStartYear);
  const localizedSamvatsaraName = getLocalizedSamvatsara(
    dataset.samvatsaraIndex,
    language
  );
  const samvatsaraDisplayTitle =
    language === 'en'
      ? `${dataset.samvatsaraSanskrit} Samvatsaram`
      : `${dataset.samvatsaraSanskrit} (${localizedSamvatsaraName})`;

  const allCollapsed =
    dataset.maasams.length > 0 &&
    dataset.maasams.every((m) => collapsedMaasams[m.maasamIndex]);

  return (
    <div className="max-w-7xl mx-auto space-y-2 sm:space-y-4 pb-6 sm:pb-12">
      {/* Top Navigation & PDF Export Bar */}
      <div className="bg-white rounded-xl p-2.5 sm:p-4 shadow-2xs border border-[#E8E2D9] flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectSamvatsaraYear(samvatsaraStartYear - 1)}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Previous Samvatsaram"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetCurrentSamvatsaram}
            className="px-3 py-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer flex items-center gap-1.5"
            title="Jump to current Samvatsaram"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{labels.currentSamvatsaram}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSamvatsaraYear(samvatsaraStartYear + 1)}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title="Next Samvatsaram"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Samvatsaram Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#FFF8F2] border border-[#E5CDB6] rounded-md px-2.5 py-1 ml-0 sm:ml-1">
            <CalendarRange className="w-3.5 h-3.5 text-[#C15F3D] shrink-0" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8B3216] hidden sm:inline">
              {labels.samvatsaramLabel}:
            </span>
            <select
              value={samvatsaraStartYear}
              onChange={(e) => handleSelectSamvatsaraYear(Number(e.target.value))}
              className="text-xs font-semibold text-[#2C2723] bg-transparent border-none cursor-pointer focus:outline-hidden"
              title="Select Samvatsaram"
            >
              {yearOptions.map((yr) => {
                const sInfo = getSamvatsaraForDate(yr, 5, 1);
                const locName = getLocalizedSamvatsara(sInfo.index, language);
                return (
                  <option key={yr} value={yr}>
                    {language === 'en'
                      ? `${sInfo.nameSanskrit} (${yr}–${yr + 1})`
                      : `${sInfo.nameSanskrit} / ${locName} (${yr}–${yr + 1})`}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Right Side: PDF Export Icon Button + Expand/Collapse + Location */}
        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          <button
            type="button"
            onClick={allCollapsed ? handleExpandAll : handleCollapseAll}
            className="px-2.5 py-1.5 rounded-lg border border-[#DDD5C9] bg-white hover:bg-[#F7F3EE] text-xs font-medium text-[#5C554E] hover:text-[#2C2723] transition-colors cursor-pointer"
          >
            {allCollapsed ? labels.expandAll : labels.collapseAll}
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            title={labels.exportPdfTitle}
            aria-label={labels.exportPdfTitle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C15F3D] bg-[#C15F3D] hover:bg-[#A84D2E] disabled:opacity-70 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <FileDown className="w-4 h-4 shrink-0" />
            )}
            <span>{isExportingPdf ? labels.exportingPdf : labels.exportPdf}</span>
          </button>

          <div className="text-right text-xs text-[#8C827A] hidden md:block">
            Calculated for{' '}
            <span className="font-semibold text-[#2C2723]">{currentLocation.name}</span>
          </div>
        </div>
      </div>

      {/* Samvatsaram Overview Header & Quick Maasam Jump Bar */}
      <div className="bg-linear-to-r from-[#FAF3ED] via-white to-[#FAF3ED] rounded-xl p-2.5 sm:p-4 shadow-xs border border-[#EADBCE] space-y-2 sm:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-[#EFE9E0] pb-1.5 sm:pb-2.5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C15F3D] block">
              {labels.title} • {dataset.firstDateStr} – {dataset.lastDateStr}
            </span>
            <h2 className="text-lg font-bold text-[#2C2723] mt-0.5">
              {samvatsaraDisplayTitle}{' '}
              <span className="text-sm font-semibold text-[#70675E]">
                ({dataset.startYear}–{dataset.endYear})
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-white/90 border border-[#E2D6C8] rounded-md px-2.5 py-1 font-semibold text-[#4A433D]">
              {labels.maasamsCount} • {dataset.totalDays} {labels.daysCount}
            </div>
            <div className="text-xs text-[#8C827A] md:hidden">
              <span className="font-semibold text-[#2C2723]">{currentLocation.name}</span>
            </div>
          </div>
        </div>

        {/* Quick Jump to Maasam */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#70675E] block mb-1.5">
            {labels.jumpToMaasam}:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1 sm:gap-1.5">
            {dataset.maasams.map((m) => {
              const localMaasam = getLocalizedSolarMonth(m.maasamIndex, language).name;
              const isCurrentMaasam =
                today >= m.rows[0]?.dateObj &&
                today <= m.rows[m.rows.length - 1]?.dateObj;
              return (
                <button
                  key={m.maasamIndex}
                  type="button"
                  onClick={() => handleJumpToMaasam(m.maasamIndex)}
                  className={`text-left px-2 py-1.5 rounded-md border text-[11px] transition-colors cursor-pointer ${
                    isCurrentMaasam
                      ? 'bg-[#FFF5EC] border-[#D97757] text-[#8B3216] font-semibold'
                      : 'bg-white border-[#E5DDD2] text-[#2C2723] hover:border-[#D97757] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span className="font-bold text-[#C15F3D] mr-1">{m.maasamNumber}.</span>
                  <span className="font-semibold">{m.nameSanskrit}</span>
                  {language !== 'en' && (
                    <span className="block text-[10px] text-[#7A7168] font-serif truncate pl-3.5">
                      {localMaasam}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 12 Maasam Sections */}
      <div className="space-y-2.5 sm:space-y-5">
        {dataset.maasams.map((maasam) => {
          const isCollapsed = !!collapsedMaasams[maasam.maasamIndex];
          const maasamLocal = getLocalizedSolarMonth(maasam.maasamIndex, language).name;

          const distinctAyanams = Array.from(
            new Set(
              maasam.rows.map(
                (r) =>
                  `${r.panchangam.ayanam.nameSanskrit} (${getLocalizedAyanam(
                    r.panchangam.ayanam.nameSanskrit as 'Uttarayana' | 'Dakshinayana',
                    language
                  )})`
              )
            )
          ).join(' / ');

          const distinctRithus = Array.from(
            new Set(
              maasam.rows.map(
                (r) =>
                  `${r.panchangam.rithu.nameSanskrit} (${getLocalizedRithu(
                    r.panchangam.rithu.nameSanskrit,
                    language
                  )})`
              )
            )
          ).join(' / ');

          return (
            <section
              key={maasam.maasamIndex}
              id={`samvatsara-maasam-${maasam.maasamIndex}`}
              className="bg-white rounded-xl shadow-2xs border border-[#D9D0C3] overflow-hidden scroll-mt-4"
            >
              {/* Maasam Group Header */}
              <button
                type="button"
                onClick={() => toggleMaasamCollapse(maasam.maasamIndex)}
                className="w-full text-left bg-linear-to-r from-[#FAF3ED] via-[#FDFBF8] to-[#FAF3ED] px-2.5 py-2 sm:px-4 sm:py-3 border-b border-[#E5DDD2] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 hover:bg-[#FAF1E8] transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-[#C15F3D] text-white text-[10px] font-bold uppercase tracking-wider">
                    Maasam {maasam.maasamNumber}/12
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#2C2723]">
                    {maasam.nameSanskrit}
                    {language !== 'en' && (
                      <span className="ml-2 font-serif text-[#A83D1B] font-semibold">
                        ({maasamLocal})
                      </span>
                    )}
                  </h3>
                  <span className="text-xs font-mono text-[#70675E]">
                    {maasam.firstDateStr} – {maasam.lastDateStr} ({maasam.rows.length}{' '}
                    {labels.daysCount})
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[#5C5248] ml-auto">
                  <span className="hidden sm:inline">
                    <strong>Ayanam:</strong> {distinctAyanams}
                  </span>
                  <span className="hidden lg:inline">
                    <strong>Rithu:</strong> {distinctRithus}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown className="w-4 h-4 text-[#70675E] shrink-0" />
                  ) : (
                    <ChevronUp className="w-4 h-4 text-[#70675E] shrink-0" />
                  )}
                </div>
              </button>

              {!isCollapsed && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7F4EE] border-b border-[#E2D9CC] text-[11px] font-bold uppercase tracking-wider text-[#5C5248]">
                        <th
                          rowSpan={2}
                          className="py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-[#E2D9CC] whitespace-nowrap align-middle w-[66px] sm:w-[110px]"
                        >
                          {labels.julianDate}
                        </th>
                        <th className="py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-[#E2D9CC]">
                          {labels.maasamDate}
                        </th>
                        <th className="py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-[#E2D9CC]">
                          {labels.dayOfWeek}
                        </th>
                        <th className="py-1.5 sm:py-2 px-1.5 sm:px-3">{labels.vasaram}</th>
                      </tr>
                      <tr className="bg-[#FAF8F4] border-b border-[#D8CFC2] text-[10px] font-semibold text-[#7A7065]">
                        <th colSpan={3} className="py-0.5 sm:py-1 px-1.5 sm:px-3 tracking-normal normal-case">
                          {labels.details}
                        </th>
                      </tr>
                    </thead>
                    {maasam.rows.map(
                      ({ dateObj, dayNum, mmdd, mmddyyyy, weekdayEn, dayOfWeek, panchangam }, idx) => {
                        const isToday =
                          today.getFullYear() === dateObj.getFullYear() &&
                          today.getMonth() === dateObj.getMonth() &&
                          today.getDate() === dayNum;
                        const isSunday = dayOfWeek === 0;

                        const tithiName =
                          language === 'en'
                            ? `${panchangam.tithi.paksha} ${panchangam.tithi.nameSanskrit}`
                            : `${panchangam.tithi.paksha} ${panchangam.tithi.nameSanskrit} (${getLocalizedTithiName(
                                panchangam.tithi.index,
                                language
                              )})`;
                        const tithiNa = formatLocalizedNazhigai(
                          panchangam.tithi.endTimeNazhigai,
                          language
                        );

                        const nakName =
                          language === 'en'
                            ? panchangam.nakshatra.nameSanskrit
                            : `${panchangam.nakshatra.nameSanskrit} (${getLocalizedNakshatra(
                                panchangam.nakshatra.index,
                                language
                              )})`;
                        const nakNa = formatLocalizedNazhigai(
                          panchangam.nakshatra.endTimeNazhigai,
                          language
                        );

                        const yogaName =
                          language === 'en'
                            ? panchangam.yoga.nameSanskrit
                            : `${panchangam.yoga.nameSanskrit} (${getLocalizedYoga(
                                panchangam.yoga.index,
                                language
                              )})`;
                        const yogaNa = formatLocalizedNazhigai(
                          panchangam.yoga.endTimeNazhigai,
                          language
                        );

                        const karanaName =
                          language === 'en'
                            ? panchangam.karana.nameSanskrit
                            : `${panchangam.karana.nameSanskrit} (${getLocalizedKarana(
                                panchangam.karana.index,
                                language
                              )})`;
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
                        const sunRashiDisplay =
                          language === 'en'
                            ? `${sunRashiClean} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`
                            : `${sunRashiClean} / ${getLocalizedRashi(
                                panchangam.positions.sunRashiIndex,
                                language
                              )} ${panchangam.positions.sunDegreesInRashi.toFixed(1)}°`;
                        const moonRashiDisplay =
                          language === 'en'
                            ? `${moonRashiClean} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`
                            : `${moonRashiClean} / ${getLocalizedRashi(
                                panchangam.positions.moonRashiIndex,
                                language
                              )} ${panchangam.positions.moonDegreesInRashi.toFixed(1)}°`;

                        const vasaraFull = `${getLocalizedVasara(dayOfWeek, language)} ${getLocalizedVasaraSuffix(
                          language
                        )}`;
                        const specialItems = getSpecialItemsForDay(
                          specialsByDate,
                          panchangam,
                          language
                        );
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
                            key={mmddyyyy}
                            onClick={() => onSelectDay(dateObj)}
                            className={`cursor-pointer transition-colors text-xs ${dayBlockTone}`}
                            title={`Open Daily Sankalpam for ${mmddyyyy}`}
                          >
                            {/* Sub-row 1: Julian Date (rowSpan=2) | Maasam Date | Day of Week | Vasaram */}
                            <tr className="align-top">
                              <td
                                rowSpan={2}
                                className={`py-1.5 sm:py-2 px-1.5 sm:px-3 border-r border-b border-[#D8CFC2] font-mono font-bold whitespace-nowrap align-top ${
                                  hasSpecial
                                    ? 'border-l-[3px] border-l-[#1B5E20] bg-[#E3F3E6] text-[#14532D]'
                                    : 'bg-black/[0.015] text-[#1F1B18]'
                                }`}
                              >
                                <span className="block">{mmdd}</span>
                                {isToday && (
                                  <span className="mt-0.5 sm:mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-sans font-bold uppercase bg-[#D97757] text-white">
                                    Today
                                  </span>
                                )}
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                                <span className="font-semibold text-[#1F1B18] block">
                                  {panchangam.solarMonth.nameSanskrit}{' '}
                                  {panchangam.solarMonth.dayOfMonth}
                                </span>
                                {language !== 'en' && (
                                  <span className="text-[11px] font-serif text-[#A83D1B] block">
                                    {maasamLocal} {panchangam.solarMonth.dayOfMonth}
                                  </span>
                                )}
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                                <span
                                  className={`font-semibold block ${
                                    isSunday ? 'text-[#991B1B]' : 'text-[#1F1B18]'
                                  }`}
                                >
                                  {weekdayEn}
                                </span>
                                {language !== 'en' && (
                                  <span className="text-[11px] font-serif text-[#5C5248] block">
                                    {getLocalizedVara(dayOfWeek, language).full}
                                  </span>
                                )}
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-b border-dashed border-[#ECE4D8] align-top">
                                <span className="font-semibold text-[#1F1B18] block">
                                  {panchangam.dayOfWeekSanskrit}
                                </span>
                                {language !== 'en' && (
                                  <span className="text-[11px] font-serif text-[#A83D1B] block">
                                    {vasaraFull}
                                  </span>
                                )}
                              </td>
                            </tr>

                            {/* Sub-row 2: Panchangam, Rashis, Sunrise/Sunset, Muhurtham/Kalam & Special Today under Maasam Date, Day of Week & Vasaram */}
                            <tr>
                              <td
                                colSpan={3}
                                className="pt-1 pb-1.5 sm:pt-1.5 sm:pb-2.5 px-1.5 sm:px-3 border-b border-[#D8CFC2] text-[11px] sm:text-[11.5px] leading-snug sm:leading-relaxed text-[#2C2723]"
                              >
                                <div>
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.tithi}:
                                  </span>{' '}
                                  {tithiName} ({tithiNa}, {labels.till} {panchangam.tithi.endTime}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.nakshatram}:
                                  </span>{' '}
                                  {nakName} ({nakNa}, {labels.till}{' '}
                                  {panchangam.nakshatra.endTime}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.yogam}:
                                  </span>{' '}
                                  {yogaName} ({yogaNa}, {labels.till} {panchangam.yoga.endTime}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.karanam}:
                                  </span>{' '}
                                  {karanaName} ({karanaNa}, {labels.till}{' '}
                                  {panchangam.karana.endTime}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.suryaRashi}:
                                  </span>{' '}
                                  {sunRashiDisplay},{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.chandraRashi}:
                                  </span>{' '}
                                  {moonRashiDisplay},{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.sunrise}:
                                  </span>{' '}
                                  {panchangam.times.sunrise},{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.sunset}:
                                  </span>{' '}
                                  {panchangam.times.sunset}
                                </div>
                                <div className="mt-0.5">
                                  <span className="font-semibold text-[#3730A3]">
                                    {MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]}:
                                  </span>{' '}
                                  {panchangam.muhurtham.brahmaMuhurtham.start}–
                                  {panchangam.muhurtham.brahmaMuhurtham.end},{' '}
                                  <span className="font-semibold text-[#991B1B]">
                                    {MUHURTHAM_TERMS.rahuKalam.translations[language]}:
                                  </span>{' '}
                                  {panchangam.muhurtham.rahuKalam.start}–
                                  {panchangam.muhurtham.rahuKalam.end},{' '}
                                  <span className="font-semibold text-[#92400E]">
                                    {MUHURTHAM_TERMS.yamagandam.translations[language]}:
                                  </span>{' '}
                                  {panchangam.muhurtham.yamaGandam.start}–
                                  {panchangam.muhurtham.yamaGandam.end},{' '}
                                  <span className="font-semibold text-[#4A423B]">
                                    {MUHURTHAM_TERMS.gulikaKalam.translations[language]}:
                                  </span>{' '}
                                  {panchangam.muhurtham.gulikaKalam.start}–
                                  {panchangam.muhurtham.gulikaKalam.end},{' '}
                                  <span className="font-semibold text-[#065F46]">
                                    {MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]}:
                                  </span>{' '}
                                  {panchangam.muhurtham.abhijitMuhurtham.start}–
                                  {panchangam.muhurtham.abhijitMuhurtham.end}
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
                      }
                    )}
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
