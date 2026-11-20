import { SupportedLanguage } from '../context/LanguageContext';
import { SAMVATSARAS, NAKSHATRAS, SOLAR_MONTHS } from './panchangamData';
import { HoraPlanet, HoraNature, LocationPreset } from '../types/panchangam';

export interface LocalizedNavTab {
  id: string;
  label: string; // English
  shortLabel?: string; // Short label for mobile portrait
  translations: Record<SupportedLanguage, string>;
  shortTranslations?: Partial<Record<SupportedLanguage, string>>;
}

// Subtitles on Title Bar: "Sri Vaishnava Panchangam <subtitle>"
export const TITLE_BAR_SUBTITLES: Record<SupportedLanguage, string> = {
  ta: 'ஸ்ரீ வைஷ்ணவ வாக்கிய / திருக்கணித பஞ்சாங்கம்',
  en: 'Sauramana Solar Almanac & Daily Ephemeris',
  sa: 'श्रीवैष्णव-पञ्चाङ्गम् (वाक्य / दृग्गणित)',
  te: 'శ్రీ వైష్ణవ పంచాంగము (వాక్య / దృగ్గణిత)',
  kn: 'ಶ್ರೀ ವೈಷ್ಣವ ಪಂಚಾಂಗ (ವಾಕ್ಯ / ದೃಗ್ಗಣಿತ)',
  ml: 'ശ്രീ വൈഷ്ണവ പഞ്ചാംഗം (വാക്യ / ദൃഗ്ഗണിത)',
  mr: 'श्री वैष्णव पंचांग (वाक्य / दृग्गणित)',
  bn: 'শ্রী বৈষ্ণব পঞ্জিকা (বাক্য / দৃকসিদ্ধান্ত)',
};

// 1. Today Snapshot (Default)
// 2. Daily Panchangam
// 3. Monthly Panchangam
// 4. Vaishnavite Festivals
// 5. SNDG Critical Dates
// 6. Tarabalam / Chandrabalam
// 7. Tarpanam Days
// 8. Samvatsara Panchangam
export const NAV_TABS: LocalizedNavTab[] = [
  {
    id: 'snapshot',
    label: 'Today Snapshot',
    shortLabel: 'Snapshot',
    translations: {
      ta: 'இன்றைய சுருக்கம்',
      en: 'Daily Overview',
      sa: 'अद्यतन-सङ्ग्रहः',
      te: 'నేటి సంగ్రహం',
      kn: 'ಇಂದಿನ ಸಾರಾಂಶ',
      ml: 'ഇന്നത്തെ സംഗ്രഹം',
      mr: 'आजचा सारांश',
      bn: 'আজকের সংক্ষেপ',
    },
    shortTranslations: {
      ta: 'சுருக்கம்',
      sa: 'सङ्ग्रहः',
      te: 'నేటిది',
      kn: 'ಇಂದು',
      ml: 'ഇന്ന്',
      mr: 'आज',
      bn: 'আজ',
    },
  },
  {
    id: 'daily',
    label: 'Daily Sankalpam',
    shortLabel: 'Sankalpam',
    translations: {
      ta: 'தினசரி ஸங்கல்பம்',
      en: 'Daily Sankalpam',
      sa: 'दैनिक-सङ्कल्पः',
      te: 'దినసరి సంకల్పము',
      kn: 'ದಿನದ ಸಂಕಲ್ಪ',
      ml: 'ദിന സങ്കല്പം',
      mr: 'दैनिक संकल्प',
      bn: 'দৈনিক সঙ্কল্প',
    },
    shortTranslations: {
      ta: 'ஸங்கல்பம்',
      sa: 'सङ्कल्पः',
      te: 'సంకల్పం',
      kn: 'ಸಂಕಲ್ಪ',
      ml: 'സങ്കല്പം',
      mr: 'संकल्प',
      bn: 'সঙ্কল্প',
    },
  },
  {
    id: 'panchangam-month',
    label: 'Monthly Panchangam',
    shortLabel: 'Monthly',
    translations: {
      ta: 'மாதப் பஞ்சாங்கம்',
      en: 'Panchangam Table',
      sa: 'मासिक-पञ्चाङ्गम्',
      te: 'మాస పంచాంగము',
      kn: 'ಮಾಸಿಕ ಪಂಚಾಂಗ',
      ml: 'മാസ പഞ്ചാംഗം',
      mr: 'मासिक पंचांग',
      bn: 'মাসিক পঞ্জিকা',
    },
    shortTranslations: {
      ta: 'மாதம்',
      sa: 'मासिकम्',
      te: 'మాసము',
      kn: 'ಮಾಸಿಕ',
      ml: 'മാസം',
      mr: 'मासिक',
      bn: 'মাসিক',
    },
  },
  {
    id: 'festivals',
    label: 'Festivals',
    translations: {
      ta: 'திருவிழா நாட்கள்',
      en: 'Festivals',
      sa: 'उत्सव-दिनानि',
      te: 'పండుగ దినములు',
      kn: 'ಹಬ್ಬದ ದಿನಗಳು',
      ml: 'ഉത്സവ ദിനങ്ങൾ',
      mr: 'सण व उत्सव',
      bn: 'উৎসবের দিনগুলি',
    },
  },
  {
    id: 'sndg',
    label: 'SNDG',
    translations: {
      ta: 'எஸ்.என்.டி.ஜி',
      en: 'SNDG',
      sa: 'एस.एन.डी.जी.',
      te: 'SNDG',
      kn: 'SNDG',
      ml: 'SNDG',
      mr: 'SNDG',
      bn: 'SNDG',
    },
  },
  {
    id: 'tarabalam',
    label: 'Tara/Chandrabalam',
    shortLabel: 'Tara / Chandra',
    translations: {
      ta: 'தாராபலம் / சந்திரபலம்',
      en: 'Tara/Chandrabalam',
      sa: 'ताराबलम् / चन्द्रबलम्',
      te: 'తారాబలము / చంద్రబలము',
      kn: 'ತಾರಾಬಲ / ಚಂದ್ರಬಲ',
      ml: 'താരാബലം / ചന്ദ്രബലം',
      mr: 'ताराबल / चंद्रबल',
      bn: 'তারাবল / চন্দ্রবল',
    },
  },
  {
    id: 'tarpanam',
    label: 'Tarpanam',
    translations: {
      ta: 'தர்ப்பண நாட்கள்',
      en: 'Tarpanam',
      sa: 'तर्पण-दिनानि',
      te: 'తర్పణ దినములు',
      kn: 'ತರ್ಪಣ ದಿನಗಳು',
      ml: 'തർപ്പണ ദിനങ്ങൾ',
      mr: 'तर्पण दिवस',
      bn: 'তর্পণ দিবস',
    },
  },
  {
    id: 'samvatsara',
    label: 'Samvatsara Panchangam',
    shortLabel: 'Samvatsara',
    translations: {
      ta: 'ஸம்வத்ஸர பஞ்சாங்கம்',
      en: 'Annual Almanac',
      sa: 'संवत्सर-पञ्चाङ्गम्',
      te: 'సంవత్సర పంచాంగము',
      kn: 'ಸಂವತ್ಸರ ಪಂಚಾಂಗ',
      ml: 'സംവത്സര പഞ്ചാംഗം',
      mr: 'संवत्सर पंचांग',
      bn: 'সংবৎসর পঞ্জিকা',
    },
    shortTranslations: {
      ta: 'ஸம்வத்ஸரம்',
      sa: 'संवत्सरम्',
      te: 'సంవత్సరం',
      kn: 'ಸಂವತ್ಸರ',
      ml: 'സംവത്സരം',
      mr: 'संवत्सर',
      bn: 'সংবৎসর',
    },
  },
];

// 27 Nakshatras (1-indexed, index 1 to 27)
export const NAKSHATRAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  1: { en: 'Ashwini', ta: 'அஸ்வினி', sa: 'अश्विनी', te: 'అశ్విని', kn: 'ಅಶ್ವಿನಿ', ml: 'അശ്വതി', mr: 'अश्विनी', bn: 'অশ্বিনী' },
  2: { en: 'Bharani', ta: 'பரணி', sa: 'भरणी', te: 'భరణి', kn: 'ಭರಣಿ', ml: 'ഭരണി', mr: 'भरणी', bn: 'ভরণী' },
  3: { en: 'Krittika', ta: 'கார்த்திகை', sa: 'कृत्तिका', te: 'కృత్తిక', kn: 'ಕೃತ್ತಿಕಾ', ml: 'കാർത്തിക', mr: 'कृत्तिका', bn: 'কৃত্তিকা' },
  4: { en: 'Rohini', ta: 'ரோகிணி', sa: 'रोहिणी', te: 'రోహిణి', kn: 'ರೋಹಿಣಿ', ml: 'രോഹിണി', mr: 'रोहिणी', bn: 'রোহিণী' },
  5: { en: 'Mrigashirsha', ta: 'மிருகசீரிஷம்', sa: 'मृगशिरा', te: 'మృగశిర', kn: 'ಮೃಗಶಿರಾ', ml: 'മകയിരം', mr: 'मृगशीर्ष', bn: 'মৃগশিরা' },
  6: { en: 'Ardra', ta: 'திருவாதிரை', sa: 'आर्द्रा', te: 'ఆరుద్ర', kn: 'ಆರಿದ್ರಾ', ml: 'തിരുവാതിര', mr: 'आर्द्रा', bn: 'আর্দ্রা' },
  7: { en: 'Punarvasu', ta: 'புனர்பூசம்', sa: 'पुनर्वसु', te: 'పునర్వసు', kn: 'ಪುನರ್ವಸು', ml: 'പുണർതം', mr: 'पुनर्वसु', bn: 'পুনর্বসু' },
  8: { en: 'Pushya', ta: 'பூசம்', sa: 'पुष्य', te: 'పుష్యమి', kn: 'ಪುಷ್ಯ', ml: 'പൂയം', mr: 'पुष्य', bn: 'পুষ্যা' },
  9: { en: 'Ashlesha', ta: 'ஆயில்யம்', sa: 'आश्लेषा', te: 'ఆశ్లేష', kn: 'ಆಶ್ಲೇಷಾ', ml: 'ആയില്യം', mr: 'आश्लेषा', bn: 'অশ্লেষা' },
  10: { en: 'Magha', ta: 'மகம்', sa: 'मघा', te: 'మఖ', kn: 'ಮಘಾ', ml: 'മകം', mr: 'मघा', bn: 'মঘা' },
  11: { en: 'Purva Phalguni', ta: 'பூரம்', sa: 'पूर्वाफाल्गुनी', te: 'పూర్వాఫల్గుణి', kn: 'ಪುರ್ವಾಫಲ್ಗುಣಿ', ml: 'പൂരം', mr: 'पूर्वा फाल्गुनी', bn: 'পূর্ব ফাল্গুনী' },
  12: { en: 'Uttara Phalguni', ta: 'உத்திரம்', sa: 'उत्तराफाल्गुनी', te: 'ఉత్తరాఫల్గుణి', kn: 'ಉತ್ತರಾಫಲ್ಗುಣಿ', ml: 'ഉത്രം', mr: 'उत्तरा फाल्गुनी', bn: 'উত্তর ফাল্গুনী' },
  13: { en: 'Hasta', ta: 'ஹஸ்தம்', sa: 'हस्त', te: 'హస్త', kn: 'ಹಸ್ತ', ml: 'അത്തം', mr: 'हस्त', bn: 'হস্তা' },
  14: { en: 'Chitra', ta: 'சித்திரை', sa: 'चित्रा', te: 'చిత్త', kn: 'ಚಿತ್ರಾ', ml: 'ചിത്തിര', mr: 'चित्रा', bn: 'চিত্রা' },
  15: { en: 'Swati', ta: 'சுவாதி', sa: 'स्वाती', te: 'స్వాతి', kn: 'ಸ್ವಾತಿ', ml: 'ചോതി', mr: 'स्वाती', bn: 'স্বাতী' },
  16: { en: 'Vishakha', ta: 'விசாகம்', sa: 'विशाखा', te: 'విశాఖ', kn: 'ವಿಶಾಖಾ', ml: 'വിശാഖം', mr: 'विशाखा', bn: 'বিশাখা' },
  17: { en: 'Anuradha', ta: 'அனுஷம்', sa: 'अनुराधा', te: 'అనూరాధ', kn: 'ಅನುರಾಧಾ', ml: 'അനിഴം', mr: 'अनुराधा', bn: 'অনুরাধা' },
  18: { en: 'Jyeshtha', ta: 'கேட்டை', sa: 'ज्येष्ठा', te: 'జ్యేష్ఠ', kn: 'ಜ್ಯೇಷ್ಠಾ', ml: 'തൃക്കേട്ട', mr: 'ज्येष्ठा', bn: 'জ্যেষ্ঠা' },
  19: { en: 'Mula', ta: 'மூலம்', sa: 'मूल', te: 'మూల', kn: 'ಮೂಲ', ml: 'മൂലം', mr: 'मूळ', bn: 'মূলা' },
  20: { en: 'Purva Ashadha', ta: 'பூராடம்', sa: 'पूर्वाषाढा', te: 'పూర్వాషాఢ', kn: 'ಪೂರ್ವಾಷಾಢ', ml: 'പൂരാടം', mr: 'पूर्वाषाढा', bn: 'পূর্বাষাঢ়া' },
  21: { en: 'Uttara Ashadha', ta: 'உத்திராடம்', sa: 'उत्तराषाढा', te: 'ఉత్తరాషాఢ', kn: 'ಉತ್ತರಾಷಾಢ', ml: 'ഉത്രാടം', mr: 'उत्तराषाढा', bn: 'উত্তরাষাঢ়া' },
  22: { en: 'Shravana', ta: 'திருவோணம்', sa: 'श्रवण', te: 'శ్రవణము', kn: 'ಶ್ರವಣ', ml: 'തിരുവോണം', mr: 'श्रवण', bn: 'শ্রবণা' },
  23: { en: 'Dhanishta', ta: 'அவிட்டம்', sa: 'धनिष्ठा', te: 'ధనిష్ఠ', kn: 'ಧನಿಷ್ಠಾ', ml: 'അവിട്ടം', mr: 'धनिष्ठा', bn: 'ধনিষ্ঠা' },
  24: { en: 'Sathayam (Shatabhisha)', ta: 'சதயம்', sa: 'शतभिषा', te: 'శతభిషము', kn: 'ಶತಭಿಷಾ', ml: 'ചതയം', mr: 'शततारका', bn: 'শতভিষা' },
  25: { en: 'Purva Bhadrapada', ta: 'பூரட்டாதி', sa: 'पूर्वाभाद्रपदा', te: 'పూర్వాభాద్ర', kn: 'ಪೂರ್ವಾಭಾದ್ರ', ml: 'പൂരുരുട്ടാതി', mr: 'पूर्वाभाद्रपदा', bn: 'পূর্বভাদ্রপদ' },
  26: { en: 'Uttara Bhadrapada', ta: 'உத்திரட்டாதி', sa: 'उत्तराभाद्रपदा', te: 'ఉత్తరాభాద్ర', kn: 'ಉತ್ತರಾಭಾದ್ರ', ml: 'ഉത്രട്ടാതി', mr: 'उत्तराभाद्रपदा', bn: 'উত্তরভাদ্রপদ' },
  27: { en: 'Revati', ta: 'ரேவதி', sa: 'रेवती', te: 'రేవతి', kn: 'ರೇವತಿ', ml: 'രേവതി', mr: 'रेवती', bn: 'রেবতী' },
};

// 12 Solar Months (0 = Chithirai / Mesha to 11 = Panguni / Meena)
export const SOLAR_MONTHS_LOCALIZED: Record<number, { name: Record<SupportedLanguage, string>; short: Record<SupportedLanguage, string> }> = {
  0: {
    name: { en: 'Chithirai (Mesha)', ta: 'சித்திரை', sa: 'मेष / चैत्र', te: 'మేషము / చిత్తైరై', kn: 'ಮೇಷ / ಚಿತ್ತಿರೈ', ml: 'മേടം', mr: 'मेष', bn: 'মেষ / চৈত্র' },
    short: { en: 'Chith', ta: 'சித்', sa: 'मेष', te: 'మేష', kn: 'ಮೇಷ', ml: 'മേടം', mr: 'मेष', bn: 'মেষ' },
  },
  1: {
    name: { en: 'Vaikasi (Rishabha)', ta: 'வைகாசி', sa: 'वृषभ / वैशाख', te: 'వృషభము / వైశాఖ', kn: 'ವೃಷಭ / ವೈಶಾಖ', ml: 'ഇടവം', mr: 'वृषभ', bn: 'বৃষ / বৈশাখ' },
    short: { en: 'Vaik', ta: 'வைகா', sa: 'वृष', te: 'వృష', kn: 'ವೃಷ', ml: 'ഇടവം', mr: 'वृष', bn: 'বৃষ' },
  },
  2: {
    name: { en: 'Aani (Mithuna)', ta: 'ஆனி', sa: 'मिथुन / ज्येष्ठ', te: 'మిథునము / జ్యేష్ఠ', kn: 'ಮಿಥುನ / ಜ್ಯೇಷ್ಠ', ml: 'മിഥുനം', mr: 'मिथुन', bn: 'মিথুন / জ্যৈষ্ঠ' },
    short: { en: 'Aani', ta: 'ஆனி', sa: 'मिथු', te: 'మిథు', kn: 'ಮಿಥು', ml: 'മിഥു', mr: 'मिथु', bn: 'মিথু' },
  },
  3: {
    name: { en: 'Aadi (Kataka)', ta: 'ஆடி', sa: 'कटक / आषाढ', te: 'కర్కాటకము / ఆషాఢ', kn: 'ಕಟಕ / ಆಷಾಢ', ml: 'കർക്കടകം', mr: 'कर्क', bn: 'কর্কট / আষাঢ়' },
    short: { en: 'Aadi', ta: 'ஆடி', sa: 'कर्क', te: 'కర్క', kn: 'ಕಟಕ', ml: 'കർക്ക', mr: 'कर्क', bn: 'কর্ক' },
  },
  4: {
    name: { en: 'Avani (Simha)', ta: 'ஆவணி', sa: 'सिंह / श्रावण', te: 'సింహము / శ్రావణ', kn: 'ಸಿಂಹ / ಶ್ರಾವಣ', ml: 'ചിങ്ങം', mr: 'सिंह', bn: 'সিংহ / শ্রাবণ' },
    short: { en: 'Avani', ta: 'ஆவ', sa: 'सिंह', te: 'సింహ', kn: 'ಸಿಂಹ', ml: 'ചിങ്ങം', mr: 'सिंह', bn: 'সিংহ' },
  },
  5: {
    name: { en: 'Purattasi (Kanya)', ta: 'புரட்டாசி', sa: 'कन्या / भाद्रपद', te: 'కన్య / భాద్రపదము', kn: 'ಕನ್ಯಾ / ಭಾದ್ರಪದ', ml: 'കന്നി', mr: 'कन्या', bn: 'কন্যা / ভাদ্র' },
    short: { en: 'Pura', ta: 'புர', sa: 'कन्या', te: 'కన్య', kn: 'ಕನ್ಯಾ', ml: 'കന്നി', mr: 'कन्या', bn: 'কন্যা' },
  },
  6: {
    name: { en: 'Aippasi (Tula)', ta: 'ஐப்பசி', sa: 'तुला / आश्विन', te: 'తులా / ఆశ్వయుజ', kn: 'ತುಲಾ / ಆಶ್ವಯುಜ', ml: 'തുലാം', mr: 'तूळ', bn: 'তুলা / আশ্বিন' },
    short: { en: 'Aip', ta: 'ஐப்', sa: 'तुला', te: 'తుల', kn: 'ತುಲಾ', ml: 'തുലാം', mr: 'तूळ', bn: 'তুলা' },
  },
  7: {
    name: { en: 'Karthigai (Vrischika)', ta: 'கார்த்திகை', sa: 'वृश्चिक / कार्तिक', te: 'వృశ్చికము / కార్తీక', kn: 'ವೃಶ್ಚಿಕ / ಕಾರ್ತಿಕ', ml: 'വൃശ്ചികം', mr: 'वृश्चिक', bn: 'বৃশ্চিক / কার্তিক' },
    short: { en: 'Karth', ta: 'கார்', sa: 'वृश्चಿ', te: 'వృశ్చి', kn: 'ವೃಶ್ಚ', ml: 'വൃശ്ചിക', mr: 'वृश्चिक', bn: 'বৃশ্চিক' },
  },
  8: {
    name: { en: 'Margazhi (Dhanus)', ta: 'மார்கழி', sa: 'धनु / मार्गशीर्ष', te: 'ధనుస్సు / మార్గశిర', kn: 'ಧನು / ಮಾರ್ಗಶಿರ', ml: 'ധനു', mr: 'धनु', bn: 'ধনু / অগ্রহায়ণ' },
    short: { en: 'Marg', ta: 'மார்', sa: 'धनु', te: 'ధను', kn: 'ಧನು', ml: 'ധനു', mr: 'धनु', bn: 'ধনু' },
  },
  9: {
    name: { en: 'Thai (Makara)', ta: 'தை', sa: 'मकर / पौष', te: 'మకరము / పుష్య', kn: 'ಮಕರ / ಪುಷ್ಯ', ml: 'മകരം', mr: 'मकर', bn: 'মকর / পৌষ' },
    short: { en: 'Thai', ta: 'தை', sa: 'मकर', te: 'మకర', kn: 'ಮಕರ', ml: 'മകരം', mr: 'मकर', bn: 'মকর' },
  },
  10: {
    name: { en: 'Maasi (Kumbha)', ta: 'மாசி', sa: 'कुम्भ / माघ', te: 'కుంభము / మాఘ', kn: 'ಕುಂಭ / ಮಾಘ', ml: 'കുംഭം', mr: 'कुंभ', bn: 'কুম্ভ / মাঘ' },
    short: { en: 'Maasi', ta: 'மாசி', sa: 'कुम्भ', te: 'కుంభ', kn: 'ಕುಂಭ', ml: 'കുംഭം', mr: 'कुंभ', bn: 'কুম্ভ' },
  },
  11: {
    name: { en: 'Panguni (Meena)', ta: 'பங்குனி', sa: 'मीन / फाल्गुन', te: 'మీనము / ఫాల్గుణ', kn: 'ಮೀನ / ಫಾಲ್ಗುಣ', ml: 'മീനം', mr: 'मीन', bn: 'মীন / ফাল্গুন' },
    short: { en: 'Pang', ta: 'பங்', sa: 'मीन', te: 'మీన', kn: 'ಮೀನ', ml: 'മീനം', mr: 'मीन', bn: 'মীন' },
  },
};

// 12 Rashis (0 to 11)
export const RASHIS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Mesha (Aries)', ta: 'மேஷம்', sa: 'मेष', te: 'మేషం', kn: 'ಮೇಷ', ml: 'മേടം', mr: 'मेष', bn: 'মেষ' },
  1: { en: 'Vrishabha (Taurus)', ta: 'ரிஷபம்', sa: 'वृषभ', te: 'వృషభం', kn: 'ವೃಷಭ', ml: 'ഇടവം', mr: 'वृषभ', bn: 'বৃষ' },
  2: { en: 'Mithuna (Gemini)', ta: 'மிதுனம்', sa: 'मिथुन', te: 'మిథునం', kn: 'ಮಿಥುನ', ml: 'മിഥുനം', mr: 'मिथुन', bn: 'মিথুন' },
  3: { en: 'Kataka (Cancer)', ta: 'கடகம்', sa: 'कर्क', te: 'కర్కాటకం', kn: 'ಕರ್ಕಾಟಕ', ml: 'കർക്കടകം', mr: 'कर्क', bn: 'কর্কট' },
  4: { en: 'Simha (Leo)', ta: 'சிம்மம்', sa: 'सिंह', te: 'సింహం', kn: 'ಸಿಂಹ', ml: 'ചിങ്ങം', mr: 'सिंह', bn: 'সিংহ' },
  5: { en: 'Kanya (Virgo)', ta: 'கன்னி', sa: 'कन्या', te: 'కన్య', kn: 'ಕನ್ಯಾ', ml: 'കന്നി', mr: 'कन्या', bn: 'কন্যা' },
  6: { en: 'Tula (Libra)', ta: 'துலாம்', sa: 'तुला', te: 'తుల', kn: 'ತುಲಾ', ml: 'തുലാം', mr: 'तूळ', bn: 'তুলা' },
  7: { en: 'Vrischika (Scorpio)', ta: 'விருச்சிகம்', sa: 'वृश्चिक', te: 'వృశ్చికం', kn: 'ವೃಶ್ಚಿಕ', ml: 'വൃശ്ചികം', mr: 'वृश्चिक', bn: 'বৃশ্চিক' },
  8: { en: 'Dhanus (Sagittarius)', ta: 'தனுசு', sa: 'धनु', te: 'ధనుస్సు', kn: 'ಧನು', ml: 'ധനു', mr: 'धनु', bn: 'ধনু' },
  9: { en: 'Makara (Capricorn)', ta: 'மகரம்', sa: 'मकर', te: 'మకరం', kn: 'ಮಕರ', ml: 'മകരം', mr: 'मकर', bn: 'মকর' },
  10: { en: 'Kumbha (Aquarius)', ta: 'கும்பம்', sa: 'कुम्भ', te: 'కుంభం', kn: 'ಕುಂಭ', ml: 'കുംഭം', mr: 'कुंभ', bn: 'কুম্ভ' },
  11: { en: 'Meena (Pisces)', ta: 'மீனம்', sa: 'मीन', te: 'మీనం', kn: 'ಮೀನ', ml: 'മീനം', mr: 'मीन', bn: 'মীন' },
};

// Days of the week (0 = Sunday to 6 = Saturday)
export const VARAS_LOCALIZED: Record<number, { full: Record<SupportedLanguage, string>; short: Record<SupportedLanguage, string> }> = {
  0: {
    full: { en: 'Sunday', ta: 'ஞாயிறு', sa: 'भानुवासरः', te: 'ఆదివారము', kn: 'ಭಾನುವಾರ', ml: 'ഞായർ', mr: 'रविवार', bn: 'রবিবার' },
    short: { en: 'Sun', ta: 'ஞாயி', sa: 'रवि', te: 'ఆది', kn: 'ಭಾನು', ml: 'ഞായർ', mr: 'रवि', bn: 'রবি' },
  },
  1: {
    full: { en: 'Monday', ta: 'திங்கள்', sa: 'सोमवासरः', te: 'సోమవారము', kn: 'ಸೋಮವಾರ', ml: 'തിങ്കൾ', mr: 'सोमवार', bn: 'সোমবার' },
    short: { en: 'Mon', ta: 'திங்', sa: 'सोम', te: 'సోమ', kn: 'ಸೋಮ', ml: 'തിങ്കൾ', mr: 'सोम', bn: 'সোম' },
  },
  2: {
    full: { en: 'Tuesday', ta: 'செவ்வாய்', sa: 'मङ्गलवासरः', te: 'మంగళవారము', kn: 'ಮಂಗಳವಾರ', ml: 'ചൊവ്വ', mr: 'मंगळवार', bn: 'মঙ্গলবার' },
    short: { en: 'Tue', ta: 'செவ்', sa: 'मङ्ग', te: 'మంగళ', kn: 'ಮಂಗಳ', ml: 'ചൊവ്വ', mr: 'मंगळ', bn: 'মঙ্গল' },
  },
  3: {
    full: { en: 'Wednesday', ta: 'புதன்', sa: 'बुधवासरः', te: 'బుధవారము', kn: 'ಬುಧವಾರ', ml: 'ബുധൻ', mr: 'बुधवार', bn: 'বুধবার' },
    short: { en: 'Wed', ta: 'புதன்', sa: 'बुध', te: 'బుధ', kn: 'ಬುಧ', ml: 'ബുധൻ', mr: 'बुध', bn: 'বুধ' },
  },
  4: {
    full: { en: 'Thursday', ta: 'வியாழன்', sa: 'गुरुवासरः', te: 'గురువారము', kn: 'ಗುರುವಾರ', ml: 'വ്യാഴം', mr: 'गुरुवार', bn: 'বৃহস্পতিবার' },
    short: { en: 'Thu', ta: 'வியா', sa: 'गुरु', te: 'గురు', kn: 'ಗುರು', ml: 'വ്യാഴം', mr: 'गुरु', bn: 'বৃহ' },
  },
  5: {
    full: { en: 'Friday', ta: 'வெள்ளி', sa: 'शुक्रवासरः', te: 'శుక్రవారము', kn: 'ಶುಕ್ರವಾರ', ml: 'വെള്ളി', mr: 'शुक्रवार', bn: 'শুক্রবার' },
    short: { en: 'Fri', ta: 'வெள்', sa: 'शुक्र', te: 'శుక్ర', kn: 'ಶುಕ್ರ', ml: 'വെള്ളി', mr: 'शुक्र', bn: 'শুক্র' },
  },
  6: {
    full: { en: 'Saturday', ta: 'சனி', sa: 'शनिवासरः', te: 'శనివారము', kn: 'ಶನಿವಾರ', ml: 'ശനി', mr: 'शनिवार', bn: 'শনিবার' },
    short: { en: 'Sat', ta: 'சனி', sa: 'शनि', te: 'శని', kn: 'ಶನಿ', ml: 'ശനി', mr: 'शनि', bn: 'শনি' },
  },
};

// 30 Tithis (0 to 14 = Shukla Pratipat to Purnima; 15 to 29 = Krishna Pratipat to Amavasya)
const TITHI_BASE = [
  'Pratipat', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi'
];

export const getLocalizedTithiName = (index: number, lang: SupportedLanguage): string => {
  const zeroBasedIndex = index - 1;
  const isShukla = zeroBasedIndex < 15;
  const tNum = zeroBasedIndex % 15;
  let baseName = '';
  if (tNum === 14) {
    baseName = isShukla ? 'Purnima' : 'Amavasya';
  } else {
    baseName = TITHI_BASE[tNum] || 'Pratipat';
  }

  const pakshaEn = isShukla ? 'Shukla Paksha' : 'Krishna Paksha';

  const tithiMaps: Record<string, Record<SupportedLanguage, string>> = {
    Pratipat: { en: 'Pratipat (1st)', ta: 'பிரதமை', sa: 'प्रतिपत्', te: 'పాడ్యమి', kn: 'ಪಾಡ್ಯ', ml: 'പ്രഥമ', mr: 'प्रतिपदा', bn: 'প্রতিপদ' },
    Dvitiya: { en: 'Dvitiya (2nd)', ta: 'துவிதியை', sa: 'द्वितीया', te: 'విదియ', kn: 'ಬಿದಿಗೆ', ml: 'ദ്വിതീയ', mr: 'द्वितीया', bn: 'দ্বিতীয়া' },
    Tritiya: { en: 'Tritiya (3rd)', ta: 'திருதியை', sa: 'तृतीया', te: 'తదియ', kn: 'ತದಿಗೆ', ml: 'തൃതീയ', mr: 'तृतीया', bn: 'তৃতীয়া' },
    Chaturthi: { en: 'Chaturthi (4th)', ta: 'சதுர்த்தி', sa: 'चतुर्थी', te: 'చవితి', kn: 'ಚೌತಿ', ml: 'ചതുർത്ഥി', mr: 'चतुर्थी', bn: 'চতুর্থী' },
    Panchami: { en: 'Panchami (5th)', ta: 'பஞ்சமி', sa: 'पञ्चमी', te: 'పంచమి', kn: 'ಪಂಚಮಿ', ml: 'പഞ്ചമി', mr: 'पंचमी', bn: 'পঞ্চমী' },
    Shashthi: { en: 'Shashthi (6th)', ta: 'சஷ்டி', sa: 'षष्ठी', te: 'షష్ఠి', kn: 'ಷಷ್ಠಿ', ml: 'ഷഷ്ഠി', mr: 'षष्ठी', bn: 'ষষ্ঠী' },
    Saptami: { en: 'Saptami (7th)', ta: 'சப்தமி', sa: 'सप्तमी', te: 'సప్తమి', kn: 'ಸಪ್ತಮಿ', ml: 'സപ്തമി', mr: 'सप्तमी', bn: 'সপ্তমী' },
    Ashtami: { en: 'Ashtami (8th)', ta: 'அஷ்டமி', sa: 'अष्टमी', te: 'అష్టమి', kn: 'ಅಷ್ಟಮಿ', ml: 'അഷ്ടമി', mr: 'अष्टमी', bn: 'অষ্টমী' },
    Navami: { en: 'Navami (9th)', ta: 'நவமி', sa: 'नवमी', te: 'నవమి', kn: 'ನವಮಿ', ml: 'നവമി', mr: 'नवमी', bn: 'নবমী' },
    Dashami: { en: 'Dashami (10th)', ta: 'தசமி', sa: 'दशमी', te: 'దశమి', kn: 'ದಶಮಿ', ml: 'ദശമി', mr: 'दशमी', bn: 'দশমী' },
    Ekadashi: { en: 'Ekadashi (11th)', ta: 'ஏகாதசி', sa: 'एकादशी', te: 'ఏకాదశి', kn: 'ಏಕಾದಶಿ', ml: 'ഏകാദശി', mr: 'एकादशी', bn: 'একাদশী' },
    Dvadashi: { en: 'Dvadashi (12th)', ta: 'துவாதசி', sa: 'द्वादशी', te: 'ద్వాదశి', kn: 'ದ್ವಾದಶಿ', ml: 'ദ്വാദശി', mr: 'द्वादशी', bn: 'দ্বাদশী' },
    Trayodashi: { en: 'Trayodashi (13th)', ta: 'திரயோதசி', sa: 'त्रयोदशी', te: 'త్రయోదశి', kn: 'ತ್ರಯೋದಶಿ', ml: 'ത്രയോദശി', mr: 'त्रयोदशी', bn: 'ত্রয়োদশী' },
    Chaturdashi: { en: 'Chaturdashi (14th)', ta: 'சதுர்தசி', sa: 'चतुर्दशी', te: 'చతుర్దశి', kn: 'ಚತುರ್ದಶಿ', ml: 'ചതുർദ്ദശി', mr: 'चतुर्दशी', bn: 'চতুর্দশী' },
    Purnima: { en: 'Purnima (Full Moon)', ta: 'பௌர்ணமி', sa: 'पूर्णिमा', te: 'పూర్ణిమ', kn: 'ಹುಣ್ಣಿಮೆ', ml: 'പൗർണ്ണമി', mr: 'पौर्णिमा', bn: 'পূর্ণিমা' },
    Amavasya: { en: 'Amavasya (New Moon)', ta: 'அமாவாசை', sa: 'अमावास्या', te: 'అమావాస్య', kn: 'ಅಮಾವಾಸ್ಯೆ', ml: 'അമാവാസി', mr: 'अमावास्या', bn: 'অমাবস্যা' },
  };

  const item = tithiMaps[baseName] || { en: baseName, ta: baseName, sa: baseName, te: baseName, kn: baseName, ml: baseName, mr: baseName, bn: baseName };

  if (lang === 'en') {
    return `${pakshaEn} ${item.en}`;
  }

  const pakshaPrefix: Record<SupportedLanguage, string> = {
    ta: isShukla ? 'சுக்ல பக்ஷ' : 'கிருஷ்ண பக்ஷ',
    sa: isShukla ? 'शुक्लपक्ष' : 'कृष्णपक्ष',
    te: isShukla ? 'శుక్లపక్ష' : 'కృష్ణపక్ష',
    kn: isShukla ? 'ಶುಕ್ಲಪಕ್ಷ' : 'ಕೃಷ್ಣಪಕ್ಷ',
    ml: isShukla ? 'ശുക്ലപക്ഷ' : 'കൃഷ്ണപക്ഷ',
    mr: isShukla ? 'शुक्लपक्ष' : 'कृष्णपक्ष',
    bn: isShukla ? 'শুক্লপক্ষ' : 'কৃষ্ণপক্ষ',
    en: pakshaEn,
  };

  return `${pakshaPrefix[lang]} ${item[lang]}`;
};

