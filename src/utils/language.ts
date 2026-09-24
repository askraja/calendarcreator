import { SupportedLanguage } from '../context/LanguageContext';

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

// Re-ordered navigation tabs:
// 1. Daily Panchangam
// 2. Monthly Calendar
// 3. Vaishnavite Festivals
// 4. SNDG Critical Dates
// 5. Tarabalam / Chandrabalam (moved before Tarpanam Days)
// 6. Tarpanam Days
// 7. Year Calendar (moved as the last tab)
export const NAV_TABS: LocalizedNavTab[] = [
  {
    id: 'daily',
    label: 'Daily Panchangam',
    shortLabel: 'Daily',
    translations: {
      ta: 'தினசரி பஞ்சாங்கம்',
      en: 'Daily Ephemeris',
      sa: 'दैनिक-पञ्चाङ्गम्',
      te: 'దినసరి పంచాంగము',
      kn: 'ದಿನದ ಪಂಚಾಂಗ',
      ml: 'ദിന പഞ്ചാംഗം',
      mr: 'दैनिक पंचांग',
      bn: 'দৈনিক পঞ্জিকা',
    },
  },
  {
    id: 'monthly',
    label: 'Month',
    translations: {
      ta: 'மாதம்',
      en: 'Month',
      sa: 'मासः',
      te: 'మాసం',
      kn: 'ತಿಂಗಳು',
      ml: 'മാസം',
      mr: 'महिना',
      bn: 'মাস',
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
    id: 'year',
    label: 'Year',
    translations: {
      ta: 'வருட நாட்காட்டி',
      en: 'Year',
      sa: 'वार्षिक-दिनदर्शिका',
      te: 'వార్షిక పట్టిక',
      kn: 'ವಾರ್ಷಿಕ ಕ್ಯಾಲೆಂಡರ್',
      ml: 'വാർഷിക കലണ്ടർ',
      mr: 'वार्षिक कॅलेंडर',
      bn: 'বার্ষিক পঞ্জিকা',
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

// Samvatsaras (Index 0 = Prabhava, 38 = Vishvavasu, 39 = Parabhava, etc.)
export const SAMVATSARAS_LOCALIZED: Record<number, Record<SupportedLanguage, string>> = {
  38: { en: 'Vishvavasu', ta: 'விஸ்வாவசு', sa: 'विश्वावसु', te: 'విశ్వావసు', kn: 'ವಿಶ್ವಾವಸು', ml: 'വിശ്വാവസു', mr: 'विश्वावसु', bn: 'বিশ্বাবসু' },
  39: { en: 'Parabhava', ta: 'பராபவ / பிரபவ', sa: 'पराभव', te: 'పరాభవ', kn: 'ಪರಾಭವ', ml: 'പരാഭവ', mr: 'पराभव', bn: 'পরাভব' },
  40: { en: 'Plavanga', ta: 'பிலவங்க', sa: 'प्लवङ्ग', te: 'ప్లవంగ', kn: 'ಪ್ಲವಂಗ', ml: 'പ്ലവംഗ', mr: 'प्लवंग', bn: 'প্লবঙ্গ' },
  37: { en: 'Krodhi', ta: 'குரோதி', sa: 'क्रोधी', te: 'క్రోధి', kn: 'ಕ್ರೋಧಿ', ml: 'ക്രോധി', mr: 'क्रोधी', bn: 'ক্রোধী' },
  36: { en: 'Shobhana', ta: 'சோபன', sa: 'शोभन', te: 'శోభన', kn: 'ಶೋಭನ', ml: 'ശോഭന', mr: 'शोभन', bn: 'শোভন' },
  35: { en: 'Shobhakrit', ta: 'சோபகிருத்', sa: 'शोभकृत्', te: 'శోభకృత్', kn: 'ಶೋಭಕೃತ್', ml: 'ശോഭകൃത്', mr: 'शोभकृत्', bn: 'শোভকৃৎ' },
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
export const getLocalizedNakshatra = (index: number, lang: SupportedLanguage): string => {
  const normIndex = ((index - 1) % 27) + 1;
  const item = NAKSHATRAS_LOCALIZED[normIndex];
  if (!item) return '';
  return item[lang] || item.ta || item.en;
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

export const getLocalizedSamvatsara = (index: number, lang: SupportedLanguage): string => {
  const item = SAMVATSARAS_LOCALIZED[index];
  if (item && item[lang]) return item[lang];
  return item ? (item.ta || item.en) : 'Parabhava';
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
  const norm = ((index % 27) + 27) % 27;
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
  const norm = ((index % 11) + 11) % 11;
  const item = KARANAS_LOCALIZED[norm];
  if (!item) return '';
  return item[lang] || item.sa || item.en;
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
    badge: 'தின சங்கல்பம் (ஸங்கல்பம்)',
    sub: 'சந்தியாவந்தனம், பகவத் ஆராதனம் அல்லது நித்திய கர்மாவுக்கு முன் ஓதவும்',
    title: 'தினசரி ஸ்ரீ வைஷ்ணவ வைதிக சங்கல்பம்',
    mantraLabel: 'ஸம்ஸ்க்ருத மந்த்ரம் (Sanskrit Mantra):',
    meaningLabel: 'தமிழ் விளக்கம் (Tamil Meaning):',
    specialObservanceHeader: 'இன்றைய விசேஷ அனுஷ்டானம்:',
    reciteButton: 'சங்கல்பம் ஓதுக',
    stopButton: 'நிறுத்துக',
    recitationCardHeader: 'இன்றைய சங்கல்ப வாக்கியம்',
  },
  te: {
    badge: 'దిన సంకల్పము (సంకల్పము)',
    sub: 'సంధ్యావందనము, భగవదారాధన లేదా నిత్య కర్మకు ముందు పఠించవలసినది',
    title: 'దినసరి శ్రీ వైష్ణవ వైదిక సంకల్పము',
    mantraLabel: 'సంస్కృత మంత్రము (Sanskrit Mantra):',
    meaningLabel: 'తెలుగు అర్థము (Telugu Meaning):',
    specialObservanceHeader: 'నేటి విశేష అనుష్ఠానము:',
    reciteButton: 'సంకల్పం పఠించండి',
    stopButton: 'ఆపండి',
    recitationCardHeader: 'నేటి సంకల్ప వాక్యము',
  },
  kn: {
    badge: 'ದಿನ ಸಂಕಲ್ಪ (ಸಂಕಲ್ಪ)',
    sub: 'ಸಂಧ್ಯಾ ವಂದನೆ, ಭಗವದಾರಾಧನೆ ಅಥವಾ ನಿತ್ಯ ಕರ್ಮಕ್ಕೆ ಮುನ್ನ ಪಠಿಸಬೇಕು',
    title: 'ದಿನದ ಶ್ರೀ ವೈಷ್ಣವ ವೈದಿಕ ಸಂಕಲ್ಪ',
    mantraLabel: 'ಸಂಸ್ಕೃತ ಮಂತ್ರ (Sanskrit Mantra):',
    meaningLabel: 'ಕನ್ನಡ ವಿವರಣೆ (Kannada Meaning):',
    specialObservanceHeader: 'ಇಂದಿನ ವಿಶೇಷ ಆಚರಣೆ:',
    reciteButton: 'ಸಂಕಲ್ಪ ಪಠಿಸಿ',
    stopButton: 'ನಿಲ್ಲಿಸಿ',
    recitationCardHeader: 'ಇಂದಿನ ಸಂಕಲ್ಪ ವಾಕ್ಯ',
  },
  sa: {
    badge: 'दैनिक-सङ्कल्पः (सङ्कल्पः)',
    sub: 'सन्ध्यावन्दने, भगवदाराधने, नित्यकर्मसु च उच्चारणीयम्',
    title: 'दैनिक-श्रीवैष्णव-वैदिक-सङ्कल्पः',
    mantraLabel: 'संस्कृत-मन्त्रम् (Sanskrit Mantra):',
    meaningLabel: 'मन्त्रार्थः (Sanskrit Meaning):',
    specialObservanceHeader: 'अद्यतन-विशेषाचरणम्:',
    reciteButton: 'सङ्कल्पं पठतु',
    stopButton: 'स्थगयतु',
    recitationCardHeader: 'अद्यतन-सङ्कल्प-वाक्यम्',
  },
  ml: {
    badge: 'ദിന സങ്കല്പം (സങ്കല്പം)',
    sub: 'സന്ധ്യാവന്ദനം, ഭഗവദാരാധന അല്ലെങ്കിൽ കർമ്മത്തിന് മുൻപ് ജപിക്കേണ്ടത്',
    title: 'ദിന ശ്രീ വൈഷ്ണവ വൈദിക സങ്കല്പം',
    mantraLabel: 'സംസ്കൃത മന്ത്രം (Sanskrit Mantra):',
    meaningLabel: 'മലയാള അർത്ഥം (Malayalam Meaning):',
    specialObservanceHeader: 'ഇന്നത്തെ വിശേഷ ആചരണം:',
    reciteButton: 'സങ്കല്പം ചൊല്ലുക',
    stopButton: 'നിർത്തുക',
    recitationCardHeader: 'ഇന്നത്തെ സങ്കല്പ വാക്യം',
  },
  mr: {
    badge: 'दैनिक संकल्प (संकल्प)',
    sub: 'संध्यावंदन, भगवदाराधना किंवा कर्मापूर्वी उच्चारावे',
    title: 'दैनिक श्री वैष्णव वैदिक संकल्प',
    mantraLabel: 'संस्कृत मंत्र (Sanskrit Mantra):',
    meaningLabel: 'मराठी अर्थ (Marathi Meaning):',
    specialObservanceHeader: 'आजचे विशेष अनुष्ठान:',
    reciteButton: 'संकल्प म्हणा',
    stopButton: 'थांबवा',
    recitationCardHeader: 'आजचे संकल्प वाक्य',
  },
  bn: {
    badge: 'দৈনিক সংকল্প (সংকল্প)',
    sub: 'সন্ধ্যাবন্দন, ভগবদ আরাধনা বা নিত্যকর্মের পূর্বে পাঠ্য',
    title: 'দৈনিক শ্রী বৈষ্ণব বৈদিক সংকল্প',
    mantraLabel: 'সংস্কৃত মন্ত্র (Sanskrit Mantra):',
    meaningLabel: 'বাংলা অর্থ (Bengali Meaning):',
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
}

export const getLocalizedSankalpamMeaning = (data: SankalpamElements, lang: SupportedLanguage): string => {
  const samvatsara = getLocalizedSamvatsara(data.samvatsaraIndex, lang);
  const ayanam = getLocalizedAyanam(data.ayanamSanskrit, lang);
  const rithu = getLocalizedRithu(data.rithuSanskrit, lang);
  const month = getLocalizedSolarMonth(data.solarMonthIndex, lang).name;
  const isShukla = data.paksha === 'Shukla';
  const tithi = getLocalizedTithiName(data.tithiIndex, lang);
  const vIdx = (data.vasaraIndex !== undefined ? data.vasaraIndex : 0) % 7;
  const vInfo = SANKALPAM_VASARAS[vIdx] || SANKALPAM_VASARAS[0];
  const nakIdx = data.nakshatraIndex || 1;
  const nakName = getLocalizedNakshatra(nakIdx, lang);

  switch (lang) {
    case 'te':
      return `${samvatsara} నామ సంవత్సరము, ${ayanam}, ${rithu}, ${month} మాసము, ${isShukla ? 'శుక్లపక్షము' : 'కృష్ణపక్షము'}, ${tithi} తిథి, ${vInfo.te}నాడు, ${nakName} నక్షత్ర-యుక్తాయాం శుభ తిథియందు...`;
    case 'kn':
      return `${samvatsara} ನಾಮ ಸಂವತ್ಸರ, ${ayanam}, ${rithu}, ${month} ಮಾಸ, ${isShukla ? 'ಶುಕ್ಲಪಕ್ಷ' : 'ಕೃಷ್ಣಪಕ್ಷ'}, ${tithi} ತಿಥಿ, ${vInfo.kn}ದಂದು, ${nakName} ನಕ್ಷತ್ರ-ಯುಕ್ತಾಯಾಂ ಶುಭ ತಿಥಿಯಲ್ಲಿ...`;
    case 'sa':
      return `${data.samvatsaraNameSanskrit} नाम संवत्सरे, ${ayanam}, ${rithu} ऋतौ, ${data.solarMonthNameSanskrit} मासे, ${isShukla ? 'शुक्लपक्षे' : 'कृष्णपक्षे'}, ${tithi} तिथौ, ${vInfo.devanagari} वासरे, ${nakName} नक्षत्र-युक्तायां शुभतिथौ...`;
    case 'ta':
      return `${samvatsara} வருடம், ${ayanam}, ${rithu}, ${month} மாதம், ${isShukla ? 'சுக்கில பக்ஷம்' : 'கிருஷ்ண பக்ஷம்'}, ${tithi} திதி, ${vInfo.ta}க்கிழமையில், ${nakName} நக்ஷத்ர-யுக்தாயாம் சுப திதியில்...`;
    case 'ml':
      return `${samvatsara} നാമ വർഷം, ${ayanam}, ${rithu}, ${month} മാസം, ${isShukla ? 'ശുക്ലപക്ഷം' : 'കൃഷ്ണപക്ഷം'}, ${tithi} തിഥി, ${vInfo.ml} ദിനത്തിൽ, ${nakName} നക്ഷത്ര-യുക്തായ‍ാം ശുഭ തിഥിയിൽ...`;
    case 'mr':
      return `${samvatsara} संवत्सर, ${ayanam}, ${rithu}, ${month} महिना, ${isShukla ? 'शुक्लपक्ष' : 'कृष्णपक्ष'}, ${tithi} तिथी, ${vInfo.mr} दिवशी, ${nakName} नक्षत्र-युक्तायां शुभ तिथीला...`;
    case 'bn':
      return `${samvatsara} সংবৎসর, ${ayanam}, ${rithu}, ${month} মাস, ${isShukla ? 'শুক্লপক্ষ' : 'কৃষ্ণপক্ষ'}, ${tithi} তিথি, ${vInfo.bn}বারে, ${nakName} নক্ষত্র-যুক্তায়াং শুভ তিথিতে...`;
    case 'en':
    default:
      return `In the year of ${data.samvatsaraNameSanskrit}, during ${data.ayanamSanskrit}, in ${data.rithuSanskrit} season, ${data.solarMonthNameSanskrit} solar month, ${data.paksha} Paksha, on ${data.tithiNameSanskrit} tithi, on ${vInfo.en}, combined with ${nakName} nakshatra (${nakName} nakshatra-yuktāyām), on this auspicious day (Śubha-thithow)...`;
  }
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
  const isUttara = data.ayanamSanskrit === 'Uttarayana';
  const isShukla = data.paksha === 'Shukla';
  const vIdx = (data.vasaraIndex !== undefined ? data.vasaraIndex : 0) % 7;
  const vInfo = SANKALPAM_VASARAS[vIdx] || SANKALPAM_VASARAS[0];

  // Solar month sign
  const rashiSigns = ['Mesha', 'Vrishabha', 'Mithuna', 'Kataka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'];
  const rashiIndex = ((data.solarMonthIndex % 12) + 12) % 12;
  const sign = rashiSigns[rashiIndex];

  // Sanskrit Vasara names transliterated into target native scripts (0: Bhanu to 6: Sthira)
  const sanskritVasarasInScript: Record<SupportedLanguage, string[]> = {
    te: ['భాను', 'ఇందు', 'భౌమ', 'సౌమ్య', 'గురు', 'భృగు', 'స్థిర'],
    kn: ['ಭಾನು', 'ಇಂದು', 'ಭೌಮ', 'ಸೌಮ್ಯ', 'ಗುರು', 'ಭೃಗು', 'ಸ್ಥಿರ'],
    ta: ['பாநு', 'இந்து', 'பௌம', 'ஸௌம்ய', 'குரு', 'ப்ருகு', 'ஸ்திர'],
    ml: ['ഭാനു', 'ഇന്ദു', 'ഭൗമ', 'സൗമ്യ', 'ഗുരു', 'ഭൃഗു', 'സ്ഥിര'],
    bn: ['ভানু', 'ইন্দু', 'ভৌম', 'সৌম্য', 'গুরু', 'ভৃগু', 'স্থির'],
    sa: ['भानु', 'इन्दु', 'भौम', 'सौम्य', 'गुरु', 'भृगु', 'स्थिर'],
    mr: ['भानु', 'इन्दु', 'भौम', 'सौम्य', 'गुरु', 'भृगु', 'स्थिर'],
    en: ['Bhanu', 'Indu', 'Bhauma', 'Saumya', 'Guru', 'Bhrigu', 'Sthira'],
  };

  const scriptVasara = (sanskritVasarasInScript[lang] || sanskritVasarasInScript.en)[vIdx];
  const nakIdx = data.nakshatraIndex || 1;
  const nakshatraWord = getLocalizedNakshatra(nakIdx, lang);
  const nakshatraEn = data.nakshatraNameSanskrit || getLocalizedNakshatra(nakIdx, 'en');

  if (lang === 'te') {
    const ayanaWord = isUttara ? 'ఉత్తరాయణే' : 'దక్షిణాయనే';
    const pakshaWord = isShukla ? 'శుక్ల' : 'కృష్ణ';
    return `${samvatsaraName} నామ సంవత్సరే, ${ayanaWord}, ${sign} మాసే, ${pakshaWord} పక్షే, ${scriptVasara} వాసరే, ${nakshatraWord} నక్షత్ర-యుక్తాయాం, శుభతిథౌ శ్రీమన్-నారాయణ ప్రీత్యర్థం...`;
  }

  if (lang === 'kn') {
    const ayanaWord = isUttara ? 'ಉತ್ತರಾಯಣೇ' : 'ದಕ್ಷಿಣಾಯನೇ';
    const pakshaWord = isShukla ? 'ಶುಕ್ಲ' : 'ಕೃಷ್ಣ';
    return `${samvatsaraName} ನಾಮ ಸಂವತ್ಸರೇ, ${ayanaWord}, ${sign} ಮಾಸೇ, ${pakshaWord} ಪಕ್ಷೇ, ${scriptVasara} ವಾಸರೇ, ${nakshatraWord} ನಕ್ಷತ್ರ-ಯುಕ್ತಾಯಾಂ, ಶುಭತಿಥೌ ಶ್ರೀಮನ್-ನಾರಾಯಣ ಪ್ರೀತ್ಯರ್ಥಂ...`;
  }

  if (lang === 'ta') {
    const ayanaWord = isUttara ? 'உத்தராயணே' : 'தக்ஷிணாயனே';
    const pakshaWord = isShukla ? 'சுக்ல' : 'க்ருஷ்ண';
    return `${samvatsaraName} நாம ஸம்வத்ஸரே, ${ayanaWord}, ${sign} மாஸே, ${pakshaWord} பக்ஷே, ${scriptVasara} வாஸரே, ${nakshatraWord} நக்ஷத்ர-யுக்தாயாம், சுப திதௌ ஸ்ரீமந் நாராயண ப்ரீத்யர்த்தம்...`;
  }

  if (lang === 'ml') {
    const ayanaWord = isUttara ? 'ഉത്തരായണേ' : 'ദക്ഷിണായനേ';
    const pakshaWord = isShukla ? 'ശുക്ല' : 'കൃഷ്ണ';
    return `${samvatsaraName} നാമ സംവത്സരേ, ${ayanaWord}, ${sign} മാസേ, ${pakshaWord} പക്ഷേ, ${scriptVasara} വാസരേ, ${nakshatraWord} നക്ഷത്ര-യുക്തായ‍ാം, ശുഭതിഥൗ ശ്രീമൻ-നാരായണ പ്രീത്യർത്ഥം...`;
  }

  if (lang === 'bn') {
    const ayanaWord = isUttara ? 'উত্তরায়ণে' : 'দক্ষিণায়নে';
    const pakshaWord = isShukla ? 'শুক্ল' : 'কৃষ্ণ';
    return `${samvatsaraName} নাম সংবৎসরে, ${ayanaWord}, ${sign} মাসে, ${pakshaWord} পক্ষে, ${scriptVasara} বাসরে, ${nakshatraWord} নক্ষত্র-যুক্তায়াং, শুভতিথৌ শ্রীমন্-নারায়ণ প্রীত্যর্থম্...`;
  }

  if (lang === 'en') {
    const ayanaWord = isUttara ? 'UttaraayanE' : 'DakshinaayanE';
    const pakshaWord = isShukla ? 'Shukla' : 'Krishna';
    return `${data.samvatsaraNameSanskrit || samvatsaraName} nāma samvatsarE, ${ayanaWord}, ${sign} maasE, ${pakshaWord} pakshE, ${scriptVasara} vāsarE, ${nakshatraEn} nakshatra-yuktāyām, Śubha-thithow Śrīman-Nārāyaṇa Prītyartham...`;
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
    en: '6. Shraardham Calculator',
    ta: '6. ச்ராத்த திதி கணிப்பான்',
    sa: '६. श्राद्ध-तिथि-गणकम्',
    te: '6. శ్రాద్ధ తిథి గణన',
    kn: '೬. ಶ್ರಾದ್ಧ ತಿಥಿ ಗಣಕ',
    ml: '6. ശ്രാദ്ധ തിഥി കണക്കുകൂട്ടൽ',
    mr: '६. श्राद्ध तिथी गणक',
    bn: '৬. শ্রাদ্ধ তিথি গণক',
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
    sa: 'தனியன் / स्तुति-श्लोकः:',
    te: 'తనియన్ స్తోత్రము:',
    kn: 'ತನಿಯನ್ ಸ್ತೋತ್ರ:',
    ml: 'തനിയൻ സ്തോത്രം:',
    mr: 'तनिअन स्तोत्र:',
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
    en: 'Kutapa Muhurtham (குதப காலம்)',
    ta: 'குதப காலம் (Kutapa Muhurtham)',
    sa: 'कुतप-मुहूर्तः',
    te: 'కుతప ముహూర్తము',
    kn: 'ಕುತಪ ಮುಹೂರ್ತ',
    ml: 'കുതപ മുഹൂർത്തം',
    mr: 'कुतप मुहूर्त',
    bn: 'কুতপ মুহূর্ত',
  },
  aparahnaMuhurtham: {
    en: 'Aparahna Kalam (அபராஹ்ண காலம்)',
    ta: 'அபராஹ்ண காலம் (Aparahna Kalam)',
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
  const dict = ACHARYA_NAMES_LOCALIZED[id];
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
    ta: { en: 'Chithirai Amavasya (Mesha)', local: 'சித்திரை அமாவாசை' },
    sa: { en: 'Chithirai Amavasya (Mesha)', local: 'मेष-अमावास्या' },
    te: { en: 'Chithirai Amavasya (Mesha)', local: 'చిత్ర / మేష అమావాస్య' },
    kn: { en: 'Chithirai Amavasya (Mesha)', local: 'ಚಿತ್ರಾ / ಮೇಷ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Chithirai Amavasya (Mesha)', local: 'മേട അമാവാസി' },
    mr: { en: 'Chithirai Amavasya (Mesha)', local: 'मेष अमावस्या' },
    bn: { en: 'Chithirai Amavasya (Mesha)', local: 'মেষ অমাবস্যা' },
  },
  3: {
    en: { en: 'Aadi Amavasya (Kataka)', local: 'Aadi Amavasya' },
    ta: { en: 'Aadi Amavasya (Kataka)', local: 'ஆடி அமாவாசை' },
    sa: { en: 'Aadi Amavasya (Kataka)', local: 'कर्कटक-अमावास्या' },
    te: { en: 'Aadi Amavasya (Kataka)', local: 'ఆడి / కర్కాటక అమావాస్య' },
    kn: { en: 'Aadi Amavasya (Kataka)', local: 'ಆಡಿ / ಕರ್ಕಾಟಕ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Aadi Amavasya (Kataka)', local: 'ആടി അമാവാസി' },
    mr: { en: 'Aadi Amavasya (Kataka)', local: 'कर्क अमावस्या (आडी)' },
    bn: { en: 'Aadi Amavasya (Kataka)', local: 'কর্কট অমাবস্যা' },
  },
  5: {
    en: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'Mahalaya Amavasya' },
    ta: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'மஹாளய அமாவாசை (சர்வ பித்ரு)' },
    sa: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'सर्वपितृ-महालय-अमावास्या' },
    te: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'సర్వపితృ మహాలయ అమావాస్య' },
    kn: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'ಸರ್ವಪಿತೃ ಮಹಾಲಯ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'സർവ്വപിതൃ മഹാലയ അമാവാസി' },
    mr: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'सर्वपितृ महालय अमावस्या' },
    bn: { en: 'Mahalaya Amavasya (Sarva Pitru)', local: 'সর্বপিতৃ মহালয় অমাবস্যা' },
  },
  6: {
    en: { en: 'Deepavali Amavasya (Thula)', local: 'Deepavali Amavasya' },
    ta: { en: 'Deepavali Amavasya (Thula)', local: 'தீபாவளி அமாவாசை' },
    sa: { en: 'Deepavali Amavasya (Thula)', local: 'दीपावली-तुला-अमावास्या' },
    te: { en: 'Deepavali Amavasya (Thula)', local: 'దీపావళి / తులా అమావాస్య' },
    kn: { en: 'Deepavali Amavasya (Thula)', local: 'ದೀಪಾವಳಿ / ತುಲಾ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Deepavali Amavasya (Thula)', local: 'ദീപാവലി അമാവാസി' },
    mr: { en: 'Deepavali Amavasya (Thula)', local: 'दिवाळी / तूळ अमावस्या' },
    bn: { en: 'Deepavali Amavasya (Thula)', local: 'দীপাবলি / তুলা অমাবস্যা' },
  },
  8: {
    en: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'Margazhi Amavasya' },
    ta: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'மார்கழி அமாவாசை (ஹனுமத் ஜெயந்தி)' },
    sa: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'धनुर्-अमावास्या (हनुमज्जयन्ती)' },
    te: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'ధనుర్మాస అమావాస్య (హనుమజ్జయంతి)' },
    kn: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'ಧನುರ್ಮಾಸ ಅಮಾವಾಸ್ಯೆ (ಹನುಮಜ್ಜಯಂತಿ)' },
    ml: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'ധനു അമാവാസി (ഹനുമദ് ജയന്തി)' },
    mr: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'धनु अमावस्या (हनुमान जयंती)' },
    bn: { en: 'Margazhi Amavasya (Hanumath Jayanthi)', local: 'ধনু অমাবস্যা (হনুমান জয়ন্তী)' },
  },
  9: {
    en: { en: 'Thai Amavasya (Makara)', local: 'Thai Amavasya' },
    ta: { en: 'Thai Amavasya (Makara)', local: 'தை அமாவாசை (மகர அமாவாசை)' },
    sa: { en: 'Thai Amavasya (Makara)', local: 'मकर-अमावास्या (तै-अमावास्या)' },
    te: { en: 'Thai Amavasya (Makara)', local: 'తై / మకర అమావాస్య' },
    kn: { en: 'Thai Amavasya (Makara)', local: 'ತೈ / ಮಕರ ಅಮಾವಾಸ್ಯೆ' },
    ml: { en: 'Thai Amavasya (Makara)', local: 'തൈ / മകര അമാവാസി' },
    mr: { en: 'Thai Amavasya (Makara)', local: 'मकर अमावस्या (थाई)' },
    bn: { en: 'Thai Amavasya (Makara)', local: 'মকর অমাবস্যা' },
  },
};

