import { LocationPreset, SupportedLanguage } from '../types/panchangam';
import { SamvatsaraDataset, SamvatsaraDayRow } from './samvatsaraData';
import {
  SpecialObservanceEntry,
  getStructuredSpecialItemsForDay,
} from './specialObservances';
import {
  formatLocalizedClockTime,
  formatLocalizedNazhigai,
  getLocalizedKarana,
  getLocalizedLocationName,
  getLocalizedNakshatra,
  getLocalizedRashi,
  getLocalizedSamvatsara,
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  getLocalizedYoga,
  getTransliteratedSanskritVasara,
  MUHURTHAM_TERMS,
} from './language';

export type CalendarExportTarget = 'google' | 'apple' | 'outlook';
export type CalendarExportScope = 'all' | 'specials';

export const GOOGLE_CALENDAR_IMPORT_URL =
  'https://calendar.google.com/calendar/u/0/r/settings/export';

interface CalendarFieldLabels {
  samvatsaram: string;
  maasam: string;
  vasaram: string;
  nakshatram: string;
  tithi: string;
  yogam: string;
  karanam: string;
  suryaRashi: string;
  chandraRashi: string;
  sunrise: string;
  sunset: string;
  till: string;
  specialToday: string;
  location: string;
}

const FIELD_LABELS: Record<SupportedLanguage, CalendarFieldLabels> = {
  en: {
    samvatsaram: 'Samvatsaram',
    maasam: 'Maasam',
    vasaram: 'Vasaram',
    nakshatram: 'Nakshathiram',
    tithi: 'Tithi',
    yogam: 'Yogam',
    karanam: 'Karanam',
    suryaRashi: 'Surya Rashi',
    chandraRashi: 'Chandra Rashi',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    till: 'till',
    specialToday: 'Special Today',
    location: 'Location',
  },
  ta: {
    samvatsaram: 'ஸம்வத்ஸரம்',
    maasam: 'மாதம்',
    vasaram: 'வாஸரம்',
    nakshatram: 'நக்ஷத்திரம்',
    tithi: 'திதி',
    yogam: 'யோகம்',
    karanam: 'கரணம்',
    suryaRashi: 'சூரிய ராசி',
    chandraRashi: 'சந்திர ராசி',
    sunrise: 'உதயம்',
    sunset: 'அஸ்தமனம்',
    till: 'வரை',
    specialToday: 'விசேஷங்கள்',
    location: 'இடம்',
  },
  sa: {
    samvatsaram: 'संवत्सरः',
    maasam: 'मासः',
    vasaram: 'वासरः',
    nakshatram: 'नक्षत्रम्',
    tithi: 'तिथिः',
    yogam: 'योगः',
    karanam: 'करणम्',
    suryaRashi: 'सूर्यराशिः',
    chandraRashi: 'चन्द्रराशिः',
    sunrise: 'सूर्योदयः',
    sunset: 'सूर्यास्तः',
    till: 'पर्यन्तम्',
    specialToday: 'विशेषाः',
    location: 'स्थानम्',
  },
  te: {
    samvatsaram: 'సంవత్సరము',
    maasam: 'మాసము',
    vasaram: 'వాసరము',
    nakshatram: 'నక్షత్రము',
    tithi: 'తిథి',
    yogam: 'యోగము',
    karanam: 'కరణము',
    suryaRashi: 'సూర్య రాశి',
    chandraRashi: 'చంద్ర రాశి',
    sunrise: 'సూర్యోదయం',
    sunset: 'సూర్యాస్తమయం',
    till: 'వరకు',
    specialToday: 'విశేషాలు',
    location: 'ప్రదేశం',
  },
  kn: {
    samvatsaram: 'ಸಂವತ್ಸರ',
    maasam: 'ಮಾಸ',
    vasaram: 'ವಾಸರ',
    nakshatram: 'ನಕ್ಷತ್ರ',
    tithi: 'ತಿಥಿ',
    yogam: 'ಯೋಗ',
    karanam: 'ಕರಣ',
    suryaRashi: 'ಸೂರ್ಯ ರಾಶಿ',
    chandraRashi: 'ಚಂದ್ರ ರಾಶಿ',
    sunrise: 'ಸೂರ್ಯೋದಯ',
    sunset: 'ಸೂರ್ಯಾಸ್ತ',
    till: 'ವರೆಗೆ',
    specialToday: 'ವಿಶೇಷಗಳು',
    location: 'ಸ್ಥಳ',
  },
  ml: {
    samvatsaram: 'സംവത്സരം',
    maasam: 'മാസം',
    vasaram: 'വാസരം',
    nakshatram: 'നക്ഷത്രം',
    tithi: 'തിഥി',
    yogam: 'യോഗം',
    karanam: 'കരണം',
    suryaRashi: 'സൂര്യ രാശി',
    chandraRashi: 'ചന്ദ്ര രാശി',
    sunrise: 'സൂര്യോദയം',
    sunset: 'സൂര്യാസ്തമയം',
    till: 'വരെ',
    specialToday: 'വിശേഷങ്ങൾ',
    location: 'സ്ഥലം',
  },
  mr: {
    samvatsaram: 'संवत्सर',
    maasam: 'मास',
    vasaram: 'वासर',
    nakshatram: 'नक्षत्र',
    tithi: 'तिथी',
    yogam: 'योग',
    karanam: 'करण',
    suryaRashi: 'सूर्य राशी',
    chandraRashi: 'चंद्र राशी',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    till: 'पर्यंत',
    specialToday: 'विशेष',
    location: 'स्थान',
  },
  bn: {
    samvatsaram: 'সংবৎসর',
    maasam: 'মাস',
    vasaram: 'বাসর',
    nakshatram: 'নক্ষত্র',
    tithi: 'তিথি',
    yogam: 'যোগ',
    karanam: 'করণ',
    suryaRashi: 'সূর্য রাশি',
    chandraRashi: 'চন্দ্র রাশি',
    sunrise: 'সূর্যোদয়',
    sunset: 'সূর্যাস্ত',
    till: 'পর্যন্ত',
    specialToday: 'বিশেষ দিন',
    location: 'স্থান',
  },
};