export const getLocalizedTithi = (
  tithiIndex: number,
  paksha: 'Shukla' | 'Krishna' | string,
  lang: SupportedLanguage
): { name: string; en: string; short: string } => {
  const isShukla = !paksha || paksha.toLowerCase().includes('shukla');
  let tithi1To15 = tithiIndex;
  if (tithiIndex > 15) {
    tithi1To15 = tithiIndex - 15;
  }
  const safeTithi = Math.max(1, Math.min(15, tithi1To15));
  const fullIndex = isShukla ? safeTithi - 1 : 15 + safeTithi - 1;
  const name = getLocalizedTithiName(fullIndex + 1, lang);
  const en = getLocalizedTithiName(fullIndex + 1, 'en');
  return {
    name,
    en,
    short: name.split(' ')[1] || name,
  };
};

// Samvatsaras - Full 60-year Jupiter Cycle in all supported languages
export const SAMVATSARAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Prabhava', sa: 'प्रभव', mr: 'प्रभव', ta: 'பிரபவ', te: 'ప్రభవ', kn: 'ಪ್ರಭವ', ml: 'പ്രഭവ', bn: 'প্রভব' },
  1: { en: 'Vibhava', sa: 'विभव', mr: 'विभव', ta: 'விபவ', te: 'విభవ', kn: 'ವಿಭವ', ml: 'വിഭവ', bn: 'বিভব' },
  2: { en: 'Shukla', sa: 'शुक्ल', mr: 'शुक्ल', ta: 'சுக்ல', te: 'శుక్ల', kn: 'ಶುಕ್ಲ', ml: 'ശുക്ല', bn: 'শুক্ল' },
  3: { en: 'Pramodhuta', sa: 'प्रमोदूत', mr: 'प्रमोदूत', ta: 'பிரமோதூத', te: 'ప్రమోదూత', kn: 'ಪ್ರಮೋದೂತ', ml: 'പ്രമോദൂത', bn: 'প্রমোদূত' },
  4: { en: 'Prajotpatti', sa: 'प्रजोत्पत्ति', mr: 'प्रजोत्पत्ती', ta: 'பிரஜோத்பத்தி', te: 'ప్రజోత్పత్తి', kn: 'ಪ್ರಜೋತ್ಪತ್ತಿ', ml: 'പ്രജോത്പത്തി', bn: 'প্রজোট্পত্তি' },
  5: { en: 'Angirasa', sa: 'आङ्गीरस', mr: 'आंगिरस', ta: 'ஆங்கீரச', te: 'ఆంగీరస', kn: 'ಆಂಗೀರಸ', ml: 'ആംഗീരസ', bn: 'আঙ্গীরস' },
  6: { en: 'Shrimukha', sa: 'श्रीमुख', mr: 'श्रीमुख', ta: 'ஸ்ரீமுக', te: 'శ్రీముఖ', kn: 'ಶ್ರೀಮುಖ', ml: 'ശ్రీമുഖ', bn: 'শ্রীমুখ' },
  7: { en: 'Bhava', sa: 'भाव', mr: 'भाव', ta: 'பவ', te: 'భావ', kn: 'ಭಾವ', ml: 'ഭാവ', bn: 'ভাব' },
  8: { en: 'Yuva', sa: 'युव', mr: 'युव', ta: 'யுவ', te: 'యువ', kn: 'ಯುವ', ml: 'യുവ', bn: 'যুব' },
  9: { en: 'Dhatru', sa: 'धातु', mr: 'धाता', ta: 'தாது', te: 'ధాత', kn: 'ಧಾತೃ', ml: 'ധാതു', bn: 'ধাতৃ' },
  10: { en: 'Ishwara', sa: 'ईश्वर', mr: 'ईश्वर', ta: 'ஈஸ்வர', te: 'ఈశ్వర', kn: 'ಈಶ್ವರ', ml: 'ಈಶ್ವರ', bn: 'ঈশ্বর' },
  11: { en: 'Bahudhanya', sa: 'बहुधान्य', mr: 'बहुधान्य', ta: 'பஹுதான்ய', te: 'బహుధాన్య', kn: 'ಬಹುಧಾನ್ಯ', ml: 'ബഹുധാന്യ', bn: 'বহুধান্য' },
  12: { en: 'Pramathi', sa: 'प्रमाथी', mr: 'प्रमाथी', ta: 'பிரமாதி', te: 'ప్రమాథి', kn: 'ಪ್ರಮಾಥಿ', ml: 'ಪ್ರಮಾഥി', bn: 'প্রমাথী' },
  13: { en: 'Vikrama', sa: 'विक्रम', mr: 'विक्रम', ta: 'விக்ரம', te: 'విక్రమ', kn: 'ವಿಕ್ರಮ', ml: 'വിക്രമ', bn: 'বিক্রম' },
  14: { en: 'Vrisha', sa: 'वृष', mr: 'वृष', ta: 'விஷு', te: 'వృష', kn: 'ವೃಷ', ml: 'വൃഷ', bn: 'বৃষ' },
  15: { en: 'Chitrabhanu', sa: 'चित्रभानु', mr: 'चित्रभानु', ta: 'சித்ரபானு', te: 'చిత్రభాను', kn: 'ಚಿತ್ರಭಾನು', ml: 'చిత്രഭാനു', bn: 'চিত্রভানু' },
  16: { en: 'Subhanu', sa: 'सुभानु', mr: 'सुभानु', ta: 'சுபானு', te: 'సుభాను', kn: 'ಸುಭಾನು', ml: 'സുഭാനു', bn: 'সুভানু' },
  17: { en: 'Tharana', sa: 'तारण', mr: 'तारण', ta: 'தாரண', te: 'తారణ', kn: 'ತಾರಣ', ml: 'താരണ', bn: 'তারণ' },
  18: { en: 'Parthiva', sa: 'पार्थिव', mr: 'पार्थिव', ta: 'பார்த்திப', te: 'పార్థివ', kn: 'ಪಾರ್ಥಿವ', ml: 'പാർത്ഥിവ', bn: 'পার্থিব' },
  19: { en: 'Vyaya', sa: 'व्यय', mr: 'व्यय', ta: 'வியய', te: 'వ్యయ', kn: 'ವ್ಯಯ', ml: 'വ്യയ', bn: 'ব্যয়' },
  20: { en: 'Sarvajith', sa: 'सर्वजित्', mr: 'सर्वजित', ta: 'சர்வஜித்', te: 'సర్వజిత్', kn: 'ಸರ್ವಜಿತ್', ml: 'സർവ്വജിത്', bn: 'সর্বজিৎ' },
  21: { en: 'Sarvadhari', sa: 'सर्वधारी', mr: 'सर्वधारी', ta: 'சர்வதாரி', te: 'సర్వధారి', kn: 'ಸರ್ವಧಾರಿ', ml: 'సర్വ്വധാരി', bn: 'সর্বধারী' },
  22: { en: 'Virodhi', sa: 'विरोधी', mr: 'विरोधी', ta: 'விரோதி', te: 'విరోధి', kn: 'ವಿರೋಧಿ', ml: 'വിരോധി', bn: 'বিরোধী' },
  23: { en: 'Vikrithi', sa: 'विकृति', mr: 'विकृती', ta: 'விக்ருதி', te: 'వికృతి', kn: 'ವಿಕೃತಿ', ml: 'വികൃതി', bn: 'বিকৃতি' },
  24: { en: 'Khara', sa: 'खर', mr: 'खर', ta: 'கர', te: 'ఖర', kn: 'ಖರ', ml: 'ഖര', bn: 'খর' },
  25: { en: 'Nandana', sa: 'नन्दन', mr: 'नंदन', ta: 'நந்தன', te: 'నందన', kn: 'ನಂದನ', ml: 'നന്ദന', bn: 'নন্দন' },
  26: { en: 'Vijaya', sa: 'विजय', mr: 'विजय', ta: 'விஜய', te: 'విజయ', kn: 'ವಿಜಯ', ml: 'വിജയ', bn: 'বিজয়' },
  27: { en: 'Jaya', sa: 'जय', mr: 'जय', ta: 'ஜய', te: 'జయ', kn: 'ಜಯ', ml: 'ಜಯ', bn: 'জয়' },
  28: { en: 'Manmatha', sa: 'मन्मथ', mr: 'मन्मथ', ta: 'மன்மத', te: 'మన్మథ', kn: 'ಮನ್ಮಥ', ml: 'മന്മഥ', bn: 'মন্মথ' },
  29: { en: 'Durmukhi', sa: 'दुर्मुख', mr: 'दुर्मुख', ta: 'துன்முகி', te: 'దుర్ముఖి', kn: 'ದುರ್ಮುಖಿ', ml: 'ദുർമുഖി', bn: 'দুর্মুখী' },
  30: { en: 'Hevilambi', sa: 'हेविलम्बी', mr: 'हेविळंबी', ta: 'ஹேவிளம்பி', te: 'హేవిళంబి', kn: 'ಹೇವಿಳಂಬಿ', ml: 'ഹേവിളമ്പി', bn: 'হেবিলম্বী' },
  31: { en: 'Vilambi', sa: 'विलम्बी', mr: 'विळंबी', ta: 'விளம்பி', te: 'విళంబి', kn: 'ವಿಳಂಬಿ', ml: 'വിളമ്പി', bn: 'বিলম্বী' },
  32: { en: 'Vikari', sa: 'विकारी', mr: 'विकारी', ta: 'விகாரி', te: 'వికారి', kn: 'ವಿಕಾರಿ', ml: 'വികാരി', bn: 'বিকারী' },
  33: { en: 'Sharvari', sa: 'शार्वरी', mr: 'शार्वरी', ta: 'சார்வரி', te: 'శార్వరి', kn: 'ಶಾರ್ವರಿ', ml: 'ശാർവ്വരി', bn: 'শার্বৰী' },
  34: { en: 'Plava', sa: 'प्लव', mr: 'प्लव', ta: 'பிலவ', te: 'ప్లవ', kn: 'ಪ್ಲವ', ml: 'പ്ലവ', bn: 'প্লব' },
  35: { en: 'Shobhakrit', sa: 'शोभकृत्', mr: 'शोभकृत्', ta: 'சோபகிருத்', te: 'శోభకృత్', kn: 'ಶೋಭಕೃತ್', ml: 'ಶೋಭകൃത്', bn: 'শোভকৃৎ' },
  36: { en: 'Shobhana', sa: 'शोभन', mr: 'शोभन', ta: 'சோபன', te: 'శోభన', kn: 'ಶೋಭನ', ml: 'ಶೋಭന', bn: 'শোভন' },
  37: { en: 'Krodhi', sa: 'क्रोधी', mr: 'क्रोधी', ta: 'குரோதி', te: 'క్రోధి', kn: 'ಕ್ರೋಧಿ', ml: 'ക്രോധി', bn: 'ক্রোধী' },
  38: { en: 'Vishvavasu', sa: 'विश्वावसु', mr: 'विश्वावसु', ta: 'விஸ்வாவசு', te: 'విశ్వావసు', kn: 'ವಿಶ್ವಾವಸು', ml: 'വിശ്വാവസു', bn: 'বিশ্বাবসু' },
  39: { en: 'Parabhava', sa: 'पराभव', mr: 'पराभव', ta: 'பராபவ / பிரபவ', te: 'పరాభవ', kn: 'ಪರಾಭವ', ml: 'ಪರಾಭವ', bn: 'পরাভব' },
  40: { en: 'Plavanga', sa: 'प्लवङ्ग', mr: 'प्लवंग', ta: 'பிலவங்க', te: 'ప్లవంగ', kn: 'ಪ್ಲವಂಗ', ml: 'ಪ್ಲವംഗ', bn: 'প্লবঙ্গ' },
  41: { en: 'Kilaka', sa: 'कीलक', mr: 'कीलक', ta: 'கீலக', te: 'కీలక', kn: 'ಕೀಲಕ', ml: 'കീലക', bn: 'কীলক' },
  42: { en: 'Saumya', sa: 'सौम्य', mr: 'सौम्य', ta: 'சௌமிய', te: 'సౌమ్య', kn: 'ಸೌಮ್ಯ', ml: 'സൗമ്യ', bn: 'সৌম্য' },
  43: { en: 'Sadharana', sa: 'साधारण', mr: 'साधारण', ta: 'சாதாரண', te: 'సాధారణ', kn: 'ಸಾಧಾರಣ', ml: 'സാധാരണ', bn: 'সাধারণ' },
  44: { en: 'Virodhikrit', sa: 'विरोधकृत्', mr: 'विरोधकृत्', ta: 'விரோதிகிருத்', te: 'విరోధకృత్', kn: 'ವಿರೋಧಕೃತ್', ml: 'വിരോധകൃത്', bn: 'বিরোধকৃৎ' },
  45: { en: 'Paridhavi', sa: 'परिधावी', mr: 'परिधावी', ta: 'பரிதாவி', te: 'పరిధావి', kn: 'ಪರಿಧಾವಿ', ml: 'പരിധാവി', bn: 'পরিধাবী' },
  46: { en: 'Pramadicha', sa: 'प्रमादी', mr: 'प्रमादी', ta: 'பிரமாதீச', te: 'ప్రమాదీచ', kn: 'ಪ್ರಮಾದೀಚ', ml: 'ಪ್ರമാദീച', bn: 'প্রমাদী' },
  47: { en: 'Ananda', sa: 'आनन्द', mr: 'आनंद', ta: 'ஆனந்த', te: 'ఆనంద', kn: 'ಆನಂದ', ml: 'ആനന്ദ', bn: 'আনন্দ' },
  48: { en: 'Rakshasa', sa: 'राक्षस', mr: 'राक्षस', ta: 'ராட்சச', te: 'రాక్షస', kn: 'ರಾಕ್ಷಸ', ml: 'രാക്ഷസ', bn: 'রাক্ষস' },
  49: { en: 'Nala', sa: 'नल', mr: 'नल', ta: 'நள', te: 'నల', kn: 'ನಲ', ml: 'നള', bn: 'নল' },
  50: { en: 'Pingala', sa: 'पिङ्गल', mr: 'पिंगळ', ta: 'பிங்கள', te: 'పింగళ', kn: 'ಪಿಂಗಳ', ml: 'പിംഗല', bn: 'পিঙ্গল' },
  51: { en: 'Kalayukthi', sa: 'कालयुक्त', mr: 'कालयुक्त', ta: 'காளயுக்தி', te: 'కాళయుక్తి', kn: 'ಕಾಳಯುಕ್ತಿ', ml: 'കാളയുക്തി', bn: 'কালযুক্ত' },
  52: { en: 'Siddharthi', sa: 'सिद्धार्थी', mr: 'सिद्धार्थी', ta: 'சித்தார்த்தி', te: 'సిద్ధార్థి', kn: 'ಸಿದ್ಧಾರ್ಥಿ', ml: 'സിദ്ധാർത്ഥി', bn: 'সিদ্ধার্থি' },
  53: { en: 'Raudra', sa: 'रौद्र', mr: 'रौद्र', ta: 'ரௌத்திரி', te: 'రౌద్రి', kn: 'ರೌದ್ರಿ', ml: 'രൗദ്രി', bn: 'রৌদ্র' },
  54: { en: 'Durmathi', sa: 'दुर्मति', mr: 'दुर्मती', ta: 'துர்மதி', te: 'దుర్మతి', kn: 'ದುರ್ಮತಿ', ml: 'ദുർമതി', bn: 'দুর্মতি' },
  55: { en: 'Dundubhi', sa: 'दुन्दुभि', mr: 'दुंदुभी', ta: 'துந்துபி', te: 'దుందుభి', kn: 'ದುಂದುಭಿ', ml: 'ദുന്ദുഭി', bn: 'দুন্দুভি' },
  56: { en: 'Rudhirodgari', sa: 'रुधिरोद्गारी', mr: 'रुधिरोद्गारी', ta: 'ருத்ரோத்காரி', te: 'రుధిరోద్గారి', kn: 'ರುಧಿರೋದ್ಗಾರಿ', ml: 'രുധിരോദ്ഗാരി', bn: 'রুধিরোদ্গারী' },
  57: { en: 'Raktakshi', sa: 'रक्ताक्षी', mr: 'रक्ताक्षी', ta: 'ரக்தாக்ஷி', te: 'రక్తాక్షి', kn: 'ರಕ್ತಾಕ್ಷಿ', ml: 'രക്താക്ഷി', bn: 'রক্তাক্ষী' },
  58: { en: 'Krodhana', sa: 'क्रोधन', mr: 'क्रोधन', ta: 'குரோதன', te: 'క్రోధన', kn: 'ಕ್ರೋಧನ', ml: 'ക്രോധന', bn: 'ক্রোধন' },
  59: { en: 'Kshaya', sa: 'क्षय', mr: 'क्षय', ta: 'அட்சய', te: 'క్షయ', kn: 'ಕ್ಷಯ', ml: 'ക്ഷയ', bn: 'ক্ষয়' },
};

// Ayanam
export const AYANAM_LOCALIZED: Record<'Uttarayana' | 'Dakshinayana', Record<SupportedLanguage, string>> = {
  Uttarayana: {
    en: 'Uttarayana (Northward Sun)',
    ta: 'உத்தராயணம்',
    sa: 'उत्तरायणम्',
    te: 'ఉత్తరాయణము',
    kn: 'ಉತ್ತರಾಯಣ',
    ml: 'ഉത്തരായനം',
    mr: 'उत्तरायण',
    bn: 'উত্তরায়ণ',
  },
  Dakshinayana: {
    en: 'Dakshinayana (Southward Sun)',
    ta: 'தக்ஷிணாயணம்',
    sa: 'दक्षिणायनम्',
    te: 'దక్షిణాయనము',
    kn: 'ದಕ್ಷಿಣಾಯಣ',
    ml: 'ദക്ഷിണായനം',
    mr: 'दक्षिणायन',
    bn: 'দক্ষিণায়ন',
  },
};

// Rithus (6 seasons)
export const RITHUS_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  Vasanta: { en: 'Vasanta Rithu (Spring)', ta: 'வசந்த ருது', sa: 'वसन्तः', te: 'వసంత ఋతువు', kn: 'ವಸಂತ ಋತು', ml: 'വസന്തം', mr: 'वसंत', bn: 'বসন্ত' },
  Greeshma: { en: 'Greeshma Rithu (Summer)', ta: 'கிரீஷ்ம ருது', sa: 'ग्रीष्मः', te: 'గ్రీష్మ ఋతువు', kn: 'ಗ್ರೀಷ್ಮ ಋತು', ml: 'ഗ്രീഷ്മം', mr: 'ग्रीष्म', bn: 'গ্রীষ্ম' },
  Varsha: { en: 'Varsha Rithu (Monsoon)', ta: 'வர்ஷ ருது', sa: 'वर्षा', te: 'వర్ష ఋతువు', kn: 'ವರ್ಷ ಋತು', ml: 'വർഷം', mr: 'वर्षा', bn: 'বর্ষা' },
  Sharad: { en: 'Sharad Rithu (Autumn)', ta: 'சரத் ருது', sa: 'शरद्', te: 'శరదృతువు', kn: 'ಶರದ್ ಋತು', ml: 'ശരത്', mr: 'शरद', bn: 'শরৎ' },
  Hemanta: { en: 'Hemanta Rithu (Pre-Winter)', ta: 'ஹேமந்த ருது', sa: 'हेमन्तः', te: 'హేమంత ఋతువు', kn: 'ಹೇಮಂತ ಋತು', ml: 'ഹേമന്തം', mr: 'हेमंत', bn: 'হেমন্ত' },
  Shishira: { en: 'Shishira Rithu (Winter)', ta: 'சிசிர ருது', sa: 'शिशिरः', te: 'శిశిర ఋతువు', kn: 'ಶಿಶಿರ ಋತು', ml: 'ശിശിരം', mr: 'शिशिर', bn: 'শিশির' },
};

// 9 Taras
export const TARAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  1: { en: 'Janma (Birth Star)', ta: 'ஜன்ம தாரை', sa: 'जन्म तारा', te: 'జన్మ తార', kn: 'ಜನ್ಮ ತಾರೆ', ml: 'ജന്മ താര', mr: 'जन्म तारा', bn: 'জন্ম তারা' },
  2: { en: 'Sampat (Wealth & Prosperity)', ta: 'சம்பத் தாரை', sa: 'सम्पत् तारा', te: 'సంపత్ తార', kn: 'ಸಂಪತ್ ತಾರೆ', ml: 'സമ്പത്ത് താര', mr: 'संपत तारा', bn: 'সম্পদ তারা' },
  3: { en: 'Vipat (Obstacle & Danger)', ta: 'விபத் தாரை', sa: 'विपत् तारा', te: 'విపత్ తార', kn: 'ವಿಪತ್ ತಾರೆ', ml: 'വിപത്ത് താര', mr: 'विपत तारा', bn: 'বিপদ তারা' },
  4: { en: 'Kshema (Well-being & Safety)', ta: 'க்ஷேம தாரை', sa: 'क्षेम तारा', te: 'క్షేమ తార', kn: 'ಕ್ಷೇಮ ತಾರೆ', ml: 'ക്ഷേമ താര', mr: 'क्षेम तारा', bn: 'ক্ষেম তারা' },
  5: { en: 'Pratyak (Opposition & Hurdles)', ta: 'ப்ரத்யக் தாரை', sa: 'प्रत्यक् तारा', te: 'ప్రత్యక్ తార', kn: 'ಪ್ರತ್ಯಕ್ ತಾರೆ', ml: 'പ്രത്യക്ക് താര', mr: 'प्रत्यक तारा', bn: 'প্রত্যক তারা' },
  6: { en: 'Sadhana (Success & Realization)', ta: 'சாதன தாரை', sa: 'साधन तारा', te: 'సాధన తార', kn: 'ಸಾಧನ ತಾರೆ', ml: 'സാധന താര', mr: 'साधन तारा', bn: 'সাধন তারা' },
  7: { en: 'Naidhana / Vadha (Hazard / Critical)', ta: 'நைதன (வத) தாரை', sa: 'नैधन (वध) तारा', te: 'నైధన (వధ) తార', kn: 'ನೈಧನ (ವಧ) ತಾರೆ', ml: 'നൈധന (വധ) താര', mr: 'नैधन (वध) तारा', bn: 'নৈধন (বধ) তারা' },
  8: { en: 'Mitra (Friendly & Auspicious)', ta: 'மித்ர தாரை', sa: 'मित्र तारा', te: 'మిత్ర తార', kn: 'ಮಿತ್ರ ತಾರೆ', ml: 'മിത്ര താര', mr: 'मित्र तारा', bn: 'মিত্র তারা' },
  9: { en: 'Parama Mitra (Supreme Beneficial)', ta: 'பரம மித்ர தாரை', sa: 'परममित्र तारा', te: 'పరమ మిత్ర తార', kn: 'ಪರಮ ಮಿತ್ರ ತಾರೆ', ml: 'പരമ മിത്ര താര', mr: 'परममित्र तारा', bn: 'পরম মিত্র তারা' },
};

// Qualities
export const QUALITY_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  very_good: { en: 'Very Good', ta: 'உத்தமம்', sa: 'उत्तमम्', te: 'ఉత్తమము', kn: 'ಉತ್ತಮ', ml: 'ഉത്തമം', mr: 'उत्तम', bn: 'উত্তম' },
  good: { en: 'Good', ta: 'நன்று / சுபம்', sa: 'शुभम्', te: 'శుభము', kn: 'ಶುಭ', ml: 'ശുഭം', mr: 'शुभ', bn: 'শুভ' },
  caution: { en: 'Caution', ta: 'மத்திமம்', sa: 'मध्यमम्', te: 'మధ్యమము', kn: 'ಮಧ್ಯಮ', ml: 'മധ്യമം', mr: 'मध्यम', bn: 'মধ্যম' },
  inauspicious: { en: 'Inauspicious', ta: 'அசுபம்', sa: 'अशुभम्', te: 'అశుభము', kn: 'ಅಶುಭ', ml: 'അശുഭം', mr: 'अशुभ', bn: 'অশুভ' },
};

// Muhurtham and Panchangam Terminology
export const MUHURTHAM_TERMS: Record<string, { label: string; translations: Record<SupportedLanguage, string> }> = {
  rahuKalam: {
    label: 'Rahu Kalam',
    translations: { ta: 'ராகு காலம்', sa: 'राहुकालम्', te: 'రాహుకాలము', kn: 'ರಾಹುಕಾಲ', ml: 'രാഹുകാലം', mr: 'राहूकाळ', bn: 'রাহুকাল', en: 'Rahu Kalam' },
  },
  yamagandam: {
    label: 'Yamagandam',
    translations: { ta: 'எமகண்டம்', sa: 'यमगण्डम्', te: 'యమగండము', kn: 'ಯಮಗಂಡ', ml: 'യമഗണ്ഡം', mr: 'यमघंट', bn: 'যমগণ্ড', en: 'Yamagandam' },
  },
  gulikaKalam: {
    label: 'Gulika Kalam',
    translations: { ta: 'குளிகை காலம்', sa: 'गुलिककालम्', te: 'గుళికాకాలము', kn: 'ಗುಳಿಕಕಾಲ', ml: 'ഗുളികകാലം', mr: 'गुलिक काळ', bn: 'গুলিক কাল', en: 'Gulika Kalam' },
  },
  abhijitMuhurtham: {
    label: 'Abhijit Muhurtham',
    translations: { ta: 'அபிஜித் முகூர்த்தம்', sa: 'अभिजित् मुहूर्तम्', te: 'అభిజిత్ ముహూర్తము', kn: 'ಅಭಿಜಿತ್ ಮುಹೂರ್ತ', ml: 'അഭിജിത് മുഹൂർത്തം', mr: 'अभिजित मुहूर्त', bn: 'অভিজিৎ মুহূর্ত', en: 'Abhijit Muhurtham' },
  },
  brahmaMuhurtham: {
    label: 'Brahma Muhurtham',
    translations: { ta: 'பிரம்ம முகூர்த்தம்', sa: 'ब्राह्ममुहूर्तम्', te: 'బ్రాహ్మీముహూర్తము', kn: 'ಬ್ರಹ್ಮ ಮುಹೂರ್ತ', ml: 'ബ്രഹ്മമുഹൂർത്തം', mr: 'ब्राह्ममुहूर्त', bn: 'ব্রাহ্মমুহূর্ত', en: 'Brahma Muhurtham' },
  },
  sunrise: {
    label: 'Sunrise',
    translations: { ta: 'சூரியோதயம்', sa: 'सूर्योदयः', te: 'సూర్యోదయము', kn: 'ಸೂರ್ಯೋದಯ', ml: 'സൂര്യോദയം', mr: 'सूर्योदय', bn: 'সূর্যোদয়', en: 'Sunrise' },
  },
  sunset: {
    label: 'Sunset',
    translations: { ta: 'சூரியாஸ்தமனம்', sa: 'सूर्यास्तः', te: 'సూర్యాస్తమయము', kn: 'ಸೂರ್ಯಾಸ್ತ', ml: 'സൂര്യാസ്തമയം', mr: 'सूर्यास्त', bn: 'সূর্যাস্ত', en: 'Sunset' },
  },
  sankalpam: {
    label: 'Maha Sankalpam',
    translations: { ta: 'மஹா சங்கல்பம்', sa: 'महासङ्कल्पः', te: 'మహా సంకల్పము', kn: 'ಮಹಾ ಸಂಕಲ್ಪ', ml: 'മഹാ സങ്കല്പം', mr: 'महा संकल्प', bn: 'মহা সংকল্প', en: 'Maha Sankalpam' },
  },
};

// Helper lookup functions
export const getLocalizedNakshatra = (index: number | undefined | null, lang: SupportedLanguage): string => {
  if (index === undefined || index === null || isNaN(Number(index))) {
    return lang === 'ta' ? 'அஸ்வினி' : 'Ashwini';
  }
  const num = Number(index);
  // Support both 1-indexed (1..27) and 0-indexed (0..26)
  const normIndex = num === 0 ? 1 : (((num - 1) % 27 + 27) % 27) + 1;
  const item = NAKSHATRAS_LOCALIZED[normIndex];
  if (!item) {
    const def = NAKSHATRAS[normIndex - 1];
    return def ? (lang === 'ta' ? def.tamil : def.sanskrit) : 'Ashwini';
  }
  return item[lang] || item.ta || item.en || 'Ashwini';
};

export const getLocalizedSolarMonth = (index: number, lang: SupportedLanguage): { name: string; short: string; en: string; sanskrit: string } => {
  const normIndex = ((index % 12) + 12) % 12;
  const item = SOLAR_MONTHS_LOCALIZED[normIndex];
  if (!item) return { name: '', short: '', en: '', sanskrit: '' };
  return {
    name: item.name[lang] || item.name.ta || item.name.en,
    short: item.short[lang] || item.short.ta || item.short.en,
    en: item.name.en,
    sanskrit: item.name.sa,
  };
};

export const getLocalizedRashi = (index: number, lang: SupportedLanguage): string => {
  const normIndex = ((index % 12) + 12) % 12;
  const item = RASHIS_LOCALIZED[normIndex];
  if (!item) return '';
  return item[lang] || item.ta || item.en;
};

export const getLocalizedVara = (dayOfWeek: number, lang: SupportedLanguage): { full: string; short: string; name: string } => {
  const norm = ((dayOfWeek % 7) + 7) % 7;
  const item = VARAS_LOCALIZED[norm];
  if (!item) return { full: '', short: '', name: '' };
  const full = item.full[lang] || item.full.ta || item.full.en;
  const short = item.short[lang] || item.short.ta || item.short.en;
  return {
    full,
    short,
    name: full,
  };
};

export const getLocalizedVasara = (dayOfWeek: number, lang: SupportedLanguage): string => {
  const norm = ((dayOfWeek % 7) + 7) % 7;
  const item = SANKALPAM_VASARAS[norm];
  if (!item) return 'Bhanu';
  if (lang === 'sa') return item.devanagari;
  return (item as any)[lang] || item.en;
};

export const getLocalizedVasaraSuffix = (lang: SupportedLanguage): string => {
  switch (lang) {
    case 'sa': return 'वासरः';
    case 'ta': return 'வாஸரம்';
    case 'te': return 'వాసరము';
    case 'kn': return 'ವಾಸರ';
    case 'ml': return 'വാസരം';
    case 'mr': return 'वासरे';
    case 'bn': return 'বাসর';
    case 'en':
    default: return 'Vasara';
  }
};

// Authentic Sanskrit Vaasaram names transliterated into each supported script
export const SANSKRIT_VASARAS_TRANSLITERATED: Record<number, Record<SupportedLanguage, string>> = {
  0: {
    en: 'Bhanuvasara',
    sa: 'भानुवासरः',
    ta: 'பாநுவாஸரம்',
    te: 'భానువాసరము',
    kn: 'ಭಾನುವಾಸರ',
    ml: 'ഭാനുവാസരം',
    mr: 'भानुवासर',
    bn: 'ভানুবাসর',
  },
  1: {
    en: 'Induvasara',
    sa: 'इन्दुवासरः',
    ta: 'இந்துவாஸரம்',
    te: 'ఇందువాసరము',
    kn: 'ಇಂದುವಾಸರ',
    ml: 'ഇന്ദുവാസരം',
    mr: 'इंदुवासर',
    bn: 'ইন্দুবাসর',
  },
  2: {
    en: 'Bhaumavasara',
    sa: 'भौमवासरः',
    ta: 'பௌமவாஸரம்',
    te: 'భౌమవాసరము',
    kn: 'ಭೌಮವಾಸರ',
    ml: 'ഭൗമവാസരം',
    mr: 'भौमवासर',
    bn: 'ভৌমবাসর',
  },
  3: {
    en: 'Saumyavasara',
    sa: 'सौम्यवासरः',
    ta: 'ஸௌம்யவாஸரம்',
    te: 'సౌమ్యవాసరము',
    kn: 'ಸೌಮ್ಯವಾಸರ',
    ml: 'സൗമ്യവാസരം',
    mr: 'सौम्यवासर',
    bn: 'সৌম্যবাসর',
  },
  4: {
    en: 'Guruvasara',
    sa: 'गुरुवासरः',
    ta: 'குருவாஸரம்',
    te: 'గురువాసరము',
    kn: 'ಗುರುವಾಸರ',
    ml: 'ഗുരുവാസരം',
    mr: 'गुरुवासर',
    bn: 'গুরুবাসর',
  },
  5: {
    en: 'Bhriguvasara',
    sa: 'भृगुवासरः',
    ta: 'ப்ருகுவாஸரம்',
    te: 'భృగువాసరము',
    kn: 'ಭೃಗುವಾಸರ',
    ml: 'ഭൃഗുവാസരം',
    mr: 'भृगुवासर',
    bn: 'ভৃগুবাসর',
  },
  6: {
    en: 'Sthiravasara',
    sa: 'स्थिरवासरः',
    ta: 'ஸ்திரவாஸரம்',
    te: 'స్థిరవాసరము',
    kn: 'ಸ್ಥಿರವಾಸರ',
    ml: 'സ്ഥിരവാസരം',
    mr: 'स्थिरवासर',
    bn: 'স্থিরবাসর',
  },
};

export const getTransliteratedSanskritVasara = (
  dayOfWeek: number,
  lang: SupportedLanguage
): string => {
  const norm = ((dayOfWeek % 7) + 7) % 7;
  const entry = SANSKRIT_VASARAS_TRANSLITERATED[norm];
  return entry?.[lang] || entry?.en || 'Bhanuvasara';
};

export const getLocalizedSamvatsara = (index: number, lang: SupportedLanguage): string => {
  const normIdx = ((index % 60) + 60) % 60;
  const item = SAMVATSARAS_LOCALIZED[normIdx];
  if (item && item[lang]) return item[lang];
  const def = SAMVATSARAS[normIdx];
  if (lang === 'ta' && def?.tamil) return def.tamil;
  return item ? (item.ta || item.en) : (def?.sanskrit || 'Prabhava');
};

export const getLocalizedAyanam = (ayanam: 'Uttarayana' | 'Dakshinayana', lang: SupportedLanguage): string => {
  const item = AYANAM_LOCALIZED[ayanam];
  if (!item) return ayanam;
  return item[lang] || item.ta || item.en;
};

export const getLocalizedRithu = (rithu: string, lang: SupportedLanguage): string => {
  const matchKey = Object.keys(RITHUS_LOCALIZED).find(k => rithu.toLowerCase().includes(k.toLowerCase()));
  if (matchKey && RITHUS_LOCALIZED[matchKey]) {
    return RITHUS_LOCALIZED[matchKey][lang] || RITHUS_LOCALIZED[matchKey].ta || RITHUS_LOCALIZED[matchKey].en;
  }
  return rithu;
};

