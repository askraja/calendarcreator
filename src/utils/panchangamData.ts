export interface NamePair {
  sanskrit: string;
  tamil: string;
  shortTamil?: string;
}

// 60-year Jupiter Cycle Samvatsaras (Index 0 = Prabhava ... Index 35 = Shobhakrit (2023 CE))
export const SAMVATSARAS: NamePair[] = [
  { sanskrit: 'Prabhava', tamil: 'பிரபவ' },
  { sanskrit: 'Vibhava', tamil: 'விபவ' },
  { sanskrit: 'Shukla', tamil: 'சுக்ல' },
  { sanskrit: 'Pramodhuta', tamil: 'பிரமோதூத' },
  { sanskrit: 'Prajotpatti', tamil: 'பிரஜோத்பத்தி' },
  { sanskrit: 'Angirasa', tamil: 'ஆங்கீரச' },
  { sanskrit: 'Shrimukha', tamil: 'ஸ்ரீமுக' },
  { sanskrit: 'Bhava', tamil: 'பவ' },
  { sanskrit: 'Yuva', tamil: 'யுவ' },
  { sanskrit: 'Dhatru', tamil: 'தாது' },
  { sanskrit: 'Ishwara', tamil: 'ஈஸ்வர' },
  { sanskrit: 'Bahudhanya', tamil: 'பஹுதான்ய' },
  { sanskrit: 'Pramathi', tamil: 'பிரமாதி' },
  { sanskrit: 'Vikrama', tamil: 'விக்ரம' },
  { sanskrit: 'Vrisha', tamil: 'விஷு' },
  { sanskrit: 'Chitrabhanu', tamil: 'சித்ரபானு' },
  { sanskrit: 'Subhanu', tamil: 'சுபானு' },
  { sanskrit: 'Tharana', tamil: 'தாரண' },
  { sanskrit: 'Parthiva', tamil: 'பார்த்திப' },
  { sanskrit: 'Vyaya', tamil: 'வியய' },
  { sanskrit: 'Sarvajith', tamil: 'சர்வஜித்' },
  { sanskrit: 'Sarvadhari', tamil: 'சர்வதாரி' },
  { sanskrit: 'Virodhi', tamil: 'विरोதி' },
  { sanskrit: 'Vikrithi', tamil: 'விக்ருதி' },
  { sanskrit: 'Khara', tamil: 'கர' },
  { sanskrit: 'Nandana', tamil: 'நந்தன' },
  { sanskrit: 'Vijaya', tamil: 'விஜய' },
  { sanskrit: 'Jaya', tamil: 'ஜய' },
  { sanskrit: 'Manmatha', tamil: 'மன்மத' },
  { sanskrit: 'Durmukhi', tamil: 'துன்முகி' },
  { sanskrit: 'Hevilambi', tamil: 'ஹேவிளம்பி' },
  { sanskrit: 'Vilambi', tamil: 'விளம்பி' },
  { sanskrit: 'Vikari', tamil: 'விகாரி' },
  { sanskrit: 'Sharvari', tamil: 'சார்வரி' },
  { sanskrit: 'Plava', tamil: 'பிலவ' },
  { sanskrit: 'Shobhakrit', tamil: 'சோபகிருத்' }, // Anchor: 2023-2024 CE (Index 35)
  { sanskrit: 'Shobhana', tamil: 'சோபன' },
  { sanskrit: 'Krodhi', tamil: 'குரோதி' },        // 2024-2025 CE (Index 37)
  { sanskrit: 'Vishvavasu', tamil: 'விஸ்வாவசு' },  // 2025-2026 CE (Index 38 - ended April 13, 2026)
  { sanskrit: 'Parabhava', tamil: 'பராபவ / பிரபவ' },      // 2026-2027 CE (Index 39 - began April 14, 2026)
  { sanskrit: 'Plavanga', tamil: 'பிலவங்க' },     // 2027-2028 CE (Index 40)
  { sanskrit: 'Kilaka', tamil: 'கீலக' },
  { sanskrit: 'Saumya', tamil: 'சௌமிய' },
  { sanskrit: 'Sadharana', tamil: 'சாதாரண' },
  { sanskrit: 'Virodhikrit', tamil: 'விரோதிகிருத்' },
  { sanskrit: 'Paridhavi', tamil: 'பரிதாவி' },
  { sanskrit: 'Pramadicha', tamil: 'பிரமாதீச' },
  { sanskrit: 'Ananda', tamil: 'ஆனந்த' },
  { sanskrit: 'Rakshasa', tamil: 'ராட்சச' },
  { sanskrit: 'Nala', tamil: 'நள' },
  { sanskrit: 'Pingala', tamil: 'பிங்கள' },
  { sanskrit: 'Kalayukthi', tamil: 'காளயுக்தி' },
  { sanskrit: 'Siddharthi', tamil: 'சித்தார்த்தி' },
  { sanskrit: 'Raudra', tamil: 'ரௌத்திரி' },
  { sanskrit: 'Durmathi', tamil: 'துர்மதி' },
  { sanskrit: 'Dundubhi', tamil: 'துந்துபி' },
  { sanskrit: 'Rudhirodgari', tamil: 'ருத்ரோத்காரி' },
  { sanskrit: 'Raktakshi', tamil: 'ரக்தாக்ஷி' },
  { sanskrit: 'Krodhana', tamil: 'குரோதன' },
  { sanskrit: 'Kshaya', tamil: 'அட்சய' }
];