export const getLocalizedAmavasyaTitle = (
  solarMonthIndex: number | undefined,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  if (solarMonthIndex !== undefined && AMAVASYA_SPECIAL_TITLES[solarMonthIndex]) {
    const item = AMAVASYA_SPECIAL_TITLES[solarMonthIndex][lang] || AMAVASYA_SPECIAL_TITLES[solarMonthIndex].en;
    return {
      en: item.en,
      local: item.local,
      bilingual: getBilingual(item.en, item.local, lang),
    };
  }
  const sMonth = getLocalizedSolarMonth(solarMonthIndex ?? 0, lang);
  const amavasyaWord = OBSERVANCES_LOCALIZED.Amavasya[lang] || 'Amavasya';
  const en = `${sMonth.sanskrit || sMonth.en} Amavasya`;
  const local = `${sMonth.name} ${amavasyaWord}`;
  return {
    en,
    local,
    bilingual: getBilingual(en, local, lang),
  };
};

export const SANKRANTI_SPECIAL_TITLES: Record<number, Record<SupportedLanguage, { en: string; local: string }>> = {
  0: {
    en: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'Mesha Sankranti' },
    ta: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'சித்திரை விஷு / மேஷ சங்கராந்தி' },
    sa: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'मेष-संक्रान्तिः (विषु-पुण्यकालः)' },
    te: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'మేష సంక్రాంతి (విషు పుణ్యకాలము)' },
    kn: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'ಮೇಷ ಸಂಕ್ರಾಂತಿ (ವಿಷು ಪುಣ್ಯಕಾಲ)' },
    ml: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'മേട സംക്രാന്തി (വിഷു പുണ്യകാലം)' },
    mr: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'मेष संक्रांती (विषु पुण्यकाळ)' },
    bn: { en: 'Mesha Sankranti (Vishu / Solar New Year)', local: 'মেষ সংক্রান্তি (বিষু পুণ্যকাল)' },
  },
  3: {
    en: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'Kataka Sankranti' },
    ta: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'ஆடிப் பிறப்பு / கடக சங்கராந்தி' },
    sa: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'कर्कटक-संक्रान्तिः (दक्षिणायन-पुण्यकालः)' },
    te: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'కర్కాటక సంక్రాంతి (దక్షిణాయన పుణ్యకాలము)' },
    kn: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'ಕರ್ಕಾಟಕ ಸಂಕ್ರಾಂತಿ (ದಕ್ಷಿಣಾಯನ ಪುಣ್ಯಕಾಲ)' },
    ml: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'കർക്കടക സംക്രാന്തി (ദക്ഷിണായന പുണ്യകാലം)' },
    mr: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'कर्क संक्रांती (दक्षिणायन पुण्यकाळ)' },
    bn: { en: 'Kataka Sankranti (Dakshinayana Punya)', local: 'কর্কট সংক্রান্তি (দক্ষিণায়ন পুণ্যকাল)' },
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
    ta: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'ஐப்பசி மாதப் பிறப்பு / துலா சங்கராந்தி' },
    sa: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'तुला-संक्रान्तिः (तुला-स्नानम्)' },
    te: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'తులా సంక్రాంతి (తులా స్నానము)' },
    kn: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'ತುಲಾ ಸಂಕ್ರಾಂತಿ (ತುಲಾ ಸ್ನಾನ)' },
    ml: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'തുലാം സംക്രാന്തി (തുലാ സ്നാനം)' },
    mr: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'तूळ संक्रांती (तुला स्नान)' },
    bn: { en: 'Tula Sankranti (Thula Snanam / Cauvery Ingress)', local: 'তুলা সংক্রান্তি (তুলা স্নান)' },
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
};