export const getLocalizedQuality = (qualityKey: string, lang: SupportedLanguage): string => {
  const item = QUALITY_LOCALIZED[qualityKey];
  if (!item) return qualityKey;
  return item[lang] || item.ta || item.en;
};

// 27 Yogas in all 8 supported languages (0 to 26 or 1 to 27)
export const YOGAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Vishkambha', sa: 'विष्कम्भ', ta: 'விஷ்கம்பம்', te: 'విష్కంభ', kn: 'ವಿಷ್ಕಂಭ', ml: 'വിഷ്കംഭം', mr: 'विष्कंभ', bn: 'বিষ্কম্ভ' },
  1: { en: 'Priti', sa: 'प्रीति', ta: 'ப்ரீதி', te: 'ప్రీతి', kn: 'ಪ್ರೀತಿ', ml: 'പ്രീതി', mr: 'प्रीती', bn: 'প্রীতি' },
  2: { en: 'Ayushman', sa: 'आयुष्मान्', ta: 'ஆயுஷ்மான்', te: 'ఆయుష్మాన్', kn: 'ಆಯುಷ್ಮಾನ್', ml: 'ആയുഷ്മാൻ', mr: 'आयुष्मान', bn: 'আয়ুষ্মান' },
  3: { en: 'Saubhagya', sa: 'सौभाग्य', ta: 'சௌபாக்யம்', te: 'సౌభాగ్య', kn: 'ಸೌಭಾಗ್ಯ', ml: 'സൗഭാഗ്യം', mr: 'सौभाग्य', bn: 'সৌভাগ্য' },
  4: { en: 'Shobhana', sa: 'शोभन', ta: 'சோபனம்', te: 'శోభన', kn: 'ಶೋಭನ', ml: 'ശോഭനം', mr: 'शोभन', bn: 'শোভন' },
  5: { en: 'Atiganda', sa: 'अतिगण्ड', ta: 'அதிகண்டம்', te: 'అతిగండ', kn: 'ಅತಿಗಂಡ', ml: 'അതിഗണ്ഡം', mr: 'अतिगंड', bn: 'অতিগণ্ড' },
  6: { en: 'Sukarma', sa: 'सुकर्मा', ta: 'சுகர்மம்', te: 'సుకర్మ', kn: 'ಸುಕರ್ಮ', ml: 'സുകർമ്മം', mr: 'सुकर्मा', bn: 'সুকর্মা' },
  7: { en: 'Dhriti', sa: 'धृति', ta: 'திருதி', te: 'ధృతి', kn: 'ಧೃತಿ', ml: 'ധൃതി', mr: 'धृती', bn: 'ধৃতি' },
  8: { en: 'Shula', sa: 'शूल', ta: 'சூலம்', te: 'శూల', kn: 'ಶೂಲ', ml: 'ശൂലം', mr: 'शूल', bn: 'শূল' },
  9: { en: 'Ganda', sa: 'गण्ड', ta: 'கண்டம்', te: 'గండ', kn: 'ಗಂಡ', ml: 'ഗണ്ഡം', mr: 'गंड', bn: 'গণ্ড' },
  10: { en: 'Vriddhi', sa: 'वृद्धि', ta: 'விருத்தி', te: 'వృద్ధి', kn: 'ವೃದ್ಧಿ', ml: 'വൃദ്ധി', mr: 'वृद्धी', bn: 'বৃদ্ধি' },
  11: { en: 'Dhruva', sa: 'ध्रुव', ta: 'துருவம்', te: 'ధ్రువ', kn: 'ಧ್ರುವ', ml: 'ധ്രുവം', mr: 'ध्रुव', bn: 'ধ্রুব' },
  12: { en: 'Vyaghata', sa: 'व्याघात', ta: 'வியாகாதம்', te: 'వ్యాఘాత', kn: 'ವ್ಯಾಘಾತ', ml: 'വ്യാഘാതം', mr: 'व्याघात', bn: 'ব্যাঘাত' },
  13: { en: 'Harshana', sa: 'हर्षण', ta: 'ஹர்ஷணம்', te: 'హర్షణ', kn: 'ಹರ್ಷಣ', ml: 'ഹർഷണം', mr: 'हर्षण', bn: 'হর্ষণ' },
  14: { en: 'Vajra', sa: 'वज्र', ta: 'வஜ்ரம்', te: 'వజ్ర', kn: 'ವಜ್ರ', ml: 'വജ്രം', mr: 'वज्र', bn: 'বজ্র' },
  15: { en: 'Siddhi', sa: 'सिद्धि', ta: 'சித்தி', te: 'సిద్ధి', kn: 'ಸಿದ್ಧಿ', ml: 'സിദ്ധി', mr: 'सिद्धी', bn: 'সিদ্ধি' },
  16: { en: 'Vyatipata', sa: 'व्यतीपात', ta: 'வியதீபாதம்', te: 'వ్యతీపాత', kn: 'ವ್ಯತೀಪಾತ', ml: 'വ്യതീപാതം', mr: 'व्यतीपात', bn: 'ব্যতীপাত' },
  17: { en: 'Variyan', sa: 'वरीयान्', ta: 'வரீயான்', te: 'వరీయాన్', kn: 'ವರೀಯಾನ್', ml: 'വരീയാൻ', mr: 'वरीयान', bn: 'বরীয়ান' },
  18: { en: 'Parigha', sa: 'परिघ', ta: 'பரிகம்', te: 'పరిఘ', kn: 'ಪರಿಘ', ml: 'പരിഘം', mr: 'परिघ', bn: 'পরিঘ' },
  19: { en: 'Shiva', sa: 'शिव', ta: 'சிவம்', te: 'శివ', kn: 'ಶಿವ', ml: 'ശിവം', mr: 'शिव', bn: 'শিব' },
  20: { en: 'Siddha', sa: 'सिद्ध', ta: 'சித்தம்', te: 'సిద్ధ', kn: 'ಸಿದ್ಧ', ml: 'സിദ്ധം', mr: 'सिद्ध', bn: 'সিদ্ধ' },
  21: { en: 'Sadhya', sa: 'साध्य', ta: 'சாத்யம்', te: 'సాధ్య', kn: 'ಸಾಧ್ಯ', ml: 'സാധ്യം', mr: 'साध्य', bn: 'সাধ্য' },
  22: { en: 'Shubha', sa: 'शुभ', ta: 'சுபம்', te: 'శుభ', kn: 'ಶುಭ', ml: 'ശുഭം', mr: 'शुभ', bn: 'শুভ' },
  23: { en: 'Shukla', sa: 'शुक्ल', ta: 'சுப்ரம்', te: 'శుక్ల', kn: 'ಶುಕ್ಲ', ml: 'ശുക്ലം', mr: 'शुक्ल', bn: 'শুক্ল' },
  24: { en: 'Brahma', sa: 'ब्रह्म', ta: 'பிராமியம்', te: 'బ్రహ్మ', kn: 'ಬ್ರಹ್ಮ', ml: 'ബ്രഹ്മം', mr: 'ब्रह्म', bn: 'ব্রহ্ম' },
  25: { en: 'Indra', sa: 'ऐन्द्र', ta: 'ஐந்திரம்', te: 'ఐంద్ర', kn: 'ಐಂದ್ರ', ml: 'ഐന്ദ്രം', mr: 'ऐंद्र', bn: 'ঐন্দ্র' },
  26: { en: 'Vaidhriti', sa: 'वैधृति', ta: 'வைதிருதி', te: 'వైధృతి', kn: 'ವೈಧೃತಿ', ml: 'വൈധൃതി', mr: 'वैधृती', bn: 'বৈধৃতি' },
};

export const getLocalizedYoga = (index: number, lang: SupportedLanguage): string => {
  const norm = (((index - 1) % 27) + 27) % 27;
  const item = YOGAS_LOCALIZED[norm];
  if (!item) return '';
  return item[lang] || item.sa || item.en;
};

// 11 Karanas in all 8 supported languages
export const KARANAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Bava', sa: 'बव', ta: 'பவம்', te: 'బవ', kn: 'ಬವ', ml: 'ഭവം', mr: 'बव', bn: 'বব' },
  1: { en: 'Balava', sa: 'बालव', ta: 'பாலவம்', te: 'బాలవ', kn: 'ಬಾಲವ', ml: 'ബാലവം', mr: 'बालव', bn: 'বালব' },
  2: { en: 'Kaulava', sa: 'कौलव', ta: 'கௌலவம்', te: 'కౌలవ', kn: 'ಕೌಲವ', ml: 'കൗലവം', mr: 'कौलव', bn: 'কৌরব' },
  3: { en: 'Taitila', sa: 'तैतिल', ta: 'தைதுலை', te: 'తైతిల', kn: 'ತೈತಿಲ', ml: 'തൈതുല', mr: 'तैतिल', bn: 'তৈতিল' },
  4: { en: 'Gara', sa: 'गर', ta: 'கரசை', te: 'గరజ', kn: 'ಗರಜ', ml: 'ഗരജ', mr: 'गर', bn: 'গর' },
  5: { en: 'Vanija', sa: 'वणिज्', ta: 'வனசை', te: 'వణిజ', kn: 'ವಣಿಜ', ml: 'വണിജ', mr: 'वणिज', bn: 'বণিজ' },
  6: { en: 'Vishti (Bhadra)', sa: 'भद्रा (विष्टिः)', ta: 'பத்திரை (விஷ்டி)', te: 'భద్ర (విష్టి)', kn: 'ಭದ್ರಾ (ವಿಷ್ಟಿ)', ml: 'ഭദ്ര (വിഷ്ടി)', mr: 'भद्रा (विष्टी)', bn: 'ভদ্রা (বিষ্টী)' },
  7: { en: 'Shakuni', sa: 'शकुनि', ta: 'சகுனி', te: 'శకుని', kn: 'ಶಕುನಿ', ml: 'ശകുനി', mr: 'शकुनी', bn: 'শকুনি' },
  8: { en: 'Chatushpada', sa: 'चतुष्पाद', ta: 'சதுஷ்பாதம்', te: 'చతుష్పాద', kn: 'ಚತುಷ್ಪಾದ', ml: 'ചതുഷ്പാദം', mr: 'चतुष्पाद', bn: 'চতুষ্পাদ' },
  9: { en: 'Naga', sa: 'नाग', ta: 'நாகவம்', te: 'నాగ', kn: 'ನಾಗ', ml: 'നാഗം', mr: 'नाग', bn: 'নাগ' },
  10: { en: 'Kinstughna', sa: 'किंस्तुघ्न', ta: 'கிம்ஸ்துக்னம்', te: 'కింస్తుఘ్న', kn: 'ಕಿಂಸ್ತುಘ್ನ', ml: 'കിംസ്തുഘ്നം', mr: 'किंस्तुघ्न', bn: 'কিংস্তুঘ্ন' },
};

export const getLocalizedKarana = (index: number, lang: SupportedLanguage): string => {
  const norm = (((index - 1) % 11) + 11) % 11;
  const item = KARANAS_LOCALIZED[norm];
  if (!item) return '';
  return item[lang] || item.sa || item.en;
};

export const HORA_PLANETS_LOCALIZED: Record<HoraPlanet, Record<SupportedLanguage, string>> = {
  Sun:     { en: 'Sun (Surya)',     sa: 'सूर्यः',   ta: 'சூரியன்',   te: 'సూర్యుడు', kn: 'ಸೂರ್ಯ',  ml: 'സൂര്യൻ',   mr: 'सूर्य',   bn: 'সূর্য' },
  Venus:   { en: 'Venus (Shukra)',  sa: 'शुक्रः',   ta: 'சுக்கிரன்', te: 'శుక్రుడు', kn: 'ಶುಕ್ರ',  ml: 'ശുക്രൻ',   mr: 'शुक्र',   bn: 'শুক্র' },
  Mercury: { en: 'Mercury (Budha)', sa: 'बुधः',     ta: 'புதன்',     te: 'బుధుడు',  kn: 'ಬುಧ',    ml: 'ബുധൻ',     mr: 'बुध',     bn: 'বুধ' },
  Moon:    { en: 'Moon (Chandra)',  sa: 'चन्द्रः',  ta: 'சந்திரன்',  te: 'చంద్రుడు', kn: 'ಚಂದ್ರ',  ml: 'ചന്ദ്രൻ',  mr: 'चंद्र',   bn: 'চন্দ্ৰ' },
  Saturn:  { en: 'Saturn (Shani)',  sa: 'शनिः',     ta: 'சனி',       te: 'శని',      kn: 'ಶನಿ',    ml: 'ശനി',      mr: 'शनि',     bn: 'শনি' },
  Jupiter: { en: 'Jupiter (Guru)',  sa: 'गुरुः',    ta: 'குரு',      te: 'గురుడు',   kn: 'ಗುರು',   ml: 'വ്യാഴം',   mr: 'गुरु',    bn: 'বৃহস্পতি' },
  Mars:    { en: 'Mars (Mangala)',  sa: 'मङ्गलः',   ta: 'செவ்வாய்', te: 'కుజుడు',   kn: 'ಮಂಗಳ',  ml: 'ചൊവ്വ',    mr: 'मंगळ',    bn: 'মঙ্গল' },
};

export const getLocalizedHoraPlanet = (planet: HoraPlanet, lang: SupportedLanguage): string => {
  const item = HORA_PLANETS_LOCALIZED[planet];
  if (!item) return planet;
  return item[lang] || item.sa || item.en;
};

export const HORA_NATURE_LOCALIZED: Record<HoraNature, Record<SupportedLanguage, string>> = {
  Benefic:  { en: 'Shubha (Favorable)', sa: 'शुभम्',  ta: 'சுப ஹோரை',   te: 'శుభ హోర',   kn: 'ಶುಭ ಹೋರೆ',  ml: 'ശുഭ ഹോര',   mr: 'शुभ होरा',  bn: 'শুভ হোরা' },
  Moderate: { en: 'Madhyama (Neutral)', sa: 'मध्यमम्', ta: 'மத்திம ஹோரை', te: 'మధ్యమ హోర', kn: 'ಮಧ್ಯಮ ಹೋರೆ', ml: 'മധ്യമ ഹോര', mr: 'मध्यम होरा', bn: 'মধ্যম হোরা' },
  Malefic:  { en: 'Caution (Avoid Starts)', sa: 'अशुभम्', ta: 'அசுப ஹோரை',  te: 'అశుభ హోర',  kn: 'ಅಶುಭ ಹೋರೆ', ml: 'അശുഭ ഹോര',  mr: 'अशुभ होरा', bn: 'অশুভ হোরা' },
};

export const getLocalizedHoraNature = (nature: HoraNature, lang: SupportedLanguage): string => {
  const item = HORA_NATURE_LOCALIZED[nature];
  if (!item) return nature;
  return item[lang] || item.en;
};

// Observance badges (Ekadashi, Amavasya, Purnima, Thiruvonam, Sankranti)
export const OBSERVANCES_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  Ekadashi: { en: 'Ekadashi', ta: 'ஏகாதசி', sa: 'एकादशी', te: 'ఏకాదశి', kn: 'ಏಕಾದಶಿ', ml: 'ഏകാദശി', mr: 'एकादशी', bn: 'একাদশী' },
  Amavasya: { en: 'Amavasya', ta: 'அமாவாசை', sa: 'अमावास्या', te: 'అమావాస్య', kn: 'ಅಮಾವಾಸ್ಯೆ', ml: 'അമാവാസി', mr: 'अमावस्या', bn: 'অমাবস্যা' },
  Purnima: { en: 'Purnima', ta: 'பௌர்ணமி', sa: 'पूर्णिमा', te: 'పూర్ణిమ', kn: 'ಹುಣ್ಣಿಮೆ', ml: 'പൗർണ്ണമി', mr: 'पौर्णिमा', bn: 'পূর্ণিমা' },
  Thiruvonam: { en: 'Shravanam', ta: 'திருவோணம்', sa: 'श्रवणम्', te: 'శ్రవణము', kn: 'ಶ್ರವಣ', ml: 'തിരുവോണം', mr: 'श्रवण', bn: 'শ্রবণা' },
  Sankranti: { en: 'Sankranti', ta: 'மாதப் பிறப்பு', sa: 'संक्रान्तिः', te: 'మాస సంక్రాంతి', kn: 'ಮಾಸ ಸಂಕ್ರಾಂತಿ', ml: 'സംക്രാന്തി', mr: 'संक्रांती', bn: 'সংক্রান্তি' },
};

export const getLocalizedObservanceBadge = (obs: string, lang: SupportedLanguage): string => {
  const item = OBSERVANCES_LOCALIZED[obs];
  if (item && item[lang]) return item[lang];
  return obs;
};

// UI headers and labels for Sankalpam section
export const SANKALPAM_SECTION_LABELS: Record<SupportedLanguage, {
  badge: string;
  sub: string;
  title: string;
  mantraLabel: string;
  meaningLabel: string;
  specialObservanceHeader: string;
  reciteButton: string;
  stopButton: string;
  recitationCardHeader: string;
}> = {
  en: {
    badge: 'Daily Sankalpam',
    sub: 'Recite before Sandhyavandanam, Aradhana, or Nitya Karma',
    title: 'Daily Sri Vaishnava Vedic Sankalpam',
    mantraLabel: 'Sanskrit Mantra:',
    meaningLabel: 'English Meaning:',
    specialObservanceHeader: 'Special Observance Today:',
    reciteButton: 'Recite Sankalpam',
    stopButton: 'Stop Recitation',
    recitationCardHeader: "Today's Sankalpam Recitation",
  },
  ta: {
    badge: 'தின சங்கல்பம்',
    sub: 'சந்தியாவந்தனம், பகவத் ஆராதனம் அல்லது நித்திய கர்மாவுக்கு முன் ஓதவும்',
    title: 'தினசரி ஸ்ரீ வைஷ்ணவ வைதிக சங்கல்பம்',
    mantraLabel: 'ஸம்ஸ்க்ருத மந்த்ரம்:',
    meaningLabel: 'தமிழ் விளக்கம்:',
    specialObservanceHeader: 'இன்றைய விசேஷ அனுஷ்டானம்:',
    reciteButton: 'சங்கல்பம் ஓதுக',
    stopButton: 'நிறுத்துக',
    recitationCardHeader: 'இன்றைய சங்கல்ப வாக்கியம்',
  },
  te: {
    badge: 'దిన సంకల్పము',
    sub: 'సంధ్యావందనము, భగవదారాధన లేదా నిత్య కర్మకు ముందు పఠించవలసినది',
    title: 'దినసరి శ్రీ వైష్ణవ వైదిక సంకల్పము',
    mantraLabel: 'సంస్కృత మంత్రము:',
    meaningLabel: 'తెలుగు అర్థము:',
    specialObservanceHeader: 'నేటి విశేష అనుష్ఠానము:',
    reciteButton: 'సంకల్పం పఠించండి',
    stopButton: 'ఆపండి',
    recitationCardHeader: 'నేటి సంకల్ప వాక్యము',
  },
  kn: {
    badge: 'ದಿನ ಸಂಕಲ್ಪ',
    sub: 'ಸಂಧ್ಯಾ ವಂದನೆ, ಭಗವದಾರಾಧನೆ ಅಥವಾ ನಿತ್ಯ ಕರ್ಮಕ್ಕೆ ಮುನ್ನ ಪಠಿಸಬೇಕು',
    title: 'ದಿನದ ಶ್ರೀ ವೈಷ್ಣವ ವೈದಿಕ ಸಂಕಲ್ಪ',
    mantraLabel: 'ಸಂಸ್ಕೃತ ಮಂತ್ರ:',
    meaningLabel: 'ಕನ್ನಡ ವಿವರಣೆ:',
    specialObservanceHeader: 'ಇಂದಿನ ವಿಶೇಷ ಆಚರಣೆ:',
    reciteButton: 'ಸಂಕಲ್ಪ ಪಠಿಸಿ',
    stopButton: 'ನಿಲ್ಲಿಸಿ',
    recitationCardHeader: 'ಇಂದಿನ ಸಂಕಲ್ಪ ವಾಕ್ಯ',
  },
  sa: {
    badge: 'दैनिक-सङ्कल्पः',
    sub: 'सन्ध्यावन्दने, भगवदाराधने, नित्यकर्मसु च उच्चारणीयम्',
    title: 'दैनिक-श्रीवैष्णव-वैदिक-सङ्कल्पः',
    mantraLabel: 'संस्कृत-मन्त्रम्:',
    meaningLabel: 'मन्त्रार्थः:',
    specialObservanceHeader: 'अद्यतन-विशेषाचरणम्:',
    reciteButton: 'सङ्कल्पं पठतु',
    stopButton: 'स्थगयतु',
    recitationCardHeader: 'अद्यतन-सङ्कल्प-वाक्यम्',
  },
  ml: {
    badge: 'ദിന സങ്കല്പം',
    sub: 'സന്ധ്യാവന്ദനം, ഭഗവദാരാധന അല്ലെങ്കിൽ കർമ്മത്തിന് മുൻപ് ജപിക്കേണ്ടത്',
    title: 'ദിന ശ്രീ വൈഷ്ണവ വൈദിക സങ്കല്പം',
    mantraLabel: 'സംസ്കൃത മന്ത്രം:',
    meaningLabel: 'മലയാള അർത്ഥം:',
    specialObservanceHeader: 'ഇന്നത്തെ വിശേഷ ആചരണം:',
    reciteButton: 'സങ്കല്പം ചൊല്ലുക',
    stopButton: 'നിർത്തുക',
    recitationCardHeader: 'ഇന്നത്തെ സങ്കല്പ വാക്യം',
  },
  mr: {
    badge: 'दैनिक संकल्प',
    sub: 'संध्यावंदन, भगवदाराधना किंवा कर्मापूर्वी उच्चारावे',
    title: 'दैनिक श्री वैष्णव वैदिक संकल्प',
    mantraLabel: 'संस्कृत मंत्र:',
    meaningLabel: 'मराठी अर्थ:',
    specialObservanceHeader: 'आजचे विशेष अनुष्ठान:',
    reciteButton: 'संकल्प म्हणा',
    stopButton: 'थांबवा',
    recitationCardHeader: 'आजचे संकल्प वाक्य',
  },
  bn: {
    badge: 'দৈনিক সংকল্প',
    sub: 'সন্ধ্যাবন্দন, ভগবদ আরাধনা বা নিত্যকর্মের পূর্বে পাঠ্য',
    title: 'দৈনিক শ্রী বৈষ্ণব বৈদিক সংকল্প',
    mantraLabel: 'সংস্কৃত মন্ত্র:',
    meaningLabel: 'বাংলা অর্থ:',
    specialObservanceHeader: 'আজকের বিশেষ অনুষ্ঠান:',
    reciteButton: 'সংকল্প পাঠ করুন',
    stopButton: 'থামান',
    recitationCardHeader: 'আজকের সংকল্প বাক্য',
  },
};

// Vasara names for Vedic Sankalpam (0: Bhanu/Sunday to 6: Sthira/Saturday)
// Provides both traditional Sanskrit terms and authentic day translations across all supported languages
export const SANKALPAM_VASARAS: Record<number, {
  sanskrit: string;
  devanagari: string;
  en: string;
  ta: string; // Genuine Tamil day name
  te: string; // Telugu day name
  kn: string; // Kannada day name
  ml: string; // Malayalam day name
  mr: string; // Marathi day name
  bn: string; // Bengali day name
}> = {
  0: {
    sanskrit: 'Bhanu',
    devanagari: 'भानु',
    en: 'Sunday (Bhanu)',
    ta: 'ஞாயிறு',
    te: 'ఆదివారము',
    kn: 'ಭಾನುವಾರ',
    ml: 'ഞായർ',
    mr: 'रविवार',
    bn: 'রবিবার',
  },
  1: {
    sanskrit: 'Indu',
    devanagari: 'इन्दु',
    en: 'Monday (Indu)',
    ta: 'திங்கள்',
    te: 'సోమవారము',
    kn: 'ಸೋಮವಾರ',
    ml: 'തിങ്കൾ',
    mr: 'सोमवार',
    bn: 'সোমবার',
  },
  2: {
    sanskrit: 'Bhauma',
    devanagari: 'भौम',
    en: 'Tuesday (Bhauma)',
    ta: 'செவ்வாய்',
    te: 'మంగళవారము',
    kn: 'ಮಂಗಳವಾರ',
    ml: 'ചൊവ്വ',
    mr: 'मंगळवार',
    bn: 'মঙ্গলবার',
  },
  3: {
    sanskrit: 'Saumya',
    devanagari: 'सौम्य',
    en: 'Wednesday (Saumya)',
    ta: 'புதன்',
    te: 'బుధవారము',
    kn: 'ಬುಧವಾರ',
    ml: 'ബുധൻ',
    mr: 'बुधवार',
    bn: 'বুধবার',
  },
  4: {
    sanskrit: 'Guru',
    devanagari: 'गुरु',
    en: 'Thursday (Guru)',
    ta: 'வியாழன்',
    te: 'గురువారము',
    kn: 'ಗುರುವಾರ',
    ml: 'വ്യാഴം',
    mr: 'गुरुवार',
    bn: 'বৃহস্পতিবার',
  },
  5: {
    sanskrit: 'Bhrigu',
    devanagari: 'भृगु',
    en: 'Friday (Bhrigu)',
    ta: 'வெள்ளி',
    te: 'శుక్రవారము',
    kn: 'ಶುಕ್ರವಾರ',
    ml: 'വെള്ളി',
    mr: 'शुक्रवार',
    bn: 'শুক্রবার',
  },
  6: {
    sanskrit: 'Sthira',
    devanagari: 'स्थिर',
    en: 'Saturday (Sthira)',
    ta: 'சனி',
    te: 'శనివారము',
    kn: 'ಶನಿವಾರ',
    ml: 'ശനി',
    mr: 'शनिवार',
    bn: 'শনিবার',
  },
};

// Generate localized meaning for Sankalpam
export interface SankalpamElements {
  samvatsaraIndex: number;
  samvatsaraNameSanskrit: string;
  ayanamSanskrit: 'Uttarayana' | 'Dakshinayana';
  rithuSanskrit: string;
  solarMonthIndex: number;
  solarMonthNameSanskrit: string;
  paksha: 'Shukla' | 'Krishna';
  tithiIndex: number;
  tithiNameSanskrit: string;
  vasaraIndex?: number;
  vasaraNameSanskrit?: string;
  nakshatraIndex?: number;
  nakshatraNameSanskrit?: string;
  tithiSankalpamSuffix?: string;
  rithuSankalpamTerm?: string;
}

export const getLocalizedSankalpamMeaning = (data: SankalpamElements, lang: SupportedLanguage): string => {
  const samvatsara = getLocalizedSamvatsara(data.samvatsaraIndex, lang);
  const ayanam = getLocalizedAyanam(data.ayanamSanskrit, lang);
  const rithu = getLocalizedRithu(data.rithuSanskrit, lang);
  const month = getLocalizedSolarMonth(data.solarMonthIndex, lang).name;
  const isShukla = data.paksha === 'Shukla';
  const isUttara = data.ayanamSanskrit === 'Uttarayana';
  const tithi = getLocalizedTithiName(data.tithiIndex, lang);
  const vIdx = (data.vasaraIndex !== undefined ? data.vasaraIndex : 0) % 7;
  const vInfo = SANKALPAM_VASARAS[vIdx] || SANKALPAM_VASARAS[0];
  const nakIdx = data.nakshatraIndex || 1;
  const nakName = getLocalizedNakshatra(nakIdx, lang);

  switch (lang) {
    case 'ta':
      return `${samvatsara} என்னும் பெயர் கொண்ட புண்ணிய வருடத்தில், ${isUttara ? 'உத்தராயண புண்ணிய காலத்தில்' : 'தக்ஷிணாயண புண்ணிய காலத்தில்'}, ${rithu} பருவத்தில், ${month} மாதத்தில், ${isShukla ? 'வளர்பிறையாகிய சுக்ல பக்ஷத்தில்' : 'தேய்பிறையாகிய கிருஷ்ண பக்ஷத்தில்'}, புண்ணியமிக்க ${tithi} திதியாகிய இந்நாளில், ${vInfo.ta}க்கிழமையில், ${nakName} நட்சத்திரமும் கூடியுள்ள இந்த சுபவேளையில், மங்களகரமான ஸ்ரீ விஷ்ணு யோகம், விஷ்ணு கரணம், சுப யோகம் மற்றும் சுப கரணங்கள் பொருந்தியதும், இத்தகைய திவ்ய கல்யாண குண விசேஷங்கள் அனைத்தும் ஒருங்கே அமையப்பெற்ற இந்த மகா புண்ணிய சுப திதியில், எம்பெருமான் ஸ்ரீமந் நாராயணனின் திவ்ய திருவுள்ளப்படி (ஆணைப்படி), அந்த பரம புருஷனின் பரிபூரண பிரீதிக்காகவும் திருவுள்ள உகப்புக்காகவும் அடியேனால் சமர்ப்பிக்கப்படும் பிரார்த்தனை...`;

    case 'te':
      return `${samvatsara} అనే పేరుగల పవిత్ర సంవత్సరంలో, ${isUttara ? 'ఉత్తరాయణ పుణ్యకాలంలో' : 'దక్షిణాయన పుణ్యకాలంలో'}, ${rithu} ఋతువులో, ${month} మాసంలో, ${isShukla ? 'శుక్లపక్షంలో (శుద్ధ పక్షం)' : 'కృష్ణపక్షంలో (బహుళ పక్షం)'}, పవిత్రమైన ${tithi} తిథియైన ఈ శుభదినమున, ${vInfo.te}నాడు, ${nakName} నక్షత్రముతో కూడిన శుభవేళలో, మంగళకరమైన శ్రీ విష్ణు యోగము, విష్ణు కరణము, శుభ యోగము మరియు శుభ కరణములతో సమన్వితమై, ఇటువంటి సమస్త దివ్య కళ్యాణ విశేష గుణములతో కూడిన ఈ పరమ పవిత్రమైన శుభ తిథియందు, సర్వేశ్వరుడైన పరమాత్ముని దివ్య ఆజ్ఞానుసారము, శ్రీమన్నారాయణుని సంపూర్ణ ప్రీత్యర్థమై (కృపాకటాక్షముల కొరకు)...`;

    case 'kn':
      return `${samvatsara} ಎಂಬ ಹೆಸರಿನ ಪವಿತ್ರ ಸಂವತ್ಸರದಲ್ಲಿ, ${isUttara ? 'ಉತ್ತರಾಯಣ ಪುಣ್ಯಕಾಲದಲ್ಲಿ' : 'ದಕ್ಷಿಣಾಯನ ಪುಣ್ಯಕಾಲದಲ್ಲಿ'}, ${rithu} ಋತುವಿನಲ್ಲಿ, ${month} ಮಾಸದಲ್ಲಿ, ${isShukla ? 'ಶುಕ್ಲಪಕ್ಷದಲ್ಲಿ (ಬೆಳುದಿಂಗಳ ಪಕ್ಷ)' : 'ಕೃಷ್ಣಪಕ್ಷದಲ್ಲಿ (ಕತ್ತಲೆಯ ಪಕ್ಷ)'}, ಪವಿತ್ರವಾದ ${tithi} ತಿಥಿಯಾದ ಈ ಮಂಗಳಕರ ದಿನದಲ್ಲಿ, ${vInfo.kn}ದಂದು, ${nakName} ನಕ್ಷತ್ರದೊಂದಿಗೆ ಕೂಡಿದ ಶುಭ ವೇಳೆಯಲ್ಲಿ, ಮಂಗಳಕರವಾದ ಶ್ರೀ ವಿಷ್ಣು ಯೋಗ, ವಿಷ್ಣು ಕರಣ, ಶುಭ ಯೋಗ ಹಾಗೂ ಶುಭ ಕರಣಗಳಿಂದ ಕೂಡಿ, ಇಂತಹ ಸಕಲ ದಿವ್ಯ ಮಂಗಳ ಗುಣವಿಶೇಷಗಳಿಂದ ಶೋಭಿಸುವ ಈ ಪರಮ ಪವಿತ್ರ ಶುಭ ತಿಥಿಯಲ್ಲಿ, ಸರ್ವೇಶ್ವರನಾದ ಭಗವಂತನ ದಿವ್ಯ ಆಜ್ಞೆಯಂತೆ, ಶ್ರೀಮನ್ನಾರಾಯಣನ ಪರಿಪೂರ್ಣ ಪ್ರೀತಿ ಮತ್ತು ಅನುಗ್ರಹಕ್ಕಾಗಿ...`;

    case 'ml':
      return `${samvatsara} എന്ന് നാമധേയമുള്ള പുണ്യ വർഷത്തിൽ, ${isUttara ? 'ഉത്തരായന പുണ്യകാലത്ത്' : 'ദക്ഷിണായന പുണ്യകാലത്ത്'}, ${rithu} ഋതുവിൽ, ${month} മാസത്തിൽ, ${isShukla ? 'ശുക്ലപക്ഷത്തിൽ (വെളുത്ത പക്ഷം)' : 'കൃഷ്ണപക്ഷത്തിൽ (കറുത്ത പക്ഷം)'}, പവിത്രമായ ${tithi} തിഥിയായ ഈ പുണ്യദിനത്തിൽ, ${vInfo.ml} ദിനത്തിൽ, ${nakName} നക്ഷത്രത്തോടു ചേർന്നുള്ള ഈ ശുഭമുഹൂർത്തത്തിൽ, മംഗളകരമായ ശ്രീ വിഷ്ണു യോഗം, വിഷ്ണു കരണം, ശുഭ യോഗം, ശുഭ കരണം എന്നിവയാൽ അനുഗൃഹീതമായതും, സർവ്വ ദിവ്യ ഗുണവിശേഷങ്ങളാലും അലങ്കൃതമായ ഈ പരമ പവിത്ര ശുഭതിഥിയിൽ, സർവ്വേശ്വരനായ പരമാത്മാവിന്റെ ദിവ്യാജ്ഞയാൽ, ശ്രീമൻ നാരായണന്റെ പരമ പ്രീതിക്കും കാരുണ്യത്തിനുമായി...`;

    case 'sa':
      return `${samvatsara}-नाम्नि संवत्सरे, ${isUttara ? 'उत्तरायणे' : 'दक्षिणायने'} पुण्ये काले, ${rithu}-ऋतौ, ${month}-मासे, ${isShukla ? 'शुक्लपक्षे' : 'कृष्णपक्षे'}, पुण्यायां ${tithi}-तिथौ, ${vInfo.devanagari}-वासरे, ${nakName}-नक्षत्रेण युक्तायां शुभवेलायाम्, श्रीविष्णुयोग-विष्णुकरण-शुभयोग-शुभकरणादिसमन्वितायाम्, एवंविध-कल्याणगुणविशेषण-विशिष्टायाम् अस्यां परमपवित्रायां शुभतिथौ, सर्वेश्वरस्य भगवतः दिव्य-आज्ञया श्रीमन्नारायणस्य प्रीति-प्रसादाय...`;

    case 'mr':
      return `${samvatsara} नावाच्या पवित्र संवत्सरामध्ये, ${isUttara ? 'उत्तरायण पुण्यकाळात' : 'दक्षिणायन पुण्यकाळात'}, ${rithu} ऋतूमध्ये, ${month} महिन्यात, ${isShukla ? 'शुक्लपक्षात' : 'कृष्णपक्षात'}, पवित्र ${tithi} तिथीच्या या मंगलदिनी, ${vInfo.mr} दिवशी, ${nakName} नक्षत्राने युक्त अशा शुभ मुहूर्तावर, मंगलमय श्रीविष्णु योग, विष्णू करण, शुभ योग व शुभ करणाने संपन्न, अशा सर्व दिव्य कल्याणकारी गुणविशेषांनी युक्त असलेल्या या अत्यंत पवित्र शुभ तिथीला, परमेश्वर भगवंतांच्या दिव्य आज्ञेने, श्रीमन्नारायणाच्या संपूर्ण प्रीत्यर्थ व कृपेसाठी...`;

    case 'bn':
      return `${samvatsara} নামক পবিত্র সংবৎসরে, ${isUttara ? 'উত্তরায়ণ পুণ্যকালে' : 'দক্ষিণায়ন পুণ্যকালে'}, ${rithu} ঋতুতে, ${month} মাসে, ${isShukla ? 'শুক্লপক্ষে' : 'কৃষ্ণপক্ষে'}, পবিত্র ${tithi} তিথির এই শুভ দিনে, ${vInfo.bn}বারে, ${nakName} নক্ষত্রযুক্ত এই শুভ লগ্নে, মঙ্গলময় শ্রী বিষ্ণু যোগ, বিষ্ণু করণ, শুভ যোগ ও শুভ করণে সুশোভিত, এই সকল পরম কল্যাণময় গুণাবলীতে বিভূষিত এই মহাপবিত্র শুভ তিথিতে, পরমেশ্বর শ্রীভগবানের দিব্য আদেশে এবং শ্রীমন্-নারায়ণের পরম প্রীতি ও কৃপাকটাক্ষ লাভের উদ্দেশ্যে...`;

    case 'en':
    default:
      return `In the sacred year named ${samvatsara || data.samvatsaraNameSanskrit}, during the auspicious ${isUttara ? 'Northern course (Uttarayana)' : 'Southern course (Dakshinayana)'}, in ${data.rithuSanskrit} season, in the solar month of ${data.solarMonthNameSanskrit}, ${isShukla ? 'in the waxing fortnight (Shukla Paksha)' : 'in the waning fortnight (Krishna Paksha)'}, on the sacred day of ${data.tithiNameSanskrit} tithi, on ${vInfo.en}, combined with the auspicious star of ${nakName}, endowed with divine Sri Vishnu Yoga, Sri Vishnu Karana, auspicious Yoga and Karana, adorned with all these exalted spiritual virtues on this distinguished sacred auspicious day, by the divine command of the Supreme Lord and solely for the pleasure and grace of Lord Sriman Narayana...`;
  }
};

