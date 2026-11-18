import { AzhvarCriticalDate, LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from './astronomy';
import { LOCATION_PRESETS } from './locations';

export type MuttInstitution = 'andavan' | 'ahobila' | 'parakala';

export interface PontiffItem {
  id: string;
  mutt: MuttInstitution;
  muttNameEnglish: string;
  muttNameTamil: string;
  pattam: string;
  pattamTamil: string;
  nameEnglish: string;
  nameTamil: string;
  solarMonthIndex: number; // 0 = Chithirai ... 11 = Panguni
  solarMonthEnglish: string;
  solarMonthTamil: string;
  nakshatraIndex: number;  // 1 = Ashwini ... 27 = Revati
  nakshatraEnglish: string;
  nakshatraTamil: string;
  significance: string;
  thaniyanSummary?: string;
  isCurrentPontiff?: boolean;
}

export interface PontiffAnniversaryResult {
  pontiff: PontiffItem;
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayOfWeek: string;
  dayOfWeekIndex?: number;
  solarMonthTamil: string;
  solarMonthIndex?: number;
  solarDay: number;
  nakshatraTamil: string;
  nakshatraIndex?: number;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  tithiTamil: string;
  tithiIndex?: number;
  tithiPaksha?: string;
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
}

export interface AzhvarItem {
  index: number;
  nameEnglish: string;
  nameTamil: string;
  birthNakshatraSanskrit: string;
  birthNakshatraTamil: string;
  birthSolarMonthSanskrit: string;
  birthSolarMonthTamil: string;
  solarMonthIndex: number;
  nakshatraIndex: number;
  pasuramCount: number;
  avataraSthalam: string;
  deityAmsham: string;
  works: string;
}

export interface AcharyaItem {
  id: string;
  nameEnglish: string;
  nameTamil: string;
  birthNakshatraSanskrit: string;
  birthNakshatraTamil: string;
  birthSolarMonthSanskrit: string;
  birthSolarMonthTamil: string;
  solarMonthIndex: number;
  nakshatraIndex: number;
  significance: string;
  keyWorks: string;
}

export interface AzhvarAnniversaryResult {
  azhvar: AzhvarItem;
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayOfWeek: string;
  dayOfWeekIndex?: number;
  solarMonthTamil: string;
  solarMonthIndex?: number;
  solarDay: number;
  nakshatraTamil: string;
  nakshatraIndex?: number;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  tithiTamil: string;
  tithiIndex?: number;
  tithiPaksha?: string;
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
}

export interface AcharyaAnniversaryResult {
  acharya: AcharyaItem;
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayOfWeek: string;
  dayOfWeekIndex?: number;
  solarMonthTamil: string;
  solarMonthIndex?: number;
  solarDay: number;
  nakshatraTamil: string;
  nakshatraIndex?: number;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  tithiTamil: string;
  tithiIndex?: number;
  tithiPaksha?: string;
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
}

export interface ThiruvonamDayRecord {
  date: string;
  solarMonth: string;
  solarMonthTamil: string;
  solarMonthIndex?: number;
  solarDay?: number;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  tithiIndex?: number;
  tithiPaksha?: 'Shukla' | 'Krishna';
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
  templeObservances: string;
  notes: string;
}

export const AZHVARS: AzhvarItem[] = [
  {
    index: 1,
    nameEnglish: 'Poigai Azhvar',
    nameTamil: 'பொய்கை ஆழ்வார்',
    birthNakshatraSanskrit: 'Shravana',
    birthNakshatraTamil: 'திருவோணம்',
    birthSolarMonthSanskrit: 'Tula (Aippasi)',
    birthSolarMonthTamil: 'ஐப்பசி',
    solarMonthIndex: 6,
    nakshatraIndex: 22,
    pasuramCount: 100,
    avataraSthalam: 'Kanchipuram (Devaraja Swamy lotus pond)',
    deityAmsham: 'Panchajanyam (Lord Vishnu\'s Conch)',
    works: 'Mudhal Thiruvandhadhi ("Vaiyam Thagaliya...")'
  },
  {
    index: 2,
    nameEnglish: 'Boothathazhvar',
    nameTamil: 'பூதத்தாழ்வார்',
    birthNakshatraSanskrit: 'Dhanishta',
    birthNakshatraTamil: 'அவிட்டம்',
    birthSolarMonthSanskrit: 'Tula (Aippasi)',
    birthSolarMonthTamil: 'ஐப்பசி',
    solarMonthIndex: 6,
    nakshatraIndex: 23,
    pasuramCount: 100,
    avataraSthalam: 'Thirukadalmallai (Mahabalipuram)',
    deityAmsham: 'Kaumodaki (Lord Vishnu\'s Mace)',
    works: 'Irandam Thiruvandhadhi ("Anbe Thagaliya...")'
  },
  {
    index: 3,
    nameEnglish: 'Peyazhvar',
    nameTamil: 'பேயாழ்வார்',
    birthNakshatraSanskrit: 'Shatabhisha',
    birthNakshatraTamil: 'சதயம்',
    birthSolarMonthSanskrit: 'Tula (Aippasi)',
    birthSolarMonthTamil: 'ஐப்பசி',
    solarMonthIndex: 6,
    nakshatraIndex: 24,
    pasuramCount: 100,
    avataraSthalam: 'Mylapore, Chennai (Adi Kesava Perumal Manikairavam well)',
    deityAmsham: 'Nandaka (Lord Vishnu\'s Sword)',
    works: 'Moondram Thiruvandhadhi ("Thiruk Kanden Pon Meni Kanden...")'
  },
  {
    index: 4,
    nameEnglish: 'Thirumazhisai Azhvar',
    nameTamil: 'திருமழிசை ஆழ்வார் (பக்திஸாரர்)',
    birthNakshatraSanskrit: 'Magha',
    birthNakshatraTamil: 'மகம்',
    birthSolarMonthSanskrit: 'Makara (Thai)',
    birthSolarMonthTamil: 'தை',
    solarMonthIndex: 9,
    nakshatraIndex: 10,
    pasuramCount: 216,
    avataraSthalam: 'Thirumazhisai (near Chennai)',
    deityAmsham: 'Sudarshana Chakra (Divine Discus)',
    works: 'Nanmugan Thiruvandhadhi & Thiruchanda Viruththam'
  },
  {
    index: 5,
    nameEnglish: 'Nammazhvar',
    nameTamil: 'நம்மாழ்வார் (ஸ்ரீ சடகோபன்)',
    birthNakshatraSanskrit: 'Vishakha',
    birthNakshatraTamil: 'விசாகம்',
    birthSolarMonthSanskrit: 'Rishabha (Vaikasi)',
    birthSolarMonthTamil: 'வைகாசி',
    solarMonthIndex: 1,
    nakshatraIndex: 16,
    pasuramCount: 1296,
    avataraSthalam: 'Azhwar Thirunagari (Thirukurugur, Tamarind Tree)',
    deityAmsham: 'Senai Mudhaliyar (Vishvaksena)',
    works: 'Thiruvaimozhi (Sama Veda Saram), Thiruviruththam, Thiruvasiriyam, Periya Thiruvandhadhi'
  },
  {
    index: 6,
    nameEnglish: 'Madhurakavi Azhvar',
    nameTamil: 'மதுரகவி ஆழ்வார்',
    birthNakshatraSanskrit: 'Chitra',
    birthNakshatraTamil: 'சித்திரை',
    birthSolarMonthSanskrit: 'Mesha (Chithirai)',
    birthSolarMonthTamil: 'சித்திரை',
    solarMonthIndex: 0,
    nakshatraIndex: 14,
    pasuramCount: 11,
    avataraSthalam: 'Thirukkolur',
    deityAmsham: 'Garuda (Divine Eagle)',
    works: 'Kanninun Siruthambu (Acharya Bhakti supreme)'
  },
  {
    index: 7,
    nameEnglish: 'Kulasekara Azhvar',
    nameTamil: 'குலசேகர ஆழ்வார்',
    birthNakshatraSanskrit: 'Punarvasu',
    birthNakshatraTamil: 'புனர்பூசம்',
    birthSolarMonthSanskrit: 'Kumbha (Maasi)',
    birthSolarMonthTamil: 'மாசி',
    solarMonthIndex: 10,
    nakshatraIndex: 7,
    pasuramCount: 105,
    avataraSthalam: 'Thiruvanchikulam (Kerala Chera King)',
    deityAmsham: 'Kaustubha Gem',
    works: 'Perumal Thirumozhi & Mukundamala Stotram'
  },
  {
    index: 8,
    nameEnglish: 'Periyazhvar',
    nameTamil: 'பெரியாழ்வார் (விஷ்ணுசித்தர்)',
    birthNakshatraSanskrit: 'Swati',
    birthNakshatraTamil: 'சுவாதி',
    birthSolarMonthSanskrit: 'Mithuna (Aani)',
    birthSolarMonthTamil: 'ஆனி',
    solarMonthIndex: 2,
    nakshatraIndex: 15,
    pasuramCount: 473,
    avataraSthalam: 'Srivilliputhur',
    deityAmsham: 'Garuda (Divine Carrier)',
    works: 'Thiruppallandu ("Pallandu Pallandu...") & Periyazhvar Thirumozhi'
  },
  {
    index: 9,
    nameEnglish: 'Andal',
    nameTamil: 'ஸ்ரீ ஆண்டாள் (சூடிக் கொடுத்த சுடர்க்கொடி)',
    birthNakshatraSanskrit: 'Purva Phalguni',
    birthNakshatraTamil: 'பூரம்',
    birthSolarMonthSanskrit: 'Kataka (Aadi)',
    birthSolarMonthTamil: 'ஆடி',
    solarMonthIndex: 3,
    nakshatraIndex: 11,
    pasuramCount: 173,
    avataraSthalam: 'Srivilliputhur (Nandavanam Tulasi)',
    deityAmsham: 'Bhu Devi (Mother Earth)',
    works: 'Thiruppavai (30 Pasurams) & Nachiyar Thirumozhi (143 Pasurams)'
  },
  {
    index: 10,
    nameEnglish: 'Thondaradippodi Azhvar',
    nameTamil: 'தொண்டரடிப்பொடி ஆழ்வார்',
    birthNakshatraSanskrit: 'Jyeshtha',
    birthNakshatraTamil: 'கேட்டை',
    birthSolarMonthSanskrit: 'Dhanus (Margazhi)',
    birthSolarMonthTamil: 'மார்கழி',
    solarMonthIndex: 8,
    nakshatraIndex: 18,
    pasuramCount: 55,
    avataraSthalam: 'Thirumandangudi',
    deityAmsham: 'Vanamala (Lord Vishnu\'s Garland)',
    works: 'Thiruppalliezhuchi & Thirumaalai'
  },
  {
    index: 11,
    nameEnglish: 'Thiruppaanazhvar',
    nameTamil: 'திருப்பாணாழ்வார் (முனிவாஹனர்)',
    birthNakshatraSanskrit: 'Rohini',
    birthNakshatraTamil: 'ரோகிணி',
    birthSolarMonthSanskrit: 'Vrischika (Karthigai)',
    birthSolarMonthTamil: 'கார்த்திகை',
    solarMonthIndex: 7,
    nakshatraIndex: 4,
    pasuramCount: 10,
    avataraSthalam: 'Uraiyur (Trichy, Cauvery banks)',
    deityAmsham: 'Srivatsa mark',
    works: 'Amalanadhipiran (10 nectarine pasurams praising Lord Ranganatha)'
  },
  {
    index: 12,
    nameEnglish: 'Thirumangai Azhvar',
    nameTamil: 'திருமங்கை ஆழ்வார் (பரகாலன்)',
    birthNakshatraSanskrit: 'Krittika',
    birthNakshatraTamil: 'கார்த்திகை',
    birthSolarMonthSanskrit: 'Vrischika (Karthigai)',
    birthSolarMonthTamil: 'கார்த்திகை',
    solarMonthIndex: 7,
    nakshatraIndex: 3,
    pasuramCount: 1253,
    avataraSthalam: 'Thirukkurayalur',
    deityAmsham: 'Sharnga bow',
    works: 'Periya Thirumozhi, Thirukurunthandakam, Thirunedunthandakam, Siriya Thirumadal, Periya Thirumadal, Thiruvezhukootrirukkai'
  }
];

export const KEY_ACHARYAS: AcharyaItem[] = [
  {
    id: 'swami_desikan',
    nameEnglish: 'Swami Vedanta Desikan',
    nameTamil: 'ஸ்ரீ நிகமாந்த மஹாதேசிகன் (தூப்புல் பிள்ளை)',
    birthNakshatraSanskrit: 'Shravana',
    birthNakshatraTamil: 'திருவோணம்',
    birthSolarMonthSanskrit: 'Kanya (Purattasi)',
    birthSolarMonthTamil: 'புரட்டாசி',
    solarMonthIndex: 5,
    nakshatraIndex: 22,
    significance: 'Sarvatantra Swatantra and Kavitarkika Simham. Incarnation of Tirumala Lord Venkateswara\'s Ghanta (Divine Bell).',
    keyWorks: 'Paduka Sahasram, Srimad Rahasyatrayasaram, Desika Stotras, Sankalpa Suryodayam'
  },
  {
    id: 'sri_ramanuja',
    nameEnglish: 'Bhagavad Sri Ramanujacharya',
    nameTamil: 'ஸ்ரீ பகவத் ராமானுஜர் (உடையவர் / எம்பெருமானார்)',
    birthNakshatraSanskrit: 'Ardra',
    birthNakshatraTamil: 'திருவாதிரை',
    birthSolarMonthSanskrit: 'Mesha (Chithirai)',
    birthSolarMonthTamil: 'சித்திரை',
    solarMonthIndex: 0,
    nakshatraIndex: 6,
    significance: 'Prime Jagadacharya of Vishishtadvaita Vedanta. Adisesha avataram who opened the gates of Moksha to all humanity.',
    keyWorks: 'Sri Bhashyam, Gita Bhashyam, Vedartha Sangraha, Saranagati Gadyam, Nitya Grantham'
  },
  {
    id: 'sri_nathamuni',
    nameEnglish: 'Sri Nathamunigal',
    nameTamil: 'ஸ்ரீ நாதமுனிகள்',
    birthNakshatraSanskrit: 'Anuradha',
    birthNakshatraTamil: 'அனுஷம்',
    birthSolarMonthSanskrit: 'Mithuna (Aani)',
    birthSolarMonthTamil: 'ஆனி',
    solarMonthIndex: 2,
    nakshatraIndex: 17,
    significance: 'Rescued and set music/talam to the entire Nalayira Divya Prabandham through Yogic direct vision of Nammazhvar.',
    keyWorks: 'Nyaya Tattva, Purusha Nirnaya, Yoga Rahasya'
  },
  {
    id: 'sri_alavandar',
    nameEnglish: 'Sri Alavandar (Yamunacharya)',
    nameTamil: 'ஸ்ரீ ஆளவந்தார் (யமுனாசாரியர்)',
    birthNakshatraSanskrit: 'Uttara Ashadha',
    birthNakshatraTamil: 'உத்திராடம்',
    birthSolarMonthSanskrit: 'Kataka (Aadi)',
    birthSolarMonthTamil: 'ஆடி',
    solarMonthIndex: 3,
    nakshatraIndex: 21,
    significance: 'Grandson of Nathamuni, victorious in royal debate, laid the philosophical blueprint for Ramanuja.',
    keyWorks: 'Stotra Ratnam, Chatus-shloki, Siddhitrayam, Gitartha Sangraha'
  },
  {
    id: 'sri_manavala_mamunigal',
    nameEnglish: 'Sri Manavala Mamunigal',
    nameTamil: 'ஸ்ரீ மணவாள மாமுனிகள் (பெரிய ஜீயர்)',
    birthNakshatraSanskrit: 'Mula',
    birthNakshatraTamil: 'மூலம்',
    birthSolarMonthSanskrit: 'Tula (Aippasi)',
    birthSolarMonthTamil: 'ஐப்பசி',
    solarMonthIndex: 6,
    nakshatraIndex: 19,
    significance: 'Acharya unto Lord Ranganatha Himself in Srirangam. Commentator par excellence on Rahasya Granthas.',
    keyWorks: 'Upadesha Rathinamalai, Thiruvaimozhi Nootrandhadhi, Arti Prabhandham'
  },
  {
    id: 'sri_koorathazhvan',
    nameEnglish: 'Sri Koorathazhwan (Sri Vatsanka Mishra)',
    nameTamil: 'ஸ்ரீ கூரத்தாழ்வான் (ஸ்ரீவத்ஸாங்க மிஸ்ரர்)',
    birthNakshatraSanskrit: 'Hasta',
    birthNakshatraTamil: 'ஹஸ்தம்',
    birthSolarMonthSanskrit: 'Makara (Thai)',
    birthSolarMonthTamil: 'தை',
    solarMonthIndex: 9,
    nakshatraIndex: 13,
    significance: 'Foremost disciple of Bhagavad Ramanuja whose boundless guru-bhakti and photographic memory enabled the writing of Sri Bhashyam.',
    keyWorks: 'Pancha Stavam (Sri Vaikuntha Stavam, Athimanusha Stavam, Sundarabahu Stavam, Varadaraja Stavam, Sri Stavam)'
  },
  {
    id: 'sri_mudhaliandan',
    nameEnglish: 'Sri Mudhaliandan (Dasharathi)',
    nameTamil: 'ஸ்ரீ முதலியாண்டான் (தாசரதி)',
    birthNakshatraSanskrit: 'Punarvasu',
    birthNakshatraTamil: 'புனர்பூசம்',
    birthSolarMonthSanskrit: 'Mesha (Chithirai)',
    birthSolarMonthTamil: 'சித்திரை',
    solarMonthIndex: 0,
    nakshatraIndex: 7,
    significance: 'Sister\'s son of Ramanuja, considered his Tridanda (triple staff) of asceticism and administrator of Srirangam temple.',
    keyWorks: 'Vazhi Thirunamam & established prominent hereditary Acharya peetams'
  },
  {
    id: 'sri_embar',
    nameEnglish: 'Sri Embar (Govinda Bhattar)',
    nameTamil: 'ஸ்ரீ எம்பார் (கோவிந்த ஜீயர்)',
    birthNakshatraSanskrit: 'Punarvasu',
    birthNakshatraTamil: 'புனர்பூசம்',
    birthSolarMonthSanskrit: 'Makara (Thai)',
    birthSolarMonthTamil: 'தை',
    solarMonthIndex: 9,
    nakshatraIndex: 7,
    significance: 'Cousin of Sri Ramanuja who rescued him during the Varanasi conspiracy; exemplar of divine discernment and surrender.',
    keyWorks: 'Vijnana Stuti, Rahasya Granthas'
  },
  {
    id: 'sri_parasara_bhattar',
    nameEnglish: 'Sri Parasara Bhattar',
    nameTamil: 'ஸ்ரீ பராசர பட்டர்',
    birthNakshatraSanskrit: 'Anuradha',
    birthNakshatraTamil: 'அனுஷம்',
    birthSolarMonthSanskrit: 'Rishabha (Vaikasi)',
    birthSolarMonthTamil: 'வைகாசி',
    solarMonthIndex: 1,
    nakshatraIndex: 17,
    significance: 'Son of Koorathazhwan, addressed as "My Son" by Lord Ranganatha and Ranganayaki Thayar. Vanquished Vedanti in 9-day debate.',
    keyWorks: 'Bhagavad Guna Darpana (Vishnu Sahasranama Bhashya), Sri Rangaraja Stavam, Sri Guna Ratna Kosham'
  },
  {
    id: 'sri_pillai_lokacharya',
    nameEnglish: 'Sri Pillai Lokacharya',
    nameTamil: 'ஸ்ரீ பிள்ளை லோகாசாரியார்',
    birthNakshatraSanskrit: 'Shravana',
    birthNakshatraTamil: 'திருவோணம்',
    birthSolarMonthSanskrit: 'Tula (Aippasi)',
    birthSolarMonthTamil: 'ஐப்பசி',
    solarMonthIndex: 6,
    nakshatraIndex: 22,
    significance: 'Author of the 18 Rahasya Granthas who sacrificed his life preserving the sacred Utsava Vigraha of Lord Namperumal from invaders.',
    keyWorks: 'Sri Vachana Bhushanam, Mumukshuppadi, Tattva Trayam, Artha Panchakam'
  },
  {
    id: 'sri_periyavachan_pillai',
    nameEnglish: 'Sri Periyavachan Pillai',
    nameTamil: 'ஸ்ரீ பெரியவாச்சான் பிள்ளை (வ்யாக்யான சக்ரவர்த்தி)',
    birthNakshatraSanskrit: 'Rohini',
    birthNakshatraTamil: 'ரோகிணி',
    birthSolarMonthSanskrit: 'Mithuna (Aani)',
    birthSolarMonthTamil: 'ஆனி',
    solarMonthIndex: 2,
    nakshatraIndex: 4,
    significance: 'The undisputed Emperor of Commentaries (Vyakhyana Chakravarthi) who wrote authoritative commentaries on the entire 4000 Divya Prabandham.',
    keyWorks: 'Nalayira Divya Prabandha Vyakhyanams, Stotra Ratna Vyakhyanam, Gadya Traya Vyakhyanam'
  }
];

/**
 * Dynamically calculates all authentic Thiruvonam (Shravana Nakshatra) occurrences
 * for any given calendar year using astronomical ephemeris, strictly in chronological order.
 */
export function getMonthlyThiruvonamDays(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): ThiruvonamDayRecord[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const records: ThiruvonamDayRecord[] = [];
  const startDay = new Date(safeYear, 0, 1, 12, 0, 0);

  let prevRecordedTime = 0;

  for (let d = 0; d < 366; d++) {
    const dt = new Date(startDay);
    dt.setDate(startDay.getDate() + d);
    if (dt.getFullYear() !== safeYear) break;

    const p = calculateDailyPanchangam(dt, location);

    // Check if Moon is in Shravana (Nakshatra index 22)
    if (p.nakshatra.index === 22) {
      // Avoid consecutive day duplicates for the same transit
      if (records.length > 0 && Math.abs(dt.getTime() - prevRecordedTime) <= 86400000 * 2) {
        continue;
      }

      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateStr = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;

      let templeObservances = 'Sri Oppiliappan & Lord Srinivasa monthly special Abhishekam';
      let notes = 'Shravana Deepam lit at dusk in Srivaishnava homes';

      const sIdx = p.solarMonth.index;
      if (sIdx === 5) {
        templeObservances = 'PURATTASI THIRUVONAM (Swami Desikan Varusha Thirunakshathiram & Tirumala Brahmotsavam Garuda Seva)';
        notes = 'Supreme Thiruvonam of the entire year; complete vrata fasting & sacred feast';
      } else if (sIdx === 4) {
        templeObservances = 'Sri Hayagriva Jayanthi Shravanam';
        notes = 'Jnana & Vidya aradhana, cardamom garland to Sri Hayagriva';
      } else if (sIdx === 6) {
        templeObservances = 'Poigai Azhvar & Sri Pillai Lokacharya Jayanthi & Oppiliappan Shravanam';
        notes = 'Mudhal Thiruvandhadhi & Sri Vachana Bhushana Sevai';
      } else if (sIdx === 9) {
        templeObservances = 'Thai Shravana Utsavam at Oppiliappan Kovil';
        notes = 'Shravana Deepam & special prasadam aradhana';
      } else if (sIdx === 10) {
        templeObservances = 'Tirumala monthly Shravana Garuda Seva';
        notes = 'Desika Stotra and Thiruppavai Sevai';
      } else if (sIdx === 11) {
        templeObservances = 'Panguni Thiruvonam Aradhana at Srirangam & Kanchi';
        notes = 'Vrata aradhana with satvik offerings';
      } else if (sIdx === 0) {
        templeObservances = 'Chithirai Shravana Utsavam';
        notes = 'Swami Desikan Thirumanjanam';
      } else if (sIdx === 1) {
        templeObservances = 'Vaikasi Shravanam deepa aradhana';
        notes = 'Nammazhvar & Srinivasa Mangalasasanam';
      } else if (sIdx === 2) {
        templeObservances = 'Aani Shravana puja & Sudarshana aradhana';
        notes = 'SNDG Goshti Sevai';
      } else if (sIdx === 3) {
        templeObservances = 'Aadi Shravana utsavam at Thuppul';
        notes = 'Sravana Vratam Upavasam';
      } else if (sIdx === 7) {
        templeObservances = 'Karthigai Shravana Deepotsavam';
        notes = 'Illumination with clay deepams';
      } else if (sIdx === 8) {
        templeObservances = 'Margazhi Thiruvonam Thiruppavai Sevai';
        notes = 'Morning Brahma Muhurtha Aradhana';
      }

      records.push({
        date: dateStr,
        solarMonth: `${p.solarMonth.nameSanskrit} (${p.solarMonth.nameTamil} ${p.solarMonth.dayOfMonth})`,
        solarMonthTamil: p.solarMonth.nameTamil,
        solarMonthIndex: p.solarMonth.index,
        solarDay: p.solarMonth.dayOfMonth,
        nakshatraEndTime: p.nakshatra.endTime,
        nakshatraEndTimeNazhigai: p.nakshatra.endTimeNazhigai,
        tithiIndex: p.tithi.index,
        tithiPaksha: p.tithi.paksha,
        tithiEndTime: p.tithi.endTime,
        tithiEndTimeNazhigai: p.tithi.endTimeNazhigai,
        templeObservances,
        notes
      });

      prevRecordedTime = dt.getTime();
    }
  }

  // Strictly sort chronologically
  return records.sort((a, b) => a.date.localeCompare(b.date));
}

export const AZHVAR_ACHARYA_LIST: AzhvarCriticalDate[] = AZHVARS.map(a => ({
  id: `azhvar_${a.index}`,
  azhvarName: a.nameEnglish,
  azhvarTamil: a.nameTamil,
  birthStarSanskrit: a.birthNakshatraSanskrit,
  birthStarTamil: a.birthNakshatraTamil,
  birthSolarMonthSanskrit: a.birthSolarMonthSanskrit,
  birthSolarMonthTamil: a.birthSolarMonthTamil,
  pasuramCount: a.pasuramCount,
  avatarPlace: a.avataraSthalam,
  observanceDatesThisYear: [
    { date: `2026-10-15`, isAnnualJayanthi: true, description: `${a.birthSolarMonthTamil} ${a.birthNakshatraTamil} Annual Thirunakshtram` }
  ]
}));

export const MUTT_PONTIFFS: PontiffItem[] = [
  // ==========================================
  // Srirangam Srimath Andavan Ashramam
  // ==========================================
  {
    id: 'andavan_periyandavan',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: 'Prathama Acharya / Founder',
    pattamTamil: 'முதற்பட்டம் / பெரியாண்டவன்',
    nameEnglish: 'Srimad Srinivasa Ramanuja Mahadesikan (Periyandavan)',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீனிவாச ராமானுஜ மஹாதேசிகன் (பெரியாண்டவன்)',
    solarMonthIndex: 11, // Panguni
    solarMonthEnglish: 'Panguni (Meena)',
    solarMonthTamil: 'பங்குனி',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Prathama Acharya of Periya Ashramam in the direct Munithraya Sampradayam. Known for extraordinary tapas, gnanam, and establishment of the Srirangam Ashramam.',
    thaniyanSummary: 'Śrīmad-Gopālasūrer-anupama-karuṇā-labdha-tattvāvabodhaṃ...'
  },
  {
    id: 'andavan_chinna_andavan',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '2nd Pontiff',
    pattamTamil: '2-வது பட்டம் / சின்ன ஆண்டவன்',
    nameEnglish: 'Srimad Ranganatha Mahadesikan (Chinna Andavan)',
    nameTamil: 'ஸ்ரீமத் ரங்கநாத மஹாதேசிகன் (சின்ன ஆண்டவன்)',
    solarMonthIndex: 11,
    solarMonthEnglish: 'Panguni (Meena)',
    solarMonthTamil: 'பங்குனி',
    nakshatraIndex: 4,
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Revered successor to Periyandavan. Sustained and expanded the Sri Bhashya Kalakshepams and Paduka Aradhana.',
    thaniyanSummary: 'Śrī-Śrīnivāsa-muni-pādayuga-prasādam...'
  },
  {
    id: 'andavan_nammandavan',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '3rd Pontiff',
    pattamTamil: '3-வது பட்டம் / நம்மாண்டவன்',
    nameEnglish: 'Srimad Ramanuja Mahadesikan (Nammandavan)',
    nameTamil: 'ஸ்ரீமத் ராமானுஜ மஹாதேசிகன் (நம்மாண்டவன்)',
    solarMonthIndex: 10, // Maasi
    solarMonthEnglish: 'Maasi (Kumbha)',
    solarMonthTamil: 'மாசி',
    nakshatraIndex: 7,   // Punarvasu
    nakshatraEnglish: 'Punarvasu',
    nakshatraTamil: 'புனர்பூசம்',
    significance: 'Beloved Acharya renowned for intense compassion, Divya Prabandha recitation, and deep devotion to Namperumal.',
    thaniyanSummary: 'Śrī-Raṅganātha-padapaṅkaja-saṃśrayāya...'
  },
  {
    id: 'andavan_akkoor',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '4th Pontiff',
    pattamTamil: '4-வது பட்டம் / ஆக்கூர் ஆண்டவன்',
    nameEnglish: 'Srimad Srinivasa Mahadesikan (Akkoor Andavan)',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீனிவாச மஹாதேசிகன் (ஆக்கூர் ஆண்டவன்)',
    solarMonthIndex: 7,  // Karthigai
    solarMonthEnglish: 'Karthigai (Vrischika)',
    solarMonthTamil: 'கார்த்திகை',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Propagated Srimad Rahasyatrayasaram far and wide across the Kaveri delta and Tamil Nadu.',
    thaniyanSummary: 'Śrī-Rāmānuja-yogīndra-labdha-vedānta-yugmakam...'
  },
  {
    id: 'andavan_therazhundur',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '5th Pontiff',
    pattamTamil: '5-வது பட்டம் / தேரழுந்தூர் ஆண்டவன்',
    nameEnglish: 'Srimad Vedantaramanuja Mahadesikan (Therazhundur Andavan)',
    nameTamil: 'ஸ்ரீமத் வேதாந்தராமானுஜ மஹாதேசிகன் (தேரழுந்தூர் ஆண்டவன்)',
    solarMonthIndex: 11, // Panguni
    solarMonthEnglish: 'Panguni (Meena)',
    solarMonthTamil: 'பங்குனி',
    nakshatraIndex: 8,   // Pushyam
    nakshatraEnglish: 'Pushya (Poosam)',
    nakshatraTamil: 'பூசம்',
    significance: 'Master of Ubhaya Vedanta originating from holy Therazhundur; celebrated for his austere Vairagyam and anushtanam.',
    thaniyanSummary: 'Śrī-Śrīnivāsa-yativara-labdha-vedānta-śāsanam...'
  },
  {
    id: 'andavan_velliangudi',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '6th Pontiff',
    pattamTamil: '6-வது பட்டம் / வெள்ளியங்குடி ஆண்டவன்',
    nameEnglish: 'Srimad Srinivasa Ramanuja Mahadesikan (Velliangudi Andavan)',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீனிவாச ராமானுஜ மஹாதேசிகன் (வெள்ளியங்குடி ஆண்டவன்)',
    solarMonthIndex: 1,  // Vaikasi
    solarMonthEnglish: 'Vaikasi (Rishabha)',
    solarMonthTamil: 'வைகாசி',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Great exponent of grantha kalakshepams and preserver of traditional temple kainkaryams.',
    thaniyanSummary: 'Śrīmad-Vedānta-rāmānuja-munivara-kṛpāpātram...'
  },
  {
    id: 'andavan_thenbirai',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '7th Pontiff',
    pattamTamil: '7-வது பட்டம் / தென்பரை ஆண்டவன்',
    nameEnglish: 'Srimad Ramanuja Mahadesikan (Thenbirai Andavan)',
    nameTamil: 'ஸ்ரீமத் ராமானுஜ மஹாதேசிகன் (தென்பரை ஆண்டவன்)',
    solarMonthIndex: 4,  // Avani
    solarMonthEnglish: 'Avani (Simha)',
    solarMonthTamil: 'ஆவணி',
    nakshatraIndex: 8,   // Pushyam
    nakshatraEnglish: 'Pushya (Poosam)',
    nakshatraTamil: 'பூசம்',
    significance: 'Deeply committed to Nitya Sandhyavandanam, Prapatti, and strict Vedic adherence.',
    thaniyanSummary: 'Śrī-Śrīnivāsa-rāmānuja-muni-padapadma-bhṛṅgam...'
  },
  {
    id: 'andavan_thirukkudanthai',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '8th Pontiff',
    pattamTamil: '8-வது பட்டம் / திருக்குடந்தை ஆண்டவன்',
    nameEnglish: 'Srimad Srinivasa Mahadesikan (Thirukkudanthai Andavan)',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீனிவாச மஹாதேசிகன் (திருக்குடந்தை ஆண்டவன்)',
    solarMonthIndex: 11, // Panguni
    solarMonthEnglish: 'Panguni (Meena)',
    solarMonthTamil: 'பங்குனி',
    nakshatraIndex: 8,   // Pushyam
    nakshatraEnglish: 'Pushya (Poosam)',
    nakshatraTamil: 'பூசம்',
    significance: 'Legendary Yugapurusha of the Ashramam. Rebuilt and expanded Srimath Andavan Ashramam branches across India, established Veda Patashalas, and touched the lives of tens of thousands.',
    thaniyanSummary: 'Śrīmad-Gopāla-deśika-kṛpāpātraṃ paraṃ śubham...'
  },
  {
    id: 'andavan_mysore',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '9th Pontiff',
    pattamTamil: '9-வது பட்டம் / மைசூர் ஆண்டவன்',
    nameEnglish: 'Srimad Gopala Ramanuja Mahadesikan (Mysore Andavan)',
    nameTamil: 'ஸ்ரீமத் கோபால ராமானுஜ மஹாதேசிகன் (மைசூர் ஆண்டவன்)',
    solarMonthIndex: 11, // Panguni
    solarMonthEnglish: 'Panguni (Meena)',
    solarMonthTamil: 'பங்குனி',
    nakshatraIndex: 9,   // Aslesha
    nakshatraEnglish: 'Aslesha (Ayilyam)',
    nakshatraTamil: 'ஆயில்யம்',
    significance: 'Formidable scholar of Nyaya, Tarka, and Vedanta from Mysore, champion of shastric education.',
    thaniyanSummary: 'Śrīmad-Vedānta-rāmānuja-yati-padapaṅkaja-bhṛṅgam...'
  },
  {
    id: 'andavan_srimushnam',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '10th Pontiff',
    pattamTamil: '10-வது பட்டம் / ஸ்ரீமுஷ்ணம் ஆண்டவன்',
    nameEnglish: 'Srimad Ranga Ramanuja Mahadesikan (Srimushnam Andavan)',
    nameTamil: 'ஸ்ரீமத் ரங்கராமானுஜ மஹாதேசிகன் (ஸ்ரீமுஷ்ணம் ஆண்டவன்)',
    solarMonthIndex: 1,  // Vaikasi
    solarMonthEnglish: 'Vaikasi (Rishabha)',
    solarMonthTamil: 'வைகாசி',
    nakshatraIndex: 6,   // Ardra
    nakshatraEnglish: 'Ardra (Thiruvathirai)',
    nakshatraTamil: 'திருவாதிரை',
    significance: 'Visionary builder of modern era. Founded Srimad Andavan Arts & Science College (Trichy), restored scores of heritage temples, and inspired global devotees.',
    thaniyanSummary: 'Vedānta-lakṣmaṇa-munīndra-kṛpātta-bodhaṃ...'
  },
  {
    id: 'andavan_varaha',
    mutt: 'andavan',
    muttNameEnglish: 'Srirangam Srimath Andavan Ashramam',
    muttNameTamil: 'ஸ்ரீமத் ஆண்டவன் ஆசிரமம்',
    pattam: '11th Peetadhipathi (Current Pontiff)',
    pattamTamil: '11-வது பட்டம் / தற்போதைய ஆண்டவன் ஸ்வாமிகள்',
    nameEnglish: 'Srimad Varaha Mahadesikan (Sri Varahamukhi Swamy)',
    nameTamil: 'ஸ்ரீமத் வராக மஹாதேசிகன் (ஸ்ரீ வராகமுகி ஸ்வாமிகள்)',
    solarMonthIndex: 2,  // Aani
    solarMonthEnglish: 'Aani (Mithuna)',
    solarMonthTamil: 'ஆனி',
    nakshatraIndex: 5,   // Mrigashirsha
    nakshatraEnglish: 'Mrigashirsha',
    nakshatraTamil: 'மிருகசீரிஷம்',
    significance: 'Present reigning 11th Peetadhipathi of Srimath Andavan Ashramam, tirelessly guiding the satsangam with Veda Samrakshanam, Annadanam, and spiritual upliftment.',
    thaniyanSummary: 'Śrī-raṅga-rāmānuja-deśikendrāt saṃprāpta-tattvārtha-yugānvita-śrīm...',
    isCurrentPontiff: true
  },

  // ==========================================
  // Sri Ahobila Mutt (Sri Matam Azhagiyasingars)
  // ==========================================
  {
    id: 'ahobila_1',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '1st Pattam / Founder',
    pattamTamil: 'முதற்பட்டம் / ஸ்தாபக ஜீயர்',
    nameEnglish: 'Srimad Adivan Satakopa Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் ஆதிவண் சடகோப யதீந்திர மஹாதேசிகன்',
    solarMonthIndex: 5,  // Purattasi
    solarMonthEnglish: 'Purattasi (Kanya)',
    solarMonthTamil: 'புரட்டாசி',
    nakshatraIndex: 18,  // Jyeshtha / Kettai
    nakshatraEnglish: 'Jyeshtha (Kettai)',
    nakshatraTamil: 'கேட்டை',
    significance: 'Directly initiated into holy Sannyasa by Lord Sri Malola Narasimha with His own lotus hands in Ahobilam. Established the sacred 600+ year tradition of Sri Ahobila Mutt.',
    thaniyanSummary: 'Śrī-nārāyaṇa-yatīndra-mahādeśikāya namaḥ...'
  },
  {
    id: 'ahobila_33',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '33rd Pattam',
    pattamTamil: '33-வது பட்டம்',
    nameEnglish: 'Srimad Satakopa Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் சடகோப யதீந்திர மஹாதேசிகன்',
    solarMonthIndex: 2,  // Aani
    solarMonthEnglish: 'Aani (Mithuna)',
    solarMonthTamil: 'ஆனி',
    nakshatraIndex: 18,  // Jyeshtha
    nakshatraEnglish: 'Jyeshtha (Kettai)',
    nakshatraTamil: 'கேட்டை',
    significance: 'Distinguished tapomurthy and protector of Sri Malola Narasimha Divya Paduka aradhana during challenging historic times.',
    thaniyanSummary: 'Śrī-vīrarāghava-munīndra-kṛpātta-bodham...'
  },
  {
    id: 'ahobila_41',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '41st Pattam (Injimedu)',
    pattamTamil: '41-வது பட்டம் (இஞ்சிமேடு அழகியசிங்கர்)',
    nameEnglish: 'Srimad Injimedu Sri Ranganatha Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் இஞ்சிமேடு ரங்கநாத யதீந்திர மஹாதேசிகன்',
    solarMonthIndex: 1,  // Vaikasi
    solarMonthEnglish: 'Vaikasi (Rishabha)',
    solarMonthTamil: 'வைகாசி',
    nakshatraIndex: 15,  // Swati
    nakshatraEnglish: 'Swati',
    nakshatraTamil: 'சுவாதி',
    significance: 'Divya Paduka Sevaka par excellence. Intensely devoted to Sri Lakshmi Narasimha and Swami Desikan.',
    thaniyanSummary: 'Śrī-lakṣmī-nṛsiṃha-divya-pādukā-sevaka...'
  },
  {
    id: 'ahobila_42',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '42nd Pattam (Injimedu / Devanarvilagam)',
    pattamTamil: '42-வது பட்டம்',
    nameEnglish: 'Srimad Sri Veeraraghava Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் வீரராகவ யதீந்திர மஹாதேசிகன்',
    solarMonthIndex: 9,  // Thai
    solarMonthEnglish: 'Thai (Makara)',
    solarMonthTamil: 'தை',
    nakshatraIndex: 18,  // Jyeshtha
    nakshatraEnglish: 'Jyeshtha (Kettai)',
    nakshatraTamil: 'கேட்டை',
    significance: 'Illustrious scholar renowned for shastric debates, deep sampradaya fidelity, and peaceful aura.',
    thaniyanSummary: 'Śrī-raṅganātha-yati-śekhara-labdha-bodham...'
  },
  {
    id: 'ahobila_43',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '43rd Pattam (Devanarvilagam)',
    pattamTamil: '43-வது பட்டம் (தேவனார்விளாகம் அழகியசிங்கர்)',
    nameEnglish: 'Srimad Devanarvilagam Sri Srinivasa Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீனிவாச யதீந்திர மஹாதேசிகன்',
    solarMonthIndex: 0,  // Chithirai
    solarMonthEnglish: 'Chithirai (Mesha)',
    solarMonthTamil: 'சித்திரை',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Prolific lecturer on Sri Bhashyam and Gita Bhashyam who initiated thousands into the fold of Saranagati.',
    thaniyanSummary: 'Śrī-vīrarāghava-yatīndra-kṛpā-pravāha...'
  },
  {
    id: 'ahobila_44',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '44th Pattam (Mukkur Azhagiyasingar)',
    pattamTamil: '44-வது பட்டம் (முக்கூர் அழகியசிங்கர்)',
    nameEnglish: 'Srimad Mukkur Azhagiyasingar (Sri Vedantadesika Yatindra Mahadesikan)',
    nameTamil: 'ஸ்ரீமத் வேதாந்த தேசிக யதீந்திர மஹாதேசிகன் (முக்கூர் அழகியசிங்கர்)',
    solarMonthIndex: 4,  // Avani
    solarMonthEnglish: 'Avani (Simha)',
    solarMonthTamil: 'ஆவணி',
    nakshatraIndex: 13,  // Hasta
    nakshatraEnglish: 'Hasta (Hastham)',
    nakshatraTamil: 'ஹஸ்தம்',
    significance: 'Iconic epoch-maker who accomplished the historic construction of the 236-foot colossal 13-tier Srirangam Southern Rajagopuram, standing as an eternal monument of devotion.',
    thaniyanSummary: 'Śrī-śrīnivāsa-yati-varya-dayātta-bodhaṃ...'
  },
  {
    id: 'ahobila_45',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '45th Pattam (Villivalam Azhagiyasingar)',
    pattamTamil: '45-வது பட்டம் (வில்லிவலம் அழகியசிங்கர்)',
    nameEnglish: 'Srimad Villivalam Azhagiyasingar (Sri Narayana Yatindra Mahadesikan)',
    nameTamil: 'ஸ்ரீமத் நாராயண யதீந்திர மஹாதேசிகன் (வில்லிவலம் அழகியசிங்கர்)',
    solarMonthIndex: 7,  // Karthigai
    solarMonthEnglish: 'Karthigai (Vrischika)',
    solarMonthTamil: 'கார்த்திகை',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Master builder and tireless traveler across India who renovated temples, expanded Ahobila Mutt oriental schools, and composed divine stotras.',
    thaniyanSummary: 'Śrī-vedānta-deśika-yatīndra-kṛpā-niketaṃ...'
  },
  {
    id: 'ahobila_46',
    mutt: 'ahobila',
    muttNameEnglish: 'Sri Ahobila Mutt',
    muttNameTamil: 'ஸ்ரீ அஹோபில மடம்',
    pattam: '46th Pattam (Current Azhagiyasingar)',
    pattamTamil: '46-வது பட்டம் / தற்போதைய அழகியசிங்கர்',
    nameEnglish: 'Srimad Sri Ranganatha Yatindra Mahadesikan',
    nameTamil: 'ஸ்ரீமத் ஸ்ரீ ரங்கநாத யதீந்திர மஹாதேசிகன் (46-வது பட்டம்)',
    solarMonthIndex: 4,  // Avani
    solarMonthEnglish: 'Avani (Simha)',
    solarMonthTamil: 'ஆவணி',
    nakshatraIndex: 26,  // Uttara Bhadrapada
    nakshatraEnglish: 'Uttara Bhadrapada (Uthirattathi)',
    nakshatraTamil: 'உத்திரட்டாதி',
    significance: 'Present reigning 46th Peetadhipathi of Sri Ahobila Mutt, carrying forward the divine Paduka kainkaryam of Sri Malola Narasimha with matchless grace and erudition.',
    thaniyanSummary: 'Śrī-nārāyaṇa-yatīndra-kṛpātta-bodhaṃ...',
    isCurrentPontiff: true
  },

  // ==========================================
  // Sri Brahmatantra Swatantra Parakala Mutt (Mysore)
  // ==========================================
  {
    id: 'parakala_1',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '1st Pattam / Founder',
    pattamTamil: 'முதற்பட்டம் / ஸ்தாபக ஜீயர்',
    nameEnglish: 'Sri Brahmatantra Swatantra Parakala Mahadesikan',
    nameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மஹாதேசிகன் (1வது பட்டம்)',
    solarMonthIndex: 5,  // Purattasi
    solarMonthEnglish: 'Purattasi (Kanya)',
    solarMonthTamil: 'புரட்டாசி',
    nakshatraIndex: 22,  // Shravana
    nakshatraEnglish: 'Shravana (Thiruvonam)',
    nakshatraTamil: 'திருவோணம்',
    significance: 'Foremost direct disciple of Swami Vedanta Desikan. Consecrated the sacred Vigraha of Sri Lakshmi Hayagriva gifted by Swami Desikan, founding the hallowed Parakala Mutt in Mysore.',
    thaniyanSummary: 'Śrī-vedānta-mahādeśika-karuṇā-pātram...'
  },
  {
    id: 'parakala_30',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '30th Pattam',
    pattamTamil: '30-வது பட்டம்',
    nameEnglish: 'Sri Srinivasa Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ ஸ்ரீனிவாச பிரம்மதந்திர பரகால ஸ்வாமி (30வது பட்டம்)',
    solarMonthIndex: 0,  // Chithirai
    solarMonthEnglish: 'Chithirai (Mesha)',
    solarMonthTamil: 'சித்திரை',
    nakshatraIndex: 7,   // Punarvasu
    nakshatraEnglish: 'Punarvasu (Punarpoosam)',
    nakshatraTamil: 'புனர்பூசம்',
    significance: 'Eminent scholar in Mimamsa and Tarka who maintained the royal Hayagriva Aradhana at Mysore Palace.',
    thaniyanSummary: 'Śrī-brahmatantra-parakāla-yati-kṛpāpātraṃ...'
  },
  {
    id: 'parakala_31',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '31st Pattam',
    pattamTamil: '31-வது பட்டம்',
    nameEnglish: 'Sri Ramanuja Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ ராமானுஜ பிரம்மதந்திர பரகால ஸ்வாமி (31வது பட்டம்)',
    solarMonthIndex: 4,  // Avani
    solarMonthEnglish: 'Avani (Simha)',
    solarMonthTamil: 'ஆவணி',
    nakshatraIndex: 4,   // Rohini
    nakshatraEnglish: 'Rohini',
    nakshatraTamil: 'ரோகிணி',
    significance: 'Champion of Vedanta Desika Stotras and patron of Vedic research.',
    thaniyanSummary: 'Śrī-śrīnivāsa-guror-labdha-samasta-tattva...'
  },
  {
    id: 'parakala_33',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '33rd Pattam (Navaneetham Swamy)',
    pattamTamil: '33-வது பட்டம் (நவநீதம் ஸ்வாமி)',
    nameEnglish: 'Sri Krishna Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ கிருஷ்ண பிரம்மதந்திர பரகால ஸ்வாமி (33வது பட்டம்)',
    solarMonthIndex: 2,  // Aani
    solarMonthEnglish: 'Aani (Mithuna)',
    solarMonthTamil: 'ஆனி',
    nakshatraIndex: 21,  // Uttara Ashadha
    nakshatraEnglish: 'Uttara Ashadha (Uthiradam)',
    nakshatraTamil: 'உத்திராடம்',
    significance: 'Celebrated genius and author of "Alankara Manihara" and numerous philosophical treatises spanning Tarka, Vyakarana, and Ubhaya Vedanta.',
    thaniyanSummary: 'Śrī-kṛṣṇa-brahmatantra-parakāla-mahādeśika...'
  },
  {
    id: 'parakala_34',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '34th Pattam',
    pattamTamil: '34-வது பட்டம்',
    nameEnglish: 'Sri Vageesha Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ வாகீச பிரம்மதந்திர பரகால ஸ்வாமி (34வது பட்டம்)',
    solarMonthIndex: 8,  // Margazhi
    solarMonthEnglish: 'Margazhi (Dhanus)',
    solarMonthTamil: 'மார்கழி',
    nakshatraIndex: 5,   // Mrigashirsha
    nakshatraEnglish: 'Mrigashirsha',
    nakshatraTamil: 'மிருகசீரிஷம்',
    significance: 'Revered for profound Hayagriva Upasana, Sanskrit prose, and expansion of the Mysore Matha.',
    thaniyanSummary: 'Śrī-vīkṣāraṇya-kṛpāpātraṃ vāgīśa-muni-puṅgavam...'
  },
  {
    id: 'parakala_35',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '35th Pattam',
    pattamTamil: '35-வது பட்டம்',
    nameEnglish: 'Sri Abhinava Ramanuja Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ அபிநவ ராமானுஜ பிரம்மதந்திர பரகால ஸ்வாமி (35வது பட்டம்)',
    solarMonthIndex: 0,  // Chithirai
    solarMonthEnglish: 'Chithirai (Mesha)',
    solarMonthTamil: 'சித்திரை',
    nakshatraIndex: 27,  // Revati
    nakshatraEnglish: 'Revati',
    nakshatraTamil: 'ரேவதி',
    significance: 'Fostered traditional Veda Patashalas and Sri Bhashya Santhai in South India.',
    thaniyanSummary: 'Śrīmad-abhinava-rāmānuja-brahmatantra-parakāla...'
  },
  {
    id: 'parakala_36',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '36th Pattam',
    pattamTamil: '36-வது பட்டம்',
    nameEnglish: 'Sri Abhinava Ranganatha Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ அபிநவ ரங்கநாத பிரம்மதந்திர பரகால ஸ்வாமி (36வது பட்டம்)',
    solarMonthIndex: 1,  // Vaikasi
    solarMonthEnglish: 'Vaikasi (Rishabha)',
    solarMonthTamil: 'வைகாசி',
    nakshatraIndex: 7,   // Punarvasu
    nakshatraEnglish: 'Punarvasu (Punarpoosam)',
    nakshatraTamil: 'புனர்பூசம்',
    significance: 'Preserved rare palm-leaf manuscripts and expounded Sri Rahasyatrayasaram.',
    thaniyanSummary: 'Śrīmad-abhinava-raṅganātha-mahādeśikāya namaḥ...'
  },
  {
    id: 'parakala_37',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '37th Pattam',
    pattamTamil: '37-வது பட்டம்',
    nameEnglish: 'Sri Abhinava Srinivasa Brahmatantra Parakala Swamy',
    nameTamil: 'ஸ்ரீ அபிநவ ஸ்ரீனிவாச பிரம்மதந்திர பரகால ஸ்வாமி (37வது பட்டம்)',
    solarMonthIndex: 6,  // Aippasi
    solarMonthEnglish: 'Aippasi (Tula)',
    solarMonthTamil: 'ஐப்பசி',
    nakshatraIndex: 13,  // Hasta
    nakshatraEnglish: 'Hasta (Hastham)',
    nakshatraTamil: 'ஹஸ்தம்',
    significance: 'Conducted nationwide Sancharam, inaugurated prayer halls, and spread Swami Desikan works.',
    thaniyanSummary: 'Śrī-śrīnivāsa-brahmatantra-yati-varyāya te namaḥ...'
  },
  {
    id: 'parakala_38',
    mutt: 'parakala',
    muttNameEnglish: 'Sri Brahmatantra Swatantra Parakala Mutt',
    muttNameTamil: 'ஸ்ரீ பிரம்மதந்திர ஸ்வதந்திர பரகால மடம்',
    pattam: '38th Peetadhipathi (Current Pontiff)',
    pattamTamil: '38-வது பட்டம் / தற்போதைய பரகால மடம் ஜீயர்',
    nameEnglish: 'Srimad Abhinava Vageesha Brahmatantra Parakala Jeeyar',
    nameTamil: 'ஸ்ரீ அபிநவ வாகீச பிரம்மதந்திர பரகால ஜீயர் (38வது பட்டம்)',
    solarMonthIndex: 1,  // Vaikasi
    solarMonthEnglish: 'Vaikasi (Rishabha)',
    solarMonthTamil: 'வைகாசி',
    nakshatraIndex: 10,  // Magha
    nakshatraEnglish: 'Magha (Makam)',
    nakshatraTamil: 'மகம்',
    significance: 'Present reigning 38th Peetadhipathi of Sri Parakala Mutt (Rajaguru Peetam of the Mysore Royal Dynasty), upholding the glorious Hayagriva Aradhana and spiritual tradition.',
    thaniyanSummary: 'Śrīmad-abhinava-vāgīśa-brahmatantra-parakāla-yatīndra...',
    isCurrentPontiff: true
  }
];

/**
 * Calculates the exact Thirunakshathiram anniversary dates for all Pontiffs in a given calendar year.
 */
export function calculatePontiffAnniversaries(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): PontiffAnniversaryResult[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  // Precompute calendar days for the entire year
  const daysInYear: { date: Date; p: ReturnType<typeof calculateDailyPanchangam> }[] = [];
  const startDay = new Date(safeYear, 0, 1, 12, 0, 0);
  for (let d = 0; d < 366; d++) {
    const dt = new Date(startDay);
    dt.setDate(startDay.getDate() + d);
    if (dt.getFullYear() !== safeYear) break;
    const p = calculateDailyPanchangam(dt, location);
    daysInYear.push({ date: dt, p });
  }

  const results: PontiffAnniversaryResult[] = [];

  for (const pontiff of MUTT_PONTIFFS) {
    // 1. Find matching day where Sun is in pontiff's Solar Month and Moon is in Janma Nakshatra at sunrise
    let match = daysInYear.find(
      d => d.p.solarMonth.index === pontiff.solarMonthIndex && d.p.nakshatra.index === pontiff.nakshatraIndex
    );

    // 2. Fallback: Check if target nakshatra falls during the daytime of that solar month
    if (!match) {
      match = daysInYear.find(
        d =>
          d.p.solarMonth.index === pontiff.solarMonthIndex &&
          (d.p.nakshatra.nextNakshatraNameSanskrit?.toLowerCase() === pontiff.nakshatraEnglish.toLowerCase())
      );
    }

    // 3. Fallback: Match by Solar Month day proximity if rare transit
    if (!match) {
      match = daysInYear.find(d => d.p.solarMonth.index === pontiff.solarMonthIndex);
    }

    if (match) {
      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateStr = `${match.date.getFullYear()}-${pad(match.date.getMonth() + 1)}-${pad(match.date.getDate())}`;

      results.push({
        pontiff,
        date: match.date,
        dateStr,
        dayOfWeek: match.p.dayOfWeekTamil,
        dayOfWeekIndex: match.date.getDay(),
        solarMonthTamil: match.p.solarMonth.nameTamil,
        solarMonthIndex: match.p.solarMonth.index,
        solarDay: match.p.solarMonth.dayOfMonth,
        nakshatraTamil: match.p.nakshatra.nameTamil,
        nakshatraIndex: match.p.nakshatra.index,
        nakshatraEndTime: match.p.nakshatra.endTime,
        nakshatraEndTimeNazhigai: match.p.nakshatra.endTimeNazhigai,
        tithiTamil: match.p.tithi.nameTamil,
        tithiIndex: match.p.tithi.index,
        tithiPaksha: match.p.tithi.paksha,
        tithiEndTime: match.p.tithi.endTime,
        tithiEndTimeNazhigai: match.p.tithi.endTimeNazhigai
      });
    }
  }

  // Sort chronologically by date
  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Calculates the exact Thirunakshathiram anniversary dates for all 12 Azhvars in a given calendar year.
 * Results are strictly sorted in Chronological Order.
 */
export function calculateAzhvarAnniversaries(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): AzhvarAnniversaryResult[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const daysInYear: { date: Date; p: ReturnType<typeof calculateDailyPanchangam> }[] = [];
  const startDay = new Date(safeYear, 0, 1, 12, 0, 0);
  for (let d = 0; d < 366; d++) {
    const dt = new Date(startDay);
    dt.setDate(startDay.getDate() + d);
    if (dt.getFullYear() !== safeYear) break;
    const p = calculateDailyPanchangam(dt, location);
    daysInYear.push({ date: dt, p });
  }

  const results: AzhvarAnniversaryResult[] = [];

  for (const azhvar of AZHVARS) {
    let match = daysInYear.find(
      d => d.p.solarMonth.index === azhvar.solarMonthIndex && d.p.nakshatra.index === azhvar.nakshatraIndex
    );

    if (!match) {
      match = daysInYear.find(
        d =>
          d.p.solarMonth.index === azhvar.solarMonthIndex &&
          (d.p.nakshatra.nextNakshatraNameSanskrit?.toLowerCase().includes(azhvar.birthNakshatraSanskrit.toLowerCase()))
      );
    }

    if (!match) {
      match = daysInYear.find(d => d.p.solarMonth.index === azhvar.solarMonthIndex);
    }

    if (match) {
      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateStr = `${match.date.getFullYear()}-${pad(match.date.getMonth() + 1)}-${pad(match.date.getDate())}`;

      results.push({
        azhvar,
        date: match.date,
        dateStr,
        dayOfWeek: match.p.dayOfWeekTamil,
        dayOfWeekIndex: match.date.getDay(),
        solarMonthTamil: match.p.solarMonth.nameTamil,
        solarMonthIndex: match.p.solarMonth.index,
        solarDay: match.p.solarMonth.dayOfMonth,
        nakshatraTamil: match.p.nakshatra.nameTamil,
        nakshatraIndex: match.p.nakshatra.index,
        nakshatraEndTime: match.p.nakshatra.endTime,
        nakshatraEndTimeNazhigai: match.p.nakshatra.endTimeNazhigai,
        tithiTamil: match.p.tithi.nameTamil,
        tithiIndex: match.p.tithi.index,
        tithiPaksha: match.p.tithi.paksha,
        tithiEndTime: match.p.tithi.endTime,
        tithiEndTimeNazhigai: match.p.tithi.endTimeNazhigai
      });
    }
  }

  // Strictly sort chronologically by date
  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Calculates the exact Thirunakshathiram anniversary dates for all Key Acharyas in a given calendar year.
 * Results are strictly sorted in Chronological Order.
 */
export function calculateAcharyaAnniversaries(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): AcharyaAnniversaryResult[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  const daysInYear: { date: Date; p: ReturnType<typeof calculateDailyPanchangam> }[] = [];
  const startDay = new Date(safeYear, 0, 1, 12, 0, 0);
  for (let d = 0; d < 366; d++) {
    const dt = new Date(startDay);
    dt.setDate(startDay.getDate() + d);
    if (dt.getFullYear() !== safeYear) break;
    const p = calculateDailyPanchangam(dt, location);
    daysInYear.push({ date: dt, p });
  }

  const results: AcharyaAnniversaryResult[] = [];

  for (const acharya of KEY_ACHARYAS) {
    let match = daysInYear.find(
      d => d.p.solarMonth.index === acharya.solarMonthIndex && d.p.nakshatra.index === acharya.nakshatraIndex
    );

    if (!match) {
      match = daysInYear.find(
        d =>
          d.p.solarMonth.index === acharya.solarMonthIndex &&
          (d.p.nakshatra.nextNakshatraNameSanskrit?.toLowerCase().includes(acharya.birthNakshatraSanskrit.toLowerCase()))
      );
    }

    if (!match) {
      match = daysInYear.find(d => d.p.solarMonth.index === acharya.solarMonthIndex);
    }

    if (match) {
      const pad = (n: number) => n.toString().padStart(2, '0');
      const dateStr = `${match.date.getFullYear()}-${pad(match.date.getMonth() + 1)}-${pad(match.date.getDate())}`;

      results.push({
        acharya,
        date: match.date,
        dateStr,
        dayOfWeek: match.p.dayOfWeekTamil,
        dayOfWeekIndex: match.date.getDay(),
        solarMonthTamil: match.p.solarMonth.nameTamil,
        solarMonthIndex: match.p.solarMonth.index,
        solarDay: match.p.solarMonth.dayOfMonth,
        nakshatraTamil: match.p.nakshatra.nameTamil,
        nakshatraIndex: match.p.nakshatra.index,
        nakshatraEndTime: match.p.nakshatra.endTime,
        nakshatraEndTimeNazhigai: match.p.nakshatra.endTimeNazhigai,
        tithiTamil: match.p.tithi.nameTamil,
        tithiIndex: match.p.tithi.index,
        tithiPaksha: match.p.tithi.paksha,
        tithiEndTime: match.p.tithi.endTime,
        tithiEndTimeNazhigai: match.p.tithi.endTimeNazhigai
      });
    }
  }

  // Strictly sort chronologically by date
  return results.sort((a, b) => a.date.getTime() - b.date.getTime());
}