// 12 Solar Months (Sauramana Maasam) - always from Tamil Solar Calendar
export interface SolarMonthDef {
  index: number; // 0 to 11
  sanskrit: string;
  tamil: string;
  shortTamil: string;
  rashiSanskrit: string;
  rashiTamil: string;
  sankrantiName: string;
}

export const SOLAR_MONTHS: SolarMonthDef[] = [
  { index: 0,  sanskrit: 'Mesha / Chithirai', tamil: 'சித்திரை', shortTamil: 'சித்', rashiSanskrit: 'Mesha', rashiTamil: 'மேஷம்', sankrantiName: 'Mesha Sankranti (Chithirai Vishu)' },
  { index: 1,  sanskrit: 'Rishabha / Vaikasi', tamil: 'வைகாசி', shortTamil: 'வைகா', rashiSanskrit: 'Rishabha', rashiTamil: 'ரிஷபம்', sankrantiName: 'Rishabha Sankranti' },
  { index: 2,  sanskrit: 'Mithuna / Aani', tamil: 'ஆனி', shortTamil: 'ஆனி', rashiSanskrit: 'Mithuna', rashiTamil: 'மிதுனம்', sankrantiName: 'Mithuna Sankranti' },
  { index: 3,  sanskrit: 'Kataka / Aadi', tamil: 'ஆடி', shortTamil: 'ஆடி', rashiSanskrit: 'Kataka', rashiTamil: 'கடகம்', sankrantiName: 'Kataka Sankranti (Dakshinayana Punya)' },
  { index: 4,  sanskrit: 'Simha / Avani', tamil: 'ஆவணி', shortTamil: 'ஆவ', rashiSanskrit: 'Simha', rashiTamil: 'சிம்மம்', sankrantiName: 'Simha Sankranti' },
  { index: 5,  sanskrit: 'Kanya / Purattasi', tamil: 'புரட்டாசி', shortTamil: 'புர', rashiSanskrit: 'Kanya', rashiTamil: 'கன்னி', sankrantiName: 'Kanya Sankranti' },
  { index: 6,  sanskrit: 'Tula / Aippasi', tamil: 'ஐப்பசி', shortTamil: 'ஐப்', rashiSanskrit: 'Tula', rashiTamil: 'துலாம்', sankrantiName: 'Tula Sankranti' },
  { index: 7,  sanskrit: 'Vrischika / Karthigai', tamil: 'கார்த்திகை', shortTamil: 'கார்', rashiSanskrit: 'Vrischika', rashiTamil: 'விருச்சிகம்', sankrantiName: 'Vrischika Sankranti' },
  { index: 8,  sanskrit: 'Dhanus / Margazhi', tamil: 'மார்கழி', shortTamil: 'மார்', rashiSanskrit: 'Dhanus', rashiTamil: 'தனுசு', sankrantiName: 'Dhanur Sankranti (Margazhi Pirappu)' },
  { index: 9,  sanskrit: 'Makara / Thai', tamil: 'தை', shortTamil: 'தை', rashiSanskrit: 'Makara', rashiTamil: 'மகரம்', sankrantiName: 'Makara Sankranti (Pongal / Uttarayana)' },
  { index: 10, sanskrit: 'Kumbha / Maasi', tamil: 'மாசி', shortTamil: 'மாசி', rashiSanskrit: 'Kumbha', rashiTamil: 'கும்பம்', sankrantiName: 'Kumbha Sankranti' },
  { index: 11, sanskrit: 'Meena / Panguni', tamil: 'பங்குனி', shortTamil: 'பங்', rashiSanskrit: 'Meena', rashiTamil: 'மீனம்', sankrantiName: 'Meena Sankranti' }
];