// Precise script mappings for full Vedic Sankalpam Mantra recitation across languages
const SANKALPAM_TITHI_SUFFIX_SCRIPT: Record<number, Record<SupportedLanguage, string>> = {
  1: { en: 'Prathamaayam', sa: 'प्रथमायाम्', mr: 'प्रथमायाम्', ta: 'ப்ரதமாயாம்', te: 'ప్రథమాయాం', kn: 'ಪ್ರಥಮಾಯಾಂ', ml: 'പ്രഥമായാം', bn: 'প্রথমাযাং' },
  2: { en: 'Dvithiyaayam', sa: 'द्वितीयायाम्', mr: 'द्वितीयायाम्', ta: 'த்விதீயாயாம்', te: 'ద్వితీయాయాం', kn: 'ದ್ವಿತೀಯಾಯಾಂ', ml: 'ദ്വിതീയായാം', bn: 'দ্বিতীযাযাং' },
  3: { en: 'Thrithiyaayam', sa: 'तृतीयायाम्', mr: 'तृतीयायाम्', ta: 'த்ருதீயாயாம்', te: 'తృతీయాయాం', kn: 'ತೃತೀಯಾಯಾಂ', ml: 'തൃതീയായാം', bn: 'তৃতীযাযাং' },
  4: { en: 'Chathurthyaam', sa: 'चतुर्थ्याम्', mr: 'चतुर्थ्याम्', ta: 'சதுர்த்யாம்', te: 'చతుర్థ్యాం', kn: 'ಚತುರ್ಥ್ಯಾಂ', ml: 'ചതുർത്ഥ്യാം', bn: 'চতুর্থ্যাং' },
  5: { en: 'Panchamyaam', sa: 'पञ्चम्याम्', mr: 'पञ्चम्याम्', ta: 'பஞ்சமியாம்', te: 'పంచమ్యాం', kn: 'ಪಂಚಮ್ಯಾಂ', ml: 'പഞ്ചമ്യാം', bn: 'পঞ্চম্যাং' },
  6: { en: 'Shashtyaam', sa: 'षष्ठ्याम्', mr: 'षष्ठ्याम्', ta: 'ஷஷ்ட்யாம்', te: 'షష్ఠ్యాం', kn: 'ಷಷ್ಠ್ಯಾಂ', ml: 'ഷഷ്ഠ്യാം', bn: 'ষষ্ঠ্যাং' },
  7: { en: 'Sapthamyaam', sa: 'सप्तम्याम्', mr: 'सप्तम्याम्', ta: 'ஸப்தமியாம்', te: 'సప్తమ్యాం', kn: 'ಸಪ್ತಮ್ಯಾಂ', ml: 'സപ്തമ്യാം', bn: 'সপ্তম্যাং' },
  8: { en: 'Ashtamyaam', sa: 'अष्टम्याम्', mr: 'अष्टम्याम्', ta: 'அஷ்டமியாம்', te: 'అష్టమ్యాం', kn: 'ಅಷ್ಟಮ್ಯಾಂ', ml: 'അഷ്ടമ്യാം', bn: 'অষ্টম্যাং' },
  9: { en: 'Navamyaam', sa: 'नवम्याम्', mr: 'नवम्याम्', ta: 'நவமியாம்', te: 'నవమ్యాం', kn: 'ನವಮ್ಯಾಂ', ml: 'നവമ്യാം', bn: 'নবম্যাং' },
  10: { en: 'Dashamyaam', sa: 'दशम्याम्', mr: 'दशम्याम्', ta: 'தசமியாம்', te: 'దశమ్యాం', kn: 'ದಶಮ್ಯಾಂ', ml: 'ദശമ്യാം', bn: 'দশম্যাং' },
  11: { en: 'Ekaadashyaam', sa: 'एकादश्याम्', mr: 'एकादश्याम्', ta: 'ஏகாதச்யாம்', te: 'ఏకాదశ్యాం', kn: 'ಏಕಾದಶ್ಯಾಂ', ml: 'ഏകാദശ്യാം', bn: 'একাদশ্যাং' },
  12: { en: 'Dvaadashyaam', sa: 'द्वादश्याम्', mr: 'द्वादश्याम्', ta: 'த்வாதச்யாம்', te: 'ద్వాదశ్యాం', kn: 'ದ್ವಾದಶ್ಯಾಂ', ml: 'ദ്വാദശ്യാം', bn: 'দ্বাদশ্যাং' },
  13: { en: 'Thrayodashyaam', sa: 'त्रयोदश्याम्', mr: 'त्रयोदश्याम्', ta: 'த்ரயோதச்யாம்', te: 'త్రయోదశ్యాం', kn: 'ತ್ರಯೋದಶ್ಯಾಂ', ml: 'ത്രയോദശ്യാം', bn: 'ত্রযোদশ্যাং' },
  14: { en: 'Chathurdashyaam', sa: 'चतुर्दश्याम्', mr: 'चतुर्दश्याम्', ta: 'சதுர்தச்யாம்', te: 'చతుర్దశ్యాం', kn: 'ಚತುರ್ದಶ್ಯಾಂ', ml: 'ചതുർദ്ദശ്യാം', bn: 'চতুর্দশ্যাং' },
  15: { en: 'Pournamaasyaam', sa: 'पौर्णमास्याम्', mr: 'पौर्णमास्याम्', ta: 'பௌர்ணமாஸ்யாம்', te: 'పౌర్ణమాస్యాం', kn: 'ಪೌರ್ಣಮಾಸ್ಯಾಂ', ml: 'പൗർണ്ണമാസ്യാം', bn: 'পৌর্ণমাস্যাং' },
  16: { en: 'Prathamaayam', sa: 'प्रथमायाम्', mr: 'प्रथमायाम्', ta: 'ப்ரதமாயாம்', te: 'ప్రథమాయాం', kn: 'ಪ್ರಥಮಾಯಾಂ', ml: 'പ്രഥമായാം', bn: 'প্রথমাযাং' },
  17: { en: 'Dvithiyaayam', sa: 'द्वितीयायाम्', mr: 'द्वितीयायाम्', ta: 'த்விதீயாயாம்', te: 'ద్వితీయాయాం', kn: 'ದ್ವಿತೀಯಾಯಾಂ', ml: 'ദ്വിതീയായാം', bn: 'দ্বিতীযাযাং' },
  18: { en: 'Thrithiyaayam', sa: 'तृतीयायाम्', mr: 'तृतीयायाम्', ta: 'த்ருதீயாயாம்', te: 'తృతీయాయాం', kn: 'ತೃತೀಯಾಯಾಂ', ml: 'തൃതീയായാം', bn: 'তৃতীযাযাং' },
  19: { en: 'Chathurthyaam', sa: 'चतुर्थ्याम्', mr: 'चतुर्थ्याम्', ta: 'சதுர்த்யாம்', te: 'చతుర్థ్యాం', kn: 'ಚತುರ್ಥ್ಯಾಂ', ml: 'ചതുർത്ഥ്യാം', bn: 'চতুর্থ্যাং' },
  20: { en: 'Panchamyaam', sa: 'पञ्चम्याम्', mr: 'पञ्चम्याम्', ta: 'பஞ்சமியாம்', te: 'పంచమ్యాం', kn: 'ಪಂಚಮ್ಯಾಂ', ml: 'പഞ്ചമ്യാം', bn: 'পঞ্চম্যাং' },
  21: { en: 'Shashtyaam', sa: 'षष्ठ्याम्', mr: 'षष्ठ्याम्', ta: 'ஷஷ்ட்யாம்', te: 'షష్ఠ్యాం', kn: 'ಷಷ್ಠ್ಯಾಂ', ml: 'ഷഷ്ഠ്യാം', bn: 'ষষ্ঠ্যাং' },
  22: { en: 'Sapthamyaam', sa: 'सप्तम्याम्', mr: 'सप्तम्याम्', ta: 'ஸப்தமியாம்', te: 'సప్తమ్యాం', kn: 'ಸಪ್ತಮ್ಯಾಂ', ml: 'സപ്തമ്യാം', bn: 'সপ্তম্যাং' },
  23: { en: 'Ashtamyaam', sa: 'अष्टम्याम्', mr: 'अष्टम्याम्', ta: 'அஷ்டமியாம்', te: 'అష్టమ్యాం', kn: 'ಅಷ್ಟಮ್ಯಾಂ', ml: 'അഷ്ടമ്യാം', bn: 'অষ্টম্যাং' },
  24: { en: 'Navamyaam', sa: 'नवम्याम्', mr: 'नवम्याम्', ta: 'நவமியாம்', te: 'నవమ్యాం', kn: 'ನವಮ್ಯಾಂ', ml: 'നവമ്യാം', bn: 'নবম্যাং' },
  25: { en: 'Dashamyaam', sa: 'दशम्याम्', mr: 'दशम्याम्', ta: 'தசமியாம்', te: 'దశమ్యాం', kn: 'ದಶಮ್ಯಾಂ', ml: 'ദശമ്യാം', bn: 'দশম্যাং' },
  26: { en: 'Ekaadashyaam', sa: 'एकादश्याम्', mr: 'एकादश्याम्', ta: 'ஏகாதச்யாம்', te: 'ఏకాదశ్యాం', kn: 'ಏಕಾದಶ್ಯಾಂ', ml: 'ഏകാദശ്യാം', bn: 'একাদশ্যাং' },
  27: { en: 'Dvaadashyaam', sa: 'द्वादश्याम्', mr: 'द्वादश्याम्', ta: 'த்வாதச்யாம்', te: 'ద్వాదశ్యాం', kn: 'ದ್ವಾದಶ್ಯಾಂ', ml: 'ദ്വാദശ്യാം', bn: 'দ্বাদশ্যাং' },
  28: { en: 'Thrayodashyaam', sa: 'त्रयोदश्याम्', mr: 'त्रयोदश्याम्', ta: 'த்ரயோதச்யாம்', te: 'త్రయోదశ్యాం', kn: 'ತ್ರಯೋದಶ್ಯಾಂ', ml: 'ത്രയോദശ്യാം', bn: 'ত্রযোদশ্যাং' },
  29: { en: 'Chathurdashyaam', sa: 'चतुर्दश्याम्', mr: 'चतुर्दश्याम्', ta: 'சதுர்தச்யாம்', te: 'చతుర్దశ్యాం', kn: 'ಚತುರ್ದಶ್ಯಾಂ', ml: 'ചതുർദ്ദശ്യാം', bn: 'চতুর্দশ্যাং' },
  30: { en: 'Amaavaasyaam', sa: 'अमावास्यायाम्', mr: 'अमावास्यायाम्', ta: 'அமாவாஸ்யாயாம்', te: 'అమావాస్యాయాం', kn: 'ಅಮಾವಾಸ್ಯಾಯಾಂ', ml: 'അമാവാസ്യായാം', bn: 'অমাবস্যাযাং' },
};

const SANKALPAM_RITHU_RITHOW_MAP: Record<string, Record<SupportedLanguage, string>> = {
  Vasanta: { en: 'Vasantha rithow', sa: 'वसन्त ऋतौ', mr: 'वसन्त ऋतौ', ta: 'வஸந்த ருதௌ', te: 'వసంత ఋతౌ', kn: 'ವಸಂತ ಋತೌ', ml: 'വസന്ത ഋതൗ', bn: 'বসন্ত ঋতৌ' },
  Grishma: { en: 'Greeshma rithow', sa: 'ग्रीष्म ऋतौ', mr: 'ग्रीष्म ऋतौ', ta: 'க்ரீஷ்ம ருதௌ', te: 'గ్రీష్మ ఋతౌ', kn: 'ಗ್ರೀಷ್ಮ ಋತೌ', ml: 'ഗ്രീഷ്മ ഋതൗ', bn: 'গ্রীষ্ম ঋতৌ' },
  Varsha: { en: 'Varsha rithow', sa: 'वर्षा ऋतौ', mr: 'वर्षा ऋतौ', ta: 'வர்ஷ ருதௌ', te: 'వర్ష ఋతౌ', kn: 'ವರ್ಷ ಋತೌ', ml: 'വർഷ ഋതൗ', bn: 'বর্ষা ঋতৌ' },
  Sharad: { en: 'Sharath rithow', sa: 'शरद् ऋतौ', mr: 'शरद् ऋतौ', ta: 'சரத் ருதௌ', te: 'శరద్ ఋతౌ', kn: 'ಶರದ್ ಋತೌ', ml: 'ശരദ് ഋതൗ', bn: 'শরৎ ঋতৌ' },
  Hemanta: { en: 'Hemantha rithow', sa: 'हेमन्त ऋतौ', mr: 'हेमन्त ऋतौ', ta: 'ஹேமந்த ருதௌ', te: 'హేమంత ఋతౌ', kn: 'ಹೇಮಂತ ಋತೌ', ml: 'ഹേമന്ത ഋതൗ', bn: 'হেমন্ত ঋতৌ' },
  Shishira: { en: 'Shishira rithow', sa: 'शिशिर ऋतौ', mr: 'शिशिर ऋतौ', ta: 'சிசிர ருதௌ', te: 'శిశిర ఋతౌ', kn: 'ಶಿಶಿರ ಋತೌ', ml: 'ശിശിര ഋതൗ', bn: 'শিশির ঋতৌ' },
};

const SANKALPAM_RASHI_MAASE_MAP: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Mesha maasE', sa: 'मेष मासे', mr: 'मेष मासे', ta: 'மேஷ மாஸே', te: 'మేష మాసే', kn: 'ಮೇಷ ಮಾಸೇ', ml: 'മേട മാസേ', bn: 'মেষ মাসে' },
  1: { en: 'Vrishabha maasE', sa: 'वृषभ मासे', mr: 'वृषभ मासे', ta: 'ரிஷப மாஸே', te: 'వృషభ మాసే', kn: 'ವೃಷಭ ಮಾಸೇ', ml: 'ഇടവ മാസേ', bn: 'বৃষ মাসে' },
  2: { en: 'Mithuna maasE', sa: 'मिथुन मासे', mr: 'मिथुन मासे', ta: 'மிதுன மாஸே', te: 'మిథున మాసే', kn: 'ಮಿಥುನ ಮಾಸೇ', ml: 'മിഥുന മാസേ', bn: 'মিথুন মাসে' },
  3: { en: 'Kataka maasE', sa: 'कर्कट मासे', mr: 'कर्क मासे', ta: 'கடக மாஸே', te: 'కర్కాటక మాసే', kn: 'ಕರ್ಕಾಟಕ ಮಾಸೇ', ml: 'കർക്കടക മാസേ', bn: 'কর্কট মাসে' },
  4: { en: 'Simha maasE', sa: 'सिंह मासे', mr: 'सिंह मासे', ta: 'ஸிம்ம மாஸே', te: 'సింహ మాసే', kn: 'ಸಿಂಹ ಮಾಸೇ', ml: 'ചിങ്ങ മാസേ', bn: 'সিংহ মাসে' },
  5: { en: 'Kanya maasE', sa: 'कन्या मासे', mr: 'कन्या मासे', ta: 'கன்யா மாஸே', te: 'కన్యా మాసే', kn: 'ಕನ್ಯಾ ಮಾಸೇ', ml: 'കന്നി മാസേ', bn: 'কন্যা মাসে' },
  6: { en: 'Tula maasE', sa: 'तुला मासे', mr: 'तुला मासे', ta: 'துலா மாஸே', te: 'తులా మాసే', kn: 'ತುಲಾ ಮಾಸೇ', ml: 'തുലാ മാസേ', bn: 'তুলা মাসে' },
  7: { en: 'Vrischika maasE', sa: 'वृश्चिक मासे', mr: 'वृश्चिक मासे', ta: 'வ்ருச்சிக மாஸே', te: 'వృశ్చిక మాసే', kn: 'ವೃಶ್ಚಿಕ ಮಾಸೇ', ml: 'വൃശ്ചിക മാസേ', bn: 'বৃশ্চিক মাসে' },
  8: { en: 'Dhanus maasE', sa: 'धनुर् मासे', mr: 'धनु मासे', ta: 'தநுர் மாஸே', te: 'ధనుర్ మాసే', kn: 'ಧನುರ್ ಮಾಸೇ', ml: 'ധനു മാസേ', bn: 'ধনু মাসে' },
  9: { en: 'Makara maasE', sa: 'मकर मासे', mr: 'मकर मासे', ta: 'மகர மாஸே', te: 'మకర మాసే', kn: 'ಮಕರ ಮಾಸೇ', ml: 'മകര മാസേ', bn: 'মকর মাসে' },
  10: { en: 'Kumbha maasE', sa: 'कुम्भ मासे', mr: 'कुम्भ मासे', ta: 'கும்ப மாஸே', te: 'కుంభ మాసే', kn: 'ಕುಂಭ ಮಾಸೇ', ml: 'കുംഭ മാസേ', bn: 'কুম্ভ মাসে' },
  11: { en: 'Meena maasE', sa: 'मीन मासे', mr: 'मीन मासे', ta: 'மீன மாஸே', te: 'మీన మాసే', kn: 'ಮೀನ ಮಾಸೇ', ml: 'മീന മാസേ', bn: 'মীন মাসে' },
};

const SANKALPAM_PAKSHA_PAKSHE_MAP: Record<'Shukla' | 'Krishna', Record<SupportedLanguage, string>> = {
  Shukla: { en: 'Shukla pakshE', sa: 'शुक्ल पक्षे', mr: 'शुक्ल पक्षे', ta: 'சுக்ல பக்ஷே', te: 'శుక్ల పక్షే', kn: 'ಶುಕ್ಲ ಪಕ್ಷೇ', ml: 'ശുക്ല പക്ഷേ', bn: 'শুক্ল পক্ষে' },
  Krishna: { en: 'Krishna pakshE', sa: 'कृष्ण पक्षे', mr: 'कृष्ण पक्षे', ta: 'க்ருஷ்ண பக்ஷே', te: 'కృష్ణ పక్షే', kn: 'ಕೃಷ್ಣ ಪಕ್ಷೇ', ml: 'കൃഷ്ണ പക്ഷേ', bn: 'কৃষ্ণ পক্ষে' },
};

const SANKALPAM_AYANAM_AYANE_MAP: Record<'Uttarayana' | 'Dakshinayana', Record<SupportedLanguage, string>> = {
  Uttarayana: { en: 'UttaraayanE', sa: 'उत्तरायणे', mr: 'उत्तरायणे', ta: 'உத்தராயணே', te: 'ఉత్తరాయణే', kn: 'ಉತ್ತರಾಯಣೇ', ml: 'ഉത്തരായണേ', bn: 'উত্তরায়ণে' },
  Dakshinayana: { en: 'DakshinaayanE', sa: 'दक्षिणायने', mr: 'दक्षिणायने', ta: 'தக்ஷிணாயனே', te: 'దక్షిణాయనే', kn: 'ದಕ್ಷಿಣಾಯನೇ', ml: 'ദക്ഷിണായനേ', bn: 'দক্ষিণায়নে' },
};

const SANKALPAM_SHUBHA_THITHOW_MAP: Record<SupportedLanguage, string> = {
  en: 'Śubha-thithow',
  sa: 'शुभतिथौ',
  mr: 'शुभतिथौ',
  ta: 'சுப திதௌ',
  te: 'శుభతిథౌ',
  kn: 'ಶುಭತಿಥೌ',
  ml: 'ശുഭതിഥൗ',
  bn: 'শুভতিথৌ',
};

const SANKALPAM_VASARA_VASARE_MAP: Record<number, Record<SupportedLanguage, string>> = {
  0: { en: 'Bhanu vāsarE', sa: 'भानु वासरे', mr: 'भानु वासरे', ta: 'பாநு வாஸரே', te: 'భాను వాసరే', kn: 'ಭಾನು ವಾಸರೇ', ml: 'ഭാനു വാസരേ', bn: 'ভানু বাসরে' },
  1: { en: 'Indu vāsarE', sa: 'इन्दु वासरे', mr: 'इन्दु वासरे', ta: 'இந்து வாஸரே', te: 'ఇందు వాసరే', kn: 'ಇಂದು ವಾಸರೇ', ml: 'ഇന്ദു വാസരേ', bn: 'ইন্দু বাসরে' },
  2: { en: 'Bhauma vāsarE', sa: 'भौम वासरे', mr: 'भौम वासरे', ta: 'பௌம வாஸரே', te: 'భౌమ వాసరే', kn: 'ಭೌಮ ವಾಸರೇ', ml: 'ഭൗമ വാസരേ', bn: 'ভৌম বাসরে' },
  3: { en: 'Saumya vāsarE', sa: 'सौम्य वासरे', mr: 'सौम्य वासरे', ta: 'ஸௌம்ய வாஸரே', te: 'సౌమ్య వాసరే', kn: 'ಸೌಮ್ಯ ವಾಸರೇ', ml: 'സൗമ്യ വാസരേ', bn: 'সৌম্য বাসরে' },
  4: { en: 'Guru vāsarE', sa: 'गुरु वासरे', mr: 'गुरु वासरे', ta: 'குரு வாஸரே', te: 'గురు వాసరే', kn: 'ಗುರು ವಾಸರೇ', ml: 'ഗുരു വാസരേ', bn: 'গুরু বাসরে' },
  5: { en: 'Bhrigu vāsarE', sa: 'भृगु वासरे', mr: 'भृगु वासरे', ta: 'ப்ருகு வாஸரே', te: 'భృగు వాసరే', kn: 'ಭೃಗು ವಾಸರೇ', ml: 'ഭൃഗു വാസരേ', bn: 'ভৃগু বাসরে' },
  6: { en: 'Sthira vāsarE', sa: 'स्थिर वासरे', mr: 'स्थिर वासरे', ta: 'ஸ்திர வாஸரே', te: 'స్థిర వాసరే', kn: 'ಸ್ಥಿರ ವಾಸರೇ', ml: 'സ്ഥിര വാസരേ', bn: 'স্থির বাসরে' },
};

const SANKALPAM_ENDING_MAP: Record<SupportedLanguage, string> = {
  en: 'Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham.',
  sa: 'श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं-गुण-विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्री भगवदाज्ञया श्रीमन्नारायण प्रीत्यर्थम्।',
  mr: 'श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं-गुण-विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्री भगवदाज्ञया श्रीमन्नारायण प्रीत्यर्थम्।',
  ta: 'ஸ்ரீ விஷ்ணு யோக, ஸ்ரீ விஷ்ணு கரண, சுப யோக, சுப கரண, ஏவங்குண விசேஷேண விசிஷ்டாயாம் அஸ்யாம் சுப திதௌ, ஸ்ரீ பகவத் ஆக்ஞயா ஸ்ரீமந் நாராயண ப்ரீத்யர்த்தம்...',
  te: 'శ్రీ విష్ణు యోగ, శ్రీ విష్ణు కరణ, శుభ యోగ, శుభ కరణ, ఏవంగుణ విశేషేణ విశిష్టాయాం అస్యాం శుభతిథౌ, శ్రీ భగవదాజ్ఞయా శ్రీమన్-నారాయణ ప్రీత్యర్థం...',
  kn: 'ಶ್ರೀ ವಿಷ್ಣು ಯೋಗ, ಶ್ರೀ ವಿಷ್ಣು ಕರಣ, ಶುಭ ಯೋಗ, ಶುಭ ಕರಣ, ಏವಂಗುಣ ವಿಶೇಷೇಣ ವಿಶಿಷ್ಟಾಯಾಂ ಅಸ್ಯಾಂ ಶುಭತಿಥೌ, ಶ್ರೀ ಭಗವದಾಜ್ಞೆಯಾ ಶ್ರೀಮನ್-ನಾರಾಯಣ ಪ್ರೀತ್ಯರ್ಥಂ...',
  ml: 'ശ്രീ വിഷ്ണു യോഗ, ശ്രീ വിഷ്ണു കരണ, ശുഭ യോഗ, ശുഭ കരണ, ഏവം-ഗുണ വിശേഷേണ വിശിഷ്ടായാം അസ്യാം ശുഭതിഥൗ, ശ്രീ ഭഗവദാജ്ഞയാ ശ്രീമൻ-നാരായണ പ്രീത്യർത്ഥം...',
  bn: 'শ্রী বিষ্ণু যোগ, শ্রী বিষ্ণু করণ, শুভ যোগ, শুভ করণ, এবংগুণ বিশেষেণ বিশিষ্টায়াং অস্যাং শুভতিথৌ, শ্রী ভগবদাজ্ঞায় শ্রীমন্-নারায়ণ প্রীত্যর্থম্...',
};

// Sanskrit mantra transliterated into chosen native script
export const getTransliteratedMantra = (
  sanskritDevanagari: string,
  data: SankalpamElements,
  lang: SupportedLanguage
): string => {
  // If Devanagari is native (sa, mr), return Devanagari
  if (lang === 'sa' || lang === 'mr') {
    return sanskritDevanagari;
  }

  const samvatsaraName = getLocalizedSamvatsara(data.samvatsaraIndex, lang);
  const ayanaKey = data.ayanamSanskrit || 'Uttarayana';
  const ayanaWord = SANKALPAM_AYANAM_AYANE_MAP[ayanaKey]?.[lang] || SANKALPAM_AYANAM_AYANE_MAP[ayanaKey]?.en;

  // Match Rithu
  const rKey = Object.keys(SANKALPAM_RITHU_RITHOW_MAP).find(k => 
    (data.rithuSanskrit || '').toLowerCase().includes(k.toLowerCase())
  ) || 'Vasanta';
  const rithuWord = SANKALPAM_RITHU_RITHOW_MAP[rKey]?.[lang] || SANKALPAM_RITHU_RITHOW_MAP[rKey]?.en;

  // Solar month sign
  const rashiIndex = (((data.solarMonthIndex % 12) + 12) % 12);
  const maasaWord = SANKALPAM_RASHI_MAASE_MAP[rashiIndex]?.[lang] || SANKALPAM_RASHI_MAASE_MAP[rashiIndex]?.en;

  // Paksha
  const pakshaKey = data.paksha === 'Krishna' ? 'Krishna' : 'Shukla';
  const pakshaWord = SANKALPAM_PAKSHA_PAKSHE_MAP[pakshaKey]?.[lang] || SANKALPAM_PAKSHA_PAKSHE_MAP[pakshaKey]?.en;

  // Tithi suffix
  const tithiIdx = Math.max(1, Math.min(30, data.tithiIndex || 1));
  const tithiWord = SANKALPAM_TITHI_SUFFIX_SCRIPT[tithiIdx]?.[lang] || SANKALPAM_TITHI_SUFFIX_SCRIPT[tithiIdx]?.en;

  // Shubha-thithow
  const shubhaThithowWord = SANKALPAM_SHUBHA_THITHOW_MAP[lang] || SANKALPAM_SHUBHA_THITHOW_MAP.en;

  // Vasara
  const vIdx = (data.vasaraIndex !== undefined ? data.vasaraIndex : 0) % 7;
  const vasaraWord = SANKALPAM_VASARA_VASARE_MAP[vIdx]?.[lang] || SANKALPAM_VASARA_VASARE_MAP[vIdx]?.en;

  // Nakshatra
  const nakIdx = data.nakshatraIndex || 1;
  const nakshatraWord = getLocalizedNakshatra(nakIdx, lang);
  const nakshatraEn = data.nakshatraNameSanskrit || getLocalizedNakshatra(nakIdx, 'en');

  // Ending
  const endingWord = SANKALPAM_ENDING_MAP[lang] || SANKALPAM_ENDING_MAP.en;

  if (lang === 'te') {
    return `${samvatsaraName} నామ సంవత్సరే, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraWord} నక్షత్ర-యుక్తాయాం, ${endingWord}`;
  }

  if (lang === 'kn') {
    return `${samvatsaraName} ನಾಮ ಸಂವತ್ಸರೇ, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraWord} ನಕ್ಷತ್ರ-ಯುಕ್ತಾಯಾಂ, ${endingWord}`;
  }

  if (lang === 'ta') {
    return `${samvatsaraName} நாம ஸம்வத்ஸரே, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraWord} நக்ஷத்ர-யுக்தாயாம், ${endingWord}`;
  }

  if (lang === 'ml') {
    return `${samvatsaraName} നാമ സംവത്സരേ, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraWord} നക്ഷത്ര-യുക്തായ‍ാം, ${endingWord}`;
  }

  if (lang === 'bn') {
    return `${samvatsaraName} নাম সংবৎসরে, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraWord} নক্ষত্র-যুক্তায়াং, ${endingWord}`;
  }

  if (lang === 'en') {
    return `${data.samvatsaraNameSanskrit || samvatsaraName} nāma samvatsarE, ${ayanaWord}, ${rithuWord}, ${maasaWord}, ${pakshaWord}, ${tithiWord}, ${shubhaThithowWord}, ${vasaraWord}, ${nakshatraEn} nakshatra-yuktāyām, ${endingWord}`;
  }

  return sanskritDevanagari;
};

// Sun & Moon labels
export const SUN_MOON_LABELS: Record<string, Record<SupportedLanguage, string>> = {
  timingsHeader: {
    en: 'Sun & Moon Timings',
    ta: 'சூரியன் மற்றும் சந்திரன் நேரங்கள்',
    sa: 'सूर्योदय-चन्द्रोदय-वेलाः',
    te: 'సూర్య, చంద్ర కాలములు',
    kn: 'ಸೂರ್ಯ ಮತ್ತು ಚಂದ್ರ ಸಮಯಗಳು',
    ml: 'സൂര്യ-ചന്ദ്ര സമയങ്ങൾ',
    mr: 'सूर्य व चंद्र वेळ',
    bn: 'সূর্য ও চন্দ্র সময়',
  },
  sunrise: {
    en: 'Sunrise',
    ta: 'சூரியோதயம்',
    sa: 'सूर्योदयः',
    te: 'సూర్యోదయము',
    kn: 'ಸೂರ್ಯೋದಯ',
    ml: 'സൂര്യോദയം',
    mr: 'सूर्योदय',
    bn: 'সূর্যোদয়',
  },
  sunset: {
    en: 'Sunset',
    ta: 'சூரியாஸ்தமனம்',
    sa: 'सूर्यास्तः',
    te: 'సూర్యాస్తమయము',
    kn: 'ಸೂರ್ಯಾಸ್ತ',
    ml: 'സൂര്യാസ്തമയം',
    mr: 'सूर्यास्त',
    bn: 'সূর্যাস্ত',
  },
  moonrise: {
    en: 'Moonrise',
    ta: 'சந்திரோதயம்',
    sa: 'चन्द्रोदयः',
    te: 'చంద్రోదయము',
    kn: 'ಚಂದ್ರೋದಯ',
    ml: 'ചന്ദ്രോദയം',
    mr: 'चंद्रोदय',
    bn: 'চন্দ্রোদয়',
  },
  moonset: {
    en: 'Moonset',
    ta: 'சந்திராஸ்தமனம்',
    sa: 'चन्द्रास्तः',
    te: 'చంద్రాస్తమయము',
    kn: 'ಚಂದ್ರಾಸ್ತ',
    ml: 'ചന്ദ്രാസ്തമയം',
    mr: 'चंद्रास्त',
    bn: 'চন্দ্রাস্ত',
  },
  solarNoon: {
    en: 'Solar Noon',
    ta: 'நடுப்பகல்',
    sa: 'मध्याह्नः',
    te: 'మధ్యాహ్నము',
    kn: 'ಮಧ್ಯಾಹ್ನ',
    ml: 'മധ്യാഹ്നം',
    mr: 'माध्यान्ह',
    bn: 'মধ্যাহ্ন',
  },
  dayLength: {
    en: 'Day Length',
    ta: 'பகல் அளவு',
    sa: 'दिनमानम्',
    te: 'పగటి కాలము',
    kn: 'ಹಗಲಿನ ಅವಧಿ',
    ml: 'പകൽ സമയം',
    mr: 'दिनमान',
    bn: 'দিবামান',
  },
};

