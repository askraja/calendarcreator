import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileDown,
  Loader2,
  RotateCcw,
  CalendarRange,
  CalendarPlus,
  ExternalLink,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import { getSamvatsaraForDate } from '../utils/astronomy';
import { buildMultiYearSpecialsEntryMap, getStructuredSpecialItemsForDay } from '../utils/specialObservances';
import { useShraddhamScheduleRevision } from '../utils/shraddhamSchedule';
import { useLanguage, SupportedLanguage } from '../context/LanguageContext';
import { getYearOptions } from '../utils/panchangamData';
import {
  buildSamvatsaraDataset,
  getSamvatsaraStartYearForDate,
} from '../utils/samvatsaraData';
import { downloadSamvatsaraPdf } from '../utils/samvatsaraPdf';
import {
  CalendarExportScope,
  CalendarExportTarget,
  GOOGLE_CALENDAR_IMPORT_URL,
  buildGoogleCalendarSingleDayUrl,
  countSamvatsaraSpecialDays,
  downloadSamvatsaraIcs,
} from '../utils/samvatsaraCalendarExport';
import {
  getTransliteratedSanskritVasara,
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
  MUHURTHAM_TERMS,
  GLOBAL_UI_LABELS,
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
    exportCalendar: string;
    exportCalendarTitle: string;
    exportCalendarDisabledTitle: string;
    calendarModalTitle: string;
    calendarTargetLabel: string;
    calendarGoogle: string;
    calendarGoogleDefault: string;
    calendarApple: string;
    calendarOutlook: string;
    calendarScopeLabel: string;
    calendarScopeAll: string;
    calendarScopeSpecials: string;
    calendarExportBtnGoogle: string;
    calendarExportBtnIcs: string;
    calendarExportedMsg: string;
    calendarOpenGoogleImport: string;
    calendarGoogleSteps: string;
    calendarIcsSteps: string;
    calendarQuickAddToday: string;
    close: string;
    maasamsCount: string;
    daysCount: string;
    jumpToMaasam: string;
    expandAll: string;
    collapseAll: string;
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
    calculatedFor: string;
    maasamBadge: string;
    todayBadge: string;
  }