// 27 Nakshatras - Notice explicit requested spellings: 'Sathayam' (NOT 'Sadayam')
export interface NakshatraDef {
  index: number; // 1 to 27
  sanskrit: string;
  tamil: string;
  shortTamil: string;
  deity: string;
  symbol: string;
}

export const NAKSHATRAS: NakshatraDef[] = [
  { index: 1,  sanskrit: 'Ashwini', tamil: 'அஸ்வினி', shortTamil: 'அஸ்', deity: 'Ashvini Kumaras', symbol: 'Horse Head' },
  { index: 2,  sanskrit: 'Bharani', tamil: 'பரணி', shortTamil: 'பர', deity: 'Yama', symbol: 'Yoni' },
  { index: 3,  sanskrit: 'Krittika', tamil: 'கார்த்திகை', shortTamil: 'கார்', deity: 'Agni', symbol: 'Knife / Flame' },
  { index: 4,  sanskrit: 'Rohini', tamil: 'ரோகிணி', shortTamil: 'ரோ', deity: 'Brahma / Prajapati', symbol: 'Chariot / Cart' },
  { index: 5,  sanskrit: 'Mrigashirsha', tamil: 'மிருகசீரிஷம்', shortTamil: 'மிரு', deity: 'Soma / Chandra', symbol: 'Deer Head' },
  { index: 6,  sanskrit: 'Ardra', tamil: 'திருவாதிரை', shortTamil: 'திருவா', deity: 'Rudra', symbol: 'Teardrop / Jewel' },
  { index: 7,  sanskrit: 'Punarvasu', tamil: 'புனர்பூசம்', shortTamil: 'புனர்', deity: 'Aditi', symbol: 'Bow and Quiver' },
  { index: 8,  sanskrit: 'Pushya', tamil: 'பூசம்', shortTamil: 'பூசம்', deity: 'Brihaspati', symbol: 'Lotus / Flower' },
  { index: 9,  sanskrit: 'Ashlesha', tamil: 'ஆயில்யம்', shortTamil: 'ஆயில்', deity: 'Sarpas / Nagas', symbol: 'Coiled Serpent' },
  { index: 10, sanskrit: 'Magha', tamil: 'மகம்', shortTamil: 'மகம்', deity: 'Pitrus', symbol: 'Royal Throne' },
  { index: 11, sanskrit: 'Purva Phalguni', tamil: 'பூரம்', shortTamil: 'பூரம்', deity: 'Bhaga', symbol: 'Hammock / Couch' },
  { index: 12, sanskrit: 'Uttara Phalguni', tamil: 'உத்திரம்', shortTamil: 'உத்தி', deity: 'Aryaman', symbol: 'Four Legs of Bed' },
  { index: 13, sanskrit: 'Hasta', tamil: 'ஹஸ்தம்', shortTamil: 'ஹஸ்த்', deity: 'Savitr / Surya', symbol: 'Open Hand / Palm' },
  { index: 14, sanskrit: 'Chitra', tamil: 'சித்திரை', shortTamil: 'சித்', deity: 'Vishwakarma / Tvashtar', symbol: 'Bright Pearl / Gem' },
  { index: 15, sanskrit: 'Swati', tamil: 'சுவாதி', shortTamil: 'சுவா', deity: 'Vayu', symbol: 'Coral / Young Shoot' },
  { index: 16, sanskrit: 'Vishakha', tamil: 'விசாகம்', shortTamil: 'விசா', deity: 'Indra & Agni', symbol: 'Triumphal Arch' },
  { index: 17, sanskrit: 'Anuradha', tamil: 'அனுஷம்', shortTamil: 'அனு', deity: 'Mitra', symbol: 'Row of Offerings / Staff' },
  { index: 18, sanskrit: 'Jyeshtha', tamil: 'கேட்டை', shortTamil: 'கேட்', deity: 'Indra', symbol: 'Circular Amulet' },
  { index: 19, sanskrit: 'Mula', tamil: 'மூலம்', shortTamil: 'மூலம்', deity: 'Nirriti', symbol: 'Tied Bunch of Roots' },
  { index: 20, sanskrit: 'Purva Ashadha', tamil: 'பூராடம்', shortTamil: 'பூரா', deity: 'Apas (Water)', symbol: 'Fan / Winnowing Basket' },
  { index: 21, sanskrit: 'Uttara Ashadha', tamil: 'உத்திராடம்', shortTamil: 'உத்திரா', deity: 'Vishwadevas', symbol: 'Elephant Tusk' },
  { index: 22, sanskrit: 'Shravana', tamil: 'திருவோணம்', shortTamil: 'திருவோ', deity: 'Maha Vishnu', symbol: 'Three Footprints / Ear' },
  { index: 23, sanskrit: 'Dhanishta', tamil: 'அவிட்டம்', shortTamil: 'அவிட்', deity: 'Ashta Vasus', symbol: 'Mridangam / Drum' },
  { index: 24, sanskrit: 'Shatabhisha', tamil: 'சதயம்', shortTamil: 'சத', deity: 'Varuna', symbol: 'Empty Circle / 100 Physicians' }, // Explicit Sathayam
  { index: 25, sanskrit: 'Purva Bhadrapada', tamil: 'பூரட்டாதி', shortTamil: 'பூரட்', deity: 'Aja Ekapada', symbol: 'Front of Funeral Cot' },
  { index: 26, sanskrit: 'Uttara Bhadrapada', tamil: 'உத்திரட்டாதி', shortTamil: 'உத்திரட்', deity: 'Ahir Budhnya', symbol: 'Back of Funeral Cot' },
  { index: 27, sanskrit: 'Revati', tamil: 'ரேவதி', shortTamil: 'ரேவ', deity: 'Pushan', symbol: 'Fish / Pair of Fish' }
];