// Festival Categories in all languages
export const FESTIVAL_CATEGORIES_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  All: { en: 'All', ta: 'அனைத்தும்', sa: 'सर्वाणि', te: 'అన్నీ', kn: 'ಎಲ್ಲಾ', ml: 'എല്ലാം', mr: 'सर्व', bn: 'সকল' },
  Bhagavan: { en: 'Bhagavan', ta: 'பகவான் அவதாரம்', sa: 'भगवदवताराः', te: 'భగవానుడు', kn: 'ಭಗವಾನ್', ml: 'ഭഗവാൻ', mr: 'भगवान', bn: 'ভগবান' },
  Utsavam: { en: 'Utsavam', ta: 'உற்சவம்', sa: 'उत्सवाः', te: 'ఉత్సవము', kn: 'ಉತ್ಸವ', ml: 'ഉത്സവം', mr: 'उत्सव', bn: 'উৎসব' },
  Vratam: { en: 'Vratam', ta: 'விரதம்', sa: 'व्रतानि', te: 'వ్రతము', kn: 'ವ್ರತ', ml: 'വ്രതം', mr: 'व्रत', bn: 'ব্রত' },
  Ekadashi: { en: 'Ekadashi', ta: 'ஏகாதசி', sa: 'एकादशी', te: 'ఏకాదశి', kn: 'ಏಕಾದಶಿ', ml: 'ഏകാദശി', mr: 'एकादशी', bn: 'একাদশী' },
  Sankranti: { en: 'Sankranti', ta: 'சங்கராந்தி', sa: 'संक्रान्तिः', te: 'సంక్రాంతి', kn: 'ಸಂಕ್ರಾಂತಿ', ml: 'സംക്രാന്തി', mr: 'संक्रांती', bn: 'সংক্রান্তি' },
  Azhvar: { en: 'Azhvar', ta: 'ஆழ்வார்', sa: 'आऴ्वार', te: 'ఆళ్వారు', kn: 'ಆಳ್ವಾರ್', ml: 'ആഴ്വാർ', mr: 'आळ्वार', bn: 'আলবার' },
  Acharya: { en: 'Acharya', ta: 'ஆசார்யர்', sa: 'आचार्यः', te: 'ఆచార్యులు', kn: 'ಆಚಾರ್ಯ', ml: 'ആചാര്യൻ', mr: 'आचार्य', bn: 'আচার্য' },
};

// SNDG view subtabs localized
export const SNDG_SUBTABS_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  pontiffs: {
    en: 'Mutt & Ashramam Pontiffs',
    ta: 'ஜீயர் திருநட்சத்திரங்கள்',
    sa: 'यति-तिरुऋक्षाणि',
    te: 'జీయర్ తిరునక్షత్రములు',
    kn: 'ಜೀಯರ್ ತಿರುನಕ್ಷತ್ರಗಳು',
    ml: 'ജീവർ തിരുനക്ഷത്രങ്ങൾ',
    mr: 'जीयर तिरुनक्षत्र',
    bn: 'জীয়র তিরুনক্ষত্র',
  },
  thiruvonam: {
    en: 'Monthly Thiruvonam Days',
    ta: 'மாதாந்திர திருவோணம்',
    sa: 'मासिक-श्रवणम्',
    te: 'నెలవారీ శ్రవణము',
    kn: 'ಮಾಸಿಕ ಶ್ರವಣ ದಿನಗಳು',
    ml: 'മാസ തിരുവോണം',
    mr: 'मासिक श्रवण दिवस',
    bn: 'মাসিক শ্রবণ দিন',
  },
  azhvars: {
    en: 'The 12 Azhvars',
    ta: 'பன்னிரு ஆழ்வார்கள்',
    sa: 'द्वादश-आऴ्वाराः',
    te: 'పన్నెండు మంది ఆళ్వారులు',
    kn: '೧೨ ಆಳ್ವಾರುಗಳು',
    ml: 'പന്ത്രണ്ട് ആഴ്‌വാർമാർ',
    mr: '१२ आळ्वार',
    bn: '১২ আল্বার',
  },
  acharyas: {
    en: 'Poorvacharyas',
    ta: 'பூர்வாசாரியர்கள்',
    sa: 'पूर्वाचार्याः',
    te: 'పూర్వాచార్యులు',
    kn: 'ಪೂರ್ವಾಚಾರ್ಯರು',
    ml: 'പൂർവ്വാചാര്യന്മാർ',
    mr: 'पूर्वाचार्य',
    bn: 'পূর্বাচার্যগণ',
  },
};

// Tarpanam subtabs localized
export const TARPANAM_SUBTABS_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  all_tarpanam: {
    en: '1. All Tarpanam Dates',
    ta: '1. அனைத்து தர்ப்பண நாட்கள்',
    sa: '१. सर्व-तर्पण-दिनानि',
    te: '1. అన్ని తర్పణ దినములు',
    kn: '೧. ಎಲ್ಲಾ ತರ್ಪಣ ದಿನಗಳು',
    ml: '1. എല്ലാ തർപ്പണ ദിനങ്ങളും',
    mr: '१. सर्व तर्पण दिवस',
    bn: '১. সমস্ত তর্পণ দিন',
  },
  amavasya: {
    en: '2. Amavasya Tarpanam (12)',
    ta: '2. அமாவாசை தர்ப்பணம் (12)',
    sa: '२. अमावास्या-तर्पणम् (१२)',
    te: '2. అమావాస్య తర్పణము (12)',
    kn: '೨. ಅಮಾವಾಸ್ಯೆ ತರ್ಪಣ (೧೨)',
    ml: '2. അമാവാസി തർപ്പണം (12)',
    mr: '२. अमावस्या तर्पण (१२)',
    bn: '২. অমাবস্যা তর্পণ (১২)',
  },
  maasa_pirappu: {
    en: '3. Maasa Pirappu (Sankranti)',
    ta: '3. மாதப் பிறப்பு (ஸங்க்ரமணம்)',
    sa: '३. संक्रान्ति-तर्पणम्',
    te: '3. మాస సంక్రాంతి',
    kn: '೩. ಮಾಸ ಸಂಕ್ರಾಂತಿ',
    ml: '3. മാസ സംക്രാന്തി',
    mr: '३. संक्रांती तर्पण',
    bn: '३. সংক্রান্তি তর্পণ',
  },
  mahalaya: {
    en: '4. Mahalaya Paksha (15 Days)',
    ta: '4. மஹாளய பக்ஷம் (15 நாட்கள்)',
    sa: '४. महालय-पक्षः (१५ दिनानि)',
    te: '4. మహాలయ పక్షము (15 రోజులు)',
    kn: '೪. ಮಹಾಲಯ ಪಕ್ಷ (೧೫ ದಿನಗಳು)',
    ml: '4. മഹാലയ പക്ഷം (15 ദിവസങ്ങൾ)',
    mr: '४. महालय पक्ष (१५ दिवस)',
    bn: '৪. মহালয় পক্ষ (১৫ দিন)',
  },
  eclipse: {
    en: '5. Grahana Tarpanam (Eclipses)',
    ta: '5. கிரகண தர்ப்பணம்',
    sa: '५. ग्रहण-तर्पणम्',
    te: '5. గ్రహణ తర్పణము',
    kn: '೫. ಗ್ರಹಣ ತರ್ಪಣ',
    ml: '5. ഗ്രഹണ തർപ്പണം',
    mr: '५. ग्रहण तर्पण',
    bn: '৫. গ্রহণ তর্পণ',
  },
  shraddham: {
    en: '6. Shrardham',
    ta: '6. ச்ராத்தம்',
    sa: '६. श्राद्धम्',
    te: '6. శ్రాద్ధము',
    kn: '೬. ಶ್ರಾದ್ಧ',
    ml: '6. ശ്രാദ്ധം',
    mr: '६. श्राद्ध',
    bn: '৬. শ্রাদ্ধ',
  },
};

export const GLOBAL_UI_LABELS: Record<string, Record<SupportedLanguage, string>> = {
  coreElementsHeader: {
    en: 'Core Panchangam Elements',
    ta: 'பஞ்சாங்க அங்கம்',
    sa: 'पञ्चाङ्गाङ्गम्',
    te: 'పంచాంగ అంగములు',
    kn: 'ಪಂಚಾಂಗ ಅಂಗಗಳು',
    ml: 'പഞ്ചാംഗ അംഗങ്ങൾ',
    mr: 'पंचांग अंगे',
    bn: 'পঞ্চাঙ্গ অঙ্গ',
  },
  sauramanaTradition: {
    en: 'Sauramana Solar Tradition',
    ta: 'சௌரமான சூரிய மரபு',
    sa: 'सौरमान-परम्परा',
    te: 'సౌరమాన సంప్రదాయము',
    kn: 'ಸೌರಮಾನ ಸಂಪ್ರದಾಯ',
    ml: 'സൗരമാന സമ്പ്രദായം',
    mr: 'सौरमान परंपरा',
    bn: 'সৌরমান ঐতিহ্য',
  },
  samvatsaram: {
    en: 'Samvatsaram',
    ta: 'வருடம் (ஸம்வத்ஸரம்)',
    sa: 'संवत्सरः',
    te: 'సంవత్సరము',
    kn: 'ಸಂವತ್ಸರ',
    ml: 'സംവത്സരം',
    mr: 'संवत्सर',
    bn: 'সংবৎসর',
  },
  ayanam: {
    en: 'Ayanam',
    ta: 'அயனம்',
    sa: 'अयनम्',
    te: 'అయనము',
    kn: 'ಅಯನ',
    ml: 'അയനം',
    mr: 'अयन',
    bn: 'অয়ন',
  },
  rithu: {
    en: 'Rithu (Season)',
    ta: 'ருது (பருவகாலம்)',
    sa: 'ऋतुः',
    te: 'ఋతువు (కాలము)',
    kn: 'ಋತು (ಋತುಮಾನ)',
    ml: 'ഋതു (കാലം)',
    mr: 'ऋतू (हंगाम)',
    bn: 'ঋতু (কাল)',
  },
  maasam: {
    en: 'Maasam (Month)',
    ta: 'சூரிய மாதம்',
    sa: 'सौरमासः',
    te: 'సౌర మాసము',
    kn: 'ಸೌರ ಮಾಸ',
    ml: 'സൗരമാസം',
    mr: 'सौर महिना',
    bn: 'সৌর মাস',
  },
  paksham: {
    en: 'Paksham',
    ta: 'பக்ஷம் (பிறை)',
    sa: 'पक्षः',
    te: 'పక్షము',
    kn: 'ಪಕ್ಷ',
    ml: 'പക്ഷം',
    mr: 'पक्ष',
    bn: 'পক্ষ',
  },
  tithi: {
    en: 'Tithi',
    ta: 'திதி',
    sa: 'तिथिः',
    te: 'తిథి',
    kn: 'ತಿಥಿ',
    ml: 'തിഥി',
    mr: 'तिथी',
    bn: 'তিথি',
  },
  vara: {
    en: 'Vara (Weekday)',
    ta: 'வாரம் / கிழமை',
    sa: 'वासरः',
    te: 'వారము',
    kn: 'ವಾರ',
    ml: 'വാരം / ആഴ്ച',
    mr: 'वार',
    bn: 'বার / দিন',
  },
  nakshatra: {
    en: 'Nakshatra (Star)',
    ta: 'நட்சத்திரம்',
    sa: 'नक्षत्रम्',
    te: 'నక్షత్రము',
    kn: 'ನಕ್ಷತ್ರ',
    ml: 'നക്ഷത്രം',
    mr: 'नक्षत्र',
    bn: 'নক্ষত্র',
  },
  yoga: {
    en: 'Yoga',
    ta: 'யோகம்',
    sa: 'योगः',
    te: 'యోగము',
    kn: 'ಯೋಗ',
    ml: 'യോഗം',
    mr: 'योग',
    bn: 'যোগ',
  },
  karana: {
    en: 'Karana',
    ta: 'கரணம்',
    sa: 'करणम्',
    te: 'కరణము',
    kn: 'ಕರಣ',
    ml: 'കരണം',
    mr: 'करण',
    bn: 'করণ',
  },
  fiveLimbsHeader: {
    en: 'Five Limbs of the Day (Panchangam)',
    ta: 'பஞ்ச அங்கங்கள் (பஞ்சாங்கம்)',
    sa: 'पञ्च अङ्गानि (पञ्चाङ्गम्)',
    te: 'పంచాంగము యొక్క పంచాంగములు',
    kn: 'ದಿನದ ಪಂಚ ಅಂಗಗಳು (ಪಂಚಾಂಗ)',
    ml: 'ദിന പഞ്ചാംഗങ്ങൾ (പഞ്ചാംഗം)',
    mr: 'दिवसाची पाच अंगे (पंचांग)',
    bn: 'দিনের পঞ্চাঙ্গ অঙ্গ',
  },
  ephemerisAtSunrise: {
    en: 'Ephemeris at Sunrise',
    ta: 'சூரியோதய கணக்கீடு',
    sa: 'सूर्योदयकालीन-ग्रहस्थितिः',
    te: 'సూర్యోదయ సమయ గణన',
    kn: 'ಸೂರ್ಯೋದಯದ ಗ್ರಹಸ್ಥಿತಿ',
    ml: 'സൂര്യോദയ കണക്കുകൂട്ടൽ',
    mr: 'सूर्योदयकालीन पंचांग',
    bn: 'সূর্যোদয়কালীন পঞ্জিকা',
  },
  rashiPositions: {
    en: 'Surya Rashi & Chandra Rashi',
    ta: 'சூரிய மற்றும் சந்திர ராசி',
    sa: 'सूर्य-चन्द्र-राशयः',
    te: 'సూర్య, చంద్ర రాశులు',
    kn: 'ಸೂರ್ಯ ಮತ್ತು ಚಂದ್ರ ರಾಶಿಗಳು',
    ml: 'സൂര്യ-ചന്ദ്ര രാശികൾ',
    mr: 'सूर्य व चंद्र राशी',
    bn: 'সূর্য ও চন্দ্র রাশি',
  },
  sunMoonTimings: {
    en: 'Sun & Moon Timings',
    ta: 'சூரியன் & சந்திரன் நேரங்கள்',
    sa: 'सूर्योदय-चन्द्रोदय-वेलाः',
    te: 'సూర్య, చంద్ర సమయములు',
    kn: 'ಸೂರ್ಯ ಮತ್ತು ಚಂದ್ರ ಸಮಯಗಳು',
    ml: 'സൂര്യ-ചന്ദ്ര സമയങ്ങൾ',
    mr: 'सूर्य व चंद्र वेळा',
    bn: 'সূর্য ও চন্দ্রের সময়সূচী',
  },
  kalamMuhurtham: {
    en: 'Kalam & Muhurtham Intervals',
    ta: 'காலங்கள் & சுப முகூர்த்தங்கள்',
    sa: 'काल-मुहूर्त-विभागाः',
    te: 'కాలములు & శుభ ముహూర్తములు',
    kn: 'ಕಾಲಗಳು ಮತ್ತು ಶುಭ ಮುಹೂರ್ತಗಳು',
    ml: 'കാലങ്ങളും ശുഭ മുഹൂർത്തങ്ങളും',
    mr: 'काळ व शुभ मुहूर्त',
    bn: 'কাল ও শুভ মুহূর্ত',
  },
  today: {
    en: 'Today',
    ta: 'இன்று',
    sa: 'अद्य',
    te: 'నేడు',
    kn: 'ಇಂದು',
    ml: 'ഇന്ന്',
    mr: 'आज',
    bn: 'আজ',
  },
  currentMonth: {
    en: 'Current Month',
    ta: 'நடப்பு மாதம்',
    sa: 'वर्तमानमासः',
    te: 'ప్రస్తుత నెల',
    kn: 'ಪ್ರಸ್ತುತ ತಿಂಗಳು',
    ml: 'ഈ മാസം',
    mr: 'चालू महिना',
    bn: 'বর্তমান মাস',
  },
  currentYear: {
    en: 'Current Year',
    ta: 'நடப்பு வருடம்',
    sa: 'वर्तमानवर्षम्',
    te: 'ప్రస్తుత సంవత్సరం',
    kn: 'ಪ್ರಸ್ತುತ ವರ್ಷ',
    ml: 'ഈ വർഷം',
    mr: 'चालू वर्ष',
    bn: 'বর্তমান বছর',
  },
  search: {
    en: 'Search',
    ta: 'தேடுக',
    sa: 'अन्विष्यतु',
    te: 'శోధించండి',
    kn: 'ಹುಡುಕಿ',
    ml: 'തിരയുക',
    mr: 'शोधा',
    bn: 'অনুসন্ধান',
  },
  year: {
    en: 'Year',
    ta: 'வருடம்',
    sa: 'वर्षम्',
    te: 'సంవత్సరము',
    kn: 'ವರ್ಷ',
    ml: 'വർഷം',
    mr: 'वर्ष',
    bn: 'বছর',
  },
  solarMonth: {
    en: 'Solar Month:',
    ta: 'சூரிய மாதம்:',
    sa: 'सौरमासः:',
    te: 'సౌర మాసము:',
    kn: 'ಸೌರ ಮಾಸ:',
    ml: 'സൗരമാസം:',
    mr: 'सौर महिना:',
    bn: 'সৌর মাস:',
  },
  significance: {
    en: 'Significance:',
    ta: 'முக்கியத்துவம்:',
    sa: 'माहात्म्यम् / महत्त्वम्:',
    te: 'ప్రాముఖ్యత:',
    kn: 'ಮಹತ್ವ / ಪ್ರಾಮುಖ್ಯತೆ:',
    ml: 'പ്രാധാന്യം:',
    mr: 'महत्त्व:',
    bn: 'তাৎপর্য:',
  },
  customsObservance: {
    en: 'Sampradaya Customs & Observances:',
    ta: 'சம்பிரதாய அனுஷ்டானங்கள் & வழிமுறைகள்:',
    sa: 'सम्प्रदाय-आचरणम्:',
    te: 'సాంప్రదాయ ఆచారములు & అనుష్ఠానములు:',
    kn: 'ಸಂಪ್ರದಾಯ ಆಚರಣೆಗಳು:',
    ml: 'സമ്പ്രദായ ആചാരങ്ങൾ:',
    mr: 'सांप्रदायिक आचार व विधी:',
    bn: 'সম্প্রদায়িক আচার ও নিয়মাবলী:',
  },
  viewPanchangam: {
    en: 'View Panchangam & Sankalpam',
    ta: 'பஞ்சாங்கம் & சங்கல்பம் காண்க',
    sa: 'पञ्चाङ्गं सङ्कल्पं च पश्यतु',
    te: 'పంచాంగం & సంకల్పం చూడండి',
    kn: 'ಪಂಚಾಂಗ & ಸಂಕಲ್ಪ ನೋಡಿ',
    ml: 'പഞ്ചാംഗവും സങ്കല്പവും കാണുക',
    mr: 'पंचांग व संकल्प पहा',
    bn: 'পঞ্জিকা ও সংকল্প দেখুন',
  },
  specialObservanceHeader: {
    en: 'Special Observance Today:',
    ta: 'இன்றைய விசேஷ அனுஷ்டானம்:',
    sa: 'अद्यतन-विशेषाचरणम्:',
    te: 'నేటి విశేష అనుష్ఠానము:',
    kn: 'ಇಂದಿನ ವಿಶೇಷ ಆಚರಣೆ:',
    ml: 'ഇന്നത്തെ വിശേഷ ആചരണം:',
    mr: 'आजचे विशेष अनुष्ठान:',
    bn: 'আজকের বিশেষ অনুষ্ঠান:',
  },
  reciteButton: {
    en: 'Recite Sankalpam',
    ta: 'சங்கல்பம் ஓதுக',
    sa: 'सङ्कल्पं पठतु',
    te: 'సంకల్పం పఠించండి',
    kn: 'ಸಂಕಲ್ಪ ಪಠಿಸಿ',
    ml: 'സങ്കല്പം ചൊല്ലുക',
    mr: 'संकल्प म्हणा',
    bn: 'সংকল্প পাঠ করুন',
  },
  stopButton: {
    en: 'Stop Recitation',
    ta: 'நிறுத்துக',
    sa: 'स्थगयतु',
    te: 'ఆపండి',
    kn: 'ನಿಲ್ಲಿಸಿ',
    ml: 'നിർത്തുക',
    mr: 'थांबवा',
    bn: 'থামান',
  },
  recitationFormula: {
    en: 'Recitation Formula (Vedic Order):',
    ta: 'சங்கல்ப ஓதும் முறை (வேத வாக்கியம்):',
    sa: 'सङ्कल्प-उच्चारण-क्रमः:',
    te: 'సంకల్ప పఠన క్రమము:',
    kn: 'ಸಂಕಲ್ಪ ಪಠಣ ಕ್ರಮ:',
    ml: 'സങ്കല്പ പാരായണ ക്രമം:',
    mr: 'संकल्प पठण पद्धत:',
    bn: 'সংকল্প উচ্চারণ ক্রম:',
  },
  todaysRecitation: {
    en: "Today's Sankalpam Recitation",
    ta: 'இன்றைய சங்கல்ப வாக்கியம்',
    sa: 'अद्यतन-सङ्कल्प-वाक्यम्',
    te: 'నేటి సంకల్ప వాక్యము',
    kn: 'ಇಂದಿನ ಸಂಕಲ್ಪ ವಾಕ್ಯ',
    ml: 'ഇന്നത്തെ സങ്കല്പ വാക്യം',
    mr: 'आजचे संकल्प वाक्य',
    bn: 'আজকের সংকল্প বাক্য',
  },
  sanskritMantra: {
    en: 'Sanskrit Mantra:',
    ta: 'ஸம்ஸ்க்ருத மந்த்ரம் (Sanskrit Mantra):',
    sa: 'संस्कृत-मन्त्रम्:',
    te: 'సంస్కృత మంత్రము (Sanskrit Mantra):',
    kn: 'ಸಂಸ್ಕೃತ ಮಂತ್ರ (Sanskrit Mantra):',
    ml: 'സംസ്കൃത മന്ത്രം (Sanskrit Mantra):',
    mr: 'संस्कृत मंत्र (Sanskrit Mantra):',
    bn: 'সংস্কৃত মন্ত্র (Sanskrit Mantra):',
  },
  meaningLabel: {
    en: 'Meaning:',
    ta: 'பொருள் விளக்கம் (Meaning):',
    sa: 'मन्त्रार्थः (Meaning):',
    te: 'అర్థము (Meaning):',
    kn: 'ಅರ್ಥ ವಿವರಣೆ (Meaning):',
    ml: 'അർത്ഥം (Meaning):',
    mr: 'अर्थ (Meaning):',
    bn: 'অর্থ (Meaning):',
  },
  natalStarLabel: {
    en: 'Your Natal Nakshatra (Janma Star):',
    ta: 'உங்கள் ஜன்ம நட்சத்திரம்:',
    sa: 'भवतः जन्म-नक्षत्रम्:',
    te: 'మీ జన్మ నక్షత్రము:',
    kn: 'ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ:',
    ml: 'നിങ്ങളുടെ ജന്മനക്ഷത്രം:',
    mr: 'तुमचे जन्म नक्षत्र:',
    bn: 'আপনার জন্ম নক্ষত্র:',
  },
  natalRashiLabel: {
    en: 'Your Natal Rashi (Moon Sign):',
    ta: 'உங்கள் ஜன்ம ராசி:',
    sa: 'भवतः जन्म-राशिः:',
    te: 'మీ జన్మ రాశి:',
    kn: 'ನಿಮ್ಮ ಜನ್ಮ ರಾಶಿ:',
    ml: 'നിങ്ങളുടെ ജന്മരാശി:',
    mr: 'तुमची जन्म राशी:',
    bn: 'আপনার জন্ম রাশি:',
  },
  tarabalamLabel: {
    en: 'Tarabalam (Star Strength)',
    ta: 'தாராபலம் (நட்சத்திர பலம்)',
    sa: 'ताराबलम्',
    te: 'తారాబలము',
    kn: 'ತಾರಾಬಲ',
    ml: 'താരാബലം',
    mr: 'ताराबल',
    bn: 'তারাবল',
  },
  chandrabalamLabel: {
    en: 'Chandrabalam (Moon Strength)',
    ta: 'சந்திரபலம் (ராசி பலம்)',
    sa: 'चन्द्रबलम्',
    te: 'చంద్రబలము',
    kn: 'ಚಂದ್ರಬಲ',
    ml: 'ചന്ദ്രബലം',
    mr: 'चंद्रबल',
    bn: 'চন্দ্রবল',
  },
  combinedStrengthLabel: {
    en: 'Combined Astrological Strength',
    ta: 'ஒருங்கிணைந்த ஜோதிட பலம்',
    sa: 'संयुक्त-ज्योतिष-बलम्',
    te: 'సమ్మిళిత జ్యోతిష బలము',
    kn: 'ಸಂಯೋಜಿತ ಜ್ಯೋತಿಷ್ಯ ಬಲ',
    ml: 'സംയോജിത ജ്യോതിഷ ബലം',
    mr: 'एकत्रित ज्योतिष बल',
    bn: 'সম্মিলিত জ্যোতিষ বল',
  },
};

export const getBilingual = (en: string, local: string, lang: SupportedLanguage): string => {
  if (lang === 'en' || !local || local.trim() === '' || local === en) {
    return en;
  }
  return `${en} (${local})`;
};

export const formatBilingual = (en: string, local: string | undefined, lang: SupportedLanguage): string => {
  if (lang === 'en' || !local || local.trim() === '' || local === en) {
    return en;
  }
  return `${en} (${local})`;
};

export const VIEW_UI_LABELS: Record<string, Record<SupportedLanguage, string>> = {
  monthlyNote: {
    en: "Each day tile displays that day's own solar Maasam, Tithi, Nakshatra, Rahu Kalam, Yama Gandam & Abhijit (Auspicious) Muhurtham",
    ta: "ஒவ்வொரு நாள் கட்டத்திலும் அந்தந்த நாளின் சூரிய மாதம், திதி, நட்சத்திரம், ராகு காலம், எமகண்டம் & அபிஜித் (சுப) முகூர்த்தம் காட்டப்படுகிறது",
    sa: "प्रत्येक-दिने तद्दिनीय-सौरमासः, तिथिः, नक्षत्रं, राहुकालः, यमगण्डः तथा अभिजिन्मुहूर्तः प्रदर्श्यते",
    te: "ప్రతి దిన గడిలో ఆ రోజు యొక్క సౌర మాసము, తిథి, నక్షత్రము, రాహు కాలము, యమగండము & అభిజిత్ (శుభ) ముహూర్తము చూపబడును",
    kn: "ಪ್ರತಿಯೊಂದು ದಿನದ ಚೌಕದಲ್ಲಿ ಆ ದಿನದ ಸೌರ ಮಾಸ, ತಿಥಿ, ನಕ್ಷತ್ರ, ರಾಹು ಕಾಲ, ಯಮಗಂಡ ಮತ್ತು ಅಭಿಜಿತ್ (ಶುಭ) ಮುಹೂರ್ತ ತೋರಿಸಲಾಗುತ್ತದೆ",
    ml: "ഓരോ ദിവസ കള്ളിയും ആ ദിവസത്തെ സൗരമാസം, തിഥി, നക്ഷത്രം, രാഹുകാലം, യമകണ്ഡം, അഭിജിത്ത് (ശുഭ) മുഹൂർത്തം എന്നിവ പ്രദർശിപ്പിക്കുന്നു",
    mr: "प्रत्येक दिवसाच्या चौकटीत त्या दिवसाचा सौर मास, तिथी, नक्षत्र, राहु काळ, यमगंड आणि अभिजित (शुभ) मुहूर्त दर्शविला आहे",
    bn: "প্রতিটি দিনের ঘরে সেই দিনের সৌর মাস, তিথি, নক্ষত্র, রাহু কাল, যমগণ্ড এবং অভিজিৎ (শুভ) মুহূর্ত প্রদর্শিত হয়েছে"
  },
  shubaThithow: {
    en: 'auspicious day (Shubha Thithau)',
    ta: 'சுப திதியில் / நன்னாளில் (சுப திதௌ)',
    sa: 'शुभतिथौ (पुण्यतिथौ)',
    te: 'శుభ తిథి యందు (శుభతిథౌ)',
    kn: 'ಶುಭ ತಿಥಿಯಲ್ಲಿ (ಶುಭತಿಥೌ)',
    ml: 'ശുഭ തിഥിയിൽ (ശുഭതിഥൗ)',
    mr: 'शुभ तिथीमध्ये (शुभतिथौ)',
    bn: 'শুভ তিথিতে (শুভতিথৌ)'
  },
  solarMonth: {
    en: 'Solar Month:',
    ta: 'சூரிய மாதம்:',
    sa: 'सौरमासः:',
    te: 'సౌర మాసము:',
    kn: 'ಸೌರ ಮಾಸ:',
    ml: 'സൗരമാസം:',
    mr: 'सौर मास:',
    bn: 'সৌর মাস:',
  },
  customsObservance: {
    en: 'Sampradaya Observance & Customs:',
    ta: 'சம்பிரதாய அனுட்டானங்கள் & வழிமுறைகள்:',
    sa: 'सम्प्रदाय-आचरणम्:',
    te: 'సాంప్రదాయ ఆచారాలు:',
    kn: 'ಸಂಪ್ರದಾಯ ಆಚರಣೆಗಳು:',
    ml: 'സമ്പ്രദായ ആചാരങ്ങൾ:',
    mr: 'संप्रदाय आचार:',
    bn: 'সম্প্রদায় আচরণ:',
  },
  viewPanchangam: {
    en: 'View Panchangam & Sankalpam',
    ta: 'பஞ்சாங்கம் & சங்கல்பம் காண்க',
    sa: 'पञ्चाङ्गं पश्यतु',
    te: 'పంచాంగం చూడండి',
    kn: 'ಪಂಚಾಂಗ ನೋಡಿ',
    ml: 'പഞ്ചാംഗം കാണുക',
    mr: 'पंचांग पहा',
    bn: 'পঞ্জিকা দেখুন',
  },
  searchFestivals: {
    en: 'Search Pongal, Upakarma, Navarathri, Srirangam, Jayanthi...',
    ta: 'பொங்கல், உபாகர்மா, நவராத்திரி, ஸ்ரீரங்கம், ஜெயந்தி தேடுக...',
    sa: 'पङ्गलं, उपाकर्म, नवरात्रम्, श्रीरङ्गम् अन्विष्यतु...',
    te: 'పొంగల్, ఉపాకర్మ, నవరాత్రి, శ్రీరంగం శోధించండి...',
    kn: 'ಪೊಂಗಲ್, ಉಪಾಕರ್ಮ, ನವರಾತ್ರಿ, ಶ್ರೀರಂಗಂ ಹುಡುಕಿ...',
    ml: 'പൊങ്കൽ, ഉപകർമ്മ, നവരാത്രി, ശ്രീരംഗം തിരയുക...',
    mr: 'पोंगल, उपाकर्म, नवरात्री, श्रीरंगम शोधा...',
    bn: 'পঙ্গল, উপাসনা, নবরাত্রি, শ্রীঙ্গম খুঁজুন...',
  },
  traditionalStar: {
    en: 'Traditional Avatara Star:',
    ta: 'அவதார நட்சத்திரம் & மாதம்:',
    sa: 'अवतार-नक्षत्रं सौरमासश्च:',
    te: 'అవతార నక్షత్రము & మాసము:',
    kn: 'ಅವತಾರ ನಕ್ಷತ್ರ ಮತ್ತು ಮಾಸ:',
    ml: 'അവതാര നക്ഷത്രവും മാസവും:',
    mr: 'अवतार नक्षत्र व मास:',
    bn: 'অবতার নক্ষত্র ও মাস:',
  },
  thirunakshathiramDay: {
    en: 'Thirunakshathiram Day:',
    ta: 'திருநட்சத்திர திருநாள்:',
    sa: 'तिरुऋक्ष-दिनम्:',
    te: 'తిరునక్షత్ర దినము:',
    kn: 'ತಿರುನಕ್ಷತ್ರ ದಿನ:',
    ml: 'തിരുനക്ഷത്ര ദിനം:',
    mr: 'तिरुनक्षत्र दिन:',
    bn: 'তিরুনক্ষত্র দিন:',
  },
  starAtSunrise: {
    en: 'Star at Sunrise:',
    ta: 'சூரியோதய நட்சத்திரம்:',
    sa: 'सूर्योदयकालीन-नक्षत्रम्:',
    te: 'సూర్యోదయ నక్షత్రము:',
    kn: 'ಸೂರ್ಯೋದಯ ನಕ್ಷತ್ರ:',
    ml: 'സൂര്യോദയ നക്ഷത്രം:',
    mr: 'सूर्योदय नक्षत्र:',
    bn: 'সূর্যোদয়কালীন নক্ষত্র:',
  },
  tithiLabel: {
    en: 'Tithi:',
    ta: 'திதி:',
    sa: 'तिथिः:',
    te: 'తిథి:',
    kn: 'ತಿಥಿ:',
    ml: 'തിഥി:',
    mr: 'तिथी:',
    bn: 'তিথি:',
  },
  thaniyanLabel: {
    en: 'Thaniyan (Tribute Stotram):',
    ta: 'தனியன் வாக்கியம்:',
    sa: 'तनियन् / स्तुति-श्लोकः:',
    te: 'తనియన్ స్తోత్రము:',
    kn: 'ತನಿಯನ್ ಸ್ತೋತ್ರ:',
    ml: 'തനിയൻ സ്തോത്രം:',
    mr: 'तनियन स्तोत्र:',
    bn: 'তনিয়ন স্তোত্র:',
  },
  currentPontiff: {
    en: 'Current Pontiff',
    ta: 'தற்போதைய பீடாதிபதி',
    sa: 'वर्तमान-पीठाधिपतिः',
    te: 'ప్రస్తుత పీఠాధిపతి',
    kn: 'ಪ್ರಸ್ತುತ ಪೀಠಾಧಿಪತಿ',
    ml: 'നിലവിലെ പീഠാധിപതി',
    mr: 'सध्याचे पीठाधिपती',
    bn: 'বর্তমান পীঠাধিপতি',
  },
  birthPlace: {
    en: 'Avatara Sthalam (Birth Place):',
    ta: 'அவதார ஸ்தலம்:',
    sa: 'अवतार-स्थलम्:',
    te: 'అవతార స్థలము:',
    kn: 'ಅವತಾರ ಸ್ಥಳ:',
    ml: 'അവതാര സ്ഥലം:',
    mr: 'अवतार स्थान:',
    bn: 'অবতার স্থান:',
  },
  pasuramCount: {
    en: 'Pasuram Count:',
    ta: 'பாசுரங்கள் எண்ணிக்கை:',
    sa: 'पाशुर-सङ्ख्या:',
    te: 'పాశురముల సంఖ్య:',
    kn: 'ಪಾಶುರಗಳ ಸಂಖ್ಯೆ:',
    ml: 'പാശുരങ്ങളുടെ എണ്ണം:',
    mr: 'पाशुर संख्या:',
    bn: 'পাশুর সংখ্যা:',
  },
  keyWorks: {
    en: 'Key Works / Divya Prabandham:',
    ta: 'அருளிச்செய்த திவ்யப் பிரபந்தங்கள்:',
    sa: 'दिव्य-प्रबन्ध-ग्रन्थाः:',
    te: 'ముఖ్య రచనలు / దివ్య ప్రబంధములు:',
    kn: 'ಮುಖ್ಯ ಕೃತಿಗಳು / ದಿವ್ಯ ಪ್ರಬಂಧ:',
    ml: 'പ്രധാന കൃതികൾ / ദിവ്യ പ്രബന്ധം:',
    mr: 'प्रमुख रचना / दिव्य प्रबंध:',
    bn: 'প্রধান রচনা / দিব্য প্রবন্ধ:',
  },
  amsham: {
    en: 'Divine Amsham (Embodiment):',
    ta: 'தெய்வீக அம்சம்:',
    sa: 'दिव्यांशः:',
    te: 'దివ్యాంశము:',
    kn: 'ದಿವ್ಯಾಂಶ:',
    ml: 'ദിവ്യാംശം:',
    mr: 'दिव्यांश:',
    bn: 'দিব্যাংশ:',
  },
  sankalpamPhraseLabel: {
    en: 'Sankalpam Phrase:',
    ta: 'சங்கல்ப வாக்கியம்:',
    sa: 'सङ्कल्प-वाक्यम्:',
    te: 'సంకల్ప వాక్యము:',
    kn: 'ಸಂಕಲ್ಪ ವಾಕ್ಯ:',
    ml: 'സങ്കല്പ വാക്യം:',
    mr: 'संकल्प वाक्य:',
    bn: 'সংকল্প বাক্য:',
  },
  punyakalamPeriod: {
    en: 'Punyakalam Period:',
    ta: 'புண்ணிய காலம்:',
    sa: 'पुण्यकाल-वेला:',
    te: 'పుణ్యకాల సమయము:',
    kn: 'ಪುಣ್ಯಕಾಲ ಸಮಯ:',
    ml: 'പുണ്യകാല സമയം:',
    mr: 'पुण्यकाळ वेळ:',
    bn: 'পুণ্যকাল সময়:',
  },
  shastricRule: {
    en: 'Shastric Rule & Observance:',
    ta: 'சாஸ்திர விதி & அனுஷ்டானம்:',
    sa: 'शास्त्र-विधिः आचरणं च:',
    te: 'శాస్త్ర విధి & ఆచరణ:',
    kn: 'ಶಾಸ್ತ್ರ ವಿಧಿ ಮತ್ತು ಆಚರಣೆ:',
    ml: 'ശാസ്ത്ര വിധിയും ആചരണവും:',
    mr: 'शास्त्र नियम व आचरण:',
    bn: 'শাস্ত্রীয় নিয়ম ও আচরণ:',
  },
  aparahnaTimings: {
    en: 'Aparahna Timings (Shraardham Kaalam):',
    ta: 'அபராஹ்ண காலம் (ச்ராத்த வேளை):',
    sa: 'अपराह्ण-वेला (श्राद्धकालः):',
    te: 'అపరాహ్ణ సమయము (శ్రాద్ధ కాలము):',
    kn: 'ಅಪರಾಹ್ನ ಸಮಯ (ಶ್ರಾದ್ಧ ಕಾಲ):',
    ml: 'അപരാഹ്ന സമയം (ശ്രാദ്ധ കാലം):',
    mr: 'अपराह्ण वेळ (श्राद्ध काळ):',
    bn: 'অপরাহ্ন সময় (শ্রাদ্ধ কাল):',
  },
  fastingRules: {
    en: 'Fasting Rules & Guidelines:',
    ta: 'உபவாச விதிமுறைகள் & வழிகாட்டல்:',
    sa: 'उपवास-नियमाः:',
    te: 'ఉపవాస నియమములు:',
    kn: 'ಉಪವಾಸ ನಿಯಮಗಳು:',
    ml: 'ഉപവാസ നിയമങ്ങൾ:',
    mr: 'उपवास नियम:',
    bn: 'উপবাসের নিয়মাবলী:',
  },
  tarpanamTime: {
    en: 'Tarpanam Timing:',
    ta: 'தர்ப்பண நேரம்:',
    sa: 'तर्पण-कालः:',
    te: 'తర్పణ సమయము:',
    kn: 'ತರ್ಪಣ ಸಮಯ:',
    ml: 'തർപ്പണ സമയം:',
    mr: 'तर्पण वेळ:',
    bn: 'তর্পণ সময়:',
  },
  sparshaKalam: {
    en: 'Sparsha Kalam (Touch)',
    ta: 'ஸ்பர்ச காலம் (தொடக்கம்)',
    sa: 'स्पर्शकालः',
    te: 'స్పర్శ కాలము',
    kn: 'ಸ್ಪರ್ಶ ಕಾಲ',
    ml: 'സ്പർശ കാലം',
    mr: 'स्पर्श काळ',
    bn: 'স্পর্শ কাল',
  },
  madhyaKalam: {
    en: 'Madhya Kalam (Peak)',
    ta: 'மத்திய காலம் (உச்சம்)',
    sa: 'मध्यकालः',
    te: 'మధ్య కాలము',
    kn: 'ಮಧ್ಯ ಕಾಲ',
    ml: 'മധ്യ കാലം',
    mr: 'मध्य काळ',
    bn: 'মধ্য কাল',
  },
  mokshaKalam: {
    en: 'Moksha Kalam (End)',
    ta: 'மோக்ஷ காலம் (முடிவு)',
    sa: 'मोक्षकालः',
    te: 'మోక్ష కాలము',
    kn: 'ಮೋಕ್ಷ ಕಾಲ',
    ml: 'മോക്ഷ കാലം',
    mr: 'मोक्ष काळ',
    bn: 'মোক্ষ কাল',
  },
  sankalpamMaasam: {
    en: 'Sankalpam Maasam:',
    ta: 'சங்கல்ப மாதம்:',
    sa: 'सङ्कल्प-मासः:',
    te: 'సంకల్ప మాసము:',
    kn: 'ಸಂಕಲ್ಪ ಮಾಸ:',
    ml: 'സങ്കല്പ മാസം:',
    mr: 'संकल्प महिना:',
    bn: 'সংকল্প মাস:',
  },
  tithiTiming: {
    en: 'Tithi Timing:',
    ta: 'திதி நேரம்:',
    sa: 'तिथि-वेला:',
    te: 'తిథి సమయము:',
    kn: 'ತಿಥಿ ಸಮಯ:',
    ml: 'തിഥി സമയം:',
    mr: 'तिथी वेळ:',
    bn: 'তিথি সময়:',
  },
  kutapaMuhurtham: {
    en: 'Kutapa Muhurtham',
    ta: 'குதப காலம்',
    sa: 'कुतप-मुहूर्तः',
    te: 'కుతప ముహూర్తము',
    kn: 'ಕುತಪ ಮುಹೂರ್ತ',
    ml: 'കുതപ മുഹൂർത്തം',
    mr: 'कुतप मुहूर्त',
    bn: 'কুতপ মুহূর্ত',
  },
  aparahnaMuhurtham: {
    en: 'Aparahna Kalam',
    ta: 'அபராஹ்ண காலம்',
    sa: 'अपराह्ण-कालः',
    te: 'అపరాహ్ణ కాలము',
    kn: 'ಅಪರಾಹ್ನ ಕಾಲ',
    ml: 'അപരാഹ്ന കാലം',
    mr: 'अपराह्ण काळ',
    bn: 'অপরাহ্ন কাল',
  },
};