> = {
  en: {
    title: 'Samvatsara Panchangam',
    samvatsaramLabel: 'Samvatsaram',
    currentSamvatsaram: 'Current Samvatsaram',
    exportPdf: 'Export PDF',
    exportingPdf: 'Generating PDF...',
    exportPdfTitle: 'Download full Samvatsara Panchangam as PDF (1 page per Maasam)',
    exportCalendar: 'Export Calendar',
    exportCalendarTitle: 'Export Samvatsara Panchangam to Google Calendar (or .ics)',
    exportCalendarDisabledTitle:
      'Calendar export is enabled only for the current or next Samvatsaram',
    calendarModalTitle: 'Export Samvatsaram to Calendar',
    calendarTargetLabel: 'Destination Calendar',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'Default',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / Other (.ics)',
    calendarScopeLabel: 'Events to Export',
    calendarScopeAll: 'Full Samvatsaram (All Days)',
    calendarScopeSpecials: 'Special Observances & Festivals Only',
    calendarExportBtnGoogle: 'Export for Google Calendar (.ics)',
    calendarExportBtnIcs: 'Download Calendar File (.ics)',
    calendarExportedMsg: 'Calendar file downloaded',
    calendarOpenGoogleImport: 'Open Google Calendar Import',
    calendarGoogleSteps:
      'In Google Calendar Settings → Import & export, select the downloaded .ics file, choose your destination calendar, and click Import.',
    calendarIcsSteps:
      'Double-click or open the downloaded .ics file to import all Panchangam entries into your calendar app.',
    calendarQuickAddToday: "Quick-add Today's Panchangam to Google Calendar",
    close: 'Close',
    maasamsCount: '12 Maasams',
    daysCount: 'Days',
    jumpToMaasam: 'Jump to Maasam',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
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
    calculatedFor: 'Calculated for',
    maasamBadge: 'Maasam',
    todayBadge: 'Today',
  },
  ta: {
    title: 'ஸம்வத்ஸர பஞ்சாங்கம்',
    samvatsaramLabel: 'ஸம்வத்ஸரம்',
    currentSamvatsaram: 'நடப்பு ஸம்வத்ஸரம்',
    exportPdf: 'PDF பதிவிறக்கம்',
    exportingPdf: 'PDF உருவாகிறது...',
    exportPdfTitle: 'முழு ஸம்வத்ஸர பஞ்சாங்கத்தை PDF ஆக பதிவிறக்கவும் (மாதத்திற்கு 1 பக்கம்)',
    exportCalendar: 'காலெண்டர் ஏற்றுமதி',
    exportCalendarTitle: 'ஸம்வத்ஸர பஞ்சாங்கத்தை Google Calendar-க்கு ஏற்றுமதி செய் (.ics)',
    exportCalendarDisabledTitle:
      'நடப்பு அல்லது அடுத்த ஸம்வத்ஸரத்திற்கு மட்டுமே காலெண்டர் ஏற்றுமதி இயங்கும்',
    calendarModalTitle: 'ஸம்வத்ஸரத்தை காலெண்டருக்கு ஏற்றுமதி செய்',
    calendarTargetLabel: 'காலெண்டர் தேர்வு',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'இயல்புநிலை',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / பிற (.ics)',
    calendarScopeLabel: 'ஏற்றுமதி செய்யும் நாட்கள்',
    calendarScopeAll: 'முழு ஸம்வத்ஸரம் (அனைத்து நாட்கள்)',
    calendarScopeSpecials: 'விசேஷ தினங்கள் & பண்டிகைகள் மட்டும்',
    calendarExportBtnGoogle: 'Google Calendar-க்கு பதிவிறக்கு (.ics)',
    calendarExportBtnIcs: 'காலெண்டர் கோப்பு பதிவிறக்கு (.ics)',
    calendarExportedMsg: 'காலெண்டர் கோப்பு பதிவிறக்கப்பட்டது',
    calendarOpenGoogleImport: 'Google Calendar இறக்குமதியைத் திற',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & export-இல் பதிவிறக்கிய .ics கோப்பைத் தேர்ந்தெடுத்து உங்கள் காலெண்டரில் Import செய்யவும்.',
    calendarIcsSteps:
      'பதிவிறக்கிய .ics கோப்பைத் திறந்து உங்கள் காலெண்டர் செயலியில் இணைக்கவும்.',
    calendarQuickAddToday: 'இன்றைய பஞ்சாங்கத்தை மட்டும் Google Calendar-இல் சேர்',
    close: 'மூடு',
    maasamsCount: '12 மாதங்கள்',
    daysCount: 'நாட்கள்',
    jumpToMaasam: 'மாதத்திற்குச் செல்ல',
    expandAll: 'அனைத்தையும் விரி',
    collapseAll: 'அனைத்தையும் சுருக்கு',
    julianDate: 'தேதி',
    maasamDate: 'மாதம் / தேதி',
    nakshatramTithi: 'நக்ஷத்திரம் / திதி',
    vasaram: 'வாஸரம்',
    details:
      'நக்ஷத்திரம் & திதி நாழிகை, யோகம், கரணம், சூரிய & சந்திர ராசி, உதயம் & அஸ்தமனம், முகூர்த்தம் & காலம், விசேஷங்கள்',
    till: 'வரை',
    sunrise: 'உதயம்',
    sunset: 'அஸ்தமனம்',
    tithi: 'திதி',
    nakshatram: 'நக்ஷத்திரம்',
    yogam: 'யோகம்',
    karanam: 'கரணம்',
    suryaRashi: 'சூரிய ராசி',
    chandraRashi: 'சந்திர ராசி',
    calculatedFor: 'கணிக்கப்பட்ட இடம்',
    maasamBadge: 'மாதம்',
    todayBadge: 'இன்று',
  },
  sa: {
    title: 'संवत्सर-पञ्चाङ्गम्',
    samvatsaramLabel: 'संवत्सरः',
    currentSamvatsaram: 'वर्तमान-संवत्सरः',
    exportPdf: 'PDF निर्यातः',
    exportingPdf: 'PDF निर्मीयते...',
    exportPdfTitle: 'सम्पूर्णं संवत्सर-पञ्चाङ्गं PDF रूपेण प्राप्तुम् (प्रतिमासम् १ पृष्ठम्)',
    exportCalendar: 'दिनदर्शिका-निर्यातः',
    exportCalendarTitle: 'संवत्सर-पञ्चाङ्गं Google Calendar मध्ये निर्यातयतु (.ics)',
    exportCalendarDisabledTitle:
      'वर्तमान-अग्रिम-संवत्सरयोः कृते एव दिनदर्शिका-निर्यातः सक्रियः',
    calendarModalTitle: 'संवत्सर-दिनदर्शिका-निर्यातः',
    calendarTargetLabel: 'लक्ष्य-दिनदर्शिका',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'प्रमुखम्',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / अन्यत् (.ics)',
    calendarScopeLabel: 'निर्यात-दिनानि',
    calendarScopeAll: 'सम्पूर्ण-संवत्सरः (सर्वदिनानि)',
    calendarScopeSpecials: 'विशेषदिनानि उत्सवाश्च केवलम्',
    calendarExportBtnGoogle: 'Google Calendar कृते प्राप्तुम् (.ics)',
    calendarExportBtnIcs: 'दिनदर्शिका-सञ्चिका (.ics)',
    calendarExportedMsg: 'दिनदर्शिका-सञ्चिका प्राप्ता',
    calendarOpenGoogleImport: 'Google Calendar आयातपृष्ठं उद्घाटयतु',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & export मध्ये प्राप्तां .ics सञ्चिकां चित्वा Import नुदतु।',
    calendarIcsSteps:
      'प्राप्तां .ics सञ्चिकां उद्घाट्य स्वदिनदर्शिकायां योजयतु।',
    calendarQuickAddToday: 'अद्यतन-पञ्चाङ्गं Google Calendar मध्ये योजयतु',
    close: 'पिदधातु',
    maasamsCount: '१२ मासाः',
    daysCount: 'दिनानि',
    jumpToMaasam: 'मास-चयनम्',
    expandAll: 'सर्वं विस्तारयतु',
    collapseAll: 'सर्वं संकोचयतु',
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
    calculatedFor: 'गणनास्थानम्',
    maasamBadge: 'मासः',
    todayBadge: 'अद्य',
  },
  te: {
    title: 'సంవత్సర పంచాంగము',
    samvatsaramLabel: 'సంవత్సరము',
    currentSamvatsaram: 'ప్రస్తుత సంవత్సరము',
    exportPdf: 'PDF డౌన్‌లోడ్',
    exportingPdf: 'PDF తయారవుతోంది...',
    exportPdfTitle: 'పూర్తి సంవత్సర పంచాంగాన్ని PDFగా డౌన్‌లోడ్ చేయండి (మాసానికి 1 పేజీ)',
    exportCalendar: 'క్యాలెండర్ ఎగుమతి',
    exportCalendarTitle: 'సంవత్సర పంచాంగాన్ని Google Calendarకు ఎగుమతి చేయండి (.ics)',
    exportCalendarDisabledTitle:
      'ప్రస్తుత లేదా తదుపరి సంవత్సరానికి మాత్రమే క్యాలెండర్ ఎగుమతి అందుబాటులో ఉంటుంది',
    calendarModalTitle: 'సంవత్సరాన్ని క్యాలెండర్‌కు ఎగుమతి చేయండి',
    calendarTargetLabel: 'క్యాలెండర్ ఎంపిక',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'డిఫాల్ట్',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / ఇతర (.ics)',
    calendarScopeLabel: 'ఎగుమతి చేయాల్సిన రోజులు',
    calendarScopeAll: 'పూర్తి సంవత్సరం (అన్ని రోజులు)',
    calendarScopeSpecials: 'విశేష దినాలు & పండుగలు మాత్రమే',
    calendarExportBtnGoogle: 'Google Calendar కోసం డౌన్‌లోడ్ (.ics)',
    calendarExportBtnIcs: 'క్యాలెండర్ ఫైల్ డౌన్‌లోడ్ (.ics)',
    calendarExportedMsg: 'క్యాలెండర్ ఫైల్ డౌన్‌లోడ్ అయింది',
    calendarOpenGoogleImport: 'Google Calendar ఇంపోర్ట్ తెరవండి',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & exportలో డౌన్‌లోడ్ చేసిన .ics ఫైల్‌ను ఎంచుకుని Import క్లిక్ చేయండి.',
    calendarIcsSteps:
      'డౌన్‌లోడ్ చేసిన .ics ఫైల్‌ను తెరిచి మీ క్యాలెండర్ యాప్‌లో జోడించండి.',
    calendarQuickAddToday: 'నేటి పంచాంగాన్ని Google Calendarలో జోడించండి',
    close: 'మూసివేయి',
    maasamsCount: '12 మాసాలు',
    daysCount: 'రోజులు',
    jumpToMaasam: 'మాసానికి వెళ్ళండి',
    expandAll: 'అన్నీ విస్తరించు',
    collapseAll: 'అన్నీ కుదించు',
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
    calculatedFor: 'గణించిన ప్రదేశం',
    maasamBadge: 'మాసము',
    todayBadge: 'నేడు',
  },
  kn: {
    title: 'ಸಂವತ್ಸರ ಪಂಚಾಂಗ',
    samvatsaramLabel: 'ಸಂವತ್ಸರ',
    currentSamvatsaram: 'ಪ್ರಸ್ತುತ ಸಂವತ್ಸರ',
    exportPdf: 'PDF ಡೌನ್‌ಲೋಡ್',
    exportingPdf: 'PDF ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    exportPdfTitle: 'ಪೂರ್ಣ ಸಂವತ್ಸರ ಪಂಚಾಂಗವನ್ನು PDF ಆಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ (ಮಾಸಕ್ಕೆ 1 ಪುಟ)',
    exportCalendar: 'ಕ್ಯಾಲೆಂಡರ್ ರಫ್ತು',
    exportCalendarTitle: 'ಸಂವತ್ಸರ ಪಂಚಾಂಗವನ್ನು Google Calendarಗೆ ರಫ್ತು ಮಾಡಿ (.ics)',
    exportCalendarDisabledTitle:
      'ಪ್ರಸ್ತುತ ಅಥವಾ ಮುಂದಿನ ಸಂವತ್ಸರಕ್ಕೆ ಮಾತ್ರ ಕ್ಯಾಲೆಂಡರ್ ರಫ್ತು ಲಭ್ಯವಿದೆ',
    calendarModalTitle: 'ಸಂವತ್ಸರವನ್ನು ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ರಫ್ತು ಮಾಡಿ',
    calendarTargetLabel: 'ಕ್ಯಾಲೆಂಡರ್ ಆಯ್ಕೆ',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'ಡೀಫಾಲ್ಟ್',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / ಇತರೆ (.ics)',
    calendarScopeLabel: 'ರಫ್ತು ಮಾಡುವ ದಿನಗಳು',
    calendarScopeAll: 'ಪೂರ್ಣ ಸಂವತ್ಸರ (ಎಲ್ಲಾ ದಿನಗಳು)',
    calendarScopeSpecials: 'ವಿಶೇಷ ದಿನಗಳು & ಹಬ್ಬಗಳು ಮಾತ್ರ',
    calendarExportBtnGoogle: 'Google Calendarಗಾಗಿ ಡೌನ್‌ಲೋಡ್ (.ics)',
    calendarExportBtnIcs: 'ಕ್ಯಾಲೆಂಡರ್ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ (.ics)',
    calendarExportedMsg: 'ಕ್ಯಾಲೆಂಡರ್ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ',
    calendarOpenGoogleImport: 'Google Calendar ಆಮದು ತೆರೆಯಿರಿ',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & exportನಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ .ics ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ Import ಕ್ಲಿಕ್ ಮಾಡಿ.',
    calendarIcsSteps:
      'ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ .ics ಫೈಲ್ ತೆರೆದು ನಿಮ್ಮ ಕ್ಯಾಲೆಂಡರ್ ಆ್ಯಪ್‌ಗೆ ಸೇರಿಸಿ.',
    calendarQuickAddToday: 'ಇಂದಿನ ಪಂಚಾಂಗವನ್ನು Google Calendarಗೆ ಸೇರಿಸಿ',
    close: 'ಮುಚ್ಚಿ',
    maasamsCount: '12 ಮಾಸಗಳು',
    daysCount: 'ದಿನಗಳು',
    jumpToMaasam: 'ಮಾಸಕ್ಕೆ ಹೋಗಿ',
    expandAll: 'ಎಲ್ಲಾ ವಿಸ್ತರಿಸಿ',
    collapseAll: 'ಎಲ್ಲಾ ಕುಗ್ಗಿಸಿ',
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
    calculatedFor: 'ಲೆಕ್ಕಹಾಕಿದ ಸ್ಥಳ',
    maasamBadge: 'ಮಾಸ',
    todayBadge: 'ಇಂದು',
  },
  ml: {
    title: 'സംവത്സര പഞ്ചാംഗം',
    samvatsaramLabel: 'സംവത്സരം',
    currentSamvatsaram: 'നിലവിലെ സംവത്സരം',
    exportPdf: 'PDF ഡൗൺലോഡ്',
    exportingPdf: 'PDF തയ്യാറാക്കുന്നു...',
    exportPdfTitle: 'മുഴുവൻ സംവത്സര പഞ്ചാംഗവും PDF ആയി ഡൗൺലോഡ് ചെയ്യുക (മാസത്തിന് 1 പേജ്)',
    exportCalendar: 'കലണ്ടർ എക്സ്പോർട്ട്',
    exportCalendarTitle: 'സംവത്സര പഞ്ചാംഗം Google Calendar-ലേക്ക് എക്സ്പോർട്ട് ചെയ്യുക (.ics)',
    exportCalendarDisabledTitle:
      'നിലവിലെ അല്ലെങ്കിൽ അടുത്ത സംവത്സരത്തിന് മാത്രമേ കലണ്ടർ എക്സ്പോർട്ട് ലഭ്യമാകൂ',
    calendarModalTitle: 'സംവത്സരം കലണ്ടറിലേക്ക് എക്സ്പോർട്ട് ചെയ്യുക',
    calendarTargetLabel: 'കലണ്ടർ തിരഞ്ഞെടുക്കുക',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'ഡിഫോൾട്ട്',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / മറ്റുള്ളവ (.ics)',
    calendarScopeLabel: 'ഉൾപ്പെടുത്തേണ്ട ദിവസങ്ങൾ',
    calendarScopeAll: 'മുഴുവൻ സംവത്സരം (എല്ലാ ദിവസങ്ങളും)',
    calendarScopeSpecials: 'വിശേഷ ദിവസങ്ങളും ഉത്സവങ്ങളും മാത്രം',
    calendarExportBtnGoogle: 'Google Calendar-നായി ഡൗൺലോഡ് (.ics)',
    calendarExportBtnIcs: 'കലണ്ടർ ഫയൽ ഡൗൺലോഡ് (.ics)',
    calendarExportedMsg: 'കലണ്ടർ ഫയൽ ഡൗൺലോഡ് ചെയ്തു',
    calendarOpenGoogleImport: 'Google Calendar ഇംപോർട്ട് തുറക്കുക',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & export-ൽ ഡൗൺലോഡ് ചെയ്ത .ics ഫയൽ തിരഞ്ഞെടുത്ത് Import ക്ലിക്ക് ചെയ്യുക.',
    calendarIcsSteps:
      'ഡൗൺലോഡ് ചെയ്ത .ics ഫയൽ തുറന്ന് നിങ്ങളുടെ കലണ്ടർ ആപ്പിൽ ചേർക്കുക.',
    calendarQuickAddToday: 'ഇന്നത്തെ പഞ്ചാംഗം Google Calendar-ൽ ചേർക്കുക',
    close: 'അടയ്ക്കുക',
    maasamsCount: '12 മാസങ്ങൾ',
    daysCount: 'ദിവസങ്ങൾ',
    jumpToMaasam: 'മാസത്തിലേക്ക് പോകുക',
    expandAll: 'എല്ലാം വികസിപ്പിക്കുക',
    collapseAll: 'എല്ലാം ചുരുക്കുക',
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
    calculatedFor: 'കണക്കാക്കിയ സ്ഥലം',
    maasamBadge: 'മാസം',
    todayBadge: 'ഇന്ന്',
  },
  mr: {
    title: 'संवत्सर पंचांग',
    samvatsaramLabel: 'संवत्सर',
    currentSamvatsaram: 'चालू संवत्सर',
    exportPdf: 'PDF डाउनलोड',
    exportingPdf: 'PDF तयार होत आहे...',
    exportPdfTitle: 'संपूर्ण संवत्सर पंचांग PDF म्हणून डाउनलोड करा (प्रत्येक मासासाठी १ पृष्ठ)',
    exportCalendar: 'कॅलेंडर निर्यात',
    exportCalendarTitle: 'संवत्सर पंचांग Google Calendar वर निर्यात करा (.ics)',
    exportCalendarDisabledTitle:
      'कॅलेंडर निर्यात फक्त चालू किंवा पुढील संवत्सरासाठी उपलब्ध आहे',
    calendarModalTitle: 'संवत्सर कॅलेंडरवर निर्यात करा',
    calendarTargetLabel: 'कॅलेंडर निवडा',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'डिफॉल्ट',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / इतर (.ics)',
    calendarScopeLabel: 'निर्यात करायचे दिवस',
    calendarScopeAll: 'संपूर्ण संवत्सर (सर्व दिवस)',
    calendarScopeSpecials: 'फक्त विशेष दिवस आणि सण',
    calendarExportBtnGoogle: 'Google Calendar साठी डाउनलोड (.ics)',
    calendarExportBtnIcs: 'कॅलेंडर फाइल डाउनलोड (.ics)',
    calendarExportedMsg: 'कॅलेंडर फाइल डाउनलोड झाली',
    calendarOpenGoogleImport: 'Google Calendar इंपोर्ट उघडा',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & export मध्ये डाउनलोड केलेली .ics फाइल निवडून Import वर क्लिक करा.',
    calendarIcsSteps:
      'डाउनलोड केलेली .ics फाइल उघडून तुमच्या कॅलेंडर ॲपमध्ये जोडा.',
    calendarQuickAddToday: 'आजचे पंचांग Google Calendar मध्ये जोडा',
    close: 'बंद करा',
    maasamsCount: '१२ मास',
    daysCount: 'दिवस',
    jumpToMaasam: 'मासावर जा',
    expandAll: 'सर्व उघडा',
    collapseAll: 'सर्व बंद करा',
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
    calculatedFor: 'गणना स्थान',
    maasamBadge: 'मास',
    todayBadge: 'आज',
  },
  bn: {
    title: 'সংবৎসর পঞ্জিকা',
    samvatsaramLabel: 'সংবৎসর',
    currentSamvatsaram: 'বর্তমান সংবৎসর',
    exportPdf: 'PDF ডাউনলোড',
    exportingPdf: 'PDF তৈরি হচ্ছে...',
    exportPdfTitle: 'সম্পূর্ণ সংবৎসর পঞ্জিকা PDF হিসেবে ডাউনলোড করুন (প্রতি মাসের জন্য ১ পৃষ্ঠা)',
    exportCalendar: 'ক্যালেন্ডার এক্সপোর্ট',
    exportCalendarTitle: 'সংবৎসর পঞ্জিকা Google Calendar-এ এক্সপোর্ট করুন (.ics)',
    exportCalendarDisabledTitle:
      'ক্যালেন্ডার এক্সপোর্ট কেবল বর্তমান বা পরবর্তী সংবৎসরের জন্য সক্রিয়',
    calendarModalTitle: 'সংবৎসর ক্যালেন্ডারে এক্সপোর্ট করুন',
    calendarTargetLabel: 'ক্যালেন্ডার নির্বাচন',
    calendarGoogle: 'Google Calendar',
    calendarGoogleDefault: 'ডিফল্ট',
    calendarApple: 'Apple Calendar',
    calendarOutlook: 'Outlook / অন্যান্য (.ics)',
    calendarScopeLabel: 'এক্সপোর্ট করার দিন',
    calendarScopeAll: 'সম্পূর্ণ সংবৎসর (সব দিন)',
    calendarScopeSpecials: 'শুধুমাত্র বিশেষ দিন ও উৎসব',
    calendarExportBtnGoogle: 'Google Calendar-এর জন্য ডাউনলোড (.ics)',
    calendarExportBtnIcs: 'ক্যালেন্ডার ফাইল ডাউনলোড (.ics)',
    calendarExportedMsg: 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে',
    calendarOpenGoogleImport: 'Google Calendar ইমপোর্ট খুলুন',
    calendarGoogleSteps:
      'Google Calendar Settings → Import & export-এ ডাউনলোড করা .ics ফাইলটি নির্বাচন করে Import ক্লিক করুন।',
    calendarIcsSteps:
      'ডাউনলোড করা .ics ফাইলটি খুলে আপনার ক্যালেন্ডার অ্যাপে যুক্ত করুন।',
    calendarQuickAddToday: 'আজকের পঞ্জিকা Google Calendar-এ যুক্ত করুন',
    close: 'বন্ধ করুন',
    maasamsCount: '১২ মাস',
    daysCount: 'দিন',
    jumpToMaasam: 'মাসে যান',
    expandAll: 'সব খুলুন',
    collapseAll: 'সব বন্ধ করুন',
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
    calculatedFor: 'গণনাস্থল',
    maasamBadge: 'মাস',
    todayBadge: 'আজ',
  },
};