// 30 Tithis
export interface TithiDef {
  index: number; // 1 to 30
  sanskrit: string;
  tamil: string;
  paksha: 'Shukla' | 'Krishna';
  sankalpamSuffix: string;
}

export const TITHIS: TithiDef[] = [
  // Shukla Paksha (1-15)
  { index: 1,  sanskrit: 'Pratipada', tamil: 'பிரதமை', paksha: 'Shukla', sankalpamSuffix: 'Prathamaayam' },
  { index: 2,  sanskrit: 'Dvitiya', tamil: 'துவிதியை', paksha: 'Shukla', sankalpamSuffix: 'Dvithiyaayam' },
  { index: 3,  sanskrit: 'Tritiya', tamil: 'திருதியை', paksha: 'Shukla', sankalpamSuffix: 'Thrithiyaayam' },
  { index: 4,  sanskrit: 'Chaturthi', tamil: 'சதுர்த்தி', paksha: 'Shukla', sankalpamSuffix: 'Chathurthyaam' },
  { index: 5,  sanskrit: 'Panchami', tamil: 'பஞ்சமி', paksha: 'Shukla', sankalpamSuffix: 'Panchamyaam' },
  { index: 6,  sanskrit: 'Shashthi', tamil: 'சஷ்டி', paksha: 'Shukla', sankalpamSuffix: 'Shashtyaam' },
  { index: 7,  sanskrit: 'Saptami', tamil: 'சப்தமி', paksha: 'Shukla', sankalpamSuffix: 'Sapthamyaam' },
  { index: 8,  sanskrit: 'Ashtami', tamil: 'அஷ்டமி', paksha: 'Shukla', sankalpamSuffix: 'Ashtamyaam' },
  { index: 9,  sanskrit: 'Navami', tamil: 'நவமி', paksha: 'Shukla', sankalpamSuffix: 'Navamyaam' },
  { index: 10, sanskrit: 'Dashami', tamil: 'தசமி', paksha: 'Shukla', sankalpamSuffix: 'Dashamyaam' },
  { index: 11, sanskrit: 'Ekadashi', tamil: 'ஏகாதசி', paksha: 'Shukla', sankalpamSuffix: 'Ekaadashyaam' },
  { index: 12, sanskrit: 'Dvadashi', tamil: 'துவாதசி', paksha: 'Shukla', sankalpamSuffix: 'Dvaadashyaam' },
  { index: 13, sanskrit: 'Trayodashi', tamil: 'திரயோதசி', paksha: 'Shukla', sankalpamSuffix: 'Thrayodashyaam' },
  { index: 14, sanskrit: 'Chaturdashi', tamil: 'சதுர்தசி', paksha: 'Shukla', sankalpamSuffix: 'Chathurdashyaam' },
  { index: 15, sanskrit: 'Purnima', tamil: 'பௌர்ணமி', paksha: 'Shukla', sankalpamSuffix: 'Pournamaasyaam' },

  // Krishna Paksha (16-30)
  { index: 16, sanskrit: 'Pratipada', tamil: 'பிரதமை', paksha: 'Krishna', sankalpamSuffix: 'Prathamaayam' },
  { index: 17, sanskrit: 'Dvitiya', tamil: 'துவிதியை', paksha: 'Krishna', sankalpamSuffix: 'Dvithiyaayam' },
  { index: 18, sanskrit: 'Tritiya', tamil: 'திருதியை', paksha: 'Krishna', sankalpamSuffix: 'Thrithiyaayam' },
  { index: 19, sanskrit: 'Chaturthi', tamil: 'சதுர்த்தி', paksha: 'Krishna', sankalpamSuffix: 'Chathurthyaam' },
  { index: 20, sanskrit: 'Panchami', tamil: 'பஞ்சமி', paksha: 'Krishna', sankalpamSuffix: 'Panchamyaam' },
  { index: 21, sanskrit: 'Shashthi', tamil: 'சஷ்டி', paksha: 'Krishna', sankalpamSuffix: 'Shashtyaam' },
  { index: 22, sanskrit: 'Saptami', tamil: 'சப்தமி', paksha: 'Krishna', sankalpamSuffix: 'Sapthamyaam' },
  { index: 23, sanskrit: 'Ashtami', tamil: 'அஷ்டமி', paksha: 'Krishna', sankalpamSuffix: 'Ashtamyaam' },
  { index: 24, sanskrit: 'Navami', tamil: 'நவமி', paksha: 'Krishna', sankalpamSuffix: 'Navamyaam' },
  { index: 25, sanskrit: 'Dashami', tamil: 'தசமி', paksha: 'Krishna', sankalpamSuffix: 'Dashamyaam' },
  { index: 26, sanskrit: 'Ekadashi', tamil: 'ஏகாதசி', paksha: 'Krishna', sankalpamSuffix: 'Ekaadashyaam' },
  { index: 27, sanskrit: 'Dvadashi', tamil: 'துவாதசி', paksha: 'Krishna', sankalpamSuffix: 'Dvaadashyaam' },
  { index: 28, sanskrit: 'Trayodashi', tamil: 'திரயோதசி', paksha: 'Krishna', sankalpamSuffix: 'Thrayodashyaam' },
  { index: 29, sanskrit: 'Chaturdashi', tamil: 'சதுர்தசி', paksha: 'Krishna', sankalpamSuffix: 'Chathurdashyaam' },
  { index: 30, sanskrit: 'Amavasya', tamil: 'அமாவாசை', paksha: 'Krishna', sankalpamSuffix: 'Amaavaasyaam' }
];

