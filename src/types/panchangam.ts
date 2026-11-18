export type SupportedLanguage = 'ta' | 'en' | 'sa' | 'te' | 'kn' | 'ml' | 'mr' | 'bn';

export interface LocationPreset {
  id: string;
  name: string;
  stateCountry: string;
  latitude: number;
  longitude: number;
  timezone: string;
  elevationMeters?: number;
}

export interface PlanetaryPositions {
  sunSiderealLon: number;
  sunRashiIndex: number;
  sunRashiNameSanskrit: string;
  sunRashiNameTamil: string;
  sunDegreesInRashi: number;
  moonSiderealLon: number;
  moonRashiIndex: number;
  moonRashiNameSanskrit: string;
  moonRashiNameTamil: string;
  moonDegreesInRashi: number;
  ayanamsa: number;
}

export interface TimeInterval {
  start: string; // HH:MM AM/PM
  end: string;
  startTimeIso?: string;
  endTimeIso?: string;
}

export interface TithiInfo {
  index: number; // 1 to 30
  nameSanskrit: string;
  nameTamil: string;
  paksha: 'Shukla' | 'Krishna';
  pakshaTamil: 'சுக்கில பக்ஷம்' | 'கிருஷ்ண பக்ஷம்';
  endTime: string;
  endTimeNazhigai?: string;
  endTimeIso?: string;
  isWholeDay: boolean;
  nextTithiNameSanskrit?: string;
  nextTithiNameTamil?: string;
}

export interface NakshatraInfo {
  index: number; // 1 to 27
  nameSanskrit: string;
  nameTamil: string;
  pada: number; // 1 to 4
  endTime: string;
  endTimeNazhigai?: string;
  endTimeIso?: string;
  isWholeDay: boolean;
  nextNakshatraNameSanskrit?: string;
  nextNakshatraNameTamil?: string;
  rulingDeity?: string;
}

export interface YogaInfo {
  index: number; // 1 to 27
  nameSanskrit: string;
  nameTamil: string;
  endTime: string;
  endTimeNazhigai?: string;
}

export interface KaranaInfo {
  index: number;
  nameSanskrit: string;
  nameTamil: string;
  endTime: string;
  endTimeNazhigai?: string;
}

export interface MuhurthamIntervals {
  rahuKalam: TimeInterval;
  yamaGandam: TimeInterval;
  gulikaKalam: TimeInterval;
  abhijitMuhurtham: TimeInterval;
  durmuhurtham: TimeInterval[];
  amritaKalam?: TimeInterval;
  brahmaMuhurtham: TimeInterval;
}

export interface SunMoonTimes {
  sunrise: string;
  sunset: string;
  sunriseNazhigai?: string;
  sunsetNazhigai?: string;
  dayLengthNazhigai?: string;
  solarNoon: string;
  moonrise: string;
  moonset: string;
  dayLengthMinutes: number;
  desantaraMinutes?: number;
  charaMinutes?: number;
}

export interface SolarMonthInfo {
  index: number; // 0 to 11 (0 = Mesha/Chithirai)
  nameSanskrit: string;
  nameTamil: string;
  shortTamil: string;
  dayOfMonth: number;
  solarSignName: string;
  sankrantiTimeStr?: string;
  sankrantiPunyaKalaRule?: string;
}

export type HoraPlanet = 'Sun' | 'Venus' | 'Mercury' | 'Moon' | 'Saturn' | 'Jupiter' | 'Mars';
export type HoraNature = 'Benefic' | 'Moderate' | 'Malefic';

export interface HoraSlot {
  horaNumber: number; // 1 to 24 (1-12 Day, 13-24 Night)
  isDaytime: boolean;
  planet: HoraPlanet;
  planetSanskrit: string;
  planetTamil: string;
  nature: HoraNature;
  start: string;
  end: string;
  startMinutesFromMidnight: number;
  endMinutesFromMidnight: number;
}