export const SamvatsaraPanchangamView: React.FC<SamvatsaraPanchangamViewProps> = ({
  currentLocation,
  selectedDate,
  onChangeDate,
  onSelectDay,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const labels = VIEW_LABELS[language] || VIEW_LABELS.en;
  const localizedLocation = getLocalizedLocationName(currentLocation, language);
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
      buildMultiYearSpecialsEntryMap(
        [dataset.startYear, dataset.endYear],
        currentLocation,
        language
      ),
    [dataset.startYear, dataset.endYear, currentLocation, language, shraddhamRev]
  );

  const currentSamvatsaraStartYear = useMemo(
    () =>
      getSamvatsaraStartYearForDate(
        new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        currentLocation
      ),
    [today.getFullYear(), today.getMonth(), today.getDate(), currentLocation]
  );

  const isCalendarExportAllowed =
    samvatsaraStartYear === currentSamvatsaraStartYear ||
    samvatsaraStartYear === currentSamvatsaraStartYear + 1;

  const specialDaysCount = useMemo(
    () => countSamvatsaraSpecialDays(dataset, language, specialsByDate),
    [dataset, language, specialsByDate]
  );

  const todayRow = useMemo(() => {
    for (const maasam of dataset.maasams) {
      for (const row of maasam.rows) {
        if (
          row.dateObj.getFullYear() === today.getFullYear() &&
          row.dateObj.getMonth() === today.getMonth() &&
          row.dayNum === today.getDate()
        ) {
          return row;
        }
      }
    }
    return null;
  }, [dataset, today.getFullYear(), today.getMonth(), today.getDate()]);

  const [collapsedMaasams, setCollapsedMaasams] = useState<Record<number, boolean>>({});
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState<boolean>(false);
  const [calendarTarget, setCalendarTarget] = useState<CalendarExportTarget>('google');
  const [calendarScope, setCalendarScope] = useState<CalendarExportScope>('all');
  const [exportedCalendarResult, setExportedCalendarResult] = useState<{
    fileName: string;
    eventCount: number;
    target: CalendarExportTarget;
  } | null>(null);

  useEffect(() => {
    if (!isCalendarExportAllowed && isCalendarModalOpen) {
      setIsCalendarModalOpen(false);
    }
    setExportedCalendarResult(null);
  }, [samvatsaraStartYear, isCalendarExportAllowed, isCalendarModalOpen]);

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

  const handleOpenCalendarModal = () => {
    if (!isCalendarExportAllowed) return;
    setCalendarTarget('google');
    setExportedCalendarResult(null);
    setIsCalendarModalOpen(true);
  };

  const handleRunCalendarExport = () => {
    if (!isCalendarExportAllowed) return;
    const result = downloadSamvatsaraIcs(
      dataset,
      currentLocation,
      language,
      specialsByDate,
      calendarScope
    );
    setExportedCalendarResult({
      fileName: result.fileName,
      eventCount: result.eventCount,
      target: calendarTarget,
    });
  };

  const googleQuickAddTodayUrl = useMemo(() => {
    if (!todayRow) return null;
    return buildGoogleCalendarSingleDayUrl(
      dataset,
      todayRow,
      currentLocation,
      language,
      specialsByDate
    );
  }, [dataset, todayRow, currentLocation, language, specialsByDate]);

  const yearOptions = getYearOptions(samvatsaraStartYear);
  const localizedSamvatsaraName = getLocalizedSamvatsara(
    dataset.samvatsaraIndex,
    language
  );
  const samvatsaraDisplayTitle = isEn
    ? `${dataset.samvatsaraSanskrit} Samvatsaram`
    : `${localizedSamvatsaraName} ${labels.samvatsaramLabel}`;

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
            title={labels.samvatsaramLabel}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetCurrentSamvatsaram}
            className="px-3 py-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors cursor-pointer flex items-center gap-1.5"
            title={labels.currentSamvatsaram}
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D97757]" />
            <span>{labels.currentSamvatsaram}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSamvatsaraYear(samvatsaraStartYear + 1)}
            className="p-1.5 rounded-lg border border-[#DDD5C9] hover:bg-[#F7F3EE] text-[#5C554E] hover:text-[#C15F3D] transition-colors cursor-pointer"
            title={labels.samvatsaramLabel}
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
              title={labels.samvatsaramLabel}
            >
              {yearOptions.map((yr) => {
                const sInfo = getSamvatsaraForDate(yr, 5, 1);
                const locName = getLocalizedSamvatsara(sInfo.index, language);
                return (
                  <option key={yr} value={yr}>
                    {isEn
                      ? `${sInfo.nameSanskrit} (${yr}–${yr + 1})`
                      : `${locName} (${yr}–${yr + 1})`}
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
            onClick={handleOpenCalendarModal}
            disabled={!isCalendarExportAllowed}
            title={
              isCalendarExportAllowed
                ? labels.exportCalendarTitle
                : labels.exportCalendarDisabledTitle
            }
            aria-label={
              isCalendarExportAllowed
                ? labels.exportCalendarTitle
                : labels.exportCalendarDisabledTitle
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2C6E49] bg-[#2C6E49] hover:bg-[#22573A] disabled:bg-[#D8D1C7] disabled:border-[#CFC7BC] disabled:text-[#7D746B] disabled:cursor-not-allowed text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4 shrink-0" />
            <span>{labels.exportCalendar}</span>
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
            {labels.calculatedFor}{' '}
            <span className="font-semibold text-[#2C2723]">{localizedLocation}</span>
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
              <span className="font-semibold text-[#2C2723]">{localizedLocation}</span>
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
                  <span className="font-semibold">{isEn ? m.nameSanskrit : localMaasam}</span>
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
              maasam.rows.map((r) =>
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
              maasam.rows.map((r) =>
                isEn
                  ? r.panchangam.rithu.nameSanskrit
                  : getLocalizedRithu(r.panchangam.rithu.nameSanskrit, language)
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
                    {labels.maasamBadge} {maasam.maasamNumber}/12
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#2C2723]">
                    {isEn ? maasam.nameSanskrit : maasamLocal}
                  </h3>
                  <span className="text-xs font-mono text-[#70675E]">
                    {maasam.firstDateStr} – {maasam.lastDateStr} ({maasam.rows.length}{' '}
                    {labels.daysCount})
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-[#5C5248] ml-auto">
                  <span className="hidden sm:inline">
                    <strong>{GLOBAL_UI_LABELS.ayanam[language]}:</strong> {distinctAyanams}
                  </span>
                  <span className="hidden lg:inline">
                    <strong>{GLOBAL_UI_LABELS.rithu[language]}:</strong> {distinctRithus}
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
                    {maasam.rows.map(
                      ({ dateObj, dayNum, mmdd, mmddyyyy, dayOfWeek, panchangam }, idx) => {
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

                        const vasaraDisplay = getTransliteratedSanskritVasara(dayOfWeek, language);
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
                            key={mmddyyyy}
                            onClick={() => onSelectDay(dateObj)}
                            className={`cursor-pointer transition-colors text-xs ${dayBlockTone}`}
                            title={`${MUHURTHAM_TERMS.sankalpam.translations[language]} — ${mmddyyyy}`}
                          >
                            {/* Sub-row 1: Julian Date (rowSpan=2) | Maasam Date | Nakshathiram / Tithi | Vasaram */}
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
                                    {labels.todayBadge}
                                  </span>
                                )}
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                                <span className="font-semibold text-[#1F1B18] block">
                                  {isEn
                                    ? `${panchangam.solarMonth.nameSanskrit} ${panchangam.solarMonth.dayOfMonth}`
                                    : `${maasamLocal} ${panchangam.solarMonth.dayOfMonth}`}
                                </span>
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-r border-b border-dashed border-[#ECE4D8] align-top">
                                <span className="font-semibold text-[#1F1B18] block leading-snug">
                                  {nakName}
                                </span>
                                <span className="text-[11px] font-medium text-[#5C5248] block leading-snug mt-0.5">
                                  {tithiName}
                                </span>
                              </td>

                              <td className="pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 px-1.5 sm:px-3 border-b border-dashed border-[#ECE4D8] align-top">
                                <span
                                  className={`font-semibold block ${
                                    isSunday ? 'text-[#991B1B]' : 'text-[#1F1B18]'
                                  }`}
                                >
                                  {vasaraDisplay}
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
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.nakshatram}:
                                  </span>{' '}
                                  {nakNa} ({labels.till}{' '}
                                  {formatLocalizedClockTime(panchangam.nakshatra.endTime, language)}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.tithi}:
                                  </span>{' '}
                                  {tithiNa} ({labels.till}{' '}
                                  {formatLocalizedClockTime(panchangam.tithi.endTime, language)}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.yogam}:
                                  </span>{' '}
                                  {yogaName} ({yogaNa}, {labels.till}{' '}
                                  {formatLocalizedClockTime(panchangam.yoga.endTime, language)}),{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.karanam}:
                                  </span>{' '}
                                  {karanaName} ({karanaNa}, {labels.till}{' '}
                                  {formatLocalizedClockTime(panchangam.karana.endTime, language)}),{' '}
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
                                  {formatLocalizedClockTime(panchangam.times.sunrise, language)},{' '}
                                  <span className="font-semibold text-[#8B3216]">
                                    {labels.sunset}:
                                  </span>{' '}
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
                      }
                    )}
                  </table>
                </div>
              )}
            </section>
          );
        })}
      </div>
      {/* Export to Calendar Modal (defaults to Google Calendar) */}
      {isCalendarModalOpen && isCalendarExportAllowed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4"
          onClick={() => setIsCalendarModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="samvatsara-calendar-export-title"
        >
          <div
            className="w-full max-w-md rounded-xl bg-white border border-[#E2D6C8] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-linear-to-r from-[#FAF3ED] via-[#FDFBF8] to-[#FAF3ED] px-4 py-3 border-b border-[#E8DFD3] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarPlus className="w-4 h-4 text-[#2C6E49] shrink-0" />
                <div className="min-w-0">
                  <h3
                    id="samvatsara-calendar-export-title"
                    className="text-sm font-bold text-[#2C2723] truncate"
                  >
                    {labels.calendarModalTitle}
                  </h3>
                  <p className="text-[11px] text-[#70675E] truncate">
                    {samvatsaraDisplayTitle} ({dataset.startYear}–{dataset.endYear}) •{' '}
                    {localizedLocation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCalendarModalOpen(false)}
                className="p-1 rounded-md text-[#70675E] hover:text-[#2C2723] hover:bg-[#EFE7DC] transition-colors cursor-pointer"
                aria-label={labels.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-4">
              {/* Target Calendar Selector (defaults to Google Calendar) */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5248] block mb-2">
                  {labels.calendarTargetLabel}
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {(
                    [
                      {
                        id: 'google' as CalendarExportTarget,
                        label: labels.calendarGoogle,
                        badge: labels.calendarGoogleDefault,
                      },
                      {
                        id: 'apple' as CalendarExportTarget,
                        label: labels.calendarApple,
                        badge: '.ics',
                      },
                      {
                        id: 'outlook' as CalendarExportTarget,
                        label: labels.calendarOutlook,
                        badge: '.ics',
                      },
                    ]
                  ).map((opt) => {
                    const selected = calendarTarget === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCalendarTarget(opt.id);
                          setExportedCalendarResult(null);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF8F1] border-[#2C6E49] text-[#14532D]'
                            : 'bg-white border-[#DDD5C9] text-[#2C2723] hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                              selected
                                ? 'border-[#2C6E49] bg-[#2C6E49]'
                                : 'border-[#B8AEA2] bg-white'
                            }`}
                          >
                            {selected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </span>
                          <span>{opt.label}</span>
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            opt.id === 'google'
                              ? 'bg-[#D4EEDC] text-[#1B5E20]'
                              : 'bg-[#F3EEE6] text-[#70675E]'
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scope Selector */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5248] block mb-2">
                  {labels.calendarScopeLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCalendarScope('all');
                      setExportedCalendarResult(null);
                    }}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      calendarScope === 'all'
                        ? 'bg-[#FFF5EC] border-[#C15F3D] text-[#8B3216]'
                        : 'bg-white border-[#DDD5C9] text-[#2C2723] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <span className="text-xs font-semibold block">
                      {labels.calendarScopeAll}
                    </span>
                    <span className="text-[11px] text-[#70675E] block mt-0.5">
                      {dataset.totalDays} {labels.daysCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCalendarScope('specials');
                      setExportedCalendarResult(null);
                    }}
                    className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      calendarScope === 'specials'
                        ? 'bg-[#FFF5EC] border-[#C15F3D] text-[#8B3216]'
                        : 'bg-white border-[#DDD5C9] text-[#2C2723] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    <span className="text-xs font-semibold block">
                      {labels.calendarScopeSpecials}
                    </span>
                    <span className="text-[11px] text-[#70675E] block mt-0.5">
                      {specialDaysCount} {labels.daysCount}
                    </span>
                  </button>
                </div>
              </div>

              {/* Primary Export Action */}
              <div className="pt-1 space-y-2.5">
                <button
                  type="button"
                  onClick={handleRunCalendarExport}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2C6E49] hover:bg-[#22573A] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" />
                  <span>
                    {calendarTarget === 'google'
                      ? labels.calendarExportBtnGoogle
                      : labels.calendarExportBtnIcs}
                  </span>
                </button>

                {/* Post-export confirmation & Google Calendar import handoff */}
                {exportedCalendarResult && (
                  <div className="rounded-lg border border-[#A7D7B8] bg-[#EFF8F1] p-3 space-y-2 text-xs text-[#14532D]">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1B5E20] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-bold">
                          {labels.calendarExportedMsg} ({exportedCalendarResult.eventCount}{' '}
                          {labels.daysCount})
                        </p>
                        <p className="text-[11px] font-mono text-[#2C5E3B] break-all mt-0.5">
                          {exportedCalendarResult.fileName}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#224B2E]">
                      {exportedCalendarResult.target === 'google'
                        ? labels.calendarGoogleSteps
                        : labels.calendarIcsSteps}
                    </p>
                    {exportedCalendarResult.target === 'google' && (
                      <a
                        href={GOOGLE_CALENDAR_IMPORT_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1B5E20] hover:bg-[#144718] text-white text-xs font-semibold transition-colors"
                      >
                        <span>{labels.calendarOpenGoogleImport}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                )}

                {/* Direct Google Calendar Import + Today Quick-Add helper links */}
                {calendarTarget === 'google' && !exportedCalendarResult && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#5C5248]">
                    <a
                      href={GOOGLE_CALENDAR_IMPORT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#2C6E49] hover:underline"
                    >
                      <span>{labels.calendarOpenGoogleImport}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {googleQuickAddTodayUrl && (
                      <a
                        href={googleQuickAddTodayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#C15F3D] hover:underline"
                      >
                        <span>{labels.calendarQuickAddToday}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