// 27 Yogas
export const YOGAS: NamePair[] = [
  { sanskrit: 'Vishkambha', tamil: 'விஷ்கம்பம்' },
  { sanskrit: 'Priti', tamil: 'ப்ரீதி' },
  { sanskrit: 'Ayushman', tamil: 'ஆயுஷ்மான்' },
  { sanskrit: 'Saubhagya', tamil: 'சௌபாக்யம்' },
  { sanskrit: 'Shobhana', tamil: 'சோபனம்' },
  { sanskrit: 'Atiganda', tamil: 'அதிகண்டம்' },
  { sanskrit: 'Sukarma', tamil: 'சுகர்மம்' },
  { sanskrit: 'Dhriti', tamil: 'திருதி' },
  { sanskrit: 'Shula', tamil: 'சூலம்' },
  { sanskrit: 'Ganda', tamil: 'கண்டம்' },
  { sanskrit: 'Vriddhi', tamil: 'விருத்தி' },
  { sanskrit: 'Dhruva', tamil: 'துருவம்' },
  { sanskrit: 'Vyaghata', tamil: 'வியாகாதம்' },
  { sanskrit: 'Harshana', tamil: 'ஹர்ஷணம்' },
  { sanskrit: 'Vajra', tamil: 'வஜ்ரம்' },
  { sanskrit: 'Siddhi', tamil: 'சித்தி' },
  { sanskrit: 'Vyatipata', tamil: 'வியதீபாதம்' },
  { sanskrit: 'Variyan', tamil: 'வரீயான்' },
  { sanskrit: 'Parigha', tamil: 'பரிகம்' },
  { sanskrit: 'Shiva', tamil: 'சிவம்' },
  { sanskrit: 'Siddha', tamil: 'சித்தம்' },
  { sanskrit: 'Sadhya', tamil: 'சாத்யம்' },
  { sanskrit: 'Shubha', tamil: 'சுபம்' },
  { sanskrit: 'Shukla', tamil: 'சுப்ரம்' },
  { sanskrit: 'Brahma', tamil: 'பிராமியம்' },
  { sanskrit: 'Indra', tamil: 'ஐந்திரம்' },
  { sanskrit: 'Vaidhriti', tamil: 'வைதிருதி' }
];

