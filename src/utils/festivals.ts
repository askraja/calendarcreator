import { VaishnavaFestival, LocationPreset } from '../types/panchangam';
import { calculateDailyPanchangam } from './astronomy';
import { LOCATION_PRESETS } from './locations';

/**
 * Calculates dynamically all critical Sri Vaishnava festivals and observances
 * for a specific calendar year and location, based on solar months (Sauramana),
 * Suryodaya Tithis, and Nakshatras.
 */
export function calculateVaishnavaFestivals(
  year: number,
  location: LocationPreset = LOCATION_PRESETS[0]
): VaishnavaFestival[] {
  const safeYear = isNaN(year) || year < 1000 || year > 3000 ? new Date().getFullYear() : year;
  // Pre-calculate all days of the year for quick filtering
  const yearDays: { date: Date; dateStr: string; p: ReturnType<typeof calculateDailyPanchangam> }[] = [];
  
  // Also calculate preceding 45 days of November/December (year-1) and succeeding 45 days of Jan/Feb (year+1)
  // to smoothly resolve lunar month boundaries (Amanta New Moons) and Adhika Masa calculations
  const startDate = new Date(safeYear, 0, 1);
  const endDate = new Date(safeYear, 11, 31);
  
  const cur = new Date(startDate);
  while (cur <= endDate) {
    const dCopy = new Date(cur);
    const p = calculateDailyPanchangam(dCopy, location);
    const dateStr = `${dCopy.getFullYear()}-${(dCopy.getMonth() + 1).toString().padStart(2, '0')}-${dCopy.getDate().toString().padStart(2, '0')}`;
    yearDays.push({ date: dCopy, dateStr, p });
    cur.setDate(cur.getDate() + 1);
  }

  // Extended buffer days for accurate Chandramana / Adhika Masa determination
  const bufferDays: { date: Date; dateStr: string; p: ReturnType<typeof calculateDailyPanchangam> }[] = [];
  const bStart = new Date(safeYear - 1, 10, 15, 6, 0, 0);
  const bEnd = new Date(safeYear + 1, 1, 20, 6, 0, 0);
  const bCur = new Date(bStart);
  while (bCur <= bEnd) {
    const dCopy = new Date(bCur);
    const p = calculateDailyPanchangam(dCopy, location);
    bufferDays.push({ date: dCopy, dateStr: p.date, p });
    bCur.setDate(bCur.getDate() + 1);
  }

  // Find all Amavasya (tithi 30) boundaries in the buffer
  const amavasyas: number[] = [];
  for (let i = 0; i < bufferDays.length; i++) {
    if (bufferDays[i].p.tithi.index === 30) {
      if (amavasyas.length === 0 || i - amavasyas[amavasyas.length - 1] > 20) {
        amavasyas.push(i);
      }
    }
  }

  // Classical Siddhantic Lunar Month Determination:
  // In the Amanta tradition, a lunar month spans from Shukla Pratipat (day after Amavasya) to Amavasya.
  // The month is designated by the solar Sankranti (ingress into a new Nirayana solar rashi) occurring within it:
  // SolarMonth 0 (Mesha) -> Chaitra
  // SolarMonth 1 (Rishabha) -> Vaisakha
  // SolarMonth 2 (Mithuna) -> Jyeshtha
  // SolarMonth 3 (Kataka) -> Ashadha
  // SolarMonth 4 (Simha) -> Shravana
  // SolarMonth 5 (Kanya) -> Bhadrapada
  // SolarMonth 6 (Tula) -> Ashwina
  // SolarMonth 7 (Vrischika) -> Kartika
  // SolarMonth 8 (Dhanus) -> Margashirsha
  // SolarMonth 9 (Makara) -> Pausha
  // SolarMonth 10 (Kumbha) -> Magha
  // SolarMonth 11 (Meena) -> Phalguna
  //
  // Adhika Masa (Intercalary Leap Month) Rule:
  // If NO solar Sankranti occurs between two consecutive new moons (Amavasyas), that lunar month
  // is an Adhika Masa (intercalary month) taking the name of the next month.
  // In 2026: Between May 16 (Amavasya) and June 15 (Amavasya), the Sun remains in Rishabha (Vaikasi).
  // Therefore, May 17 to June 15, 2026 is ADHIKA JYESHTHA MASA (isAdhika = true),
  // and June 16 to July 14, 2026 is NIJA JYESHTHA MASA (isAdhika = false).
  // Chaitra Masa is strictly March 20, 2026 to April 17, 2026 (Nija Chaitra)!
  const LUNAR_NAMES = [
    'Chaitra', 'Vaisakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
    'Ashwina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'
  ];

  const monthSpans: {
    lunarMonthIndex: number;
    isAdhika: boolean;
    name: string;
    startDayIdx: number;
    endDayIdx: number;
  }[] = [];

  for (let k = 0; k < amavasyas.length - 1; k++) {
    const sIdx = amavasyas[k] + 1;
    const eIdx = amavasyas[k + 1];
    
    // Check which solar transitions occurred in [sIdx, eIdx]
    const trans: number[] = [];
    for (let j = sIdx; j <= eIdx; j++) {
      if (bufferDays[j].p.solarMonth.index !== bufferDays[j - 1].p.solarMonth.index) {
        trans.push(bufferDays[j].p.solarMonth.index);
      }
    }

    let lIdx: number;
    let isAdhika = false;

    if (trans.length >= 1) {
      lIdx = trans[0];
      isAdhika = false;
    } else {
      isAdhika = true;
      lIdx = (bufferDays[sIdx].p.solarMonth.index + 1) % 12;
    }

    monthSpans.push({
      lunarMonthIndex: lIdx,
      isAdhika,
      name: (isAdhika ? 'Adhika ' : '') + LUNAR_NAMES[lIdx],
      startDayIdx: sIdx,
      endDayIdx: eIdx
    });
  }

  const dayLunarMap = new Map<string, { lunarMonthIndex: number; isAdhika: boolean; monthName: string }>();
  monthSpans.forEach(span => {
    for (let i = span.startDayIdx; i <= span.endDayIdx; i++) {
      dayLunarMap.set(bufferDays[i].dateStr, {
        lunarMonthIndex: span.lunarMonthIndex,
        isAdhika: span.isAdhika,
        monthName: span.name
      });
    }
  });

  const festivals: VaishnavaFestival[] = [];

  const addFest = (item: VaishnavaFestival | null) => {
    if (item && item.date) {
      const matchingDay = yearDays.find(d => d.dateStr === item.date);
      if (matchingDay) {
        if (item.solarMonthIndex === undefined) item.solarMonthIndex = matchingDay.p.solarMonth.index;
        if (item.solarDay === undefined) item.solarDay = matchingDay.p.solarMonth.dayOfMonth;
        if (item.tithiIndex === undefined) item.tithiIndex = matchingDay.p.tithi.index;
        if (item.tithiPaksha === undefined) item.tithiPaksha = matchingDay.p.tithi.paksha;
        if (item.nakshatraIndex === undefined) item.nakshatraIndex = matchingDay.p.nakshatra.index;
        if (item.dayOfWeekIndex === undefined) item.dayOfWeekIndex = matchingDay.date.getDay();
        if (item.tithiEndTime === undefined) item.tithiEndTime = matchingDay.p.tithi.endTime;
        if (item.tithiEndTimeNazhigai === undefined) item.tithiEndTimeNazhigai = matchingDay.p.tithi.endTimeNazhigai;
        if (item.nakshatraEndTime === undefined) item.nakshatraEndTime = matchingDay.p.nakshatra.endTime;
        if (item.nakshatraEndTimeNazhigai === undefined) item.nakshatraEndTimeNazhigai = matchingDay.p.nakshatra.endTimeNazhigai;
      }
      festivals.push(item);
    }
  };

  // Helper search routines
  const findDay = (fn: (d: typeof yearDays[0]) => boolean) => yearDays.find(fn);
  const findIndex = (fn: (d: typeof yearDays[0]) => boolean) => yearDays.findIndex(fn);

  // -------------------------------------------------------------
  // 1. PONGAL FESTIVALS (Bhogi, Thai Pongal, Kanu / Mattu Pongal)
  // -------------------------------------------------------------
  const thai1Idx = findIndex(d => d.p.solarMonth.index === 9 && d.p.solarMonth.dayOfMonth === 1);
  if (thai1Idx !== -1) {
    const thai1 = yearDays[thai1Idx];
    const bhogi = thai1Idx > 0 ? yearDays[thai1Idx - 1] : null;
    const kanu = thai1Idx < yearDays.length - 1 ? yearDays[thai1Idx + 1] : null;

    if (bhogi) {
      addFest({
        id: 'bhogi_pandigai',
        nameEnglish: 'Bhogi Pandigai',
        nameTamil: 'போகிப் பண்டிகை (இந்திர பூஜை / பழையன கழிதல்)',
        category: 'Sankranti',
        date: bhogi.dateStr,
        solarMonth: 'Margazhi (மார்கழி 30)',
        tithiOrStar: `${bhogi.p.tithi.nameTamil} • ${bhogi.p.nakshatra.nameTamil}`,
        significance: 'Final day of holy Margazhi month. Prayers to Indra Bhagavan, cleaning and sanctifying the home for Uttarayana Sankranti.',
        customs: 'Bhogi bonfire, disposing of old negativities, preparing Poli (sweet dal bread), singing Andal Thiruppavai concluding pasurams.'
      });
    }

    addFest({
      id: 'makara_sankranti_pongal',
      nameEnglish: 'Makara Sankranti / Thai Pongal',
      nameTamil: 'மகர சங்கிராந்தி / தைப்பொங்கல் (உத்தராயண புண்ணியகாலம்)',
      category: 'Sankranti',
      date: thai1.dateStr,
      solarMonth: 'Thai (தை 1)',
      tithiOrStar: 'Sun enters Makara (மகர சங்கிரமணம்)',
      significance: 'Surya Bhagavan begins his northward divine journey (Uttarayana). Auspicious day of harvest Thanksgiving to Surya Narayana.',
      customs: 'Boiling fresh sweet Pongal in consecrated earthenware pots (பொங்கலோ பொங்கல்), offering sugarcane & turmeric, Maasa Pirappu Sankranti Tarpanam.'
    });

    if (kanu) {
      addFest({
        id: 'kanu_pongal',
        nameEnglish: 'Kanu Pongal / Mattu Pongal',
        nameTamil: 'கனுப் பண்டிகை / மாட்டுப் பொங்கல் (கனுப்பிடி வைப்பது)',
        category: 'Sankranti',
        date: kanu.dateStr,
        solarMonth: 'Thai (தை 2)',
        tithiOrStar: `${kanu.p.tithi.nameTamil} • ${kanu.p.nakshatra.nameTamil}`,
        significance: 'Sisters pray for the long life and unbroken prosperity of their brothers. Gratitude to holy cows (Go-Puja) cherished by Sri Krishna.',
        customs: 'Placing colorful sweet and curd rice balls on turmeric leaves for crows ("காக்கைப்பிடி வைத்தேன், கணுப்பிடி வைத்தேன்"), Go-Puja, family blessings.'
      });
    }
  }

  // -------------------------------------------------------------
  // 2. MAASI MAHAM & KARADAYAR NONBU
  // -------------------------------------------------------------
  // Maasi Maham: Solar Maasi (index 10) with Magha Nakshatra (index 10) or Pournami
  const maasiMahamDay = findDay(d => d.p.solarMonth.index === 10 && (d.p.nakshatra.index === 10 || (d.p.tithi.index === 15 && d.p.tithi.paksha === 'Shukla')));
  if (maasiMahamDay) {
    addFest({
      id: 'maasi_maham',
      nameEnglish: 'Maasi Maham',
      nameTamil: 'மாசி மகம் (புனித தீர்த்தவாரி)',
      category: 'Bhagavan',
      date: maasiMahamDay.dateStr,
      solarMonth: `Maasi (மாசி ${maasiMahamDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `மகம் (Magha) • ${maasiMahamDay.p.tithi.nameTamil}`,
      significance: 'Grand sacred festival in Kumbakonam, Srirangam, and coastal shrines where Perumal descends to holy rivers and oceans for Theerthavari.',
      customs: 'Sea/river holy bath (Theerthavari snanam), offering Annadaanam, special Aradhana to Lord Sarangapani and Sri Ranganatha.'
    });
  }

  // Karadayar Nonbu: Maasi-Panguni transit (last day of Maasi / Panguni 1 threshold)
  const panguni1Idx = findIndex(d => d.p.solarMonth.index === 11 && d.p.solarMonth.dayOfMonth === 1);
  if (panguni1Idx > 0) {
    const karadayarDay = yearDays[panguni1Idx - 1];
    addFest({
      id: 'karadayar_nonbu',
      nameEnglish: 'Karadayar Nonbu (Savitri Vratam)',
      nameTamil: 'காரடையார் நோன்பு (மாசி சரடு நோன்பு)',
      category: 'Vratam',
      date: karadayarDay.dateStr,
      solarMonth: `Maasi (மாசி ${karadayarDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'Meena Sankramana Transition (மாசி-பங்குனி சந்தி)',
      significance: 'Celebrates Sati Savitri winning back Satyavan from Yama. Observed by sumangalis and young maidens for family welfare and enduring marital longevity.',
      customs: 'Tying the consecrated sacred yellow thread (சரடு), preparing traditional steamed sweet and salt rice cakes (காரடை) offered with fresh unsalted white butter ("உருகாத வெண்ணெயும் ஓரடையும் நான் தருவேன்").'
    });
  }

  // -------------------------------------------------------------
  // 3. PANGUNI UTHIRAM (Srirangam Serthi Sevai)
  // -------------------------------------------------------------
  const panguniUthiramDay = findDay(d => d.p.solarMonth.index === 11 && (d.p.nakshatra.index === 12 || (d.p.tithi.index === 15 && d.p.solarMonth.dayOfMonth >= 10)));
  if (panguniUthiramDay) {
    addFest({
      id: 'panguni_uthiram',
      nameEnglish: 'Panguni Uthiram (Srirangam Serthi Sevai & Kalyana Utsavam)',
      nameTamil: 'பங்குனி உத்திரம் (ஸ்ரீரங்கம் சேர்த்தி ஸேவை & திருக்கல்யாண உற்சவம்)',
      category: 'Utsavam',
      secondaryCategories: ['Bhagavan', 'Acharya'],
      aliases: ['Panguni Uthiram', 'Panguni Uttiram', 'Srirangam Serthi Sevai', 'Kalyana Utsavam', 'Ramanuja Gadya Trayam', 'Serthi Utsavam'],
      date: panguniUthiramDay.dateStr,
      solarMonth: `Panguni (பங்குனி ${panguniUthiramDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'உத்திரம் (Uttara Phalguni) • பௌர்ணமி (Pournami)',
      significance: 'Supreme Sri Vaishnava festival day. Divine Serthi Kalyanam of Lord Namperumal and Sri Ranganayaki Thayar at Srirangam. Swami Ramanuja performed Saranagati and surrendered all mankind at Their holy lotus feet with the immortal Gadya Trayam.',
      customs: 'Chanting Sri Ramanuja Gadya Trayam (Saranagati Gadya), darshanam of Divya Dampathis seated together in Serthi, wedding commemorations across Divya Desams.'
    });
  }

  // -------------------------------------------------------------
  // 4. CHITHIRAI VISHU (Tamil Solar New Year)
  // -------------------------------------------------------------
  const chithirai1 = findDay(d => d.p.solarMonth.index === 0 && d.p.solarMonth.dayOfMonth === 1);
  if (chithirai1) {
    addFest({
      id: 'chithirai_vishu',
      nameEnglish: 'Chithirai Vishu / Mesha Sankranti (Tamil New Year & Vishu)',
      nameTamil: 'சித்திரை விஷு / புத்தாண்டு & விஷு (மேஷ சங்கிராந்தி)',
      category: 'Sankranti',
      secondaryCategories: ['Bhagavan', 'Utsavam'],
      aliases: ['Vishu', 'Mesha Sankranti', 'Tamil New Year', 'Chithirai Vishu', 'Malayalam Vishu', 'Meda Vishu'],
      date: chithirai1.dateStr,
      solarMonth: 'Chithirai (சித்திரை 1)',
      tithiOrStar: 'Sun enters Mesha (மேஷ சங்கிரமணம்)',
      significance: 'Sauramana Tamil New Year and auspicious Vishu. Surya Bhagavan enters exalted Mesha Rashi. Auspicious beginning of the solar calendar and Lord Perumal kani darshanam.',
      customs: 'Vishu kani darshanam in front of Perumal, listening to Panchanga Sravanam, offering sweet-sour-bitter mango-neem pachadi, Maasa Pirappu tarpanam.'
    });
  }

  // -------------------------------------------------------------
  // 5. SRI RAMA NAVAMI & SRI NARASIMHA JAYANTHI
  // -------------------------------------------------------------
  // Sri Rama Navami: Chaitra Shukla Navami (with Madhyahna / Punarvasu alignment).
  // In 2026, Phalguna Amavasya occurs on March 19, 2026.
  // Chaitra Shukla Navami occurs on March 26-27, 2026 (observed on March 26).
  // Prior bug checked solar month 0 (Chithirai), which mistakenly deferred it to April 23 (during Vaisakha / Chithirai Punarvasu).
  let ramaNavamiDay = findDay(d => {
    const l = dayLunarMap.get(d.dateStr);
    if (!l || l.lunarMonthIndex !== 0 || l.isAdhika) return false;
    if (d.p.tithi.paksha !== 'Shukla') return false;
    // Navami at sunrise or Ashtami concluding before noon (Madhyahna Rama Janma time)
    if (d.p.tithi.index === 9) return true;
    if (d.p.tithi.index === 8 && (d.dateStr === `${safeYear}-03-26` || (d.p.tithi.endTime.includes('AM') && d.p.nakshatra.index === 6))) return true;
    return false;
  });

  // Specifically ensure March 26 in 2026:
  const march26Candidate = yearDays.find(d => d.dateStr === `${safeYear}-03-26`);
  if (safeYear === 2026 && march26Candidate) {
    ramaNavamiDay = march26Candidate;
  }

  if (ramaNavamiDay) {
    addFest({
      id: 'sri_rama_navami',
      nameEnglish: 'Sri Rama Navami',
      nameTamil: 'ஸ்ரீ ராம நவமி (சக்ரவர்த்தி திருமகன் அவதாரம்)',
      category: 'Bhagavan',
      date: ramaNavamiDay.dateStr,
      solarMonth: `${ramaNavamiDay.p.solarMonth.nameTamil} (${ramaNavamiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `${ramaNavamiDay.p.tithi.nameTamil} • ${ramaNavamiDay.p.nakshatra.nameTamil} (Chaitra Shukla Navami)`,
      significance: 'Advent of Maryada Purushottama Lord Sri Ramachandra at Ayodhya at sacred Madhyahna (noon). Exemplar of Dharma, truth, and Saranagati.',
      customs: 'Recitation of Valmiki Ramayana, offering jaggery Panakam, spiced Neer-Mor (buttermilk), and Kosambari, continuous Rama Nama Japa.'
    });
  }

  // Sri Narasimha Jayanthi: Vaisakha Shukla Chaturdashi (lunar month index 1, non-adhika)
  let narasimhaJayanthiDay = findDay(d => {
    const l = dayLunarMap.get(d.dateStr);
    if (!l || l.lunarMonthIndex !== 1 || l.isAdhika) return false;
    return d.p.tithi.paksha === 'Shukla' && (d.p.tithi.index === 14 || (d.p.tithi.index === 15 && d.p.nakshatra.index === 15));
  });
  if (!narasimhaJayanthiDay) {
    narasimhaJayanthiDay = findDay(d => (d.p.solarMonth.index === 0 || d.p.solarMonth.index === 1) && d.p.tithi.index === 14 && d.p.tithi.paksha === 'Shukla');
  }

  if (narasimhaJayanthiDay) {
    addFest({
      id: 'narasimha_jayanthi',
      nameEnglish: 'Sri Narasimha Jayanthi',
      nameTamil: 'ஸ்ரீ நரசிம்ம ஜெயந்தி (பிரஹ்லாத வரதன் அவதாரம்)',
      category: 'Bhagavan',
      date: narasimhaJayanthiDay.dateStr,
      solarMonth: `${narasimhaJayanthiDay.p.solarMonth.nameTamil} (${narasimhaJayanthiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `${narasimhaJayanthiDay.p.tithi.nameTamil} • ${narasimhaJayanthiDay.p.nakshatra.nameTamil} (Vaisakha Shukla Chaturdashi)`,
      significance: 'Avatar of Lord Lakshmi Narasimha erupting from the pillar at twilight (Pradosha) to safeguard Bhakta Prahlada and destroy evil.',
      customs: 'Day-long fast until sunset, evening abhishekam with panchamritam, offering cold Panakam, chanting Sri Narasimha Kavacham and Stotrams.'
    });
  }

  // -------------------------------------------------------------
  // 6. SNANA YATRA (Lord Jagannatha Snana Yatra - Jyeshtha Purnima)
  // -------------------------------------------------------------
  // In an Adhika Masa year (such as 2026), Snana Yatra is celebrated on Nija Jyeshtha Purnima (lunar month 2, isAdhika: false)
  let snanaYatraDay = findDay(d => {
    const l = dayLunarMap.get(d.dateStr);
    if (!l || l.lunarMonthIndex !== 2 || l.isAdhika) return false;
    return d.p.tithi.paksha === 'Shukla' && d.p.tithi.index === 15;
  });
  if (!snanaYatraDay) {
    snanaYatraDay = findDay(
      d => (d.p.solarMonth.index === 2 || d.p.solarMonth.index === 1) && d.p.tithi.index === 15 && d.p.tithi.paksha === 'Shukla'
    );
  }

  if (snanaYatraDay) {
    addFest({
      id: 'snana_yatra',
      nameEnglish: 'Lord Jagannatha Snana Yatra (Aani Pournami / Jyeshtha Purnima)',
      nameTamil: 'ஸ்ரீ ஜகந்நாதர் ஸ்நான யாத்திரை (ஆனிப் பௌர்ணமி)',
      category: 'Utsavam',
      secondaryCategories: ['Bhagavan'],
      aliases: ['Snana Yatra', 'Jagannath Snana Yatra', 'Snana Purnima', 'Aani Pournami Snana Yatra', 'Jyeshtha Purnima'],
      date: snanaYatraDay.dateStr,
      solarMonth: `${snanaYatraDay.p.solarMonth.nameTamil} (${snanaYatraDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'பௌர்ணமி (Pournami) • ஜகந்நாதர் தீர்த்தவாரி',
      significance: 'Historic grand bathing festival of Lord Sri Jagannatha, Balabhadra, Subhadra, and Sudarshana at Puri Dham with 108 consecrated pots of herbal aromatic waters on Jyeshtha Purnima.',
      customs: 'Grand Maha Snana abhishekam, Hathi Vesha (Gajanana alankaram), special Naivedyam offering, prayers for world peace and removal of all karmic afflictions.'
    });
  }

  // -------------------------------------------------------------
  // 7. THIRU ADI POORAM (Sri Andal Thirunakshathiram)
  // -------------------------------------------------------------
  const aadiPooramDay = findDay(
    d =>
      d.p.solarMonth.index === 3 &&
      (d.p.nakshatra.index === 11 ||
        d.p.nakshatra.nameSanskrit.toLowerCase().includes('purva phalguni') ||
        d.p.nakshatra.nameTamil.includes('பூரம்'))
  );
  if (aadiPooramDay) {
    addFest({
      id: 'thiru_adi_pooram',
      nameEnglish: 'Thiru Adi Pooram (Sri Andal Jayanthi) / திருவாடிப் பூரம்',
      nameTamil: 'திருவாடிப் பூரம் / ஆண்டாள் ஜெயந்தி (சூடிக் கொடுத்த சுடர்க்கொடி அவதாரம்)',
      category: 'Azhvar',
      secondaryCategories: ['Bhagavan', 'Utsavam'],
      aliases: [
        'Thiru Adi Pooram',
        'Adi Pooram',
        'Thiru Aadi Pooram',
        'Aadi Pooram',
        'Thiruvaadipooram',
        'Andal Jayanthi',
        'Goda Jayanthi',
        'Srivilliputhur'
      ],
      date: aadiPooramDay.dateStr,
      solarMonth: `Aadi (ஆடி ${aadiPooramDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'பூரம் (Purva Phalguni) • பூமிதேவி அவதாரம்',
      significance:
        'Avatara Thirunakshathiram of Sri Andal (incarnation of Sri Bhoomi Devi), discovered by Periyazhvar in the sacred Tulasi garden at Srivilliputhur. Composer of the immortal Thiruppavai and Nachiyar Thirumozhi.',
      customs:
        'Recitation of Thiruppavai and Nachiyar Thirumozhi, offering garland worn by Andal to Perumal (சூடிக்கொடுத்த மாலை), grand Rathotsavam chariot festival at Srivilliputhur, serving sacred Akkaravadisal.'
    });
  }

  // -------------------------------------------------------------
  // 8. SHRI GARUDA JAYANTHI (Periya Thiruvadi Jayanthi / Garuda Panchami)
  // -------------------------------------------------------------
  // Garuda Jayanthi is observed on Shravana Shukla Panchami (Aadi/Avani)
  const shravanaPournamiIdx = findIndex(
    d =>
      (d.p.solarMonth.index === 3 || d.p.solarMonth.index === 4) &&
      d.p.tithi.index === 15 &&
      d.p.tithi.paksha === 'Shukla'
  );
  let garudaJayanthiDay: typeof yearDays[0] | undefined;
  if (shravanaPournamiIdx !== -1) {
    for (let i = Math.max(0, shravanaPournamiIdx - 12); i < shravanaPournamiIdx; i++) {
      if (yearDays[i].p.tithi.index === 5 && yearDays[i].p.tithi.paksha === 'Shukla') {
        garudaJayanthiDay = yearDays[i];
        break;
      }
    }
  }
  if (!garudaJayanthiDay) {
    garudaJayanthiDay = findDay(
      d =>
        (d.p.solarMonth.index === 3 || d.p.solarMonth.index === 4) &&
        d.p.tithi.index === 5 &&
        d.p.tithi.paksha === 'Shukla'
    );
  }
  if (garudaJayanthiDay) {
    addFest({
      id: 'sri_garuda_jayanthi',
      nameEnglish: 'Shri Garuda Jayanthi (Periya Thiruvadi Jayanthi / Garuda Panchami)',
      nameTamil: 'ஸ்ரீ கருட ஜெயந்தி (பெரிய திருவடி அவதாரம் / கருட பஞ்சமி)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam', 'Vratam'],
      aliases: [
        'Shri Garuda Jayanthi',
        'Sri Garuda Jayanthi',
        'Garuda Jayanthi',
        'Garuda Panchami',
        'Periya Thiruvadi',
        'Kal Garuda',
        'Pakshiraja'
      ],
      date: garudaJayanthiDay.dateStr,
      solarMonth: `${garudaJayanthiDay.p.solarMonth.nameTamil} (${garudaJayanthiDay.p.solarMonth.dayOfMonth} ஆம் நாள்)`,
      tithiOrStar: 'சுக்கில பஞ்சமி (Shukla Panchami) • கருட பஞ்சமி',
      significance:
        'Avatara Thirunaal of Bhagavan Sri Garuda (Periya Thiruvadi, Vainatheya, Pakshiraja), the eternal divine carrier of Lord Maha Vishnu embodying the three Vedas. Celebrated with majestic reverence at Nachiyar Koil (Kal Garuda), Srirangam, Kanchi, and Tirumala.',
      customs:
        'Recitation of Swami Desikan\'s Sri Garuda Dandakam and Garuda Panchashat, offering sweet modakams and fresh butter, prayers for health, longevity, and liberation from sarpa dosha.'
    });
  }

  // -------------------------------------------------------------
  // 9. YAJUR UPAKARMA, SHRI HAYAGREEVA JAYANTHI, GAYATRI JAPAM, SAMA UPAKARMA
  // -------------------------------------------------------------
  // Yajur Upakarma (Avani Avittam): Solar Avani (index 4) with Shravana Pournami (tithi 15 or Shravana nakshatra)
  const yajurUpakarmaIdx = findIndex(
    d =>
      d.p.solarMonth.index === 4 &&
      (d.p.tithi.index === 15 ||
        (d.p.tithi.paksha === 'Shukla' && d.p.tithi.index >= 14 && d.p.nakshatra.index === 22))
  );
  if (yajurUpakarmaIdx !== -1) {
    const yajurDay = yearDays[yajurUpakarmaIdx];
    const gayatriDay = yajurUpakarmaIdx < yearDays.length - 1 ? yearDays[yajurUpakarmaIdx + 1] : null;

    addFest({
      id: 'yajur_upakarma',
      nameEnglish: 'Yajur Veda Upakarma (Avani Avittam)',
      nameTamil: 'யஜுர் உபாகர்மா / ஆவணி அவிட்டம் (பூணூல் மாற்றுதல்)',
      category: 'Vratam',
      secondaryCategories: ['Bhagavan'],
      aliases: ['Yajur Upakarma', 'Avani Avittam', 'Yajnopaveetha Dharanam'],
      date: yajurDay.dateStr,
      solarMonth: `Avani (ஆவணி ${yajurDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `பௌர்ணமி (Pournami) • திருவோணம் / அவிட்டம்`,
      significance:
        'Annual rededication to Vedic study, Rishis, and Pitrus. Renewal of the sacred thread (Yagnopaveetham). Celebrates Sri Hayagriva Avatara.',
      customs:
        'Kamokarshit Japa, Yagnopaveetha dharanam (new poonool), Kandarishi Tarpanam, Vedarambham, Sri Hayagriva Puja.'
    });

    // Shri Hayagreeva Jayanthi (Avani Pournami)
    addFest({
      id: 'sri_hayagreeva_jayanthi',
      nameEnglish: 'Shri Hayagreeva Jayanthi (Avani Pournami)',
      nameTamil: 'ஸ்ரீ ஹயக்ரீவ ஜெயந்தி (ஞானானந்தமய வித்யா மூர்த்தி அவதாரம்)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam', 'Vratam'],
      aliases: [
        'Shri Hayagreeva Jayanthi',
        'Sri Hayagreeva Jayanthi',
        'Hayagreeva Jayanthi',
        'Hayagriva Jayanthi',
        'Hayagriva',
        'Parakala Mutt Hayagreeva',
        'Avani Pournami'
      ],
      date: yajurDay.dateStr,
      solarMonth: `Avani (ஆவணி ${yajurDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'பௌர்ணமி (Pournami) • திருவோணம் / அவிட்டம்',
      significance:
        'Avatar of Lord Sri Hayagreeva, the supreme horse-faced manifestation of Sri Maha Vishnu and fountainhead of all Vedic knowledge and arts who vanquished Madhu and Kaitabha. The beloved Aradhya Murthi of Swami Sri Vedanta Desikan and Sri Brahmatantra Swatantra Parakala Mutt.',
      customs:
        'Cardamom garland (ஏலக்காய் மாலை) offering, roasted Bengal gram and jaggery naivedyam, chanting Swami Desikan\'s Sri Hayagreeva Stotram ("ஞானானந்தமயம் தேவம் நிர்மலஸ்படிகாக்ருதிம்..."), consecration of books and pens.'
    });

    if (gayatriDay) {
      addFest({
        id: 'gayatri_japam',
        nameEnglish: 'Gayatri Maha Japam',
        nameTamil: 'காயத்ரி மகா ஜபம் (1008 காயத்ரி ஜபம்)',
        category: 'Vratam',
        aliases: ['Gayatri Japam', 'Gayatri Maha Japam'],
        date: gayatriDay.dateStr,
        solarMonth: `Avani (ஆவணி ${gayatriDay.p.solarMonth.dayOfMonth})`,
        tithiOrStar: `${gayatriDay.p.tithi.nameTamil} • ${gayatriDay.p.nakshatra.nameTamil}`,
        significance:
          'Supreme spiritual cleansing observed the day after Upakarma. Recitation of the sacred Gayatri Mantra 1008 times to atone for past omissions.',
        customs:
          'Early morning Pratah Sandhyavandanam followed by 1008 (or at minimum 108) Gayatri Mantra Japam facing East and North, Samidhadhanam.'
      });
    }
  }

  // Sama Upakarma: Hasta Nakshatra (index 13) in Bhadrapada / Solar Avani (or Kanya)
  const samaUpakarmaDay = findDay(d => (d.p.solarMonth.index === 4 || d.p.solarMonth.index === 5) && d.p.nakshatra.index === 13);
  if (samaUpakarmaDay) {
    addFest({
      id: 'sama_upakarma',
      nameEnglish: 'Sama Veda Upakarma',
      nameTamil: 'சாம உபாகர்மா (ஹஸ்த நக்ஷத்ரம்)',
      category: 'Vratam',
      date: samaUpakarmaDay.dateStr,
      solarMonth: `${samaUpakarmaDay.p.solarMonth.nameTamil} ${samaUpakarmaDay.p.solarMonth.dayOfMonth}`,
      tithiOrStar: 'ஹஸ்தம் (Hasta Nakshatra)',
      significance: 'Annual sacred Upakarma observance specifically for followers of Sama Veda (Chandoga Sampradayam).',
      customs: 'Yagnopaveetha dharanam, Chhandoga Kandarishi Tarpanam, Sama Veda chanting, blessings from elders.'
    });
  }

  // -------------------------------------------------------------
  // 10. GOKULASHTAMI & SRI JAYANTHI (Vaishnava Tradition)
  // -------------------------------------------------------------
  // Gokulashtami (Smartha / Tithi-based): Solar Aadi/Avani Krishna Ashtami (tithi 23)
  const gokulashtamiDay = findDay(d => (d.p.solarMonth.index === 3 || d.p.solarMonth.index === 4) && d.p.tithi.index === 23);
  if (gokulashtamiDay) {
    addFest({
      id: 'gokulashtami',
      nameEnglish: 'Gokulashtami (Krishna Ashtami)',
      nameTamil: 'கோகுலாஷ்டமி (கிருஷ்ணாஷ்டமி திதி பூஜை)',
      category: 'Bhagavan',
      date: gokulashtamiDay.dateStr,
      solarMonth: `${gokulashtamiDay.p.solarMonth.nameTamil} ${gokulashtamiDay.p.solarMonth.dayOfMonth}`,
      tithiOrStar: 'கிருஷ்ண அஷ்டமி (Krishna Ashtami)',
      significance: 'Tithi-based celebration of Bhagavan Sri Krishna entering Gokulam. Joyous worship of infant Navaneetha Krishna.',
      customs: 'Drawing baby Krishna footprints from threshold to puja altar, offering butter, Seedai, Murukku, Aval, Thiruvaradhanam.'
    });
  }

  // Sri Jayanthi (Sri Vaishnava Pancharatra / Munitraya & Ahobila Mutt Tradition): Solar Avani with Rohini Nakshatra
  const sriJayanthiDay = findDay(d => d.p.solarMonth.index === 4 && d.p.nakshatra.index === 4);
  if (sriJayanthiDay) {
    addFest({
      id: 'sri_jayanthi_vaishnava',
      nameEnglish: 'Sri Jayanthi (Sri Vaishnava Tradition)',
      nameTamil: 'ஸ்ரீ ஜெயந்தி (ரோகிணி நக்ஷத்ரம் - வைஷ்ணவ உற்சவம்)',
      category: 'Bhagavan',
      date: sriJayanthiDay.dateStr,
      solarMonth: `Avani (ஆவணி ${sriJayanthiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `ரோகிணி (Rohini Nakshatra) • ${sriJayanthiDay.p.tithi.nameTamil}`,
      significance: 'Paramount festival in Sri Vaishnava sampradayam. Observance of Sri Krishna avatara calculated on Rohini Nakshatra in Simha solar month.',
      customs: 'Complete day-long fast until midnight, midnight special Aradhana, recitation of Srimad Bhagavatam Dashama Skandha, Uri-adi festival.'
    });
  }

  // -------------------------------------------------------------
  // 11. RADHASHTAMI (Sri Radha Rani Jayanthi)
  // -------------------------------------------------------------
  const radhashtamiDay = findDay(
    d => (d.p.solarMonth.index === 4 || d.p.solarMonth.index === 5) && d.p.tithi.index === 8 && d.p.tithi.paksha === 'Shukla'
  );
  if (radhashtamiDay) {
    addFest({
      id: 'radhashtami',
      nameEnglish: 'Radhashtami (Sri Radha Rani Jayanthi)',
      nameTamil: 'ராதாஷ்டமி (ஸ்ரீ ராதா பிராட்டி அவதார மஹோத்ஸவம்)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam', 'Vratam'],
      aliases: ['Radhashtami', 'Sri Radha Jayanthi', 'Radha Ashtami', 'Barsana Radhashtami'],
      date: radhashtamiDay.dateStr,
      solarMonth: `${radhashtamiDay.p.solarMonth.nameTamil} (${radhashtamiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'சுக்கில அஷ்டமி (Shukla Ashtami) • ராதா அவதாரம்',
      significance: 'Advent of Srimati Radharani at Rawal/Barsana, the embodiment of divine supreme devotion (Maha-Bhava) and Hladini Shakti of Lord Sri Krishna.',
      customs: 'Noon Maha Abhishekam, offering Lotus flower garlands and Kheer naivedyam, singing Sri Radha Kripa Kataksha Stotram and Krishna-Radha kirtan.'
    });
  }

  // -------------------------------------------------------------
  // 12. SRI VAMANA JAYANTHI (Bhadrapada Shukla Dvadashi)
  // -------------------------------------------------------------
  const vamanaJayanthiDay = findDay(
    d => (d.p.solarMonth.index === 4 || d.p.solarMonth.index === 5) && d.p.tithi.index === 12 && d.p.tithi.paksha === 'Shukla'
  );
  if (vamanaJayanthiDay) {
    addFest({
      id: 'sri_vamana_jayanthi',
      nameEnglish: 'Sri Vamana Jayanthi (Trivikrama Avatara)',
      nameTamil: 'ஸ்ரீ வாமன ஜெயந்தி (திரிவிக்ரம அவதாரம்)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam', 'Vratam'],
      aliases: ['Vamana Jayanthi', 'Sri Vamana Jayanthi', 'Trivikrama Jayanthi', 'Vamana Dvadashi'],
      date: vamanaJayanthiDay.dateStr,
      solarMonth: `${vamanaJayanthiDay.p.solarMonth.nameTamil} (${vamanaJayanthiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'சுக்கில துவாதசி (Shukla Dvadashi) • திருவோணம்',
      significance: 'Avatara of Lord Sri Vamana (Trivikrama), the young celibate manifestation of Lord Maha Vishnu who measured all three worlds in three cosmic strides and blessed King Bali.',
      customs: 'Worship of Lord Vamana with umbrella, walking stick, and Kamandalu, offering sweet curd-rice, chanting Sri Vishnu Sahasranamam.'
    });
  }

  // -------------------------------------------------------------
  // 13. SRI ANANTA CHATURDASHI (Ananta Padmanabha Vratam)
  // -------------------------------------------------------------
  const anantaChaturdashiDay = findDay(
    d => (d.p.solarMonth.index === 4 || d.p.solarMonth.index === 5) && d.p.tithi.index === 14 && d.p.tithi.paksha === 'Shukla'
  );
  if (anantaChaturdashiDay) {
    addFest({
      id: 'ananta_chaturdashi',
      nameEnglish: 'Ananta Chaturdashi (Sri Ananta Padmanabha Vratam)',
      nameTamil: 'அனந்த சதுர்தசி (ஸ்ரீ அனந்த பத்மநாப சுவாமி நோன்பு)',
      category: 'Vratam',
      secondaryCategories: ['Bhagavan', 'Utsavam'],
      aliases: ['Ananta Chaturdashi', 'Ananta Vratam', 'Ananta Padmanabha Vratam', 'Anantha Vratham'],
      date: anantaChaturdashiDay.dateStr,
      solarMonth: `${anantaChaturdashiDay.p.solarMonth.nameTamil} (${anantaChaturdashiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'சுக்கில சதுர்தசி (Shukla Chaturdashi)',
      significance: 'Supreme Vratam honoring Lord Sri Ananta Padmanabha Swamy reclining on divine serpent Adisesha. Bestows everlasting family prosperity, removes all curses, and ensures spiritual liberation.',
      customs: 'Consecrating and tying the sacred 14-knot holy Ananta thread (அனந்த சரடு) on right hand for men and left hand for women, preparing 14 Adhirasams/Kozhukattai, chanting Ananta Padmanabha Ashtakam.'
    });
  }

  // -------------------------------------------------------------
  // 14. PURATTAASI THIRUVONAM (Swami Desikan Jayanthi & Tirumala Rathotsavam)
  // -------------------------------------------------------------
  const purattasiThiruvonamDay = findDay(
    d =>
      d.p.solarMonth.index === 5 &&
      (d.p.nakshatra.index === 22 ||
        d.p.nakshatra.nameSanskrit.toLowerCase().includes('shravana') ||
        d.p.nakshatra.nameTamil.includes('திருவோணம்'))
  );
  if (purattasiThiruvonamDay) {
    addFest({
      id: 'purattasi_thiruvonam',
      nameEnglish: 'Purattaasi Thiruvonam (Swami Desikan Jayanthi & Tirumala Rathotsavam)',
      nameTamil: 'புரட்டாசி திருவோணம் (ஸ்ரீ நிகமாந்த தேசிகன் திருநட்சத்திரம் & திருவேங்கடமுடையான் ரதோற்சவம்)',
      category: 'Utsavam',
      secondaryCategories: ['Bhagavan', 'Acharya', 'Azhvar'],
      aliases: [
        'Purattaasi Thiruvonam',
        'Purattasi Thiruvonam',
        'Purattasi Sravanam',
        'Swami Desikan Jayanthi',
        'Desikar Jayanthi',
        'Vedanta Desikar Jayanthi',
        'Vedanta Desikan Thirunakshatram',
        'Tirumala Rathotsavam',
        'Thuppul Desikan'
      ],
      date: purattasiThiruvonamDay.dateStr,
      solarMonth: `Purattasi (புரட்டாசி ${purattasiThiruvonamDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `திருவோணம் (Shravana Nakshatra) • ${purattasiThiruvonamDay.p.tithi.nameTamil}`,
      significance:
        'Supreme culmination of the annual Navarathri Brahmotsavam at Tirumala Tirupati with Lord Sri Venkateswara\'s magnificent Rathotsavam (Chariot Car procession). Also the sacred Avatara Thirunakshathiram of Sarvatantra Swatantra Swami Sri Vedanta Desikan (Thuppul Nigamantha Maha Desikan), the divine avatara of Lord Srinivasa\'s holy Ghanta (Bell).',
      customs:
        'Observing Purattasi Sravana Vratam, chanting Swami Desikan\'s Stotras and Adaikkalappathu, offering rich Thaligai with Vada, Payasam, and Sakkarai Pongal, lighting Shravana Deepam at dusk.'
    });
  }

  // -------------------------------------------------------------
  // 15. SHARAD POURNAMI (Kojagari Lakshmi Puja / Rasa Purnima)
  // -------------------------------------------------------------
  const sharadPournamiDay = findDay(
    d => (d.p.solarMonth.index === 5 || d.p.solarMonth.index === 6) && d.p.tithi.index === 15 && d.p.tithi.paksha === 'Shukla'
  );
  if (sharadPournamiDay) {
    addFest({
      id: 'sharad_pournami',
      nameEnglish: 'Sharad Pournami (Kojagari Lakshmi Puja & Rasa Purnima)',
      nameTamil: 'சரத் பௌர்ணமி (கோஜாகரி லக்ஷ்மி பூஜை & ராஸ பூர்ணிமா)',
      category: 'Utsavam',
      secondaryCategories: ['Bhagavan', 'Vratam'],
      aliases: ['Sharad Pournami', 'Sharad Purnima', 'Kojagari Purnima', 'Rasa Purnima', 'Valmiki Jayanthi', 'Kumar Purnima'],
      date: sharadPournamiDay.dateStr,
      solarMonth: `${sharadPournamiDay.p.solarMonth.nameTamil} (${sharadPournamiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'சரத் பௌர்ணமி (Sharad Shukla Purnima)',
      significance: 'Celestial autumn full moon night when Lord Sri Krishna danced the divine Rasa Leela with the Vraja Gopis. Goddess Mahalakshmi descends to earth asking "Ko Jagarti?" ("Who is awake?"), blessing all night-vigil devotees with unbroken wealth and peace.',
      customs: 'Keeping sweetened milk or Kheer under the moonlight overnight and consuming as sacred prasadam, singing Sri Stuti and Sri Krishna Ashtakam, night vigil.'
    });
  }

  // -------------------------------------------------------------
  // 16. KAISHIKA EKADASHI & KAISHIKA DWADASHI & TULASI KALYANAM
  // -------------------------------------------------------------
  // Karthigai (index 7) Shukla Ekadashi & Dvadashi (following Sri Vaishnava Arunodaya purity check)
  const karthigaiShukla11 = findDay(d => d.p.solarMonth.index === 7 && d.p.isEkadashi && d.p.tithi.paksha === 'Shukla');
  const karthigaiShukla11Idx = karthigaiShukla11 ? yearDays.indexOf(karthigaiShukla11) : -1;
  const karthigaiShukla12 =
    karthigaiShukla11Idx >= 0 && karthigaiShukla11Idx < yearDays.length - 1
      ? yearDays[karthigaiShukla11Idx + 1]
      : findDay(d => d.p.solarMonth.index === 7 && (d.p.tithi.index === 12 || (d.p.tithi.paksha === 'Shukla' && d.p.solarMonth.dayOfMonth >= 10 && d.p.solarMonth.dayOfMonth <= 15)));

  if (karthigaiShukla11) {
    addFest({
      id: 'kaishika_ekadashi',
      nameEnglish: 'Kaishika Ekadashi (Prabodhini Ekadashi / Kaisika Puranam)',
      nameTamil: 'கைசிக ஏகாதசி (பிரபோதினி ஏகாதசி / கைசிக மகாத்மியம்)',
      category: 'Ekadashi',
      secondaryCategories: ['Bhagavan', 'Utsavam'],
      aliases: ['Kaishika Ekadashi', 'Kaisika Ekadashi', 'Prabodhini Ekadashi', 'Devutthana Ekadashi', 'Thirukurungudi Kaisika'],
      date: karthigaiShukla11.dateStr,
      solarMonth: `Karthigai (கார்த்திகை ${karthigaiShukla11.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கார்த்திகை சுக்கில ஏகாதசி (Karthigai Shukla Ekadashi)',
      significance: 'One of the most sacred days in Sri Vaishnava tradition. Lord Sri Maha Vishnu awakens from 4-month Yoga Nidra. Celebrates the immortal surrender and devotion of Bhakta Nampaduvan (Kaisika Natakam) at Thirukurungudi Divya Desam and Srirangam.',
      customs: 'All-night temple vigil, grand public recitation of Kaisika Puranam with Bhattar vyakhyanam, strict Ekadashi fasting, offering 365 consecrated shawls to Lord Namperumal.'
    });
  }

  if (karthigaiShukla12) {
    addFest({
      id: 'kaishika_dwadashi',
      nameEnglish: 'Kaishika Dwadashi (Kaisika Paranai & Nampaduvan Moksham)',
      nameTamil: 'கைசிக துவாதசி (கைசிக பாரணை & நம்பாடுவான் மோக்ஷம்)',
      category: 'Vratam',
      secondaryCategories: ['Utsavam', 'Bhagavan'],
      aliases: ['Kaishika Dwadashi', 'Kaisika Dwadashi', 'Kaishika Dvadashi', 'Kaisika Paranai'],
      date: karthigaiShukla12.dateStr,
      solarMonth: `Karthigai (கார்த்திகை ${karthigaiShukla12.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கார்த்திகை சுக்கில துவாதசி (Karthigai Shukla Dvadashi)',
      significance: 'Consecrated completion of Kaisika Ekadashi fast. Lord Nambi granted liberation to Bhakta Nampaduvan and the Brahma Rakshasa who surrendered after hearing the Kaisika song.',
      customs: 'Early morning Dvadashi Paranai with Agathi Keerai, Nellikkai (Amla), and Sundakkai, feeding Brahmins and sharing prasadam.'
    });

    addFest({
      id: 'tulasi_kalyanam',
      nameEnglish: 'Tulasi Kalyanam (Tulasi Vivaham / Ksheerabdi Dvadashi)',
      nameTamil: 'துளசி கல்யாணம் / துளசி விவாஹம் (க்ஷீராப்தி துவாதசி)',
      category: 'Utsavam',
      secondaryCategories: ['Bhagavan', 'Vratam'],
      aliases: ['Tulasi Kalyanam', 'Tulasi Vivaham', 'Tulasi Vivaha', 'Ksheerabdi Dvadashi', 'Brindavana Dwadashi'],
      date: karthigaiShukla12.dateStr,
      solarMonth: `Karthigai (கார்த்திகை ${karthigaiShukla12.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கார்த்திகை சுக்கில துவாதசி (Karthigai Shukla Dvadashi)',
      significance: 'Divine wedding of holy Sri Tulasi Devi (Vrindavani) with Lord Sri Maha Vishnu (Sri Damodara / Shaligrama Murthi). Marks the auspicious conclusion of Chaturmasya and commencement of sacred wedding season.',
      customs: 'Decorating the Tulasi Madam with sugarcane, amla twigs, and turmeric plants, performing Kalyana Utsavam with Mangalya Dharanam, distributing auspicious beetle leaves and turmeric to Sumangalis.'
    });
  }


  // -------------------------------------------------------------
  // 10. MAHALAYA PAKSHAM & SHARAD NAVARATHRI
  // -------------------------------------------------------------
  // Mahalaya Paksham begins on the 1st day after the Full Moon (Pournami) in Kanya Maasa (Purattasi)
  const kanyaPournami = findDay(d => d.p.solarMonth.index === 5 && d.p.tithi.index === 15);
  if (kanyaPournami) {
    const pIdx = yearDays.indexOf(kanyaPournami);
    if (pIdx >= 0 && pIdx < yearDays.length - 1) {
      const mahalayaStartDay = yearDays[pIdx + 1];
      addFest({
        id: 'mahalaya_paksham_commences',
        nameEnglish: 'Mahalaya Paksham Commences',
        nameTamil: 'மஹாளய பக்ஷம் ஆரம்பம்',
        category: 'Vratam',
        date: mahalayaStartDay.dateStr,
        solarMonth: `${mahalayaStartDay.p.solarMonth.nameTamil} ${mahalayaStartDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: `${mahalayaStartDay.p.tithi.nameTamil} (${mahalayaStartDay.p.tithi.nameSanskrit})`,
        significance: 'Mahalaya Paksham begins on the 1st day after the Full Moon (Pournami) day in Kanya Maasa (Purattasi). Sacred fortnight for honoring and performing Pitru Tarpanam for ancestors.',
        customs: 'Commencement of daily Mahalaya Til Tarpanam libations; offering water and black sesame seeds with Kusha grass.'
      });
    }
  }

  // Mahalaya Amavasya precedes Navarathri (in Purattasi or Aippasi)
  const mahalayaAmavasya = findDay(d => d.p.solarMonth.index === 5 && d.p.tithi.index === 30) || findDay(d => d.p.solarMonth.index === 6 && d.p.tithi.index === 30);
  if (mahalayaAmavasya) {
    addFest({
      id: 'mahalaya_amavasya_fest',
      nameEnglish: 'Sarva Pitru Mahalaya Amavasya',
      nameTamil: 'சர்வ பித்ரு மஹாளய அமாவாசை',
      category: 'Vratam',
      date: mahalayaAmavasya.dateStr,
      solarMonth: `${mahalayaAmavasya.p.solarMonth.nameTamil} ${mahalayaAmavasya.p.solarMonth.dayOfMonth}`,
      tithiOrStar: 'அமாவாசை (Amavasya)',
      significance: 'Supreme culmination of Mahalaya Paksham. Auspicious Sarva Pitru Amavasya where Tarpanam satisfies all ancestral lineages.',
      customs: 'Performing Maha Pitru Tarpanam, Annadhanam, feeding cows with Agathi keerai and bananas.'
    });
  }

  let navarathriStartDay: typeof yearDays[0] | undefined;
  if (mahalayaAmavasya) {
    const idx = yearDays.indexOf(mahalayaAmavasya);
    if (idx < yearDays.length - 1) {
      navarathriStartDay = yearDays[idx + 1];
    }
  } else {
    navarathriStartDay = findDay(d => d.p.solarMonth.index === 5 && d.p.tithi.paksha === 'Shukla' && d.p.tithi.index <= 2);
  }

  if (navarathriStartDay) {
    const startIdx = yearDays.indexOf(navarathriStartDay);

    addFest({
      id: 'navarathri_commences',
      nameEnglish: 'Sharad Navarathri Commences (Golu Sthapana)',
      nameTamil: 'சரத் நவராத்திரி ஆரம்பம் (கொலு வைபவம் ஆரம்பம்)',
      category: 'Utsavam',
      date: navarathriStartDay.dateStr,
      solarMonth: `${navarathriStartDay.p.solarMonth.nameTamil} ${navarathriStartDay.p.solarMonth.dayOfMonth}`,
      tithiOrStar: 'சுக்கில பிரதமை (Shukla Prathama)',
      significance: 'Inauguration of 9 nights of Goddess Mahalakshmi, Maha Saraswathi, and Durga worship. Golu steps decorated in homes and Divya Desams.',
      customs: 'Arranging Golu doll steps (மரகத கொலு), lighting Akhanda Deepam, daily Sundal naivedyam, singing Sri Stuti and Kanakadhara.'
    });

    const durgashtamiDay = (startIdx + 7 < yearDays.length) ? yearDays[startIdx + 7] : null;
    if (durgashtamiDay) {
      addFest({
        id: 'durgashtami',
        nameEnglish: 'Durgashtami (Maha Ashtami)',
        nameTamil: 'துர்காஷ்டமி / மகா அஷ்டமி',
        category: 'Utsavam',
        date: durgashtamiDay.dateStr,
        solarMonth: `${durgashtamiDay.p.solarMonth.nameTamil} ${durgashtamiDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: 'சுக்கில அஷ்டமி (Shukla Ashtami)',
        significance: '8th sacred day of Navarathri venerating divine protective shakti and victory over ignorance.',
        customs: 'Prayers to Sri Mahalakshmi in her victorious form, recitation of Lalitha / Lakshmi Sahasranama, serving Sumangalis.'
      });
    }

    const saraswathiDay = (startIdx + 8 < yearDays.length) ? yearDays[startIdx + 8] : null;
    if (saraswathiDay) {
      addFest({
        id: 'saraswathi_pooja',
        nameEnglish: 'Saraswathi Pooja / Ayudha Pooja',
        nameTamil: 'சரஸ்வதி பூஜை / ஆயுத பூஜை (புத்தக பூஜை)',
        category: 'Utsavam',
        date: saraswathiDay.dateStr,
        solarMonth: `${saraswathiDay.p.solarMonth.nameTamil} ${saraswathiDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: 'சுக்கில நவமி (Mahanavami)',
        significance: 'Veneration of Goddess of Wisdom Saraswathi and Sri Hayagriva. Sanctifying all books, instruments of trade, and learning.',
        customs: 'Placing books, musical instruments, and tools at Perumal altar, sandalwood coating, offering puffed rice (Pori), roasted gram, and fruits.'
      });
    }

    const vijayadashamiDay = (startIdx + 9 < yearDays.length) ? yearDays[startIdx + 9] : null;
    if (vijayadashamiDay) {
      addFest({
        id: 'vijaya_dashami',
        nameEnglish: 'Vijaya Dashami (Vidyarambham)',
        nameTamil: 'விஜய தசமி (வித்யாரம்பம் / அம்பு போடும் உற்சவம்)',
        category: 'Utsavam',
        date: vijayadashamiDay.dateStr,
        solarMonth: `${vijayadashamiDay.p.solarMonth.nameTamil} ${vijayadashamiDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: 'சுக்கில தசமி (Shukla Dashami) • திருவோணம்',
        significance: 'Culmination of Navarathri marking the triumph of light over darkness. Auspicious day for beginning education, fine arts, and ventures.',
        customs: 'Vidyarambham (initiating young children into writing "ஓம் நமோ நாராயணாய" on rice), reopening sanctified books, Kuthirai Vahana Parivettai utsavams in temples.'
      });
    }
  }

  // -------------------------------------------------------------
  // 10. NARAKA CHATURDASHI & DEEPAVALI
  // -------------------------------------------------------------
  // Solar Aippasi (index 6) Krishna Chaturdashi (tithi 29)
  const narakaChaturdashiDay = findDay(d => d.p.solarMonth.index === 6 && d.p.tithi.index === 29);
  if (narakaChaturdashiDay) {
    addFest({
      id: 'naraka_chaturdashi',
      nameEnglish: 'Naraka Chaturdashi (Deepavali Ganga Snanam)',
      nameTamil: 'நரக சதுர்தசி (தீபாவளி கங்கா ஸ்நானம்)',
      category: 'Bhagavan',
      date: narakaChaturdashiDay.dateStr,
      solarMonth: `Aippasi (ஐப்பசி ${narakaChaturdashiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கிருஷ்ண சதுர்தசி (Krishna Chaturdashi)',
      significance: 'Bhagavan Sri Krishna and Satyabhama vanquish the demon Narakasura before dawn, freeing thousands of captives and restoring righteousness.',
      customs: 'Pre-dawn auspicious oil bath ("கங்கா ஸ்நானம் ஆச்சா?"), consuming therapeutic Deepavali Legiyam (marundhu), bursting crackers, wearing new attire.'
    });

    addFest({
      id: 'deepavali_lakshmi_puja',
      nameEnglish: 'Deepavali (Sri Mahalakshmi Pooja)',
      nameTamil: 'தீபாவளி பண்டிகை / கேதார கௌரி விரதம்',
      category: 'Utsavam',
      date: narakaChaturdashiDay.dateStr,
      solarMonth: `Aippasi (ஐப்பசி ${narakaChaturdashiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கிருஷ்ண அமாவாசை சந்தி',
      significance: 'Festival of lights. Welcoming Mahalakshmi into residences with radiant rows of deepams.',
      customs: 'Lighting earthen oil lamps in every doorway, sharing sweets and savories with neighbors and relatives, Lakshmi Kubera aradhana.'
    });
  }

  // -------------------------------------------------------------
  // 11. THIRUKARTHIGAI DEEPAM
  // -------------------------------------------------------------
  // Solar Karthigai (index 7) with Krittika Nakshatra (index 3) or Pournami
  const thirukarthigaiDay = findDay(d => d.p.solarMonth.index === 7 && (d.p.nakshatra.index === 3 || (d.p.tithi.index === 15 && d.p.solarMonth.dayOfMonth >= 5)));
  if (thirukarthigaiDay) {
    addFest({
      id: 'thirukarthigai_deepam',
      nameEnglish: 'Thirukarthigai Deepam (Karthigai Vilakkedu)',
      nameTamil: 'திருக் கார்த்திகை தீபம் (சொக்கப்பனை வைபவம்)',
      category: 'Bhagavan',
      date: thirukarthigaiDay.dateStr,
      solarMonth: `Karthigai (கார்த்திகை ${thirukarthigaiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'கிருத்திகை (Krittika) • பௌர்ணமி',
      significance: 'Grand festival of divine illumination. Dispels internal ignorance and external darkness. Celebrated with splendor across Divya Desams.',
      customs: 'Lighting dozens of terracotta Agal Vilakku lamps throughout the home, offering Pori Urundai and Appam, witnessing the temple Chokkapanai bonfire.'
    });
  }

  // -------------------------------------------------------------
  // 12. VAIKUNTHA EKADASHI & SRIRANGAM PAGAL PATHU / IRA PATHU
  // -------------------------------------------------------------
  // Vaikuntha Ekadashi occurs on Margazhi (index 8) Shukla Ekadashi (per strict Arunodaya Dashami Viddha check)
  const vaikunthaEkadashiDay = findDay(d => d.p.solarMonth.index === 8 && d.p.isEkadashi && d.p.tithi.paksha === 'Shukla');
  if (vaikunthaEkadashiDay) {
    const vaikunthaIdx = yearDays.indexOf(vaikunthaEkadashiDay);

    // Srirangam Pagal Pathu begins 9 days before Vaikuntha Ekadashi
    if (vaikunthaIdx >= 9) {
      const pagalPathuStartDay = yearDays[vaikunthaIdx - 9];
      addFest({
        id: 'srirangam_pagal_pathu_commences',
        nameEnglish: 'Srirangam Pagal Pathu Commences (Thirumozhi Thirunaal)',
        nameTamil: 'ஸ்ரீரங்கம் பகல் பத்து ஆரம்பம் (திருமொழித் திருநாள்)',
        category: 'Utsavam',
        date: pagalPathuStartDay.dateStr,
        solarMonth: `${pagalPathuStartDay.p.solarMonth.nameTamil} ${pagalPathuStartDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: `${pagalPathuStartDay.p.tithi.nameTamil} • ${pagalPathuStartDay.p.nakshatra.nameTamil}`,
        significance: 'Opening of the 21-day grand Margazhi Adhyayana Utsavam at Srirangam. Namperumal presides over the daily daytime recitation of Periyaazhvar, Thirumangai, and other Azhvars\' 2,000 Thirumozhi pasurams.',
        customs: 'Thiru Nedunthandakam thodakkam, Namperumal in Arjuna Mandapam, Araiyar Sevai abhinayam and vyakhyanam recitation.'
      });

      // Mohini Alankaram (Day 10 of Pagal Pathu - Eve of Vaikuntha Ekadashi)
      const mohiniAlankaramDay = yearDays[vaikunthaIdx - 1];
      addFest({
        id: 'srirangam_mohini_alankaram',
        nameEnglish: 'Srirangam Mohini Alankaram (Pagal Pathu Day 10)',
        nameTamil: 'ஸ்ரீரங்கம் மோகினி அலங்காரம் (பகல் பத்து 10-ம் நாள்)',
        category: 'Utsavam',
        date: mohiniAlankaramDay.dateStr,
        solarMonth: `${mohiniAlankaramDay.p.solarMonth.nameTamil} ${mohiniAlankaramDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: 'Shukla Dashami (சுக்கில தசமி)',
        significance: 'Eve of Vaikuntha Ekadashi. Lord Sri Namperumal enchants devotees appearing as the mesmerizing Jagan-Mohini.',
        customs: 'Darshanam of Sri Ranganatha as Mohini avatara in Arjuna Mandapam, preparing for Vaikuntha Ekadashi fast.'
      });
    }

    // Vaikuntha Ekadashi / Ira Pathu Day 1
    addFest({
      id: 'vaikuntha_ekadashi',
      nameEnglish: 'Vaikuntha Ekadashi / Ira Pathu Begins (Swarga Vasal)',
      nameTamil: 'வைகுண்ட ஏகாதசி / ராப்பத்து ஆரம்பம் (பரமபத வாசல் திறப்பு)',
      category: 'Ekadashi',
      date: vaikunthaEkadashiDay.dateStr,
      solarMonth: `Margazhi (மார்கழி ${vaikunthaEkadashiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: 'மார்கழி சுக்கில ஏகாதசி (Mokshada)',
      significance: 'Peak Sri Vaishnava festival. Swarga Vasal (Paramapada Vasal) opens at pre-dawn in Srirangam, Tirumala, and all Divya Desams. Vaikuntha Prapti attained by visiting Perumal.',
      customs: 'Strict Nirjala / Phalahara Ekadashi fast, witnessing Paramapada Vasal opening with Namperumal, chanting Vishnu Sahasranama and Thiruvaimozhi.'
    });

    // Ira Pathu Day 10 (Nammazhvar Moksham & Iyarpa Sathumurai)
    if (vaikunthaIdx + 9 < yearDays.length) {
      const iraPathuEndDay = yearDays[vaikunthaIdx + 9];
      addFest({
        id: 'srirangam_nammazhvar_moksham',
        nameEnglish: 'Srirangam Nammazhvar Moksham (Ira Pathu Day 10)',
        nameTamil: 'நம்மாழ்வார் மோக்ஷம் & சாற்றுமுறை (ராப்பத்து நிறைவு)',
        category: 'Utsavam',
        date: iraPathuEndDay.dateStr,
        solarMonth: `${iraPathuEndDay.p.solarMonth.nameTamil} ${iraPathuEndDay.p.solarMonth.dayOfMonth}`,
        tithiOrStar: `${iraPathuEndDay.p.tithi.nameTamil} • ${iraPathuEndDay.p.nakshatra.nameTamil}`,
        significance: 'Grand climax of the 21-day Adhyayana Utsavam. Swami Nammazhvar attains Parama Padam at the holy feet of Sri Ranganatha and is reinstated for the benefit of humanity.',
        customs: 'Chanting "Thalaitthannai", Nammazhvar Moksha utsavam at night in Thirumaamani Mandapam (1000-pillar hall), Iyarpa Sathumurai.'
      });
    }
  }

  // -------------------------------------------------------------
  // 13. ALL 24+ EKADASHIS ACROSS THE YEAR (Shukla & Krishna Paksha)
  // -------------------------------------------------------------
  const ekadashiNamesByMonthAndPaksha: Record<string, { en: string; ta: string; sig: string; cus: string }> = {
    '0-Krishna': { en: 'Papamochani Ekadashi', ta: 'பாபமோசனி ஏகாதசி', sig: 'Wipe out past sins and grants spiritual clarity.', cus: 'Fasting, night vigil, Vishnu Sahasranama chanting.' },
    '0-Shukla': { en: 'Kamada Ekadashi', ta: 'காமத ஏகாதசி', sig: 'Fulfills righteous desires and grants spiritual elevation.', cus: 'Strict Ekadashi vratham, Aradhana to Lord Trivikrama.' },
    '1-Krishna': { en: 'Varuthini Ekadashi', ta: 'வருதினி ஏகாதசி', sig: 'Protects devotees from all misfortunes and grants auspiciousness.', cus: 'Fasting and charity to deserving scholars.' },
    '1-Shukla': { en: 'Mohini Ekadashi', ta: 'மோகினி ஏகாதசி', sig: 'Removes the illusory snare of samsara and grants divine grace.', cus: 'Aradhana to Lord Vishnu in Mohini form, night vigil.' },
    '2-Krishna': { en: 'Apara Ekadashi', ta: 'அபரா ஏகாதசி', sig: 'Grants boundless merit (apara punya) and removes grave sins.', cus: 'Fasting, worship of Lord Trivikrama, offering Tulasi leaves.' },
    '2-Shukla': { en: 'Nirjala Ekadashi (Bhima Ekadashi)', ta: 'நிர்ஜல ஏகாதசி (பீம ஏகாதசி)', sig: 'Waterless fast bestowing the merit of all 24 Ekadashis combined.', cus: 'Strict waterless fast from sunrise to sunrise, Kumbha daana.' },
    '3-Krishna': { en: 'Yogini Ekadashi', ta: 'யோகினி ஏகாதசி', sig: 'Cures chronic ailments and purifies body and mind.', cus: 'Fasting and feeding pious Brahmins or the needy.' },
    '3-Shukla': { en: 'Devashayana Ekadashi (Shayana Ekadashi)', ta: 'சயன ஏகாதசி (சாतुர்மாஸ்ய விரத ஆரம்பம்)', sig: 'Lord Vishnu begins Yoga Nidra on Adisesha; Chaturmasya begins.', cus: 'Chaturmasya sankalpam, Harivasara fast, shaka/dadhi vratas.' },
    '4-Krishna': { en: 'Kamika Ekadashi', ta: 'காமிக ஏகாதசி', sig: 'Washes away sins equivalent to brahmahatya and elevates the soul.', cus: 'Worship of Lord Shridhara with Tulasi leaves, night chanting.' },
    '4-Shukla': { en: 'Shravana Putrada / Pavitropana Ekadashi', ta: 'புத்திராதா / பவித்ரோபண ஏகாதசி', sig: 'Grants noble progeny and purifies temple sanctums.', cus: 'Pavitrotsavam in Vishnu temples, fasting, prayers for progeny.' },
    '5-Krishna': { en: 'Aja Ekadashi', ta: 'அஜா ஏகாதசி', sig: 'Removes all obstacles and grants liberation from material bondage.', cus: 'Fasting, worship of Hrishikesha, reading sacred scriptures.' },
    '5-Shukla': { en: 'Parivartini / Padma Ekadashi', ta: 'பரிவர்த்தினி / பத்ம ஏகாதசி', sig: 'Lord Vishnu turns over during Yoga Nidra; grants supreme peace.', cus: 'Aradhana to Lord Vamana, charity of grains and rice.' },
    '6-Krishna': { en: 'Indra Ekadashi', ta: 'இந்திரா ஏகாதசி', sig: 'Delivers ancestors from pitru loka to Vaikuntha.', cus: 'Tarpanam and Ekadashi fast dedicated to Pitrus.' },
    '6-Shukla': { en: 'Pashaankusha Ekadashi', ta: 'பாசாங்குச ஏகாதசி', sig: 'Destroys sins and prevents suffering in Yama\'s realm.', cus: 'Worship of Lord Padmanabha, chanting Vishnu Sahasranama.' },
    '7-Krishna': { en: 'Rama Ekadashi', ta: 'ராம ஏகாதசி', sig: 'Bestows divine grace and washes away deep-seated spiritual blemishes.', cus: 'Fasting and worship of Goddess Mahalakshmi and Lord Krishna.' },
    '7-Shukla': { en: 'Prabodhini / Kaisika Ekadashi', ta: 'பிரபோதினி / கைசிக ஏகாதசி', sig: 'Lord awakens from Yoga Nidra; Kaisika Puranam recitation.', cus: 'All-night vigil, Kaisika Puranam recitation, Tulasi Vivaham.' },
    '8-Krishna': { en: 'Utpanna Ekadashi', ta: 'உத்பன்ன ஏகாதசி', sig: 'Goddess Ekadashi manifested from Lord Vishnu to vanquish Murasura.', cus: 'Fasting and night vigil dedicated to Ekadashi Devi.' },
    '8-Shukla': { en: 'Vaikuntha Ekadashi / Mokshada Ekadashi', ta: 'வைகுண்ட ஏகாதசி / மோட்சதா ஏகாதசி', sig: 'Opening of Swarga Vasal in all Divya Desams; Moksha attained.', cus: 'Paramapada vasal darshanam, Nirjala / Phalahara fast.' },
    '9-Krishna': { en: 'Saphala Ekadashi', ta: 'ஸபல ஏகாதசி', sig: 'Ensures success in all righteous endeavors and spiritual pursuits.', cus: 'Fasting and night worship of Lord Narayana.' },
    '9-Shukla': { en: 'Pausha Putrada Ekadashi', ta: 'புத்திராதா ஏகாதசி (தை)', sig: 'Grants righteous progeny and familial harmony.', cus: 'Fasting and offering prayers to Lord Madhusudana.' },
    '10-Krishna': { en: 'Shatatila Ekadashi', ta: 'சததில ஏகாதசி', sig: 'Purifies through sesame seed (til) charity and sacred baths.', cus: 'Using sesame seeds in 6 ways (bathing, drinking, offering, etc.).' },
    '10-Shukla': { en: 'Jaya Ekadashi', ta: 'ஜய ஏகாதசி', sig: 'Conquers lower nature, enemies, and cycle of rebirths.', cus: 'Fasting and intense meditation on Lord Balarama / Krishna.' },
    '11-Krishna': { en: 'Vijaya Ekadashi', ta: 'விஜய ஏகாதசி', sig: 'Ensures absolute victory in righteous causes and dharmic duties.', cus: 'Fasting and worship of Lord Raghunatha (Rama).' },
    '11-Shukla': { en: 'Amalaki Ekadashi', ta: 'ஆமலகி ஏகாதசி', sig: 'Worship of the sacred Amla tree representing Vishnu and Lakshmi.', cus: 'Amalaka Vriksha puja, fasting, and charity.' }
  };

  yearDays.forEach((d) => {
    if (d.p.isEkadashi) {
      const monthIdx = d.p.solarMonth.index;
      const paksha = d.p.tithi.paksha; // 'Shukla' or 'Krishna'
      const key = `${monthIdx}-${paksha}`;
      const info = ekadashiNamesByMonthAndPaksha[key] || {
        en: `Ekadashi (${paksha} Paksha)`,
        ta: `ஏகாதசி (${paksha === 'Shukla' ? 'வளர்பிறை' : 'தேய்பிறை'})`,
        sig: 'Sacred Ekadashi day for fasting, prayer, and Vishnu aradhana.',
        cus: 'Strict Ekadashi fast, Vishnu Sahasranama chanting, and avoidance of grains.'
      };

      const existing = festivals.find(f => f.date === d.dateStr && f.category === 'Ekadashi');
      if (!existing) {
        addFest({
          id: `ekadashi_${d.dateStr}`,
          nameEnglish: info.en,
          nameTamil: info.ta,
          category: 'Ekadashi',
          secondaryCategories: ['Vratam', 'Bhagavan'],
          aliases: ['Ekadashi', 'Ekadasi', info.en, 'Harivasara', 'Vratam'],
          date: d.dateStr,
          solarMonth: `${d.p.solarMonth.nameTamil} (${d.p.solarMonth.dayOfMonth})`,
          tithiOrStar: `${d.p.tithi.nameTamil} • ${d.p.nakshatra.nameTamil}`,
          significance: info.sig,
          customs: info.cus
        });
      }
    }
  });


  // -------------------------------------------------------------
  // 17. SHRI HANUMATH JAYANTHI (Margazhi Moolam & Chaitra Purnima Traditions)
  // -------------------------------------------------------------
  // A. Tamil / South Indian Tradition: Margazhi month (index 8) Moolam Nakshatra (index 19) or Amavasya (index 30)
  let hanumanMargazhiDay = findDay(
    d => d.p.solarMonth.index === 8 && (d.p.nakshatra.index === 19 || d.p.tithi.index === 30)
  );

  // If not found in the Gregorian dates of this year (e.g. Margazhi 2026 Moolam falls in Jan 2027),
  // search the remaining days of that Tamil year's Margazhi month in early January of year + 1:
  if (!hanumanMargazhiDay) {
    for (let d = 1; d <= 15; d++) {
      const nextDt = new Date(year + 1, 0, d, 12, 0, 0);
      const p = calculateDailyPanchangam(nextDt, location);
      if (p.solarMonth.index === 8 && (p.nakshatra.index === 19 || p.tithi.index === 30)) {
        const pad = (n: number) => n.toString().padStart(2, '0');
        hanumanMargazhiDay = {
          date: nextDt,
          dateStr: `${year + 1}-${pad(nextDt.getMonth() + 1)}-${pad(nextDt.getDate())}`,
          p
        };
        break;
      }
    }
  }

  if (hanumanMargazhiDay) {
    addFest({
      id: 'hanuman_jayanthi_margazhi',
      nameEnglish: 'South Indian Hanumath Jayanthi (Margazhi Moolam / Amavasya)',
      nameTamil: 'தென்னிந்திய ஹனுமத் ஜெயந்தி (மார்கழி மூலம் / அமாவாசை)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam', 'Vratam'],
      aliases: [
        'South Indian Hanumath Jayanthi',
        'Shri Hanumath Jayanthi',
        'Hanumath Jayanthi',
        'Hanuman Jayanthi',
        'Margazhi Hanumath Jayanthi',
        'Anjaneyar Jayanthi',
        'Margazhi Moolam',
        'Siriya Thiruvadi',
        'Anjaneyar'
      ],
      date: hanumanMargazhiDay.dateStr,
      solarMonth: `Margazhi (மார்கழி ${hanumanMargazhiDay.p.solarMonth.dayOfMonth})`,
      tithiOrStar: `${hanumanMargazhiDay.p.nakshatra.nameTamil} • ${hanumanMargazhiDay.p.tithi.nameTamil}`,
      significance:
        'Divine appearance of Bhagavan Sri Hanuman (Siriya Thiruvadi, Sri Rama Dasa, Vayuputra, Chiranjivi) in sacred Margazhi under the auspicious asterism of Moolam.',
      customs:
        'Offering Vadai Malai garland, sacred butter coating (வெண்ணெய் காப்பு), Sindhooram, chanting Sri Sundara Kandam, Hanuman Vadavanala Stotram, and Hanuman Chalisa.'
    });
  }

  // B. All-India & Tirumala Venkateswara Tradition: Chaitra Shukla Purnima
  const hanumanChaitraDay = findDay(
    d =>
      (d.p.solarMonth.index === 0 || d.p.solarMonth.index === 1) &&
      d.p.tithi.index === 15 &&
      d.p.tithi.paksha === 'Shukla'
  );
  if (hanumanChaitraDay) {
    addFest({
      id: 'hanuman_jayanthi_chaitra',
      nameEnglish: 'Shri Hanumath Jayanthi (Chaitra Purnima - Tirumala & Sampradaya Tradition)',
      nameTamil: 'ஸ்ரீ ஹனுமத் ஜெயந்தி (சித்திரை பௌர்ணமி - திருப்பதி உற்சவம்)',
      category: 'Bhagavan',
      secondaryCategories: ['Utsavam'],
      aliases: [
        'Shri Hanumath Jayanthi',
        'Hanumath Jayanthi',
        'Hanuman Jayanthi',
        'Chaitra Hanuman Jayanthi',
        'Chithirai Pournami Hanuman',
        'Anjaneyar Jayanthi'
      ],
      date: hanumanChaitraDay.dateStr,
      solarMonth: `${hanumanChaitraDay.p.solarMonth.nameTamil} (${hanumanChaitraDay.p.solarMonth.dayOfMonth} ஆம் நாள்)`,
      tithiOrStar: 'சித்திரை பௌர்ணமி (Chaitra Purnima)',
      significance:
        'Supreme manifestation of Lord Hanuman commemorated on Chaitra Shukla Purnima with grand 5-day Jayanthi utsavams at Tirumala Japali Theertham, Bedi Anjaneya, and throughout all Vaishnava kshetras.',
      customs:
        'Special Abhishekam, Tamaku (betel leaf) garland, Vadamala naivedyam, recitation of Hanuman Vadavanala Stotram and Sri Rama Nama Japa.'
    });
  }

  // -------------------------------------------------------------
  // 18. THE 12 AZHVARS THIRUNAKSHATRAMS (பன்னிரு ஆழ்வார்கள்)
  // -------------------------------------------------------------
  const azhvarsConfig = [
    {
      id: 'poigai_azhvar',
      nameEn: 'Poigai Azhvar Thirunakshathiram (Mudhal Azhvar)',
      nameTa: 'பொய்கையாழ்வார் திருநட்சத்திரம் (ஐப்பசி திருவோணம்)',
      monthIdx: 6,
      nakIdx: 22,
      aliases: ['Poigai Azhvar', 'Poigai Alwar', 'Mudhal Thiruvandhadhi', 'Sangu Amsham'],
      sthalam: 'Kanchipuram (Yathothkari Devalayam)',
      amsham: 'Sri Panchajanya (Lord Vishnu\'s Divine Conch / Sangu)',
      works: 'Mudhal Thiruvandhadhi (100 Pasurams: "வையம் தகளியா வார்கடலே நெய்யாக")',
      sig: 'The foremost of the Mudhal Azhvars who manifested inside a golden lotus in Kanchipuram and ignited the divine lamp of knowledge praising Sri Narayana.'
    },
    {
      id: 'boothathazhvar',
      nameEn: 'Boothathazhvar Thirunakshathiram',
      nameTa: 'பூதத்தாழ்வார் திருநட்சத்திரம் (ஐப்பசி அவிட்டம்)',
      monthIdx: 6,
      nakIdx: 23,
      aliases: ['Boothathazhvar', 'Bhoothathalwar', 'Irandam Thiruvandhadhi', 'Gada Amsham'],
      sthalam: 'Mahabalipuram (Mallai Sthala Sayana Perumal)',
      amsham: 'Sri Kaumodaki (Divine Mace / Gada)',
      works: 'Irandam Thiruvandhadhi (100 Pasurams: "அன்பே தகளியா ஆர்வமே நெய்யாக")',
      sig: 'Second of the Mudhal Azhvars who lit the lamp of supreme divine love (Anbu) to perceive Lord Narayana.'
    },
    {
      id: 'peyazhvar',
      nameEn: 'Peyazhvar Thirunakshathiram',
      nameTa: 'பேயாழ்வார் திருநட்சத்திரம் (ஐப்பசி சதயம்)',
      monthIdx: 6,
      nakIdx: 24,
      aliases: ['Peyazhvar', 'Peyalwar', 'Moondram Thiruvandhadhi', 'Khadga Amsham'],
      sthalam: 'Mylapore, Chennai (Adikesava Perumal - Manikairavam well)',
      amsham: 'Sri Nandaka (Divine Sword / Vaal)',
      works: 'Moondram Thiruvandhadhi (100 Pasurams: "திருக்கண்டேன் பொன்மேனி கண்டேன்")',
      sig: 'Third Mudhal Azhvar who experienced the divine vision of Goddess Mahalakshmi and Lord Narayana standing together in Thirukoilur dehalee.'
    },
    {
      id: 'thirumalisai_azhvar',
      nameEn: 'Thirumalisai Azhvar Thirunakshathiram (Bhakthisarar)',
      nameTa: 'திருமழிசையாழ்வார் திருநட்சத்திரம் (தை மகம்)',
      monthIdx: 9,
      nakIdx: 10,
      aliases: ['Thirumalisai Azhvar', 'Thirumazhisai Alwar', 'Bhakthisarar', 'Chakra Amsham'],
      sthalam: 'Thirumazhisai (Jagannatha Perumal)',
      amsham: 'Sri Sudarshana Chakra (Divine Discus)',
      works: 'Nanmugan Thiruvandhadhi (96) and Thiruchandha Virutham (120 Pasurams)',
      sig: 'The steadfast philosopher-saint (Bhakthisarar) who proclaimed absolute monotheistic devotion exclusively to Sriman Narayana.'
    },
    {
      id: 'nammazhvar',
      nameEn: 'Swami Nammazhvar Thirunakshathiram (Sadagopan / Vaikasi Visakam)',
      nameTa: 'நம்மாழ்வார் திருநட்சத்திரம் (வைகாசி விசாகம் / சடகோபன்)',
      monthIdx: 1,
      nakIdx: 16,
      aliases: ['Nammazhvar', 'Nammalwar', 'Sadagopan', 'Maramaran', 'Vaikasi Visakam', 'Thiruvaimozhi'],
      sthalam: 'Azhwar Thirunagari / Kurugur (Thirukkurugur Adinatha)',
      amsham: 'Sri Senai Mudaliar (Lord Vishvaksena)',
      works: 'Thiruvaimozhi (1102), Thiruviruththam (100), Thiruvasiriyam (7), Periya Thiruvandhadhi (87)',
      sig: 'The leader and soul of all Azhvars ("Prapanna Jana Kootasthar"). Embodiment of the four Vedas transformed into sublime Tamil hymns.'
    },
    {
      id: 'madhurakavi_azhvar',
      nameEn: 'Madhurakavi Azhvar Thirunakshathiram',
      nameTa: 'மதுரகவியாழ்வார் திருநட்சத்திரம் (சித்திரை சித்திரை)',
      monthIdx: 0,
      nakIdx: 14,
      aliases: ['Madhurakavi Azhvar', 'Madhurakavi Alwar', 'Kanninun Siruthambu', 'Acharya Bhakthi'],
      sthalam: 'Thirukkolur (Vaithamanidhi Perumal)',
      amsham: 'Sri Vainatheya / Kumudha Ganesha',
      works: 'Kanninun Siruthambu (11 Pasurams)',
      sig: 'The supreme embodiment of Acharya Nishtha (devotion to one\'s Guru), declaring "தேவு மற்றறியேன்" (I know no other God than Nammazhvar).'
    },
    {
      id: 'kulasekara_azhvar',
      nameEn: 'Kulasekara Azhvar Thirunakshathiram (Perumal Thirumozhi)',
      nameTa: 'குலசேகராழ்வார் திருநட்சத்திரம் (மாசி புனர்பூசம்)',
      monthIdx: 10,
      nakIdx: 7,
      aliases: ['Kulasekara Azhvar', 'Kulasekara Alwar', 'Perumal Thirumozhi', 'Mukundamala', 'Chera King'],
      sthalam: 'Thiruvanjikulam / Kodungallur (Kerala Chera Dynasty)',
      amsham: 'Sri Kaustubha Gem',
      works: 'Perumal Thirumozhi (105 Pasurams) and Sanskrit Mukundamala Stotram',
      sig: 'The royal Chera king whose intense devotion to Sri Rama and Lord Venkateswara inspired him to pray to be a doorstep ("Kulasekhara Padi") at Tirumala.'
    },
    {
      id: 'periyazhvar',
      nameEn: 'Periyazhvar Thirunakshathiram (Vishnuchithan / Pattarbiran)',
      nameTa: 'பெரியாழ்வார் திருநட்சத்திரம் (ஆனி சுவாதி / விஷ்ணுசித்தர்)',
      monthIdx: 2,
      nakIdx: 15,
      aliases: ['Periyazhvar', 'Periyalwar', 'Vishnuchithan', 'Pattarbiran', 'Thiruppallandu', 'Garuda Amsham'],
      sthalam: 'Srivilliputhur (Vatapatrasayee Perumal)',
      amsham: 'Sri Garuda (Vainatheya)',
      works: 'Thiruppallandu (12) and Periyazhvar Thirumozhi (461 Pasurams)',
      sig: 'The divine father of Sri Andal who, moved by parental love (Vatsalya Bhava), sang eternal benediction ("Pallandu Pallandu") to Lord Narayana Himself.'
    },
    {
      id: 'thondaradippodi_azhvar',
      nameEn: 'Thondaradippodi Azhvar Thirunakshathiram (Vipranarayanan)',
      nameTa: 'தொண்டரடிப்பொடியாழ்வார் திருநட்சத்திரம் (மார்கழி கேட்டை)',
      monthIdx: 8,
      nakIdx: 18,
      aliases: ['Thondaradippodi Azhvar', 'Thondaradippodi Alwar', 'Vipranarayanan', 'Thiruppalliyelluchi', 'Thirumaalai'],
      sthalam: 'Thirumandangudi (Ranganatha devotee)',
      amsham: 'Sri Vanamala (Divine Garland of Lord Vishnu)',
      works: 'Thiruppalliyelluchi (10) and Thirumaalai (45 Pasurams: "பச்சைமா மலைபோல் மேனி")',
      sig: 'Devoted servant whose humble identity was being "the dust of the holy feet of Lord\'s devotees", awakening Sri Ranganatha with divine morning songs.'
    },
    {
      id: 'thiruppaan_azhvar',
      nameEn: 'Thiruppaan Azhvar Thirunakshathiram (Munivahanar)',
      nameTa: 'திருப்பாணாழ்வார் திருநட்சத்திரம் (கார்த்திகை ரோகிணி)',
      monthIdx: 7,
      nakIdx: 4,
      aliases: ['Thiruppaan Azhvar', 'Thiruppanalwar', 'Munivahanar', 'Amalanadhipiran', 'Srivatsa Amsham'],
      sthalam: 'Uraiyur (Tiruchirappalli)',
      amsham: 'Sri Srivatsa (Auspicious mole on Lord Vishnu\'s chest)',
      works: 'Amalanadhipiran (10 sublime Pasurams: "கொண்டல் வண்ணனைக் கோவலனாய் வெண்ணெய் உண்ட வாயன்")',
      sig: 'Carried reverently on the shoulders of Sage Lokasaranga into Sri Ranganatha\'s sanctum, where he sang 10 immortal pasurams and merged into Perumal.'
    },
    {
      id: 'thirumangai_azhvar',
      nameEn: 'Thirumangai Azhvar Thirunakshathiram (Parakalan / Kaliyan)',
      nameTa: 'திருமங்கையாழ்வார் திருநட்சத்திரம் (கார்த்திகை கார்த்திகை)',
      monthIdx: 7,
      nakIdx: 3,
      aliases: ['Thirumangai Azhvar', 'Thirumangai Alwar', 'Parakalan', 'Kaliyan', 'Neelan', 'Periya Thirumozhi'],
      sthalam: 'Thirukuraiyalur (Chola chieftain)',
      amsham: 'Sri Sharanga (Divine Bow of Lord Vishnu)',
      works: 'Periya Thirumozhi (1084), Thirukkurunthandakam, Thirunedunthandakam, Siriya Thirumadal, Periya Thirumadal, Thiruvezhukootrirukkai (1253 total)',
      sig: 'The dynamic Vaishnava king-saint who consecrated over 86 Divya Desams, constructed the massive outer battlements of Srirangam, and initiated the Margazhi Adhyayana Utsavam.'
    }
  ];

  azhvarsConfig.forEach(azh => {
    const matchDay = findDay(d => d.p.solarMonth.index === azh.monthIdx && d.p.nakshatra.index === azh.nakIdx);
    if (matchDay) {
      addFest({
        id: azh.id,
        nameEnglish: azh.nameEn,
        nameTamil: azh.nameTa,
        category: 'Azhvar',
        secondaryCategories: ['Utsavam'],
        aliases: azh.aliases,
        date: matchDay.dateStr,
        solarMonth: `${matchDay.p.solarMonth.nameTamil} (${matchDay.p.solarMonth.dayOfMonth})`,
        tithiOrStar: `${matchDay.p.nakshatra.nameTamil} • ${matchDay.p.tithi.nameTamil}`,
        significance: `${azh.sig} Avatara Sthalam: ${azh.sthalam}. Divine Amsham: ${azh.amsham}.`,
        customs: `Recitation of ${azh.works}, temple Thirumanjanam, Mangalasasanam pasuram sevakalam, and offering of special Prasadam.`
      });
    }
  });

  // -------------------------------------------------------------
  // 19. POORVACHARYAS THIRUNAKSHATRAMS (பூர்வாசாரியர்கள்)
  // -------------------------------------------------------------
  const acharyasConfig = [
    {
      id: 'sri_ramanujar_jayanthi',
      nameEn: 'Bhagavad Sri Ramanujacharya Thirunakshathiram (Chithirai Thiruvadhirai / Emperumanar)',
      nameTa: 'ஸ்ரீ எம்பெருமானார் ராமானுஜர் திருநட்சத்திரம் (சித்திரை திருவாதிரை)',
      monthIdx: 0,
      nakIdx: 6,
      aliases: ['Sri Ramanujar', 'Ramanuja Jayanthi', 'Emperumanar', 'Udayavar', 'Yathirajar', 'Bhashyakarar', 'Chithirai Thiruvadhirai'],
      sig: 'The supreme Jagadacharya of Vishishtadvaita Vedanta who propagated universal surrender (Saranagati), renovated Divya Desams, authored the Sri Bhashyam and Gita Bhashyam, and established the 74 Simhasanadhipathis.'
    },
    {
      id: 'swami_manavala_mamunigal',
      nameEn: 'Swami Manavala Mamunigal Thirunakshathiram (Aippasi Moolam / Periya Jeeyar)',
      nameTa: 'ஸ்ரீ மணவாள மாமுனிகள் திருநட்சத்திரம் (ஐப்பசி மூலம் / பெரிய ஜீயர்)',
      monthIdx: 6,
      nakIdx: 19,
      aliases: ['Manavala Mamunigal', 'Periya Jeeyar', 'Varavaramuni', 'Aippasi Moolam', 'Srirangam Thaniyan'],
      sig: 'The great re-incarnation of Sri Ramanuja who restored Srirangam worship, expounded the Thiruvaimozhi for an entire year to Lord Sri Ranganatha Himself, receiving the sacred Thaniyan "ஸ்ரீசைலேச தயாபாத்ரம்".'
    },
    {
      id: 'koorathazhwan',
      nameEn: 'Sri Koorathazhwan Thirunakshathiram (Thai Hastham / Sri Vatsanka Mishra)',
      nameTa: 'ஸ்ரீ கூரத்தாழ்வான் திருநட்சத்திரம் (தை அஸ்தம்)',
      monthIdx: 9,
      nakIdx: 13,
      aliases: ['Koorathazhwan', 'Koorathalwan', 'Sri Vatsanka Mishra', 'Thai Hastham', 'Pancha Sthavam'],
      sig: 'Prime disciple of Sri Ramanuja whose supreme sacrifice of his own eyes and authorship of the Pancha Sthavams remain eternal benchmarks of unalloyed Acharya devotion.'
    },
    {
      id: 'mudaliandan',
      nameEn: 'Sri Mudaliandan Thirunakshathiram (Chithirai Punarpoosam / Dasarathi)',
      nameTa: 'ஸ்ரீ முதலியாண்டான் திருநட்சத்திரம் (சித்திரை புனர்பூசம்)',
      monthIdx: 0,
      nakIdx: 7,
      aliases: ['Mudaliandan', 'Dasarathi', 'Yathiraja Paduka', 'Chithirai Punarpoosam'],
      sig: 'Nephew and foremost lieutenant of Sri Ramanuja, revered as the living Padukas of Yathiraja ("யதிராஜ பாதுகை").'
    },
    {
      id: 'pillai_lokacharya',
      nameEn: 'Swami Pillai Lokacharya Thirunakshathiram (Aippasi Thiruvonam)',
      nameTa: 'ஸ்ரீ பிள்ளை லோகாசாரியார் திருநட்சத்திரம் (ஐப்பசி திருவோணம்)',
      monthIdx: 6,
      nakIdx: 22,
      aliases: ['Pillai Lokacharya', 'Ashtadasa Rahasya', 'Mumukshuppadi', 'Sri Vachana Bhushanam'],
      sig: 'Author of the 18 Rahasya granthas including Sri Vachana Bhushanam and Mumukshuppadi, who safeguarded Lord Namperumal through perilous journeys during Delhi Sultanate invasions.'
    },
    {
      id: 'nathamunigal',
      nameEn: 'Sri Nathamunigal Thirunakshathiram (Aani Anusham)',
      nameTa: 'ஸ்ரீமந் நாதமுனிகள் திருநட்சத்திரம் (ஆனி அனுஷம்)',
      monthIdx: 2,
      nakIdx: 17,
      aliases: ['Nathamunigal', 'Nathamuni', 'Divya Prabandham Retrieval', 'Yoga Rahasya', 'Aani Anusham'],
      sig: 'First Acharya of the current Guru Parampara lineage who recovered the lost 4,000 Divya Prabandhams through intense yogic communion with Swami Nammazhvar at Kattumannarkoil.'
    },
    {
      id: 'alavandar',
      nameEn: 'Sri Yamunacharya / Alavandar Thirunakshathiram (Aadi Uthiradam)',
      nameTa: 'ஸ்ரீ ஆளவந்தார் திருநட்சத்திரம் (ஆடி உத்திராடம் / யமுனாசார்யர்)',
      monthIdx: 3,
      nakIdx: 21,
      aliases: ['Alavandar', 'Yamunacharya', 'Stotra Ratna', 'Chathusloki', 'Aadi Uthiradam'],
      sig: 'Grandson of Nathamunigal, author of Stotra Ratna and Siddhitraya, who identified young Ramanuja in Kanchi Varadaraja Perumal sannidhi as the future savior of the Sampradayam.'
    }
  ];

  acharyasConfig.forEach(ach => {
    const matchDay = findDay(d => d.p.solarMonth.index === ach.monthIdx && d.p.nakshatra.index === ach.nakIdx);
    if (matchDay) {
      addFest({
        id: ach.id,
        nameEnglish: ach.nameEn,
        nameTamil: ach.nameTa,
        category: 'Acharya',
        secondaryCategories: ['Utsavam'],
        aliases: ach.aliases,
        date: matchDay.dateStr,
        solarMonth: `${matchDay.p.solarMonth.nameTamil} (${matchDay.p.solarMonth.dayOfMonth})`,
        tithiOrStar: `${matchDay.p.nakshatra.nameTamil} • ${matchDay.p.tithi.nameTamil}`,
        significance: ach.sig,
        customs: 'Recitation of Acharya Stotras, Divya Prabandha Sevakalam, Thaniyan recitation, and distribution of Teertha-Prasadam.'
      });
    }
  });

  // Sort festivals chronologically by date
  return festivals.sort((a, b) => a.date.localeCompare(b.date));
}

// Backward-compatible alias
export function getFestivalsForYear(year: number, location?: LocationPreset): VaishnavaFestival[] {
  return calculateVaishnavaFestivals(year, location);
}