export const getBilingualUI = (key: string, lang: SupportedLanguage): string => {
  const item = GLOBAL_UI_LABELS[key] || VIEW_UI_LABELS[key];
  if (!item) return key;
  const en = item.en || key;
  const local = item[lang] || en;
  return getBilingual(en, local, lang);
};

export {
  MUTT_NAMES_LOCALIZED,
  AZHVAR_NAMES_LOCALIZED,
  ACHARYA_NAMES_LOCALIZED,
  TARA_NAMES_LOCALIZED,
  CHANDRA_HOUSES_LOCALIZED,
  COMBINED_LABELS_LOCALIZED,
  transliterateToIndic,
} from './indicTransliteration';

import {
  MUTT_NAMES_LOCALIZED,
  AZHVAR_NAMES_LOCALIZED,
  ACHARYA_NAMES_LOCALIZED,
  TARA_NAMES_LOCALIZED,
  CHANDRA_HOUSES_LOCALIZED,
  COMBINED_LABELS_LOCALIZED,
  transliterateToIndic,
} from './indicTransliteration';

export const getLocalizedMutt = (
  mutt: 'andavan' | 'ahobila' | 'parakala',
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const dict = MUTT_NAMES_LOCALIZED[mutt];
  const en = dict?.en || mutt;
  const local = dict?.[lang] || (lang === 'ta' ? dict?.ta : transliterateToIndic(dict?.ta || en, lang)) || en;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedAzhvar = (
  index: number,
  fallbackEnglish: string,
  fallbackTamil: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const dict = AZHVAR_NAMES_LOCALIZED[index];
  const en = dict?.en || fallbackEnglish;
  const local = dict?.[lang] || (lang === 'ta' ? (dict?.ta || fallbackTamil) : transliterateToIndic(fallbackTamil, lang));
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedAcharya = (
  id: string,
  fallbackEnglish: string,
  fallbackTamil: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const normId = id
    .replace(/^(sri_|swami_)/, '')
    .replace(/_/g, '-')
    .replace('mudhaliandan', 'mudaliandan');
  const dict = ACHARYA_NAMES_LOCALIZED[id] || ACHARYA_NAMES_LOCALIZED[normId];
  const en = dict?.en || fallbackEnglish;
  const local = dict?.[lang] || (lang === 'ta' ? (dict?.ta || fallbackTamil) : transliterateToIndic(fallbackTamil, lang));
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedPontiff = (
  nameEnglish: string,
  nameTamil: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const en = nameEnglish;
  const local = lang === 'ta' ? nameTamil : transliterateToIndic(nameTamil, lang);
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedFestival = (
  nameEnglish: string,
  nameTamil: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const en = nameEnglish;
  const local = lang === 'ta' ? nameTamil : transliterateToIndic(nameTamil, lang);
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedTara = (
  taraNumber: number,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string; name: string } => {
  const dict = TARA_NAMES_LOCALIZED[taraNumber];
  const en = dict?.en || `Tara ${taraNumber}`;
  const local = dict?.[lang] || dict?.sa || en;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
    name: local,
  };
};

export const getLocalizedChandra = (
  house: number,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const dict = CHANDRA_HOUSES_LOCALIZED[house];
  const en = dict?.en || `House ${house}`;
  const local = dict?.[lang] || dict?.sa || en;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedCombinedQuality = (
  quality: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const dict = COMBINED_LABELS_LOCALIZED[quality];
  const en = dict?.en || quality;
  const local = dict?.[lang] || dict?.ta || en;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const getLocalizedGeneric = (
  english: string,
  tamil: string,
  lang: SupportedLanguage
): string => {
  if (lang === 'en' || !tamil) return english;
  if (lang === 'ta') return getBilingual(english, tamil, lang);
  const local = transliterateToIndic(tamil, lang);
  return getBilingual(english, local, lang);
};

export const AMAVASYA_SPECIAL_TITLES: Record<number, Record<SupportedLanguage, { en: string; local: string }>> = {
  0: {
    en: { en: 'Chithirai Amavasya (Mesha)', local: 'Chithirai Amavasya' },
    ta: { en: 'Chithirai Amavasya (Mesha)', local: 'சித்திரை அமாவாசை (மேஷ அமாவாசை)' },
    sa: { en: 'Chithirai Amavasya (Mesha)', local: 'मेष-अमावास्या (चित्र-अमावास्या)' },
    te: { en: 'Chithirai Amavasya (Mesha)', local: 'చిత్ర / మేష అమావాస్య' },
    kn: { en: 'Chithirai Amavasya (Mesha)', local: 'ಚಿತ್ರಾ / ಮೇಷ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Chithirai Amavasya (Mesha)', local: 'മേട അമാവാസി' },
    mr: { en: 'Chithirai Amavasya (Mesha)', local: 'मेष अमावस्या' },
    bn: { en: 'Chithirai Amavasya (Mesha)', local: 'মেষ অমাবস্যা' },
  },
  1: {
    en: { en: 'Vaikasi Amavasya (Rishabha)', local: 'Vaikasi Amavasya' },
    ta: { en: 'Vaikasi Amavasya (Rishabha)', local: 'வைகாசி அமாவாசை (ரிஷப அமாவாசை)' },
    sa: { en: 'Vaikasi Amavasya (Rishabha)', local: 'वृषभ-अमावास्या (वैशाख-अमावास्या)' },
    te: { en: 'Vaikasi Amavasya (Rishabha)', local: 'వృషభ / వైశాఖ అమావాస్య' },
    kn: { en: 'Vaikasi Amavasya (Rishabha)', local: 'ವೃಷಭ / ವೈಶಾಖ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Vaikasi Amavasya (Rishabha)', local: 'ഇടവ അമാവാസി' },
    mr: { en: 'Vaikasi Amavasya (Rishabha)', local: 'वृषभ अमावस्या' },
    bn: { en: 'Vaikasi Amavasya (Rishabha)', local: 'বৃষ অমাবস্যা' },
  },
  2: {
    en: { en: 'Aani Amavasya (Mithuna)', local: 'Aani Amavasya' },
    ta: { en: 'Aani Amavasya (Mithuna)', local: 'ஆனி அமாவாசை (மிதுன அமாவாசை)' },
    sa: { en: 'Aani Amavasya (Mithuna)', local: 'मिथुन-अमावास्या (ज्येष्ठ-अमावास्या)' },
    te: { en: 'Aani Amavasya (Mithuna)', local: 'మిథున / జ్యేష్ఠ అమావాస్య' },
    kn: { en: 'Aani Amavasya (Mithuna)', local: 'ಮಿಥುನ / ಜ್ಯೇಷ್ಠ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Aani Amavasya (Mithuna)', local: 'മിഥുന അമാവാസി' },
    mr: { en: 'Aani Amavasya (Mithuna)', local: 'मिथुन अमावस्या' },
    bn: { en: 'Aani Amavasya (Mithuna)', local: 'মিথুন অমাবস্যা' },
  },
  3: {
    en: { en: 'Aadi Amavasya (Kataka)', local: 'Aadi Amavasya' },
    ta: { en: 'Aadi Amavasya (Kataka)', local: 'ஆடி அமாவாசை (கடக அமாவாசை)' },
    sa: { en: 'Aadi Amavasya (Kataka)', local: 'कर्कटक-अमावास्या (आषाढ-अमावास्या)' },
    te: { en: 'Aadi Amavasya (Kataka)', local: 'ఆడి / కర్కాటక అమావాస్య' },
    kn: { en: 'Aadi Amavasya (Kataka)', local: 'ಆಡಿ / ಕರ್ಕಾಟಕ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Aadi Amavasya (Kataka)', local: 'ആടി അമാവാസി' },
    mr: { en: 'Aadi Amavasya (Kataka)', local: 'कर्क अमावस्या (आडी)' },
    bn: { en: 'Aadi Amavasya (Kataka)', local: 'কর্কট অমাবস্যা' },
  },
  4: {
    en: { en: 'Avani Amavasya (Simha)', local: 'Avani Amavasya' },
    ta: { en: 'Avani Amavasya (Simha)', local: 'ஆவணி அமாவாசை (சிம்ம அமாவாசை)' },
    sa: { en: 'Avani Amavasya (Simha)', local: 'सिंह-अमावास्या (श्रावण-अमावास्या)' },
    te: { en: 'Avani Amavasya (Simha)', local: 'సింహ / శ్రావణ అమావాస్య' },
    kn: { en: 'Avani Amavasya (Simha)', local: 'ಸಿಂಹ / ಶ್ರಾವಣ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Avani Amavasya (Simha)', local: 'ചിങ്ങ അമാവാസി' },
    mr: { en: 'Avani Amavasya (Simha)', local: 'सिंह अमावस्या' },
    bn: { en: 'Avani Amavasya (Simha)', local: 'সিংহ অমাবস্যা' },
  },
  5: {
    en: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'Mahalaya Amavasya' },
    ta: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'மஹாளய அமாவாசை (சர்வ பித்ரு / புரட்டாசி அமாவாசை)' },
    sa: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'सर्वपितृ-महालय-अमावास्या (कन्या-अमावास्या)' },
    te: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'సర్వపితృ మహాలయ అమావాస్య (కన్యా అమావాస్య)' },
    kn: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'ಸರ್ವಪಿತೃ ಮಹಾಲಯ ಅಮಾವಾಸ್ಯೆ (ಕನ್ಯಾ ಅಮಾವಾಸ್ಯೆ)' },
    ml: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'സർവ്വപിതൃ മഹാലയ അമാവാസി (കന്നി അമാവാസി)' },
    mr: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'सर्वपितृ महालय अमावस्या (कन्या)' },
    bn: { en: 'Mahalaya Amavasya (Sarva Pitru / Kanya)', local: 'সর্বপিতৃ মহালয় অমাবস্যা (কন্যা)' },
  },
  6: {
    en: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'Deepavali Amavasya' },
    ta: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'தீபாவளி அமாவாசை (ஐப்பசி அமாவாசை)' },
    sa: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'दीपावली-तुला-अमावास्या (आश्विन-अमावास्या)' },
    te: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'దీపావళి / తులా అమావాస్య' },
    kn: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'ದೀಪಾವಳಿ / ತುಲಾ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'ദീപാവലി അമാവാസി (തുലാം)' },
    mr: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'दिवाळी / तूळ अमावस्या' },
    bn: { en: 'Deepavali Amavasya (Tula / Aippasi)', local: 'দীপাবলি / তুলা অমাবস্যা' },
  },
  7: {
    en: { en: 'Karthigai Amavasya (Vrischika)', local: 'Karthigai Amavasya' },
    ta: { en: 'Karthigai Amavasya (Vrischika)', local: 'கார்த்திகை அமாவாசை (விருச்சிக அமாவாசை)' },
    sa: { en: 'Karthigai Amavasya (Vrischika)', local: 'वृश्चिक-अमावास्या (कार्तिक-अमावास्या)' },
    te: { en: 'Karthigai Amavasya (Vrischika)', local: 'వృశ్చిక / కార్తీక అమావాస్య' },
    kn: { en: 'Karthigai Amavasya (Vrischika)', local: 'ವೃಶ್ಚಿಕ / ಕಾರ್ತಿಕ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Karthigai Amavasya (Vrischika)', local: 'വൃശ്ചിക അമാവാസി' },
    mr: { en: 'Karthigai Amavasya (Vrischika)', local: 'वृश्चिक अमावस्या' },
    bn: { en: 'Karthigai Amavasya (Vrischika)', local: 'বৃশ্চিক অমাবস্যা' },
  },
  8: {
    en: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'Margazhi Amavasya' },
    ta: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'மார்கழி அமாவாசை (ஹனுமத் ஜெயந்தி / தனுர் அமாவாசை)' },
    sa: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'धनुर्-अमावास्या (हनुमज्जयन्ती / मार्गशीर्ष-अमावास्या)' },
    te: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'ధనుర్మాస అమావాస్య (హనుమజ్జయంతి)' },
    kn: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'ಧನುರ್ಮಾಸ ಅಮಾವಾಸ್ಯೆ (ಹನುಮಜ್ಜಯಂತಿ)' },
    ml: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'ധനു അമാവാസി (ഹനുമദ് ജയന്തി)' },
    mr: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'धनु अमावस्या (हनुमान जयंती)' },
    bn: { en: 'Margazhi Amavasya (Hanumath Jayanthi / Dhanus)', local: 'ধনু অমাবস্যা (হনুমান জয়ন্তী)' },
  },
  9: {
    en: { en: 'Thai Amavasya (Makara)', local: 'Thai Amavasya' },
    ta: { en: 'Thai Amavasya (Makara)', local: 'தை அமாவாசை (மகர அமாவாசை)' },
    sa: { en: 'Thai Amavasya (Makara)', local: 'मकर-अमावास्या (तै-अमावास्या / पौष-अमावास्या)' },
    te: { en: 'Thai Amavasya (Makara)', local: 'తై / మకర అమావాస్య' },
    kn: { en: 'Thai Amavasya (Makara)', local: 'ತೈ / ಮಕರ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Thai Amavasya (Makara)', local: 'തൈ / മകര അമാവാസി' },
    mr: { en: 'Thai Amavasya (Makara)', local: 'मकर अमावस्या (थाई)' },
    bn: { en: 'Thai Amavasya (Makara)', local: 'মকর অমাবস্যা' },
  },
  10: {
    en: { en: 'Maasi Amavasya (Kumbha)', local: 'Maasi Amavasya' },
    ta: { en: 'Maasi Amavasya (Kumbha)', local: 'மாசி அமாவாசை (கும்ப அமாவாசை)' },
    sa: { en: 'Maasi Amavasya (Kumbha)', local: 'कुम्भ-अमावास्या (माघ-अमावास्या)' },
    te: { en: 'Maasi Amavasya (Kumbha)', local: 'కుంభ / మాఘ అమావాస్య' },
    kn: { en: 'Maasi Amavasya (Kumbha)', local: 'ಕುಂಭ / ಮಾಘ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Maasi Amavasya (Kumbha)', local: 'കുംഭ അമാവാസി' },
    mr: { en: 'Maasi Amavasya (Kumbha)', local: 'कुंभ अमावस्या (माघ)' },
    bn: { en: 'Maasi Amavasya (Kumbha)', local: 'কুম্ভ অমাবস্যা' },
  },
  11: {
    en: { en: 'Panguni Amavasya (Meena)', local: 'Panguni Amavasya' },
    ta: { en: 'Panguni Amavasya (Meena)', local: 'பங்குனி அமாவாசை (மீன அமாவாசை)' },
    sa: { en: 'Panguni Amavasya (Meena)', local: 'मीन-अमावास्या (फाल्गुन-अमावास्या)' },
    te: { en: 'Panguni Amavasya (Meena)', local: 'మీన / ఫాల్గుణ అమావాస్య' },
    kn: { en: 'Panguni Amavasya (Meena)', local: 'ಮೀನ / ಫಾಲ್ಗುಣ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Panguni Amavasya (Meena)', local: 'മീന അമാവാസി' },
    mr: { en: 'Panguni Amavasya (Meena)', local: 'मीन अमावस्या' },
    bn: { en: 'Panguni Amavasya (Meena)', local: 'মীন অমাবস্যা' },
  },
};

export const getLocalizedAmavasyaTitle = (
  solarMonthIndex: number | undefined,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const normIndex = solarMonthIndex !== undefined ? ((solarMonthIndex % 12) + 12) % 12 : 0;
  if (AMAVASYA_SPECIAL_TITLES[normIndex]) {
    const item = AMAVASYA_SPECIAL_TITLES[normIndex][lang] || AMAVASYA_SPECIAL_TITLES[normIndex].en;
    return {
      en: item.en,
      local: item.local,
      bilingual: getBilingual(item.en, item.local, lang),
    };
  }
  const sMonth = getLocalizedSolarMonth(normIndex, lang);
  const def = SOLAR_MONTHS[normIndex];
  const amavasyaWord = OBSERVANCES_LOCALIZED.Amavasya[lang] || 'Amavasya';
  const en = `${def?.sanskrit || sMonth.en} Amavasya`;
  const local = `${sMonth.name} ${amavasyaWord}`;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const SANKRANTI_SPECIAL_TITLES: Record<number, Record<SupportedLanguage, { en: string; local: string }>> = {
  0: {
    en: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'Mesha Sankranti' },
    ta: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'சித்திரை மாதப் பிறப்பு / மேஷ சங்கராந்தி (சித்திரை விஷு)' },
    sa: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'मेष-संक्रान्तिः (विषु-पुण्यकालः)' },
    te: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'మేష సంక్రాంతి (విషు పుణ్యకాలము)' },
    kn: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'ಮೇಷ ಸಂಕ್ರಾಂತಿ (ವಿಷು ಪುಣ್ಯಕಾಲ)' },
    ml: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'മേട സംക്രാന്തി (വിഷു പുണ്യകാലം)' },
    mr: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'मेष संक्रांती (विषु पुण्यकाळ)' },
    bn: { en: 'Mesha Sankranti (Chithirai Vishu / Solar New Year)', local: 'মেষ সংক্রান্তি (বিষু পুণ্যকাল)' },
  },
  1: {
    en: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'Rishabha Sankranti' },
    ta: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'வைகாசி மாதப் பிறப்பு / ரிஷப சங்கராந்தி' },
    sa: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'वृषभ-संक्रान्तिः' },
    te: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'వృషభ సంక్రాంతి' },
    kn: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'ವೃಷಭ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'ഇടവ സംക്രാന്തി' },
    mr: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'वृषभ संक्रांती' },
    bn: { en: 'Rishabha Sankranti (Vaikasi Ingress)', local: 'বৃষ সংক্রান্তি' },
  },
  2: {
    en: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'Mithuna Sankranti' },
    ta: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'ஆனி மாதப் பிறப்பு / மிதுன சங்கராந்தி' },
    sa: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'मिथुन-संक्रान्तिः' },
    te: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'మిథున సంక్రాంతి' },
    kn: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'ಮಿಥುನ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'മിഥുന സംക്രാന്തി' },
    mr: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'मिथुन संक्रांती' },
    bn: { en: 'Mithuna Sankranti (Aani Ingress)', local: 'মিথুন সংক্রান্তি' },
  },
  3: {
    en: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'Kataka Sankranti' },
    ta: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'ஆடிப் பிறப்பு / கடக சங்கராந்தி (தக்ஷிணாயன புண்ணியகாலம்)' },
    sa: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'कर्कटक-संक्रान्तिः (दक्षिणायन-पुण्यकालः)' },
    te: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'కర్కాటక సంక్రాంతి (దక్షిణాయన పుణ్యకాలము)' },
    kn: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'ಕರ್ಕಾಟಕ ಸಂಕ್ರಾಂತಿ (ದಕ್ಷಿಣಾಯನ ಪುಣ್ಯಕಾಲ)' },
    ml: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'കർക്കടക സംക്രാന്തി (ദക്ഷിണായന പുണ്യകാലം)' },
    mr: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'कर्क संक्रांती (दक्षिणायन पुण्यकाळ)' },
    bn: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'কর্কট সংক্রান্তি (দক্ষিণায়ন পুণ্যকাল)' },
  },
  4: {
    en: { en: 'Simha Sankranti (Avani Ingress)', local: 'Simha Sankranti' },
    ta: { en: 'Simha Sankranti (Avani Ingress)', local: 'ஆவணி மாதப் பிறப்பு / சிம்ம சங்கராந்தி' },
    sa: { en: 'Simha Sankranti (Avani Ingress)', local: 'सिंह-संक्रान्तिः' },
    te: { en: 'Simha Sankranti (Avani Ingress)', local: 'సింహ సంక్రాంతి' },
    kn: { en: 'Simha Sankranti (Avani Ingress)', local: 'ಸಿಂಹ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Simha Sankranti (Avani Ingress)', local: 'ചിങ്ങ സംക്രാന്തി' },
    mr: { en: 'Simha Sankranti (Avani Ingress)', local: 'सिंह संक्रांती' },
    bn: { en: 'Simha Sankranti (Avani Ingress)', local: 'সিংহ সংক্রান্তি' },
  },
  5: {
    en: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'Kanya Sankranti' },
    ta: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'புரட்டாசி மாதப் பிறப்பு / கன்யா சங்கராந்தி' },
    sa: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'कन्या-संक्रान्तिः' },
    te: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'కన్యా సంక్రాంతి' },
    kn: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'ಕನ್ಯಾ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'കന്നി സംക്രാന്തി' },
    mr: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'कन्या संक्रांती' },
    bn: { en: 'Kanya Sankranti (Purattasi Ingress)', local: 'কন্যা সংক্রান্তি' },
  },
  6: {
    en: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'Tula Sankranti' },
    ta: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'ஐப்பசி மாதப் பிறப்பு / துலா சங்கராந்தி (துலா ஸ்நானம்)' },
    sa: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'तुला-संक्रान्तिः (तुला-स्नानम्)' },
    te: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'తులా సంక్రాంతి (తులా స్నానము)' },
    kn: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'ತುಲಾ ಸಂಕ್ರಾಂತಿ (ತುಲಾ ಸ್ನಾನ)' },
    ml: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'തുലാം സംക്രാന്തി (തുലാ സ്നാനം)' },
    mr: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'तूळ संक्रांती (तुला स्नान)' },
    bn: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'তুলা সংক্রান্তি (তুলা স্নান)' },
  },
  7: {
    en: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'Vrischika Sankranti' },
    ta: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'கார்த்திகை மாதப் பிறப்பு / விருச்சிக சங்கராந்தி' },
    sa: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'वृश्चिक-संक्रान्तिः' },
    te: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'వృశ్చిక సంక్రాంతి' },
    kn: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'ವೃಶ್ಚಿಕ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'വൃശ്ചിക സംക്രാന്തി' },
    mr: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'वृश्चिक संक्रांती' },
    bn: { en: 'Vrischika Sankranti (Karthigai Ingress)', local: 'বৃশ্চিক সংক্রান্তি' },
  },
  8: {
    en: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'Dhanur Sankranti' },
    ta: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'மார்கழி மாதப் பிறப்பு / தனுர் சங்கராந்தி' },
    sa: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'धनुः-संक्रान्तिः (धनुर्मासारम्भः)' },
    te: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'ధనుః సంక్రాంతి (ధనుర్మాసారంభము)' },
    kn: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'ಧನು ಸಂಕ್ರಾಂತಿ (ಧನುರ್ಮಾಸಾರಂಭ)' },
    ml: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'ധനു സംക്രാന്തി (ധനുമാസാരംഭം)' },
    mr: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'धनु संक्रांती (धनुर्मास प्रारंभ)' },
    bn: { en: 'Dhanur Sankranti (Margazhi Ingress)', local: 'ধনু সংক্রান্তি (ধনুর্মাস আরম্ভ)' },
  },
  9: {
    en: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'Makara Sankranti' },
    ta: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'தை மாதப் பிறப்பு / மகர சங்கராந்தி (பொங்கல்)' },
    sa: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'मकर-संक्रान्तिः (उत्तरायण-पुण्यकालः)' },
    te: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'మకర సంక్రాంతి (ఉత్తరాయణ పుణ్యకాలము)' },
    kn: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'ಮಕರ ಸಂಕ್ರಾಂತಿ (ಉತ್ತರಾಯಣ ಪುಣ್ಯಕಾಲ)' },
    ml: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'മകര സംക്രാന്തി (ഉത്തരായണ പുണ്യകാലം)' },
    mr: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'मकर संक्रांती (उत्तरायण पुण्यकाळ)' },
    bn: { en: 'Makara Sankranti (Pongal / Uttarayana Punya)', local: 'মকর সংক্রান্তি (উত্তরায়ণ পুণ্যকাল)' },
  },
  10: {
    en: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'Kumbha Sankranti' },
    ta: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'மாசி மாதப் பிறப்பு / கும்ப சங்கராந்தி' },
    sa: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'कुम्भ-संक्रान्तिः' },
    te: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'కుంభ సంక్రాంతి' },
    kn: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'ಕುಂಭ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'കുംഭ സംക്രാന്തി' },
    mr: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'कुंभ संक्रांती' },
    bn: { en: 'Kumbha Sankranti (Maasi Ingress)', local: 'কুম্ভ সংক্রান্তি' },
  },
  11: {
    en: { en: 'Meena Sankranti (Panguni Ingress)', local: 'Meena Sankranti' },
    ta: { en: 'Meena Sankranti (Panguni Ingress)', local: 'பங்குனி மாதப் பிறப்பு / மீன சங்கராந்தி' },
    sa: { en: 'Meena Sankranti (Panguni Ingress)', local: 'मीन-संक्रान्तिः' },
    te: { en: 'Meena Sankranti (Panguni Ingress)', local: 'మీన సంక్రాంతి' },
    kn: { en: 'Meena Sankranti (Panguni Ingress)', local: 'ಮೀನ ಸಂಕ್ರಾಂತಿ' },
    ml: { en: 'Meena Sankranti (Panguni Ingress)', local: 'മീന സംക്രാന്തി' },
    mr: { en: 'Meena Sankranti (Panguni Ingress)', local: 'मीन संक्रांती' },
    bn: { en: 'Meena Sankranti (Panguni Ingress)', local: 'মীন সংক্রান্তি' },
  },
};

export const getLocalizedSankrantiTitle = (
  solarMonthIndex: number | undefined,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const normIndex = solarMonthIndex !== undefined ? ((solarMonthIndex % 12) + 12) % 12 : 0;
  if (SANKRANTI_SPECIAL_TITLES[normIndex]) {
    const item = SANKRANTI_SPECIAL_TITLES[normIndex][lang] || SANKRANTI_SPECIAL_TITLES[normIndex].en;
    return {
      en: item.en,
      local: item.local,
      bilingual: getBilingual(item.en, item.local, lang),
    };
  }
  const sMonth = getLocalizedSolarMonth(normIndex, lang);
  const def = SOLAR_MONTHS[normIndex];
  const sankrantiWord = OBSERVANCES_LOCALIZED.Sankranti[lang] || 'Sankranti';
  const en = `${def?.sanskrit || sMonth.en} Sankranti`;
  const local = `${sMonth.name} ${sankrantiWord}`;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const MAHALAYA_SPECIAL_DICT: Record<string, Record<SupportedLanguage, { en: string; local: string }>> = {
  'MAHA BHARANI': {
    en: { en: 'Maha Bharani', local: 'Maha Bharani' },
    ta: { en: 'Maha Bharani', local: 'மகா பரணி' },
    sa: { en: 'Maha Bharani', local: 'महाभरणी' },
    te: { en: 'Maha Bharani', local: 'మహా భరణి' },
    kn: { en: 'Maha Bharani', local: 'ಮಹಾ ಭರಣಿ' },
    ml: { en: 'Maha Bharani', local: 'മഹാ ഭരണി' },
    mr: { en: 'Maha Bharani', local: 'महा भरणी' },
    bn: { en: 'Maha Bharani', local: 'মহা ভরণী' },
  },
  'MADHYASHTAMI': {
    en: { en: 'Madhyashtami', local: 'Madhyashtami' },
    ta: { en: 'Madhyashtami', local: 'மத்யாஷ்டமி' },
    sa: { en: 'Madhyashtami', local: 'मध्याष्टमी' },
    te: { en: 'Madhyashtami', local: 'మధ్యాష్టమి' },
    kn: { en: 'Madhyashtami', local: 'ಮಧ್ಯಾಷ್ಟಮಿ' },
    ml: { en: 'Madhyashtami', local: 'മധ്യാഷ്ടമി' },
    mr: { en: 'Madhyashtami', local: 'मध्याष्टमी' },
    bn: { en: 'Madhyashtami', local: 'মধ্যাষ্টমী' },
  },
  'AVIDHAVANAVAMI': {
    en: { en: 'Avidhava Navami', local: 'Avidhava Navami' },
    ta: { en: 'Avidhava Navami', local: 'அவிதவா நவமி' },
    sa: { en: 'Avidhava Navami', local: 'अविधवा नवमी' },
    te: { en: 'Avidhava Navami', local: 'అవిధవా నవమి' },
    kn: { en: 'Avidhava Navami', local: 'ಅವಿಧವಾ ನವಮಿ' },
    ml: { en: 'Avidhava Navami', local: 'അവിധവാ നവമി' },
    mr: { en: 'Avidhava Navami', local: 'अविधवा नवमी' },
    bn: { en: 'Avidhava Navami', local: 'অবিধবা নবমী' },
  },
  'INDIRA EKADASHI': {
    en: { en: 'Indira Ekadashi', local: 'Indira Ekadashi' },
    ta: { en: 'Indira Ekadashi', local: 'இந்திரா ஏகாதசி' },
    sa: { en: 'Indira Ekadashi', local: 'इन्दिरा एकादशी' },
    te: { en: 'Indira Ekadashi', local: 'ఇందిరా ఏకాదశి' },
    kn: { en: 'Indira Ekadashi', local: 'ಇಂದಿರಾ ಏಕಾದಶಿ' },
    ml: { en: 'Indira Ekadashi', local: 'ഇന്ദിരാ ഏകാദശി' },
    mr: { en: 'Indira Ekadashi', local: 'इंदिरा एकादशी' },
    bn: { en: 'Indira Ekadashi', local: 'ইন্দিরা একাদশী' },
  },
  'YATI MAHALAYA': {
    en: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'Yati Mahalaya' },
    ta: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'யதி மஹாளயம் (ஸந்நியாசி தர்ப்பணம்)' },
    sa: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'यति-महालयः' },
    te: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'యతి మహాలయము' },
    kn: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'ಯತಿ ಮಹಾಲಯ' },
    ml: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'യതി മഹാലയം' },
    mr: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'यति महालय' },
    bn: { en: 'Yati Mahalaya (Sannyasi Tarpanam)', local: 'যতি মহালয়' },
  },
  'GAJACCHAYA': {
    en: { en: 'Gajacchaya Yoga', local: 'Gajacchaya Yoga' },
    ta: { en: 'Gajacchaya Yoga', local: 'கஜச்சாயா யோகம்' },
    sa: { en: 'Gajacchaya Yoga', local: 'गजच्छाया योगः' },
    te: { en: 'Gajacchaya Yoga', local: 'గజచ్ఛాయా యోగము' },
    kn: { en: 'Gajacchaya Yoga', local: 'ಗಜಚ್ಛಾಯಾ ಯೋಗ' },
    ml: { en: 'Gajacchaya Yoga', local: 'ഗജച്ഛായാ യോഗം' },
    mr: { en: 'Gajacchaya Yoga', local: 'गजच्छाया योग' },
    bn: { en: 'Gajacchaya Yoga', local: 'গজচ্ছায়া যোগ' },
  },
  'GHATA CHATURDASHI': {
    en: { en: 'Ghata Chaturdashi', local: 'Ghata Chaturdashi' },
    ta: { en: 'Ghata Chaturdashi', local: 'கத சதுர்தசி' },
    sa: { en: 'Ghata Chaturdashi', local: 'घातचतुर्दशी' },
    te: { en: 'Ghata Chaturdashi', local: 'ఘాత చతుర్దశి' },
    kn: { en: 'Ghata Chaturdashi', local: 'ಘಾತ ಚತುರ್ದಶಿ' },
    ml: { en: 'Ghata Chaturdashi', local: 'ഘാത ചതുർദ്ദശി' },
    mr: { en: 'Ghata Chaturdashi', local: 'घात चतुर्दशी' },
    bn: { en: 'Ghata Chaturdashi', local: 'ঘাত চতুর্দশী' },
  },
  'MAHALAYA AMAVASYA': {
    en: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'Mahalaya Amavasya' },
    ta: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'சர்வ பித்ரு மஹாளய அமாவாசை' },
    sa: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'सर्वपितृ-महालय-अमावास्या' },
    te: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'సర్వపితృ మహాలయ అమావాస్య' },
    kn: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'ಸರ್ವಪಿತೃ ಮಹಾಲಯ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'സർവ്വപിതൃ മഹാലയ അമാവാസി' },
    mr: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'सर्वपितृ महालय अमावस्या' },
    bn: { en: 'Sarva Pitru Mahalaya Amavasya', local: 'সর্বপিতৃ মহালয় অমাবস্যা' },
  },
};