// 11 Karanas
export const KARANAS: NamePair[] = [
  { sanskrit: 'Bava', tamil: 'பவம்' },
  { sanskrit: 'Balava', tamil: 'பாலவம்' },
  { sanskrit: 'Kaulava', tamil: 'கௌலவம்' },
  { sanskrit: 'Taitila', tamil: 'தைதுலை' },
  { sanskrit: 'Gara', tamil: 'கரசை' },
  { sanskrit: 'Vanija', tamil: 'வனசை' },
  { sanskrit: 'Vishti (Bhadra)', tamil: 'பத்திரை (விஷ்டி)' },
  { sanskrit: 'Shakuni', tamil: 'சகுனி' },
  { sanskrit: 'Chatushpada', tamil: 'சதுஷ்பாதம்' },
  { sanskrit: 'Naga', tamil: 'நாகவம்' },
  { sanskrit: 'Kinstughna', tamil: 'கிம்ஸ்துக்னம்' }
];

// 7 Varas (Weekdays)
export const VARAS: NamePair[] = [
  { sanskrit: 'Bhanuvasara (Ravivasara)', tamil: 'ஞாயிற்றுக்கிழமை' },
  { sanskrit: 'Somavasara', tamil: 'திங்கட்கிழமை' },
  { sanskrit: 'Bhaumavasara (Mangalavasara)', tamil: 'செவ்வாய்க்கிழமை' },
  { sanskrit: 'Saumyavasara (Budhavasara)', tamil: 'புதன்கிழமை' },
  { sanskrit: 'Guruvasara (Brihaspativasara)', tamil: 'வியாழக்கிழமை' },
  { sanskrit: 'Bhriguvasara (Shukravasara)', tamil: 'வெள்ளிக்கிழமை' },
  { sanskrit: 'Sthiravasara (Shanivasara)', tamil: 'சனிக்கிழமை' }
];