export interface SriVaishnavaNirnayaInfo {
  ekadashiStatus: 'vaishnava_suddha' | 'vaishnava_viddha_next_day' | 'dashami_viddha_rejected' | 'none';
  dashamiViddhaInArunodaya: boolean;
  arunodayaWindow: string; // e.g. "04:28 AM – 06:04 AM (96 mins)"
  amavasyaAparahnaStatus: 'aparahna_vyapini' | 'sunrise_only' | 'none';
  isAmavasyaTarpanamDay: boolean;
  sankrantiRuleApplied: string;
  punyaKalaWindow?: string;
}

export interface VakyaDiagnosticBreakdown {
  rawVakyaMoonLon: number;
  rawVakyaSunLon: number;
  bhujantaraAppliedArcMin: number;
  elongationDeg: number;
  exactTithiEndIST: string;
}

export interface EngineRoutingMetadata {
  architecture: 'Hybrid (Vakya + Drik)';
  ritualCoreEngine: 'Vakya (Surya Siddhanta / Vararuci)';
  observationalCoreEngine: 'Drik Ganitha';
  vakyaEpochCalibrationDays: number;
  chandraVakyaCycleDay: number; // 1..248
  kaliAharganaUjjain?: number;
  vakyaConfig?: {
    moonBijaArcMin: number;
    kendraOffsetDays: number;
    sunBijaArcMin: number;
    dhruvaPerKhandaDeg: number;
  };
  diagnostics?: VakyaDiagnosticBreakdown;
  nirnaya: SriVaishnavaNirnayaInfo;
}

export interface JatakamPlanetPosition {
  planet: 'Surya' | 'Chandra' | 'Mangala' | 'Budha' | 'Guru' | 'Shukra' | 'Shani' | 'Rahu' | 'Ketu';
  planetTamil: string;
  siderealLon: number;
  rashiIndex: number;
  rashiNameSanskrit: string;
  rashiNameTamil: string;
  degreesInRashi: number;
  nakshatraIndex: number;
  nakshatraNameSanskrit: string;
  nakshatraNameTamil: string;
  pada: number;
  isRetrograde: boolean;
  speedDegPerDay: number;
}

export interface MoudhyamStatus {
  date: string;
  isGuruMoudhyam: boolean;
  guruSeparationDeg: number;
  guruStatusText: string;
  isShukraMoudhyam: boolean;
  shukraSeparationDeg: number;
  shukraIsRetrograde: boolean;
  shukraStatusText: string;
  anyMoudhyam: boolean;
}

export interface DrikEclipseVisibility {
  eclipseId: string;
  isLocallyVisible: boolean;
  localStatusLabel: string;
  localSparshaKalam: string;
  localMadhyaKalam: string;
  localMokshaKalam: string;
  localObservanceRequired: boolean;
}

export interface DailyPanchangamData {
  date: string; // YYYY-MM-DD
  timezone?: string;
  dayOfWeekSanskrit: string;
  dayOfWeekTamil: string;
  samvatsara: {
    index: number;
    nameSanskrit: string;
    nameTamil: string;
  };
  ayanam: {
    nameSanskrit: 'Uttarayana' | 'Dakshinayana';
    nameTamil: 'உத்தராயணம்' | 'தக்ஷிணாயணம்';
  };
  rithu: {
    nameSanskrit: string;
    nameTamil: string;
  };
  solarMonth: SolarMonthInfo;
  tithi: TithiInfo;
  nakshatra: NakshatraInfo;
  yoga: YogaInfo;
  karana: KaranaInfo;
  times: SunMoonTimes;
  muhurtham: MuhurthamIntervals;
  positions: PlanetaryPositions;
  sunriseHora: HoraSlot;
  horas: HoraSlot[];
  specialObservances: string[];
  isEkadashi: boolean;
  isAmavasya: boolean;
  isPurnima: boolean;
  isSankranti: boolean;
  isThiruvonam: boolean;
  engineMetadata?: EngineRoutingMetadata;
  sankalpamText: {
    sanskrit: string;
    transliteration: string;
    tamilMeaning: string;
    meanings: Record<string, string>;
    mantraByLanguage?: Record<string, string>;
    ttsRecitation: string;
  };
}

export type TaraQuality = 'very-good' | 'good' | 'bad' | 'very-bad';