export const getLocalizedMahalayaSpecial = (
  specialTitle: string | undefined,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } | null => {
  if (!specialTitle) return null;
  const item = MAHALAYA_SPECIAL_DICT[specialTitle];
  if (!item) {
    const en = specialTitle;
    const local = lang === 'ta' ? specialTitle : transliterateToIndic(specialTitle, lang);
    return { en, local, bilingual: getBilingual(en, local, lang) };
  }
  const trans = item[lang] || item.en;
  return {
    en: trans.en,
    local: trans.local,
    bilingual: getBilingual(trans.en, trans.local, lang),
  };
};

export const ECLIPSE_TYPES_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  solar: {
    en: 'Surya Grahanam (Solar Eclipse)',
    ta: 'சூரிய கிரகணம்',
    sa: 'सूर्यग्रहणम्',
    te: 'సూర్య గ్రహణము',
    kn: 'ಸೂರ್ಯ ಗ್ರಹಣ',
    ml: 'സൂര്യഗ്രഹണം',
    mr: 'सूर्यग्रहण',
    bn: 'সূর্যগ্রহণ',
  },
  lunar: {
    en: 'Chandra Grahanam (Lunar Eclipse)',
    ta: 'சந்திர கிரகணம்',
    sa: 'चन्द्रग्रहणम्',
    te: 'చంద్ర గ్రహణము',
    kn: 'ಚಂದ್ರ ಗ್ರಹಣ',
    ml: 'ചന്ദ്രഗ്രഹണം',
    mr: 'चंद्रग्रहण',
    bn: 'চন্দ্রগ্রহণ',
  },
};

export const getLocalizedEclipseType = (
  type: string,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  const isSolar = type.toLowerCase().includes('surya') || type.toLowerCase().includes('solar');
  const key = isSolar ? 'solar' : 'lunar';
  const en = isSolar ? 'Surya Grahanam (Solar Eclipse)' : 'Chandra Grahanam (Lunar Eclipse)';
  const local = ECLIPSE_TYPES_LOCALIZED[key][lang] || ECLIPSE_TYPES_LOCALIZED[key].en;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export interface LocalizedEnglishMonth {
  index: number; // 0 to 11
  name: string; // January
  short: string; // Jan
  translations: Record<SupportedLanguage, string>;
  shortTranslations: Record<SupportedLanguage, string>;
}

export const ENGLISH_MONTHS_LOCALIZED: LocalizedEnglishMonth[] = [
  {
    index: 0,
    name: 'January',
    short: 'Jan',
    translations: { en: 'January', ta: 'ஜனவரி', sa: 'जनवरी', te: 'జనవరి', kn: 'ಜನವರಿ', ml: 'ജനുവരി', mr: 'जानेवारी', bn: 'জানুয়ারি' },
    shortTranslations: { en: 'Jan', ta: 'ஜன', sa: 'जन', te: 'జన', kn: 'ಜನ', ml: 'ജന', mr: 'जान', bn: 'জানু' },
  },
  {
    index: 1,
    name: 'February',
    short: 'Feb',
    translations: { en: 'February', ta: 'பிப்ரவரி', sa: 'फ़रवरी', te: 'ఫిబ్రవరి', kn: 'ಫೆಬ್ರವರಿ', ml: 'ഫെബ്രുവരി', mr: 'फेब्रुवारी', bn: 'ফেব্রুয়ারি' },
    shortTranslations: { en: 'Feb', ta: 'பிப்', sa: 'फ़र', te: 'ఫిబ్ర', kn: 'ಫೆಬ್ರ', ml: 'ഫെബ്രു', mr: 'फेब्रु', bn: 'ফেব্রু' },
  },
  {
    index: 2,
    name: 'March',
    short: 'Mar',
    translations: { en: 'March', ta: 'மார்ச்', sa: 'मार्च', te: 'మార్చి', kn: 'ಮಾರ್ಚ್', ml: 'മാർച്ച്', mr: 'मार्च', bn: 'মার্চ' },
    shortTranslations: { en: 'Mar', ta: 'மார்', sa: 'मार्च', te: 'మార్చి', kn: 'ಮಾರ್ಚ್', ml: 'മാർച്ച്', mr: 'मार्च', bn: 'মার্চ' },
  },
  {
    index: 3,
    name: 'April',
    short: 'Apr',
    translations: { en: 'April', ta: 'ஏப்ரல்', sa: 'अप्रैल', te: 'ఏప్రిల్', kn: 'ಏಪ್ರಿಲ್', ml: 'ഏപ്രിൽ', mr: 'एप्रिल', bn: 'এপ্রিল' },
    shortTranslations: { en: 'Apr', ta: 'ஏப்', sa: 'अप्रै', te: 'ఏప్రి', kn: 'ಏಪ್ರಿ', ml: 'ഏപ്രി', mr: 'एप्रि', bn: 'এপ্রিল' },
  },
  {
    index: 4,
    name: 'May',
    short: 'May',
    translations: { en: 'May', ta: 'மே', sa: 'मई', te: 'మే', kn: 'ಮೇ', ml: 'മേയ്', mr: 'मे', bn: 'মে' },
    shortTranslations: { en: 'May', ta: 'மே', sa: 'मई', te: 'మే', kn: 'ಮೇ', ml: 'മേയ്', mr: 'मे', bn: 'মে' },
  },
  {
    index: 5,
    name: 'June',
    short: 'Jun',
    translations: { en: 'June', ta: 'ஜூன்', sa: 'जून', te: 'జూన్', kn: 'ಜೂನ್', ml: 'ജൂൺ', mr: 'जून', bn: 'জুন' },
    shortTranslations: { en: 'Jun', ta: 'ஜூன்', sa: 'जून', te: 'జూన్', kn: 'ಜೂನ್', ml: 'ജൂൺ', mr: 'जून', bn: 'জুন' },
  },
  {
    index: 6,
    name: 'July',
    short: 'Jul',
    translations: { en: 'July', ta: 'ஜூலை', sa: 'जुलाई', te: 'జూలై', kn: 'ಜುಲೈ', ml: 'ജൂലൈ', mr: 'जुलै', bn: 'জুলাই' },
    shortTranslations: { en: 'Jul', ta: 'ஜூலை', sa: 'जुला', te: 'జూలై', kn: 'ಜುಲೈ', ml: 'ജൂലൈ', mr: 'जुलै', bn: 'জুলাই' },
  },
  {
    index: 7,
    name: 'August',
    short: 'Aug',
    translations: { en: 'August', ta: 'ஆகஸ்ட்', sa: 'अगस्त', te: 'ఆగస్టు', kn: 'ಆಗಸ್ಟ್', ml: 'ആഗസ്റ്റ്', mr: 'ऑगस्ट', bn: 'আগস্ট' },
    shortTranslations: { en: 'Aug', ta: 'ஆக', sa: 'अग', te: 'ఆగ', kn: 'ಆಗ', ml: 'ആഗ', mr: 'ऑग', bn: 'আগ' },
  },
  {
    index: 8,
    name: 'September',
    short: 'Sep',
    translations: { en: 'September', ta: 'செப்டம்பர்', sa: 'सितम्बर', te: 'సెప్టెంబరు', kn: 'ಸೆಪ್ಟೆಂಬರ್', ml: 'സെപ്റ്റംബർ', mr: 'सप्टेंबर', bn: 'সেপ্টেম্বর' },
    shortTranslations: { en: 'Sep', ta: 'செப்', sa: 'सित', te: 'సెప్టెం', kn: 'ಸೆಪ್ಟೆಂ', ml: 'സെപ്റ്റം', mr: 'सप्टें', bn: 'সেপ্টে' },
  },
  {
    index: 9,
    name: 'October',
    short: 'Oct',
    translations: { en: 'October', ta: 'அக்டோபர்', sa: 'अक्टूबर', te: 'అక్టోబరు', kn: 'ಅಕ್ಟೋಬರ್', ml: 'ഒക്ടോബർ', mr: 'ऑक्टोबर', bn: 'অক্টোবর' },
    shortTranslations: { en: 'Oct', ta: 'அக்', sa: 'अक्टू', te: 'అక్టో', kn: 'ಅಕ್ಟೋ', ml: 'ഒക്ടോ', mr: 'ऑक्टो', bn: 'অক্টো' },
  },
  {
    index: 10,
    name: 'November',
    short: 'Nov',
    translations: { en: 'November', ta: 'நவம்பர்', sa: 'नवम्बर', te: 'నవంబరు', kn: 'ನವೆಂಬರ್', ml: 'നവംബർ', mr: 'नोव्हेंबर', bn: 'নভেম্বর' },
    shortTranslations: { en: 'Nov', ta: 'நவ', sa: 'नव', te: 'நவம்', kn: 'ನವೆಂ', ml: 'നവം', mr: 'नोव्हें', bn: 'নভে' },
  },
  {
    index: 11,
    name: 'December',
    short: 'Dec',
    translations: { en: 'December', ta: 'டிசம்பர்', sa: 'दिसम्बर', te: 'డిసెంబరు', kn: 'ಡಿಸೆಂಬರ್', ml: 'ഡിസംബർ', mr: 'डिसेंबर', bn: 'ডিসেম্বর' },
    shortTranslations: { en: 'Dec', ta: 'டிச', sa: 'दिस', te: 'డిసెం', kn: 'ಡಿಸೆಂ', ml: 'ഡിസം', mr: 'डिसें', bn: 'ডিসে' },
  },
];

export const ALL_FESTIVALS_LOCALIZED: Record<SupportedLanguage, string> = {
  en: 'All Festivals',
  ta: 'அனைத்து பண்டிகைகள்',
  sa: 'सर्वोत्सवाः',
  te: 'అన్ని పండుగలు',
  kn: 'ಎಲ್ಲಾ ಹಬ್ಬಗಳು',
  ml: 'എല്ലാ ഉത്സവങ്ങളും',
  mr: 'सर्व सण व उत्सव',
  bn: 'সমস্ত উৎসব',
};

export const getLocalizedEnglishMonth = (
  monthIndex: number,
  lang: SupportedLanguage
): { name: string; short: string; en: string } => {
  const norm = Math.max(0, Math.min(11, monthIndex));
  const item = ENGLISH_MONTHS_LOCALIZED[norm];
  return {
    name: item.translations[lang] || item.name,
    short: item.shortTranslations[lang] || item.short,
    en: item.name,
  };
};

export interface GhatiNazhigaiLabels {
  label: string;
  unitFull: string;
  naUnit: string;
  viUnit: string;
  wholeDay: string;
  tooltip: string;
}

export const GHATI_NAZHIGAI_LABELS: Record<SupportedLanguage, GhatiNazhigaiLabels> = {
  en: {
    label: 'Ghati / Nazhigai',
    unitFull: 'Nazhigai',
    naUnit: 'Na',
    viUnit: 'Vi',
    wholeDay: '60+ Na (Full day)',
    tooltip: 'Show Nazhigai / Ghati timings in Core Panchangam Elements',
  },
  ta: {
    label: 'Nazhigai (நாழிகை)',
    unitFull: 'நாழிகை',
    naUnit: 'நா',
    viUnit: 'வி',
    wholeDay: '60+ நா',
    tooltip: 'திதி, நட்சத்திரம், யோகம், கரணம் & ஹோரையில் நாழிகை நேரங்களைக் காட்டுக',
  },
  sa: {
    label: 'Ghati (घटी)',
    unitFull: 'घटी',
    naUnit: 'घ',
    viUnit: 'वि',
    wholeDay: '60+ घ',
    tooltip: 'पञ्चाङ्गाङ्गेषु घटी-विघटी-मानं दर्शयतु',
  },
  te: {
    label: 'Ghatika (ఘటిక)',
    unitFull: 'ఘటిక',
    naUnit: 'ఘ',
    viUnit: 'వి',
    wholeDay: '60+ ఘ',
    tooltip: 'ఘటిక / విఘటిక సమయాలను చూపుము',
  },
  kn: {
    label: 'Ghati (ಘಟಿ)',
    unitFull: 'ಘಟಿ',
    naUnit: 'ಘ',
    viUnit: 'ವಿ',
    wholeDay: '60+ ಘ',
    tooltip: 'ಘಟಿ / ವಿಘಟಿ ಸಮಯವನ್ನು ತೋರಿಸಿ',
  },
  ml: {
    label: 'Nazhika (നാഴിക)',
    unitFull: 'നാഴിക',
    naUnit: 'നാ',
    viUnit: 'വി',
    wholeDay: '60+ നാ',
    tooltip: 'നാഴിക / വിനാഴിക സമയം കാണിക്കുക',
  },
  mr: {
    label: 'Ghatika (घटिका)',
    unitFull: 'घटिका',
    naUnit: 'घ',
    viUnit: 'वि',
    wholeDay: '60+ घ',
    tooltip: 'घटी / पळे वेळ दाखवा',
  },
  bn: {
    label: 'Ghatika (ঘটিকা)',
    unitFull: 'ঘটিকা',
    naUnit: 'ঘ',
    viUnit: 'বি',
    wholeDay: '60+ ঘ',
    tooltip: 'ঘটিকা / দণ্ড সময় দেখান',
  },
};

export function formatLocalizedNazhigai(
  rawNazhigai: string | undefined,
  lang: SupportedLanguage
): string {
  const meta = GHATI_NAZHIGAI_LABELS[lang] || GHATI_NAZHIGAI_LABELS.en;
  if (!rawNazhigai || rawNazhigai === 'Full day') {
    return meta.wholeDay;
  }
  const match = rawNazhigai.match(/(\d+)\s*Na\s*(\d+)\s*Vi/i);
  if (!match) {
    return rawNazhigai;
  }
  const na = match[1].padStart(2, '0');
  const vi = match[2].padStart(2, '0');
  return `${na} ${meta.naUnit} ${vi} ${meta.viUnit}`;
}

export function formatElapsedMinutesAsNazhigai(
  elapsedMinutes: number,
  lang: SupportedLanguage,
  allow60Boundary = false
): string {
  const meta = GHATI_NAZHIGAI_LABELS[lang] || GHATI_NAZHIGAI_LABELS.en;
  let totalMinutes = elapsedMinutes;
  if (!allow60Boundary) {
    totalMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  } else {
    while (totalMinutes < 0) totalMinutes += 1440;
  }

  const totalNazhigai = totalMinutes / 24.0;
  let nazhigai = Math.floor(totalNazhigai);
  let vinaadi = Math.round((totalNazhigai - nazhigai) * 60.0);
  if (vinaadi >= 60) {
    vinaadi = 0;
    nazhigai += 1;
  }
  if (!allow60Boundary && nazhigai >= 60) {
    nazhigai = nazhigai % 60;
  }

  return `${nazhigai.toString().padStart(2, '0')} ${meta.naUnit} ${vinaadi
    .toString()
    .padStart(2, '0')} ${meta.viUnit}`;
}

export const PAKSHA_LOCALIZED: Record<'Shukla' | 'Krishna', Record<SupportedLanguage, string>> = {
  Shukla: {
    en: 'Shukla Paksha',
    ta: 'சுக்கில பக்ஷம்',
    sa: 'शुक्लपक्षः',
    te: 'శుక్లపక్షము',
    kn: 'ಶುಕ್ಲಪಕ್ಷ',
    ml: 'ശുക്ലപക്ഷം',
    mr: 'शुक्लपक्ष',
    bn: 'শুক্লপক্ষ',
  },
  Krishna: {
    en: 'Krishna Paksha',
    ta: 'கிருஷ்ண பக்ஷம்',
    sa: 'कृष्णपक्षः',
    te: 'కృష్ణపక్షము',
    kn: 'ಕೃಷ್ಣಪಕ್ಷ',
    ml: 'കൃഷ്ണപക്ഷം',
    mr: 'कृष्णपक्ष',
    bn: 'কৃষ্ণপক্ষ',
  },
};

export const PAKSHA_SUB_LOCALIZED: Record<'Shukla' | 'Krishna', Record<SupportedLanguage, string>> = {
  Shukla: {
    en: 'Waxing Moon',
    ta: 'வளர்பிறை',
    sa: 'वर्धमानचन्द्रः',
    te: 'వెన్నెల పక్షము',
    kn: 'ಬೆಳುದಿಂಗಳ ಪಕ್ಷ',
    ml: 'വെളുത്ത പക്ഷം',
    mr: 'शुक्ल / वाढती चंद्रकला',
    bn: 'শুক্ল / বর্ধমান চন্দ্র',
  },
  Krishna: {
    en: 'Waning Moon',
    ta: 'தேய்பிறை',
    sa: 'क्षीयमाणचन्द्रः',
    te: 'చీకటి పక్షము',
    kn: 'ಕೃಷ್ಣ / ಕತ್ತಲೆಯ ಪಕ್ಷ',
    ml: 'കറുത്ത പക്ഷം',
    mr: 'कृष्ण / घटती चंद्रकला',
    bn: 'কৃষ্ণ / ক্ষীয়মাণ চন্দ্র',
  },
};

export function formatLocalizedGregorianDate(
  date: Date,
  lang: SupportedLanguage,
  options?: { shortMonth?: boolean; includeWeekday?: boolean; shortWeekday?: boolean }
): string {
  const safe = !date || isNaN(date.getTime()) ? new Date() : date;
  const includeWeekday = options?.includeWeekday !== false;
  const vara = getLocalizedVara(safe.getDay(), lang);
  const weekday = options?.shortWeekday ? vara.short : vara.full;
  const monthInfo = getLocalizedEnglishMonth(safe.getMonth(), lang);
  const month = options?.shortMonth ? monthInfo.short : monthInfo.name;
  const day = safe.getDate();
  const yr = safe.getFullYear();
  if (lang === 'en') {
    return includeWeekday ? `${weekday}, ${month} ${day}, ${yr}` : `${month} ${day}, ${yr}`;
  }
  return includeWeekday ? `${weekday}, ${day} ${month} ${yr}` : `${day} ${month} ${yr}`;
}

const PERIOD_MARKERS_LOCALIZED: Record<SupportedLanguage, { am: string; pm: string; nextDay: string; fullDay: string; noMoonrise: string; noMoonset: string; hourUnit: string; minUnit: string }> = {
  en: { am: 'AM', pm: 'PM', nextDay: 'Next day', fullDay: 'Full day', noMoonrise: 'No moonrise', noMoonset: 'No moonset', hourUnit: 'h', minUnit: 'm' },
  ta: { am: 'மு.ப.', pm: 'பி.ப.', nextDay: 'மறுநாள்', fullDay: 'முழு நாள்', noMoonrise: 'சந்திரோதயம் இல்லை', noMoonset: 'சந்திராஸ்தமனம் இல்லை', hourUnit: 'ம', minUnit: 'நி' },
  sa: { am: 'पू.', pm: 'अ.', nextDay: 'परदिनम्', fullDay: 'सम्पूर्णदिनम्', noMoonrise: 'चन्द्रोदयो नास्ति', noMoonset: 'चन्द्रास्तो नास्ति', hourUnit: 'हो', minUnit: 'नि' },
  te: { am: 'పూ.', pm: 'అ.', nextDay: 'మరునాడు', fullDay: 'పూర్తి దినము', noMoonrise: 'చంద్రోదయం లేదు', noMoonset: 'చంద్రాస్తమయం లేదు', hourUnit: 'గం', minUnit: 'ని' },
  kn: { am: 'ಪೂ.', pm: 'ಅ.', nextDay: 'ಮರುದಿನ', fullDay: 'ಪೂರ್ಣ ದಿನ', noMoonrise: 'ಚಂದ್ರೋದಯವಿಲ್ಲ', noMoonset: 'ಚಂದ್ರಾಸ್ತವಿಲ್ಲ', hourUnit: 'ಗಂ', minUnit: 'ನಿ' },
  ml: { am: 'പൂ.', pm: 'അ.', nextDay: 'അടുത്ത ദിവസം', fullDay: 'മുഴുവൻ ദിവസം', noMoonrise: 'ചന്ദ്രോദയം ഇല്ല', noMoonset: 'ചന്ദ്രാസ്തമയം ഇല്ല', hourUnit: 'മ', minUnit: 'മി' },
  mr: { am: 'पू.', pm: 'अ.', nextDay: 'पुढील दिवस', fullDay: 'संपूर्ण दिवस', noMoonrise: 'चंद्रोदय नाही', noMoonset: 'चंद्रास्त नाही', hourUnit: 'ता', minUnit: 'मि' },
  bn: { am: 'পূ.', pm: 'অ.', nextDay: 'পরদিন', fullDay: 'সারা দিন', noMoonrise: 'চন্দ্রোদয় নেই', noMoonset: 'চন্দ্রাস্ত নেই', hourUnit: 'ঘ', minUnit: 'মি' },
};

export function formatLocalizedClockTime(timeStr: string | undefined, lang: SupportedLanguage): string {
  if (!timeStr) return '--';
  if (lang === 'en') return timeStr;
  const markers = PERIOD_MARKERS_LOCALIZED[lang] || PERIOD_MARKERS_LOCALIZED.en;
  const trimmed = timeStr.trim();
  const lower = trimmed.toLowerCase();
  if (lower === 'full day') return markers.fullDay;
  if (lower === 'no moonrise') return markers.noMoonrise;
  if (lower === 'no moonset') return markers.noMoonset;
  let out = trimmed.replace(/\(\+\)/g, '').replace(/next day/gi, markers.nextDay).replace(/\s{2,}/g, ' ').trim();
  out = out.replace(/\bAM\b/gi, markers.am).replace(/\bPM\b/gi, markers.pm);
  return out;
}

export function formatLocalizedDuration(totalMinutes: number, lang: SupportedLanguage): string {
  const markers = PERIOD_MARKERS_LOCALIZED[lang] || PERIOD_MARKERS_LOCALIZED.en;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  return `${hrs}${markers.hourUnit} ${mins}${markers.minUnit}`;
}

export const LOCATION_NAMES_LOCALIZED: Record<string, Record<SupportedLanguage, string>> = {
  seattle: { en: 'Seattle', ta: 'சியாட்டில்', sa: 'सियाटल्', te: 'సియాటిల్', kn: 'ಸಿಯಾಟಲ್', ml: 'സിയാറ്റിൽ', mr: 'सिएटल', bn: 'সিয়াটল' },
  chennai: { en: 'Chennai', ta: 'சென்னை', sa: 'चेन्नई', te: 'చెన్నై', kn: 'ಚೆನ್ನೈ', ml: 'ചെന്നൈ', mr: 'चेन्नई', bn: 'চেন্নাই' },
  srirangam: { en: 'Srirangam', ta: 'ஸ்ரீரங்கம்', sa: 'श्रीरङ्गम्', te: 'శ్రీరంగం', kn: 'ಶ್ರೀರಂಗಂ', ml: 'ശ്രീരംഗം', mr: 'श्रीरंगम', bn: 'শ্রীরঙ্গম' },
  kanchipuram: { en: 'Kanchipuram', ta: 'காஞ்சிபுரம்', sa: 'काञ्चीपुरम्', te: 'కాంచీపురం', kn: 'ಕಾಂಚೀಪುರಂ', ml: 'കാഞ്ചീപുരം', mr: 'कांचीपुरम', bn: 'কাঞ্চীপুরম' },
  tirupati: { en: 'Tirupati', ta: 'திருப்பதி', sa: 'तिरुपतिः', te: 'తిరుపతి', kn: 'ತಿರುಪತಿ', ml: 'തിരുപ്പതി', mr: 'तिरुपती', bn: 'তিরুপতি' },
  bengaluru: { en: 'Bengaluru', ta: 'பெங்களூரு', sa: 'बेङ्गलूरु', te: 'బెంగళూరు', kn: 'ಬೆಂಗಳೂರು', ml: 'ബെംഗളൂരു', mr: 'बेंगळुरू', bn: 'বেঙ্গালুরু' },
  new_delhi: { en: 'New Delhi', ta: 'புது தில்லி', sa: 'नवदेहली', te: 'న్యూఢిల్లీ', kn: 'ನವದೆಹಲಿ', ml: 'ന്യൂഡൽഹി', mr: 'नवी दिल्ली', bn: 'নতুন দিল্লি' },
  mumbai: { en: 'Mumbai', ta: 'மும்பை', sa: 'मुम्बई', te: 'ముంబయి', kn: 'ಮುಂಬೈ', ml: 'മുംബൈ', mr: 'मुंबई', bn: 'মুম্বাই' },
  hyderabad: { en: 'Hyderabad', ta: 'ஹைதராபாத்', sa: 'हैदराबाद्', te: 'హైదరాబాద్', kn: 'ಹೈದರಾಬಾದ್', ml: 'ഹൈദരാബാദ്', mr: 'हैदराबाद', bn: 'হায়দরাবাদ' },
  kolkata: { en: 'Kolkata', ta: 'கொல்கத்தா', sa: 'कोलकाता', te: 'కోల్‌కతా', kn: 'ಕೋಲ್ಕತ್ತಾ', ml: 'കൊൽക്കത്ത', mr: 'कोलकाता', bn: 'কলকাতা' },
  sf_bay: { en: 'San Francisco / Bay Area', ta: 'சான் பிரான்சிஸ்கோ', sa: 'सैन्-फ्रांसिस्को', te: 'శాన్ ఫ్రాన్సిస్కో', kn: 'ಸ್ಯಾನ್ ಫ್ರಾನ್ಸಿಸ್ಕೋ', ml: 'സാൻ ഫ്രാൻസിസ്കോ', mr: 'सॅन फ्रान्सिस्को', bn: 'সান ফ্রান্সিসকো' },
  los_angeles: { en: 'Los Angeles', ta: 'லாஸ் ஏஞ்சல்ஸ்', sa: 'लॉस्-एञ्जेल्स्', te: 'లాస్ ఏంజిల్స్', kn: 'ಲಾಸ್ ಏಂಜಲೀಸ್', ml: 'ലോസ് ഏഞ്ചൽസ്', mr: 'लॉस एंजेलिस', bn: 'লস অ্যাঞ্জেলেস' },
  new_york: { en: 'New York', ta: 'நியூயார்க்', sa: 'न्यूयॉर्क्', te: 'న్యూయార్క్', kn: 'ನ್ಯೂಯಾರ್ಕ್', ml: 'ന്യൂയോർക്ക്', mr: 'न्यूयॉर्क', bn: 'নিউ ইয়র্ক' },
  dallas: { en: 'Dallas', ta: 'டல்லாஸ்', sa: 'डल्लास्', te: 'డల్లాస్', kn: 'ಡಲ್ಲಾಸ್', ml: 'ഡാളസ്', mr: 'डल्लास', bn: 'ডালাস' },
  chicago: { en: 'Chicago', ta: 'சிகாகோ', sa: 'शिकागो', te: 'చికాగో', kn: 'ಚಿಕಾಗೋ', ml: 'ചിക്കാഗോ', mr: 'शिकागो', bn: 'শিকাগো' },
  atlanta: { en: 'Atlanta', ta: 'அட்லாண்டா', sa: 'अट्लाण्टा', te: 'అట్లాంటా', kn: 'ಅಟ್ಲಾಂಟಾ', ml: 'അറ്റ്ലാന്റ', mr: 'अटलांटा', bn: 'আটলান্টা' },
  washington_dc: { en: 'Washington DC', ta: 'வாஷிங்டன் டி.சி.', sa: 'वाशिङ्गटन्', te: 'వాషింగ్టన్ డిసి', kn: 'ವಾಷಿಂಗ್ಟನ್ ಡಿ.ಸಿ.', ml: 'വാഷിംഗ്ടൺ ഡി.സി.', mr: 'वॉशिंग्टन डी.सी.', bn: 'ওয়াশিংটন ডিসি' },
  boston: { en: 'Boston', ta: 'பாஸ்டன்', sa: 'बॉस्टन्', te: 'బోస్టన్', kn: 'ಬಾಸ್ಟನ್', ml: 'ബോസ്റ്റൺ', mr: 'बॉस्टन', bn: 'বস্টন' },
  london: { en: 'London', ta: 'லண்டன்', sa: 'लण्डन्', te: 'లండన్', kn: 'ಲಂಡನ್', ml: 'ലണ്ടൻ', mr: 'लंडन', bn: 'লন্ডন' },
  singapore: { en: 'Singapore', ta: 'சிங்கப்பூர்', sa: 'सिङ्गापुरम्', te: 'సింగపూర్', kn: 'ಸಿಂಗಾಪುರ್', ml: 'സിംഗപ്പൂർ', mr: 'सिंगापूर', bn: 'সিঙ্গাপুর' },
  sydney: { en: 'Sydney', ta: 'சிட்னி', sa: 'सिड्नी', te: 'సిడ్నీ', kn: 'ಸಿಡ್ನಿ', ml: 'സിഡ്‌നി', mr: 'सिडनी', bn: 'সিডনি' },
  toronto: { en: 'Toronto', ta: 'டொராண்டோ', sa: 'टोरण्टो', te: 'టొరంటో', kn: 'ಟೊರಾಂಟೋ', ml: 'ടൊറന്റോ', mr: 'टोरंटो', bn: 'টরন্টো' },
  custom: { en: 'Custom Location', ta: 'தனிப்பயன் இடம்', sa: 'स्वकीय-स्थानम्', te: 'ప్రత్యేక స్థలము', kn: 'ಕಸ್ಟಮ್ ಸ್ಥಳ', ml: 'ഇഷ്ടാനുസൃത സ്ഥലം', mr: 'इच्छित स्थान', bn: 'নির্ধারিত স্থান' },
};

export function getLocalizedLocationName(loc: LocationPreset, lang: SupportedLanguage): string {
  if (lang === 'en') return loc.name;
  const preset = LOCATION_NAMES_LOCALIZED[loc.id];
  if (preset?.[lang]) return preset[lang];
  return `${loc.latitude.toFixed(2)}°, ${loc.longitude.toFixed(2)}°`;
}

export const NAKSHATRA_DEITIES_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  1: { en: 'Ashvini Kumaras', ta: 'அஸ்வினி குமாரர்கள்', sa: 'अश्विनीकुमारौ', te: 'అశ్వినీ కుమారులు', kn: 'ಅಶ್ವಿನೀ ಕುಮಾರರು', ml: 'അശ്വിനി കുമാരന്മാർ', mr: 'अश्विनी कुमार', bn: 'অশ্বিনীকুমারদ্বয়' },
  2: { en: 'Yama', ta: 'யமன்', sa: 'यमः', te: 'యముడు', kn: 'ಯಮ', ml: 'യമൻ', mr: 'यम', bn: 'যম' },
  3: { en: 'Agni', ta: 'அக்னி', sa: 'अग्निः', te: 'అగ్ని', kn: 'ಅಗ್ನಿ', ml: 'അഗ്നി', mr: 'अग्नी', bn: 'অগ্নি' },
  4: { en: 'Brahma / Prajapati', ta: 'பிரம்மா / பிரஜாபதி', sa: 'ब्रह्मा / प्रजापतिः', te: 'బ్రహ్మ / ప్రజాపతి', kn: 'ಬ್ರಹ್ಮ / ಪ್ರಜಾಪತಿ', ml: 'ബ്രഹ്മാവ് / പ്രജാപതി', mr: 'ब्रह्मा / प्रजापती', bn: 'ব্রহ্মা / প্রজাপতি' },
  5: { en: 'Soma / Chandra', ta: 'சோமன் / சந்திரன்', sa: 'सोमः / चन्द्रः', te: 'సోముడు / చంద్రుడు', kn: 'ಸೋಮ / ಚಂದ್ರ', ml: 'സോമൻ / ചന്ദ്രൻ', mr: 'सोम / चंद्र', bn: 'সোম / চন্দ্র' },
  6: { en: 'Rudra', ta: 'ருத்ரன்', sa: 'रुद्रः', te: 'రుద్రుడు', kn: 'ರುದ್ರ', ml: 'രുദ്രൻ', mr: 'रुद्र', bn: 'রুদ্র' },
  7: { en: 'Aditi', ta: 'அதிதி', sa: 'अदितिः', te: 'అదితి', kn: 'ಅದಿತಿ', ml: 'അദിതി', mr: 'अदिती', bn: 'অদিতি' },
  8: { en: 'Brihaspati', ta: 'பிரஹஸ்பதி (குரு)', sa: 'बृहस्पतिः', te: 'బృహస్పతి', kn: 'ಬೃಹಸ್ಪತಿ', ml: 'ബൃഹസ്പതി', mr: 'बृहस्पती', bn: 'বৃহস্পতি' },
  9: { en: 'Sarpas / Nagas', ta: 'சர்ப்பங்கள் / நாகர்கள்', sa: 'सर्पाः / नागाः', te: 'సర్పాలు', kn: 'ಸರ್ಪಗಳು', ml: 'സർപ്പങ്ങൾ', mr: 'सर्प / नाग', bn: 'সর্পগণ' },
  10: { en: 'Pitrus', ta: 'பித்ருக்கள்', sa: 'पितरः', te: 'పితృదేవతలు', kn: 'ಪಿತೃಗಳು', ml: 'പിതൃക്കൾ', mr: 'पितर', bn: 'পিতৃগণ' },
  11: { en: 'Bhaga', ta: 'பகன்', sa: 'भगः', te: 'భగుడు', kn: 'ಭಗ', ml: 'ഭഗൻ', mr: 'भग', bn: 'ভগ' },
  12: { en: 'Aryaman', ta: 'அர்யமான்', sa: 'अर्यमा', te: 'అర్యముడు', kn: 'ಅರ್ಯಮ', ml: 'അര്യമാവ്', mr: 'अर्यमा', bn: 'অর্যমা' },
  13: { en: 'Savitr / Surya', ta: 'சூரியன் / ஸவிதா', sa: 'सविता / सूर्यः', te: 'సవిత / సూర్యుడు', kn: 'ಸವಿತೃ / ಸೂರ್ಯ', ml: 'സവിതാ / സൂര്യൻ', mr: 'सविता / सूर्य', bn: 'সবিতা / সূর্য' },
  14: { en: 'Vishwakarma / Tvashtar', ta: 'விஸ்வகர்மா / த்வஷ்டா', sa: 'त्वष्टा / विश्वकर्मा', te: 'విశ్వకర్మ', kn: 'ತ್ವಷ್ಟೃ / ವಿಶ್ವಕರ್ಮ', ml: 'വിശ്വകർമ്മാവ്', mr: 'विश्वकर्मा / त्वष्टा', bn: 'বিশ্বকর্মা / ত্বষ্টা' },
  15: { en: 'Vayu', ta: 'வாயு', sa: 'वायुः', te: 'వాయువు', kn: 'ವಾಯು', ml: 'വായു', mr: 'वायू', bn: 'বায়ু' },
  16: { en: 'Indra & Agni', ta: 'இந்திரன் & அக்னி', sa: 'इन्द्राग्नी', te: 'ఇంద్రాగ్నులు', kn: 'ಇಂದ್ರಾಗ್ನಿ', ml: 'ഇന്ദ്രാഗ്നികൾ', mr: 'इंद्राग्नी', bn: 'ইন্দ্রাগ্নি' },
  17: { en: 'Mitra', ta: 'மித்ரன்', sa: 'मित्रः', te: 'మిత్రుడు', kn: 'ಮಿತ್ರ', ml: 'മിത്രൻ', mr: 'मित्र', bn: 'মিত্র' },
  18: { en: 'Indra', ta: 'இந்திரன்', sa: 'इन्द्रः', te: 'ఇంద్రుడు', kn: 'ಇಂದ್ರ', ml: 'ഇന്ദ്രൻ', mr: 'इंद्र', bn: 'ইন্দ্র' },
  19: { en: 'Nirriti', ta: 'நிருதி', sa: 'निरृतिः', te: 'నిరృతి', kn: 'ನಿರೃತಿ', ml: 'നിര്യതി', mr: 'निरृती', bn: 'নিরৃতি' },
  20: { en: 'Apas (Water)', ta: 'ஜல தேவதை (ஆபஸ்)', sa: 'आपः', te: 'జలదేవత (ఆపః)', kn: 'ಜಲದೇವತೆ (ಆಪಃ)', ml: 'ജലദേവത', mr: 'जलदेवता (आपः)', bn: 'জলদেবতা (আপঃ)' },
  21: { en: 'Vishwadevas', ta: 'விஸ்வேதேவர்கள்', sa: 'विश्वेदेवाः', te: 'విశ్వేదేవతలు', kn: 'ವಿಶ್ವೇದೇವತೆಗಳು', ml: 'വിശ്വേദേവകൾ', mr: 'विश्वेदेव', bn: 'বিশ্বদেবগণ' },
  22: { en: 'Maha Vishnu', ta: 'மஹா விஷ்ணு', sa: 'महाविष्णुः', te: 'మహావిష్ణువు', kn: 'ಮಹಾವಿಷ್ಣು', ml: 'മഹാവിഷ്ണു', mr: 'महाविष्णू', bn: 'মহাবিষ্ণু' },
  23: { en: 'Ashta Vasus', ta: 'அஷ்ட வசுக்கள்', sa: 'अष्टवसवः', te: 'అష్టవసువులు', kn: 'ಅಷ್ಟವಸುಗಳು', ml: 'അഷ്ടവസുക്കൾ', mr: 'अष्टवसू', bn: 'অষ্টবসু' },
  24: { en: 'Varuna', ta: 'வருணன்', sa: 'वरुणः', te: 'వరుణుడు', kn: 'ವರುಣ', ml: 'വരുണൻ', mr: 'वरुण', bn: 'বরুণ' },
  25: { en: 'Aja Ekapada', ta: 'அஜ ஏகபாதன்', sa: 'अजैकपात्', te: 'అజైకపాదుడు', kn: 'ಅಜೈಕಪಾದ', ml: 'അജൈകപാദ്', mr: 'अजैकपाद', bn: 'অজৈকপাদ' },
  26: { en: 'Ahir Budhnya', ta: 'அஹிர் புத்நியன்', sa: 'अहिर्बुध्न्यः', te: 'అహిర్బుధ్న్యుడు', kn: 'ಅಹಿರ್ಬುಧ್ನ್ಯ', ml: 'അഹിർബുധ്ന്യൻ', mr: 'अहिर्बुध्न्य', bn: 'অহিব্রধ্ন' },
  27: { en: 'Pushan', ta: 'பூஷா', sa: 'पूषा', te: 'పూషుడు', kn: 'ಪೂಷನ್', ml: 'പൂഷാവ്', mr: 'पूषा', bn: 'পূষা' },
};