function formatYyyymmdd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function formatNextDayYyyymmdd(date: Date): string {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return formatYyyymmdd(next);
}

function formatUtcStamp(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * RFC 5545 Section 3.1 line folding at 75 UTF-8 octets without splitting multibyte characters.
 */
function foldIcsLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) {
    return line;
  }

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  let maxBytes = 75;

  for (const ch of line) {
    const chBytes = encoder.encode(ch).length;
    if (currentBytes + chBytes > maxBytes && current.length > 0) {
      chunks.push(current);
      current = ch;
      currentBytes = chBytes;
      maxBytes = 74; // Reserve 1 byte for leading folding space on continuation lines
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks.join('\r\n ');
}

function cleanRashi(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, '').trim();
}

function buildDayEventText(
  dataset: SamvatsaraDataset,
  row: SamvatsaraDayRow,
  location: LocationPreset,
  language: SupportedLanguage,
  specialsByDate: Map<string, SpecialObservanceEntry[]>
): {
  summary: string;
  description: string;
  locationLabel: string;
  specialItems: string[];
} {
  const isEn = language === 'en';
  const f = FIELD_LABELS[language] || FIELD_LABELS.en;
  const p = row.panchangam;

  const samvatsaramName = isEn
    ? dataset.samvatsaraSanskrit
    : getLocalizedSamvatsara(dataset.samvatsaraIndex, language);

  const maasamName = isEn
    ? p.solarMonth.nameSanskrit
    : getLocalizedSolarMonth(p.solarMonth.index, language).name;
  const maasamDateStr = `${maasamName} ${p.solarMonth.dayOfMonth}`;

  const vasaraStr = getTransliteratedSanskritVasara(row.dayOfWeek, language);

  const nakName = isEn
    ? p.nakshatra.nameSanskrit
    : getLocalizedNakshatra(p.nakshatra.index, language);
  const nakNa = formatLocalizedNazhigai(p.nakshatra.endTimeNazhigai, language);
  const nakEnd = formatLocalizedClockTime(p.nakshatra.endTime, language);

  const tithiName = isEn
    ? `${p.tithi.paksha} ${p.tithi.nameSanskrit}`
    : getLocalizedTithiName(p.tithi.index, language);
  const tithiNa = formatLocalizedNazhigai(p.tithi.endTimeNazhigai, language);
  const tithiEnd = formatLocalizedClockTime(p.tithi.endTime, language);

  const yogaName = isEn
    ? p.yoga.nameSanskrit
    : getLocalizedYoga(p.yoga.index, language);
  const yogaNa = formatLocalizedNazhigai(p.yoga.endTimeNazhigai, language);
  const yogaEnd = formatLocalizedClockTime(p.yoga.endTime, language);

  const karanaName = isEn
    ? p.karana.nameSanskrit
    : getLocalizedKarana(p.karana.index, language);
  const karanaNa = formatLocalizedNazhigai(p.karana.endTimeNazhigai, language);
  const karanaEnd = formatLocalizedClockTime(p.karana.endTime, language);

  const sunRashi = isEn
    ? `${cleanRashi(p.positions.sunRashiNameSanskrit)} ${p.positions.sunDegreesInRashi.toFixed(1)}°`
    : `${getLocalizedRashi(p.positions.sunRashiIndex, language)} ${p.positions.sunDegreesInRashi.toFixed(1)}°`;
  const moonRashi = isEn
    ? `${cleanRashi(p.positions.moonRashiNameSanskrit)} ${p.positions.moonDegreesInRashi.toFixed(1)}°`
    : `${getLocalizedRashi(p.positions.moonRashiIndex, language)} ${p.positions.moonDegreesInRashi.toFixed(1)}°`;

  const sunrise = formatLocalizedClockTime(p.times.sunrise, language);
  const sunset = formatLocalizedClockTime(p.times.sunset, language);

  const brahma = `${formatLocalizedClockTime(p.muhurtham.brahmaMuhurtham.start, language)}–${formatLocalizedClockTime(p.muhurtham.brahmaMuhurtham.end, language)}`;
  const rahu = `${formatLocalizedClockTime(p.muhurtham.rahuKalam.start, language)}–${formatLocalizedClockTime(p.muhurtham.rahuKalam.end, language)}`;
  const yama = `${formatLocalizedClockTime(p.muhurtham.yamaGandam.start, language)}–${formatLocalizedClockTime(p.muhurtham.yamaGandam.end, language)}`;
  const gulika = `${formatLocalizedClockTime(p.muhurtham.gulikaKalam.start, language)}–${formatLocalizedClockTime(p.muhurtham.gulikaKalam.end, language)}`;
  const abhijit = `${formatLocalizedClockTime(p.muhurtham.abhijitMuhurtham.start, language)}–${formatLocalizedClockTime(p.muhurtham.abhijitMuhurtham.end, language)}`;

  const specialItems = getStructuredSpecialItemsForDay(
    specialsByDate,
    p,
    language
  ).map((entry) => entry.primary);

  const locationLabel = getLocalizedLocationName(location, language);

  const summaryBase = `${maasamDateStr} • ${nakName} • ${tithiName}`;
  const summary =
    specialItems.length > 0
      ? `${summaryBase} ★ ${specialItems[0]}`
      : summaryBase;

  const lines: string[] = [
    `${f.samvatsaram}: ${samvatsaramName} (${dataset.startYear}–${dataset.endYear})`,
    `${f.maasam}: ${maasamDateStr} | ${f.vasaram}: ${vasaraStr}`,
    `${f.nakshatram}: ${nakName} — ${nakNa} (${f.till} ${nakEnd})`,
    `${f.tithi}: ${tithiName} — ${tithiNa} (${f.till} ${tithiEnd})`,
    `${f.yogam}: ${yogaName} (${yogaNa}, ${f.till} ${yogaEnd})`,
    `${f.karanam}: ${karanaName} (${karanaNa}, ${f.till} ${karanaEnd})`,
    `${f.suryaRashi}: ${sunRashi} | ${f.chandraRashi}: ${moonRashi}`,
    `${f.sunrise}: ${sunrise} | ${f.sunset}: ${sunset}`,
    `${MUHURTHAM_TERMS.brahmaMuhurtham.translations[language]}: ${brahma}`,
    `${MUHURTHAM_TERMS.rahuKalam.translations[language]}: ${rahu}`,
    `${MUHURTHAM_TERMS.yamagandam.translations[language]}: ${yama}`,
    `${MUHURTHAM_TERMS.gulikaKalam.translations[language]}: ${gulika}`,
    `${MUHURTHAM_TERMS.abhijitMuhurtham.translations[language]}: ${abhijit}`,
  ];

  if (specialItems.length > 0) {
    lines.push(`${f.specialToday}: ${specialItems.join(' | ')}`);
  }

  lines.push(`${f.location}: ${locationLabel}`);

  return {
    summary,
    description: lines.join('\n'),
    locationLabel,
    specialItems,
  };
}