export const getLocalizedSankrantiTitle = (
  solarMonthIndex: number | undefined,
  lang: SupportedLanguage
): { en: string; local: string; bilingual: string } => {
  if (solarMonthIndex !== undefined && SANKRANTI_SPECIAL_TITLES[solarMonthIndex]) {
    const item = SANKRANTI_SPECIAL_TITLES[solarMonthIndex][lang] || SANKRANTI_SPECIAL_TITLES[solarMonthIndex].en;
    return {
      en: item.en,
      local: item.local,
      bilingual: getBilingual(item.en, item.local, lang),
    };
  }
  const sMonth = getLocalizedSolarMonth(solarMonthIndex ?? 0, lang);
  const sankrantiWord = OBSERVANCES_LOCALIZED.Sankranti[lang] || 'Sankranti';
  const en = `${sMonth.sanskrit || sMonth.en} Sankranti`;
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
    ta: 'சூரிய கிரகணம் (Solar Eclipse)',
    sa: 'सूर्यग्रहणम् (Solar Eclipse)',
    te: 'సూర్య గ్రహణము (Solar Eclipse)',
    kn: 'ಸೂರ್ಯ ಗ್ರಹಣ (Solar Eclipse)',
    ml: 'സൂര്യഗ്രഹണം (Solar Eclipse)',
    mr: 'सूर्यग्रहण (Solar Eclipse)',
    bn: 'সূর্যগ্রহণ (Solar Eclipse)',
  },
  lunar: {
    en: 'Chandra Grahanam (Lunar Eclipse)',
    ta: 'சந்திர கிரகணம் (Lunar Eclipse)',
    sa: 'चन्द्रग्रहणम् (Lunar Eclipse)',
    te: 'చంద్ర గ్రహణము (Lunar Eclipse)',
    kn: 'ಚಂದ್ರ ಗ್ರಹಣ (Lunar Eclipse)',
    ml: 'ചന്ദ്രഗ്രഹണം (Lunar Eclipse)',
    mr: 'चंद्रग्रहण (Lunar Eclipse)',
    bn: 'চন্দ্রগ্রহণ (Lunar Eclipse)',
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