export const SPECIAL_TODAY_LABELS = {
  header: {
    en: 'Special Today',
    ta: 'இன்றைய விசேஷம்',
    sa: 'अद्यतन-विशेषः',
    te: 'నేటి విశేషము',
    kn: 'ಇಂದಿನ ವಿಶೇಷ',
    ml: 'ഇന്നത്തെ വിശേഷം',
    mr: 'आजचे विशेष',
    bn: 'আজকের বিশেষ',
  } as Record<SupportedLanguage, string>,
  empty: {
    en: 'Regular Panchangam day — no special vratham or utsavam',
    ta: 'சாதாரண பஞ்சாங்க நாள் — சிறப்பு விரதம் அல்லது உற்சவம் இல்லை',
    sa: 'सामान्य-पञ्चाङ्ग-दिनम् — विशेष-व्रतम् उत्सवो वा नास्ति',
    te: 'సాధారణ పంచాంగ దినము — ప్రత్యేక వ్రతము లేదా ఉత్సవము లేదు',
    kn: 'ಸಾಮಾನ್ಯ ಪಂಚಾಂಗ ದಿನ — ವಿಶೇಷ ವ್ರತ ಅಥವಾ ಉತ್ಸವವಿಲ್ಲ',
    ml: 'സാധാരണ പഞ്ചാംഗ ദിനം — പ്രത്യേക വ്രതമോ ഉത്സവമോ ഇല്ല',
    mr: 'सामान्य पंचांग दिवस — विशेष व्रत किंवा उत्सव नाही',
    bn: 'সাধারণ পঞ্জিকা দিন — বিশেষ ব্রত বা উৎসব নেই',
  } as Record<SupportedLanguage, string>,
  thirunakshatram: {
    en: 'Thirunakshatram',
    ta: 'திருநட்சத்திரம்',
    sa: 'तिरुऋक्षम्',
    te: 'తిరునక్షత్రము',
    kn: 'ತಿರುನಕ್ಷತ್ರ',
    ml: 'തിരുനക്ഷത്രം',
    mr: 'तिरुनक्षत्र',
    bn: 'তিরুনক্ষত্র',
  } as Record<SupportedLanguage, string>,
};

export const MUHURTHAM_DETAILS_LOCALIZED = {
  brahmaMuhurtham: {
    desc: {
      en: 'Pre-dawn meditation & prayer',
      ta: 'விடியற்காலை தியானம் & பிரார்த்தனை',
      sa: 'ब्राह्म-ध्यान-प्रार्थना-वेला',
      te: 'బ్రాహ్మీ ధ్యాన & ప్రార్థన సమయము',
      kn: 'ಬ್ರಾಹ್ಮೀ ಧ್ಯಾನ ಮತ್ತು ಪ್ರಾರ್ಥನೆ',
      ml: 'പ്രഭാത ധ്യാനവും പ്രാർത്ഥനയും',
      mr: 'पहाटेचे ध्यान व प्रार्थना',
      bn: 'প্রাতঃকালীন ধ্যান ও প্রার্থনা',
    } as Record<SupportedLanguage, string>,
    snapshotDesc: {
      en: 'Auspicious · Pre-dawn meditation & prayer',
      ta: 'சுபம் · விடியற்காலை தியானம் & பிரார்த்தனை',
      sa: 'शुभम् · ब्राह्म-ध्यान-प्रार्थना-वेला',
      te: 'శుభము · బ్రాహ్మీ ధ్యాన ప్రార్థన సమయము',
      kn: 'ಶುಭ · ಬ್ರಾಹ್ಮೀ ಧ್ಯಾನ ಮತ್ತು ಪ್ರಾರ್ಥನೆ',
      ml: 'ശുഭം · പ്രഭാത ധ്യാനവും പ്രാർത്ഥനയും',
      mr: 'शुभ · पहाटेचे ध्यान व प्रार्थना',
      bn: 'শুভ · প্রাতঃকালীন ধ্যান ও প্রার্থনা',
    } as Record<SupportedLanguage, string>,
  },
  abhijitMuhurtham: {
    desc: {
      en: 'Highly auspicious daytime window',
      ta: 'மிகவும் சுபமான மதிய நேரம்',
      sa: 'अत्यन्त-शुभ-मध्याह्न-वेला',
      te: 'అత్యంత శుభప్రదమైన మధ్యాహ్న వేళ',
      kn: 'ಅತ್ಯಂತ ಶುಭ ಮಧ್ಯಾಹ್ನದ ಸಮಯ',
      ml: 'അത്യന്തം ശുഭകരമായ ഉച്ചസമയം',
      mr: 'अत्यंत शुभ मध्यान्ह वेळ',
      bn: 'অত্যন্ত শুভ মধ্যাহ্ন সময়',
    } as Record<SupportedLanguage, string>,
    snapshotDesc: {
      en: 'Auspicious · Midday window',
      ta: 'சுபம் · மதிய சுப வேளை',
      sa: 'शुभम् · मध्याह्न-शुभवेला',
      te: 'శుభము · మధ్యాహ్న శుభ వేళ',
      kn: 'ಶುಭ · ಮಧ್ಯಾಹ್ನದ ಶುಭ ವೇಳೆ',
      ml: 'ശുഭം · മധ്യാഹ്ന ശുഭവേള',
      mr: 'शुभ · मध्यान्ह शुभ काळ',
      bn: 'শুভ · মধ্যাহ্ন শুভক্ষণ',
    } as Record<SupportedLanguage, string>,
  },
  rahuKalam: {
    desc: {
      en: 'Inauspicious — avoid starts',
      ta: 'அசுப நேரம் — சுப காரிய ஆரம்பம் தவிர்க்கவும்',
      sa: 'अशुभ-कालः — कार्यारम्भं वर्जयेत्',
      te: 'అశుభ సమయము — శుభకార్యాలు ప్రారంభించవద్దు',
      kn: 'ಅಶುಭ ಸಮಯ — ಹೊಸ ಕಾರ್ಯ ಆರಂಭಿಸಬೇಡಿ',
      ml: 'അശുഭ സമയം — ശുഭാരംഭങ്ങൾ ഒഴിവാക്കുക',
      mr: 'अशुभ काळ — नवीन सुरुवात टाळावी',
      bn: 'অশুভ কাল — শুভ কাজ শুরু করবেন না',
    } as Record<SupportedLanguage, string>,
    snapshotDesc: {
      en: 'Inauspicious · Avoid new beginnings',
      ta: 'அசுபம் · புதிய ஆரம்பம் தவிர்க்கவும்',
      sa: 'अशुभम् · नवारम्भं वर्जयेत्',
      te: 'అశుభము · కొత్త పనులు ప్రారంభించవద్దు',
      kn: 'ಅಶುಭ · ಹೊಸ ಆರಂಭಗಳನ್ನು ತಪ್ಪಿಸಿ',
      ml: 'അശുഭം · പുതിയ തുടക്കങ്ങൾ ഒഴിവാക്കുക',
      mr: 'अशुभ · नवीन प्रारंभ टाळावा',
      bn: 'অশুভ · নতুন সূচনা এড়িয়ে চলুন',
    } as Record<SupportedLanguage, string>,
  },
  yamagandam: {
    desc: {
      en: 'Avoid travel and signing',
      ta: 'பயணம் மற்றும் ஒப்பந்தம் தவிர்க்கவும்',
      sa: 'यात्रा-निर्णय-कार्याणि वर्जयेत्',
      te: 'ప్రయాణము మరియు ఒప్పందాలు వద్దు',
      kn: 'ಪ್ರಯಾಣ ಮತ್ತು ಒಪ್ಪಂದ ತಪ್ಪಿಸಿ',
      ml: 'യാത്രയും കരാറുകളും ഒഴിവാക്കുക',
      mr: 'प्रवास व करार टाळावेत',
      bn: 'ভ্রমণ ও চুক্তি এড়িয়ে চলুন',
    } as Record<SupportedLanguage, string>,
    snapshotDesc: {
      en: 'Inauspicious · Avoid travel & signing',
      ta: 'அசுபம் · பயணம் & ஒப்பந்தம் தவிர்க்கவும்',
      sa: 'अशुभम् · यात्रां निर्णयं च वर्जयेत्',
      te: 'అశుభము · ప్రయాణం, సంతకాలు వద్దు',
      kn: 'ಅಶುಭ · ಪ್ರಯಾಣ ಮತ್ತು ಸಹಿ ತಪ್ಪಿಸಿ',
      ml: 'അശുഭം · യാത്രയും ഒപ്പുവെക്കലും ഒഴിവാക്കുക',
      mr: 'अशुभ · प्रवास व स्वाक्षरी टाळावी',
      bn: 'অশুভ · ভ্রমণ ও স্বাক্ষর এড়িয়ে চলুন',
    } as Record<SupportedLanguage, string>,
  },
  gulikaKalam: {
    desc: {
      en: 'Favorable for repetitive work',
      ta: 'மீண்டும் செய்யும் செயல்களுக்கு நன்று',
      sa: 'पुनरावृत्ति-कार्येषु अनुकूलः',
      te: 'పునరావృత పనులకు అనుకూలము',
      kn: 'ಪುನರಾವರ್ತಿತ ಕಾರ್ಯಗಳಿಗೆ ಅನುಕೂಲ',
      ml: 'തുടർ പ്രവൃത്തികൾക്ക് അനുകൂലം',
      mr: 'पुनरावृत्ती कामांसाठी अनुकूल',
      bn: 'পুনরাবৃত্তিমূলক কাজের জন্য অনুকূল',
    } as Record<SupportedLanguage, string>,
    snapshotDesc: {
      en: 'Neutral · Repetitive tasks',
      ta: 'சமம் · தொடர் செயல்களுக்கு நன்று',
      sa: 'मध्यमः · पुनरावृत्ति-कार्याणि',
      te: 'సామాన్యము · పునరావృత పనులు',
      kn: 'ಸಾಮಾನ್ಯ · ಪುನರಾವರ್ತಿತ ಕಾರ್ಯಗಳು',
      ml: 'സാധാരണം · ആവർത്തന പ്രവൃത്തികൾ',
      mr: 'सामान्य · पुनरावृत्ती कामे',
      bn: 'মধ্যম · পুনরাবৃত্তিমূলক কাজ',
    } as Record<SupportedLanguage, string>,
  },
};

export const SANKALPAM_FORMULA_LOCALIZED: Record<SupportedLanguage, string> = {
  en: 'Recitation Formula: <Samvatsaram> nāma samvatsarE, <Ayanam> (DakshinaayanE / UttaraayanE), <Rithu> rithow, <Maasam> maasE, <Paksham> pakshE, <Tithi>-yam, Śubha-thithow, <Vasara> vāsarE, <Nakshatram> nakshatra-yuktāyām, Shri Vishnu Yoga, Shri Vishnu Karana, Shubha Yoga, Shubha Karana, Evanguna, Visheshena, Vashishtaayam, Asyaam, Shuba Thithow, Shri Bhagavath Agnaya Śrīman-Nārāyaṇa Prītyartham.',
  ta: 'ஓதும் முறை: <ஸம்வத்ஸரம்> நாம ஸம்வத்ஸரே, <அயனம்>, <ருது> ருதௌ, <மாதம்> மாஸே, <பக்ஷம்> பக்ஷே, <திதி>-யாம், சுப திதௌ, <வாஸரம்> வாஸரே, <நக்ஷத்ரம்> நக்ஷத்ர-யுக்தாயாம், ஸ்ரீ விஷ்ணு யோக, ஸ்ரீ விஷ்ணு கரண, சுப யோக, சுப கரண, ஏவங்குண விசேஷேண விசிஷ்டாயாம் அஸ்யாம் சுப திதௌ, ஸ்ரீ பகவத் ஆக்ஞயா ஸ்ரீமந் நாராயண ப்ரீத்யர்த்தம்.',
  sa: 'सङ्कल्प-क्रमः: <संवत्सर>-नाम-संवत्सरे, <अयने>, <ऋतु>-ऋतौ, <मास>-मासे, <पक्ष>-पक्षे, <तिथि>-तिथौ, शुभतिथौ, <वासर>-वासरे, <नक्षत्र>-नक्षत्रयुक्तायाम्, श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं-गुण-विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्रीभगवदाज्ञया श्रीमन्नारायण-प्रीत्यर्थम्।',
  te: 'పఠన క్రమము: <సంవత్సరం> నామ సంవత్సరే, <అయనం>, <ఋతు> ఋతౌ, <మాసం> మాసే, <పక్షం> పక్షే, <తిథి>-యాం, శుభతిథౌ, <వాసర> వాసరే, <నక్షత్ర> నక్షత్రయుక్తాయాం, శ్రీ విష్ణు యోగ, శ్రీ విష్ణు కరణ, శుభ యోగ, శుభ కరణ, ఏవంగుణ విశేషేణ విశిష్టాయాం అస్యాం శుభతిథౌ, శ్రీ భగవదాజ్ఞయా శ్రీమన్నారాయణ ప్రీత్యర్థమ్।',
  kn: 'ಪಠಣ ಕ್ರಮ: <ಸಂವತ್ಸರ> ನಾಮ ಸಂವತ್ಸರೇ, <ಅಯನ>, <ಋತು> ಋತೌ, <ಮಾಸ> ಮಾಸೇ, <ಪಕ್ಷ> ಪಕ್ಷೇ, <ತಿಥಿ>-ಯಾಂ, ಶುಭತಿಥೌ, <ವಾಸರ> ವಾಸರೇ, <ನಕ್ಷತ್ರ> ನಕ್ಷತ್ರಯುಕ್ತಾಯಾಂ, ಶ್ರೀ ವಿಷ್ಣು ಯೋಗ, ಶ್ರೀ ವಿಷ್ಣು ಕರಣ, ಶುಭ ಯೋಗ, ಶುಭ ಕರಣ, ಏವಂಗುಣ ವಿಶೇಷೇಣ ವಿಶಿಷ್ಟಾಯಾಂ ಅಸ್ಯಾಂ ಶುಭತಿಥೌ, ಶ್ರೀ ಭಗವದಾಜ್ಞೆಯಾ ಶ್ರೀಮನ್ನಾರಾಯಣ ಪ್ರೀತ್ಯರ್ಥಮ್।',
  ml: 'ജപക്രമം: <സംവത്സരം> നാമ സംവത്സരേ, <അയനം>, <ഋതു> ഋതൗ, <മാസം> മാസേ, <പക്ഷം> പക്ഷേ, <തിഥി>-യാം, ശുഭതിഥൗ, <വാസര> വാസരേ, <നക്ഷത്ര> നക്ഷത്രയുക്തായാം, ശ്രീ വിഷ്ണു യോഗ, ശ്രീ വിഷ്ണു കരണ, ശുഭ യോഗ, ശുഭ കരണ, ഏവം-ഗുണ വിശേഷേണ വിശിഷ്ടായാം അസ്യാം ശുഭതിഥൗ, ശ്രീ ഭഗവദാജ്ഞയാ ശ്രീമൻ നാരായണ പ്രീത്യർത്ഥം.',
  mr: 'पठण क्रम: <संवत्सर> नाम संवत्सरे, <अयन>, <ऋतू> ऋतौ, <मास> मासे, <पक्ष> पक्षे, <तिथी>-यां, शुभतिथौ, <वासर> वासरे, <नक्षत्र> नक्षत्रयुक्तायाम्, श्रीविष्णुयोग, श्रीविष्णुकरण, शुभयोग, शुभकरण, एवं गुण विशेषेण विशिष्टायाम् अस्यां शुभतिथौ, श्रीभगवदाज्ञया श्रीमन्नारायण प्रीत्यर्थम्।',
  bn: 'উচ্চারণ ক্রম: <সংবৎসর> নাম সংবৎসরে, <অয়ন>, <ঋতু> ঋতৌ, <মাস> মাসে, <পক্ষ> পক্ষে, <তিথি>-য়াং, শুভতিথৌ, <বাসর> বাসরে, <নক্ষত্র> নক্ষত্রযুক্তায়াং, শ্রী বিষ্ণু যোগ, শ্রী বিষ্ণু করণ, শুভ যোগ, শুভ করণ, এবংগুণ বিশেষেণ বিশিষ্টায়াং অস্যাং শুভতিথৌ, শ্রী ভগবদাজ্ঞায় শ্রীমন্নারায়ণ প্রীত্যর্থম্।',
};

export const DAILY_UI_LABELS = {
  solarBadge: { en: 'Solar', ta: 'சூரியம்', sa: 'सौरः', te: 'సౌర', kn: 'ಸೌರ', ml: 'സൗരം', mr: 'सौर', bn: 'সৌর' } as Record<SupportedLanguage, string>,
  cycle60: { en: '60-Yr Cycle', ta: '60 ஆண்டு சுழற்சி', sa: 'षष्टि-संवत्सर-चक्रम्', te: '60 ఏళ్ల చక్రము', kn: '೬೦ ವರ್ಷ ಚಕ್ರ', ml: '60 വർഷ ചക്രം', mr: '६० वर्ष चक्र', bn: '৬০ বছর চক্র' } as Record<SupportedLanguage, string>,
  northTransit: { en: 'Northward Transit', ta: 'வடதிசைப் பயணம்', sa: 'उत्तरायण-गतिः', te: 'ఉత్తర దిశ గమనం', kn: 'ಉತ್ತರಾಯಣ ಪಥ', ml: 'ഉത്തര ദിശാ ഗതി', mr: 'उत्तरेकडे प्रवास', bn: 'উত্তরায়ন গতি' } as Record<SupportedLanguage, string>,
  southTransit: { en: 'Southward Transit', ta: 'தென்திசைப் பயணம்', sa: 'दक्षिणायन-गतिः', te: 'దక్షిణ దిశ గమనం', kn: 'ದಕ್ಷಿಣಾಯಣ ಪಥ', ml: 'ദക്ഷിണ ദിശാ ഗതി', mr: 'दक्षिणेकडे प्रवास', bn: 'দক্ষিণায়ন গতি' } as Record<SupportedLanguage, string>,
  solarSeason: { en: 'Solar Season', ta: 'சூரியப் பருவம்', sa: 'सौर-ऋतुः', te: 'సౌర ఋతువు', kn: 'ಸೌರ ಋತು', ml: 'സൗര ഋതു', mr: 'सौर ऋतू', bn: 'সৌর ঋতু' } as Record<SupportedLanguage, string>,
  sunIn: { en: 'Sun in', ta: 'சூரியன்:', sa: 'सूर्यः:', te: 'సూర్యుడు:', kn: 'ಸೂರ್ಯ:', ml: 'സൂര്യൻ:', mr: 'सूर्य:', bn: 'সূর্য:' } as Record<SupportedLanguage, string>,
  pada: { en: 'P', ta: 'பாதம் ', sa: 'पादः ', te: 'పాదం ', kn: 'ಪಾದ ', ml: 'പാദം ', mr: 'चरण ', bn: 'পাদ ' } as Record<SupportedLanguage, string>,
  until: { en: 'until', ta: 'வரை:', sa: 'पर्यन्तम्', te: 'వరకు', kn: 'ವರೆಗೆ', ml: 'വരെ', mr: 'पर्यंत', bn: 'পর্যন্ত' } as Record<SupportedLanguage, string>,
  deity: { en: 'Deity:', ta: 'அதிதேவதை:', sa: 'देवता:', te: 'దేవత:', kn: 'ದೇವತೆ:', ml: 'ദേവത:', mr: 'देवता:', bn: 'দেবতা:' } as Record<SupportedLanguage, string>,
  ayanamsa: { en: 'Ayanamsa', ta: 'அயனாம்சம்', sa: 'अयनांशः', te: 'అయనాంశము', kn: 'ಅಯನಾಂಶ', ml: 'അയനാംശം', mr: 'अयनांश', bn: 'অয়নাংশ' } as Record<SupportedLanguage, string>,
  activeHora: { en: 'Active Hora', ta: 'தற்போதைய ஹோரை', sa: 'वर्तमान-होरा', te: 'ప్రస్తుత హోర', kn: 'ಪ್ರಸ್ತುತ ಹೋರೆ', ml: 'നിലവിലെ ഹോര', mr: 'सध्याची होरा', bn: 'বর্তমান হোরা' } as Record<SupportedLanguage, string>,
  sunriseHora: { en: 'Sunrise Hora', ta: 'உதய ஹோரை', sa: 'सूर्योदय-होरा', te: 'సూర్యోదయ హోర', kn: 'ಸೂರ್ಯೋದಯ ಹೋರೆ', ml: 'ഉദയ ഹോര', mr: 'सूर्योदय होरा', bn: 'সূর্যোদয় হোরা' } as Record<SupportedLanguage, string>,
  starts: { en: 'Starts', ta: 'ஆரம்பம்', sa: 'आरम्भः', te: 'ప్రారంభం', kn: 'ಪ್ರಾರಂಭ', ml: 'ആരംഭം', mr: 'सुरुवात', bn: 'শুরু' } as Record<SupportedLanguage, string>,
  hours24: { en: '24h', ta: '24ம', sa: '२४हो', te: '24గం', kn: '24ಗಂ', ml: '24മ', mr: '24ता', bn: '২৪ঘ' } as Record<SupportedLanguage, string>,
  all24HorasTitle: { en: '24 Planetary Horas', ta: '24 கிரக ஹோரைகள்', sa: 'चतुर्विंशति-होराः', te: '24 గ్రహ హోరలు', kn: '24 ಗ್ರಹ ಹೋರೆಗಳು', ml: '24 ഗ്രഹ ഹോരകൾ', mr: '२४ ग्रह होरा', bn: '২৪ গ্রহ হোরা' } as Record<SupportedLanguage, string>,
  dayHorasLabel: { en: 'Day Horas', ta: 'பகல் ஹோரைகள்', sa: 'दिन-होराः', te: 'పగటి హోరలు', kn: 'ಹಗಲು ಹೋರೆಗಳು', ml: 'പകൽ ഹോരകൾ', mr: 'दिवसाच्या होरा', bn: 'দিনের হোরা' } as Record<SupportedLanguage, string>,
  nightHorasLabel: { en: 'Night Horas', ta: 'இரவு ஹோரைகள்', sa: 'रात्रि-होराः', te: 'రాత్రి హోరలు', kn: 'ರಾತ್ರಿ ಹೋರೆಗಳು', ml: 'രാത്രി ഹോരകൾ', mr: 'रात्रीच्या होरा', bn: 'রাতের হোরা' } as Record<SupportedLanguage, string>,
  nextSunrise: { en: 'Next Sunrise', ta: 'அடுத்த சூரியோதயம்', sa: 'अग्रिम-सूर्योदयः', te: 'మరునాటి సూర్యోదయం', kn: 'ಮುಂದಿನ ಸೂರ್ಯೋದಯ', ml: 'അടുത്ത സൂര്യോദയം', mr: 'पुढील सूर्योदय', bn: 'পরবর্তী সূর্যোদয়' } as Record<SupportedLanguage, string>,
  toWord: { en: 'to', ta: 'முதல்', sa: 'यावत्', te: 'వరకు', kn: 'ವರೆಗೆ', ml: 'മുതൽ', mr: 'ते', bn: 'থেকে' } as Record<SupportedLanguage, string>,
  tooltipPrevDay: { en: 'Previous Day', ta: 'முந்தைய நாள்', sa: 'पूर्वदिनम्', te: 'ముందు రోజు', kn: 'ಹಿಂದಿನ ದಿನ', ml: 'കഴിഞ്ഞ ദിവസം', mr: 'मागील दिवस', bn: 'আগের দিন' } as Record<SupportedLanguage, string>,
  tooltipNextDay: { en: 'Next Day', ta: 'அடுத்த நாள்', sa: 'अग्रिमदिनम्', te: 'తరువాతి రోజు', kn: 'ಮುಂದಿನ ದಿನ', ml: 'അടുത്ത ദിവസം', mr: 'पुढील दिवस', bn: 'পরের দিন' } as Record<SupportedLanguage, string>,
  tooltipToday: { en: 'Reset to Today', ta: 'இன்றைய தேதிக்குச் செல்', sa: 'अद्यतन-दिनम्', te: 'నేటి తేదీకి వెళ్ళు', kn: 'ಇಂದಿನ ದಿನಕ್ಕೆ ಹೋಗಿ', ml: 'ഇന്നത്തേക്ക് പോവുക', mr: 'आजच्या तारखेवर जा', bn: 'আজকের দিনে যান' } as Record<SupportedLanguage, string>,
  tooltipMonth: { en: 'Select Month', ta: 'மாதம் தேர்வு செய்க', sa: 'मासं चिनुत', te: 'నెలను ఎంచుకోండి', kn: 'ತಿಂಗಳು ಆಯ್ಕೆಮಾಡಿ', ml: 'മാസം തിരഞ്ഞെടുക്കുക', mr: 'महिना निवडा', bn: 'মাস নির্বাচন করুন' } as Record<SupportedLanguage, string>,
  tooltipDay: { en: 'Select Day', ta: 'நாள் தேர்வு செய்க', sa: 'दिनं चिनुत', te: 'రోజును ఎంచుకోండి', kn: 'ದಿನ ಆಯ್ಕೆಮಾಡಿ', ml: 'ദിവസം തിരഞ്ഞെടുക്കുക', mr: 'दिवस निवडा', bn: 'দিন নির্বাচন করুন' } as Record<SupportedLanguage, string>,
  tooltipYear: { en: 'Select Year', ta: 'வருடம் தேர்வு செய்க', sa: 'वर्षं चिनुत', te: 'సంవత్సరం ఎంచుకోండి', kn: 'ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ', ml: 'വർഷം തിരഞ്ഞെടുക്കുക', mr: 'वर्ष निवडा', bn: 'বছর নির্বাচন করুন' } as Record<SupportedLanguage, string>,
  tooltipRecite: { en: 'Recite Sankalpam Audio', ta: 'சங்கல்பம் ஒலிபரப்புக', sa: 'सङ्कल्प-श्रवणम्', te: 'సంకల్పం వినండి', kn: 'ಸಂಕಲ್ಪ ಆಲಿಸಿ', ml: 'സങ്കല്പം കേൾക്കുക', mr: 'संकल्प ऐका', bn: 'সংকল্প শুনুন' } as Record<SupportedLanguage, string>,
};

export const SNAPSHOT_UI_LABELS = {
  dayLabel: { en: 'Day', ta: 'நாள்', sa: 'दिनम्', te: 'దినము', kn: 'ದಿನ', ml: 'ദിവസം', mr: 'दिवस', bn: 'দিন' } as Record<SupportedLanguage, string>,
  padaWord: { en: 'Pada', ta: 'பாதம்', sa: 'पादः', te: 'పాదము', kn: 'ಪಾದ', ml: 'പാദം', mr: 'चरण', bn: 'পাদ' } as Record<SupportedLanguage, string>,
  suryaRashi: { en: 'Surya Rashi', ta: 'சூரிய ராசி', sa: 'सूर्यराशिः', te: 'సూర్య రాశి', kn: 'ಸೂರ್ಯ ರಾಶಿ', ml: 'സൂര്യരാശി', mr: 'सूर्य राशी', bn: 'সূর্য রাশি' } as Record<SupportedLanguage, string>,
  chandraRashi: { en: 'Chandra Rashi', ta: 'சந்திர ராசி', sa: 'चन्द्रराशिः', te: 'చంద్ర రాశి', kn: 'ಚಂದ್ರ ರಾಶಿ', ml: 'ചന്ദ്രരാശി', mr: 'चंद्र राशी', bn: 'चंद्र রাশি' } as Record<SupportedLanguage, string>,
  siderealSun: { en: 'Sidereal Sun', ta: 'நிரயன சூரியன்', sa: 'निरयण-सूर्यः', te: 'నిరయన సూర్యుడు', kn: 'ನಿರಯನ ಸೂರ್ಯ', ml: 'നിരയന സൂര്യൻ', mr: 'निरयन सूर्य', bn: 'নিরয়ণ সূর্য' } as Record<SupportedLanguage, string>,
  siderealMoon: { en: 'Sidereal Moon', ta: 'நிரயன சந்திரன்', sa: 'निरयण-चन्द्रः', te: 'నిరయన చంద్రుడు', kn: 'ನಿರಯನ ಚಂದ್ರ', ml: 'നിരയന ചന്ദ്രൻ', mr: 'निरयन चंद्र', bn: 'নিরয়ণ চন্দ্র' } as Record<SupportedLanguage, string>,
};

export const getLocalizedNakshatraDeity = (index: number | undefined | null, fallbackDeity: string | undefined, lang: SupportedLanguage): string => {
  if (lang === 'en') return fallbackDeity || '';
  if (index === undefined || index === null || isNaN(Number(index))) return fallbackDeity || '';
  const num = Number(index);
  const normIndex = num === 0 ? 1 : (((num - 1) % 27 + 27) % 27) + 1;
  return NAKSHATRA_DEITIES_LOCALIZED[normIndex]?.[lang] || fallbackDeity || '';
};