// 6 Rithus (Seasons)
export interface RithuDef {
  index: number;
  sanskrit: string;
  tamil: string;
  solarMonths: number[]; // Indices of solar months (0 = Mesha/Chithirai)
  sankalpamTerm: string;
}

export const RITHUS: RithuDef[] = [
  { index: 0, sanskrit: 'Vasanta', tamil: 'வசந்த ருது', solarMonths: [0, 1], sankalpamTerm: 'Vasantha' },     // Chithirai, Vaikasi
  { index: 1, sanskrit: 'Grishma', tamil: 'கிரீஷ்ம ருது', solarMonths: [2, 3], sankalpamTerm: 'Greeshma' },     // Aani, Aadi
  { index: 2, sanskrit: 'Varsha', tamil: 'வர்ஷ ருது', solarMonths: [4, 5], sankalpamTerm: 'Varsha' },         // Avani, Purattasi
  { index: 3, sanskrit: 'Sharad', tamil: 'சரத் ருது', solarMonths: [6, 7], sankalpamTerm: 'Sharath' },         // Aippasi, Karthigai
  { index: 4, sanskrit: 'Hemanta', tamil: 'ஹேமந்த ருது', solarMonths: [8, 9], sankalpamTerm: 'Hemantha' },     // Margazhi, Thai
  { index: 5, sanskrit: 'Shishira', tamil: 'சிசிர ருது', solarMonths: [10, 11], sankalpamTerm: 'Shishira' }    // Maasi, Panguni
];

// 12 Rashis (Zodiac signs)
export interface RashiDef {
  index: number; // 0 to 11
  sanskrit: string;
  tamil: string;
  lord: string;
}

export const RASHIS: RashiDef[] = [
  { index: 0,  sanskrit: 'Mesha (Aries)', tamil: 'மேஷம்', lord: 'Kuja (Mars)' },
  { index: 1,  sanskrit: 'Rishabha (Taurus)', tamil: 'ரிஷபம்', lord: 'Shukra (Venus)' },
  { index: 2,  sanskrit: 'Mithuna (Gemini)', tamil: 'மிதுனம்', lord: 'Budha (Mercury)' },
  { index: 3,  sanskrit: 'Kataka (Cancer)', tamil: 'கடகம்', lord: 'Chandra (Moon)' },
  { index: 4,  sanskrit: 'Simha (Leo)', tamil: 'சிம்மம்', lord: 'Surya (Sun)' },
  { index: 5,  sanskrit: 'Kanya (Virgo)', tamil: 'கன்னி', lord: 'Budha (Mercury)' },
  { index: 6,  sanskrit: 'Tula (Libra)', tamil: 'துலாம்', lord: 'Shukra (Venus)' },
  { index: 7,  sanskrit: 'Vrischika (Scorpio)', tamil: 'விருச்சிகம்', lord: 'Kuja (Mars)' },
  { index: 8,  sanskrit: 'Dhanus (Sagittarius)', tamil: 'தனுசு', lord: 'Guru (Jupiter)' },
  { index: 9,  sanskrit: 'Makara (Capricorn)', tamil: 'மகரம்', lord: 'Shani (Saturn)' },
  { index: 10, sanskrit: 'Kumbha (Aquarius)', tamil: 'கும்பம்', lord: 'Shani (Saturn)' },
  { index: 11, sanskrit: 'Meena (Pisces)', tamil: 'மீனம்', lord: 'Guru (Jupiter)' }
];

export const MIN_PANCHANGAM_YEAR = 1950;
export const MAX_PANCHANGAM_YEAR = 2075;

export function getYearOptions(selectedYear?: number): number[] {
  const years: number[] = [];
  const start = selectedYear && selectedYear < MIN_PANCHANGAM_YEAR ? selectedYear : MIN_PANCHANGAM_YEAR;
  const end = selectedYear && selectedYear > MAX_PANCHANGAM_YEAR ? selectedYear : MAX_PANCHANGAM_YEAR;
  for (let y = start; y <= end; y++) {
    years.push(y);
  }
  return years;
}