export interface TaraSegment {
  taraNumber: number; // 1 to 9
  taraNameSanskrit: string;
  taraNameTamil: string;
  quality: TaraQuality;
  startTime: string;
  endTime: string;
  nakshatraName: string;
}

export interface ChandraSegment {
  houseFromNatal: number; // 1 to 12
  chandraNameSanskrit: string;
  chandraNameTamil: string;
  quality: TaraQuality;
  startTime: string;
  endTime: string;
  rashiName: string;
}

export interface TimelineInterval {
  startMinutes: number; // 0 to 1440
  endMinutes: number;   // 0 to 1440
  startTime24: string;  // "HH:mm" (e.g. "00:00", "14:35")
  endTime24: string;    // "HH:mm" (e.g. "14:35", "24:00")
  nakshatraIndex: number;
  nakshatraNameTamil: string;
  nakshatraNameSanskrit: string;
  rashiIndex: number;
  rashiNameTamil: string;
  rashiNameSanskrit: string;
  taraNumber: number;
  taraNameSanskrit: string;
  taraNameTamil: string;
  taraQuality: TaraQuality;
  chandraHouse: number;
  chandraNameSanskrit: string;
  chandraNameTamil: string;
  chandraQuality: TaraQuality;
  combinedQuality: TaraQuality;
  combinedLabelEnglish: string;
  combinedLabelTamil: string;
}

export interface DayTimelineData {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayNum: number;
  dayOfWeekIndex?: number;
  dayOfWeekShort: string;
  dayOfWeekTamil: string;
  solarMonthIndex?: number;
  solarMonthTamil: string;
  solarMonthShortTamil: string;
  solarDay: number;
  nakshatraIndex?: number;
  nakshatraTamil: string;
  nakshatraSanskrit: string;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  tithiIndex?: number;
  tithiPaksha?: 'Shukla' | 'Krishna';
  tithiTamil?: string;
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
  sunriseMinutesFromMidnight?: number;
  intervals: TimelineInterval[];
  taraSegments: TaraSegment[];
  chandraSegments: ChandraSegment[];
  rahuKalam24: { start: string; end: string };
  yamagandam24: { start: string; end: string };
  abhijit24: { start: string; end: string };
}

export interface DayTarabalamData {
  date: string;
  dayOfMonth: number;
  dayOfWeek: string;
  solarMonthShortTamil: string;
  tithiShort: string;
  nakshatraShort: string;
  taraSegments: TaraSegment[];
  chandraSegments: ChandraSegment[];
  rahuKalam: string;
  yamaGandam: string;
  abhijit: string;
}

export interface VaishnavaFestival {
  id: string;
  nameEnglish: string;
  nameTamil: string;
  category: 'Ekadashi' | 'Sankranti' | 'Azhvar' | 'Acharya' | 'Bhagavan' | 'Vratam' | 'Utsavam' | 'Tarpanam';
  secondaryCategories?: ('Ekadashi' | 'Sankranti' | 'Azhvar' | 'Acharya' | 'Bhagavan' | 'Vratam' | 'Utsavam' | 'Tarpanam')[];
  aliases?: string[];
  date: string;
  solarMonth: string;
  solarMonthIndex?: number;
  solarDay?: number;
  tithiIndex?: number;
  tithiPaksha?: 'Shukla' | 'Krishna';
  nakshatraIndex?: number;
  dayOfWeekIndex?: number;
  tithiOrStar: string;
  tithiEndTime?: string;
  tithiEndTimeNazhigai?: string;
  nakshatraEndTime?: string;
  nakshatraEndTimeNazhigai?: string;
  significance: string;
  customs: string;
}

export interface AzhvarCriticalDate {
  id: string;
  azhvarName: string;
  azhvarTamil: string;
  birthStarSanskrit: string;
  birthStarTamil: string;
  birthSolarMonthSanskrit: string;
  birthSolarMonthTamil: string;
  pasuramCount: number;
  avatarPlace: string;
  observanceDatesThisYear: {
    date: string;
    isAnnualJayanthi: boolean;
    description: string;
  }[];
}