export function countSamvatsaraSpecialDays(
  dataset: SamvatsaraDataset,
  language: SupportedLanguage,
  specialsByDate: Map<string, SpecialObservanceEntry[]>
): number {
  let count = 0;
  for (const maasam of dataset.maasams) {
    for (const row of maasam.rows) {
      const items = getStructuredSpecialItemsForDay(
        specialsByDate,
        row.panchangam,
        language
      );
      if (items.length > 0) {
        count++;
      }
    }
  }
  return count;
}

export function buildSamvatsaraIcsContent(
  dataset: SamvatsaraDataset,
  location: LocationPreset,
  language: SupportedLanguage,
  specialsByDate: Map<string, SpecialObservanceEntry[]>,
  scope: CalendarExportScope = 'all'
): { icsContent: string; eventCount: number; calendarName: string } {
  const isEn = language === 'en';
  const samvatsaraTitle = isEn
    ? `${dataset.samvatsaraSanskrit} Samvatsaram`
    : `${getLocalizedSamvatsara(dataset.samvatsaraIndex, language)} ${(FIELD_LABELS[language] || FIELD_LABELS.en).samvatsaram}`;
  const locationLabel = getLocalizedLocationName(location, language);
  const calendarName = `${samvatsaraTitle} (${dataset.startYear}-${dataset.endYear}) - ${locationLabel}`;
  const dtStamp = formatUtcStamp(new Date());
  const locSlug = (location.id || location.name || 'location')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sri Vaishnava Panchangam//Samvatsara Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
    `X-WR-CALDESC:${escapeIcsText(`Sri Vaishnava Panchangam — ${calendarName}`)}`,
  ];

  if (location.timezone) {
    lines.push(`X-WR-TIMEZONE:${escapeIcsText(location.timezone)}`);
  }

  let eventCount = 0;

  for (const maasam of dataset.maasams) {
    for (const row of maasam.rows) {
      const built = buildDayEventText(
        dataset,
        row,
        location,
        language,
        specialsByDate
      );

      if (scope === 'specials' && built.specialItems.length === 0) {
        continue;
      }

      const startStr = formatYyyymmdd(row.dateObj);
      const endStr = formatNextDayYyyymmdd(row.dateObj);
      const uid = `svp-${dataset.startYear}-${startStr}-${locSlug}-${scope}@srivaishnavapanchangam`;
      const categories =
        built.specialItems.length > 0
          ? 'Panchangam,Samvatsaram,Special Observance'
          : 'Panchangam,Samvatsaram';

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART;VALUE=DATE:${startStr}`,
        `DTEND;VALUE=DATE:${endStr}`,
        'TRANSP:TRANSPARENT',
        `SUMMARY:${escapeIcsText(built.summary)}`,
        `DESCRIPTION:${escapeIcsText(built.description)}`,
        `LOCATION:${escapeIcsText(built.locationLabel)}`,
        `CATEGORIES:${categories}`,
        'END:VEVENT'
      );
      eventCount++;
    }
  }

  lines.push('END:VCALENDAR');

  const icsContent = lines.map(foldIcsLine).join('\r\n') + '\r\n';
  return { icsContent, eventCount, calendarName };
}

export function downloadSamvatsaraIcs(
  dataset: SamvatsaraDataset,
  location: LocationPreset,
  language: SupportedLanguage,
  specialsByDate: Map<string, SpecialObservanceEntry[]>,
  scope: CalendarExportScope = 'all'
): { fileName: string; eventCount: number } {
  const { icsContent, eventCount } = buildSamvatsaraIcsContent(
    dataset,
    location,
    language,
    specialsByDate,
    scope
  );

  const safeSamvatsara = dataset.samvatsaraSanskrit.replace(/[^A-Za-z0-9]+/g, '_');
  const safeLoc = location.name.replace(/[^A-Za-z0-9]+/g, '_');
  const scopeSuffix = scope === 'specials' ? '_Specials' : '';
  const fileName = `Samvatsara_Panchangam_${safeSamvatsara}_${dataset.startYear}-${dataset.endYear}_${safeLoc}${scopeSuffix}.ics`;

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { fileName, eventCount };
}

export function buildGoogleCalendarSingleDayUrl(
  dataset: SamvatsaraDataset,
  row: SamvatsaraDayRow,
  location: LocationPreset,
  language: SupportedLanguage,
  specialsByDate: Map<string, SpecialObservanceEntry[]>
): string {
  const built = buildDayEventText(
    dataset,
    row,
    location,
    language,
    specialsByDate
  );
  const startStr = formatYyyymmdd(row.dateObj);
  const endStr = formatNextDayYyyymmdd(row.dateObj);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: built.summary,
    dates: `${startStr}/${endStr}`,
    details: built.description,
    location: built.locationLabel,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
