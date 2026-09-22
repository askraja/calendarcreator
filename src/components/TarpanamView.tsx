import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  Compass,
  Moon,
  Sun,
  Shield,
  Calculator,
  Flame,
  CheckCircle2,
  Info
} from 'lucide-react';
import {
  getAmavasyaListForYear,
  getMaasaPirappuList,
  getMahalayaPakshaDays,
  getEclipseList,
  findShraddhamDay,
  AmavasyaRecord,
  MaasaPirappuRecord,
  MahalayaDayRecord,
  EclipseRecord,
  ShraddhamResult
} from '../utils/tarpanamData';
import { SOLAR_MONTHS, TITHIS } from '../utils/panchangamData';
import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  TARPANAM_SUBTABS_LOCALIZED,
  getBilingualUI,
  VIEW_UI_LABELS,
  formatBilingual,
  getLocalizedGeneric,
  getLocalizedAmavasyaTitle,
  getLocalizedSankrantiTitle,
  getLocalizedMahalayaSpecial,
  getLocalizedEclipseType
} from '../utils/language';

interface TarpanamViewProps {
  onSelectDate: (date: Date) => void;
  currentLocation?: LocationPreset;
}

export const TarpanamView: React.FC<TarpanamViewProps> = ({ onSelectDate, currentLocation = LOCATION_PRESETS[0] }) => {
  const { language } = useLanguage();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [activeSubtab, setActiveSubtab] = useState<
    'amavasya' | 'maasa_pirappu' | 'shraddham' | 'mahalaya' | 'eclipse'
  >('amavasya');

  // Shraddham custom calculator state - Default to Karthigai (#8) and Krishna Chaturthi (#19)
  const [calcSolarMonth, setCalcSolarMonth] = useState<number>(7); // 7 = Karthigai (Vrischika)
  const [calcTithi, setCalcTithi] = useState<number>(19); // 19 = Krishna Chaturthi

  const amavasyaList = useMemo(() => {
    const list = getAmavasyaListForYear(selectedYear, currentLocation);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedYear, currentLocation]);

  const maasaPirappuList = useMemo(() => {
    const list = getMaasaPirappuList(selectedYear, currentLocation);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedYear, currentLocation]);

  const mahalayaDays = useMemo(() => {
    const list = getMahalayaPakshaDays(selectedYear, currentLocation);
    return list.sort((a, b) => a.approxDate.localeCompare(b.approxDate));
  }, [selectedYear, currentLocation]);

  const eclipseList = useMemo(() => {
    const list = getEclipseList(selectedYear);
    return list.sort((a, b) => a.date.localeCompare(b.date));
  }, [selectedYear]);

  // Authentic Shastric Shraddham calculator using astronomical ephemeris and Aparahna Vyapini
  const calculatedShraddhamResult: ShraddhamResult = useMemo(() => {
    return findShraddhamDay(selectedYear, calcSolarMonth, calcTithi, currentLocation);
  }, [selectedYear, calcSolarMonth, calcTithi, currentLocation]);

  const subtabKeys: Array<'amavasya' | 'maasa_pirappu' | 'shraddham' | 'mahalaya' | 'eclipse'> = [
    'amavasya',
    'maasa_pirappu',
    'shraddham',
    'mahalaya',
    'eclipse',
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-12">
      {/* Top Banner */}
      <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
              Pitru Karyam & Tarpanam
            </span>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              Tarpanam & Shraardham Almanac ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              Comprehensive guide for Amavasya, Maasa Pirappu, Mahalaya Paksha, Grahana, and Annual Shraardham (Aparahna Vyapini).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#5C554E]">Year:</label>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-20 text-xs font-bold text-[#2C2723] border border-[#DDD5C9] rounded-md px-2 py-1"
            />
          </div>
        </div>

        {/* 5 Subtabs - fully responsive wrap layout so all 5 are prominently visible */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFE9E0]">
          {subtabKeys.map((tabKey) => {
            const isSelected = activeSubtab === tabKey;
            const tabData = TARPANAM_SUBTABS_LOCALIZED[tabKey];
            const enText = tabData.en;
            const localText = tabData[language] || tabData.en;
            const displayText = language === 'en' ? enText : `${enText} (${localText})`;
            return (
              <button
                key={tabKey}
                onClick={() => setActiveSubtab(tabKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#D97757] text-white shadow-2xs ring-1 ring-[#C15F3D]'
                    : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] border border-[#E8E2D9]'
                }`}
              >
                {displayText}
              </button>
            );
          })}
        </div>
      </div>

      {/* SUBTAB 1: AMAVASYA */}
      {activeSubtab === 'amavasya' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Moon className="w-4 h-4 text-[#D97757]" />
              Amavasya Tarpanam Vidhi & Significance
            </h3>
            <p className="leading-relaxed font-serif">
              In Sri Vaishnava sampradaya, Amavasya tarpanam is performed by those who have lost their father.
              The duty is performed during Aparahna kalam with Pavitram, Darbha, Sesame seeds (Ellu / Til), and water.
              Aadi Amavasya, Purattasi (Mahalaya) Amavasya, and Thai Amavasya are the 3 supreme Amavasyas of the year.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {amavasyaList.map((item) => {
              const dateObj = new Date(item.date + 'T12:00:00');
              const amavasyaTitle = getLocalizedAmavasyaTitle(item.solarMonthIndex, language);
              const sMonth = getLocalizedSolarMonth(item.solarMonthIndex ?? 0, language);

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D97757]/10 text-[#C15F3D]">
                        {sMonth.name} ({sMonth.sanskrit})
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-bold text-[#2C2723] hover:text-[#C15F3D]"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    <h4 className="text-sm font-bold text-[#2C2723] mb-1">
                      {amavasyaTitle.bilingual}
                    </h4>

                    <div className="text-xs text-[#5C554E] space-y-1 mt-2">
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.sankalpamMaasam[language] || VIEW_UI_LABELS.sankalpamMaasam.en}
                        </span>{' '}
                        <strong className="text-[#2C2723] font-serif">{item.sankalpamMaasam} maasE</strong>
                      </p>
                      <p>
                        <span className="text-[#8C827A]">
                          {VIEW_UI_LABELS.tithiTiming[language] || VIEW_UI_LABELS.tithiTiming.en}
                        </span>{' '}
                        <span className="text-[#5C554E]">{item.thithiDuration}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex justify-between items-center">
                    <span className="text-[11px] text-[#8C827A] italic">Aparahna Tarpanam</span>
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-2.5 py-1 text-xs font-medium text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: MAASA PIRAPPU (SANKRANTI) */}
      {activeSubtab === 'maasa_pirappu' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sun className="w-4 h-4 text-[#D97757]" />
              Solar Ingress (Maasa Sankranti) Punyakalam
            </h3>
            <p className="leading-relaxed font-serif">
              When the Sun transits into a new zodiac sign, that moment is called <strong>Sankranti / Maasa Pirappu</strong>.
              The preceding or succeeding 16 Ghatikas (approx 6 hours and 24 minutes) constitute the sacred <em>Punyakalam</em>.
              Pitru Tarpanam performed during Punyakalam provides immense spiritual merit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {maasaPirappuList.map((m) => {
              const dateObj = new Date(m.approxDate + 'T12:00:00');
              const sankrantiTitle = getLocalizedSankrantiTitle(m.solarMonthIndex, language);

              return (
                <div
                  key={m.id}
                  className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="text-sm font-bold text-[#2C2723]">
                        {sankrantiTitle.bilingual}
                      </h4>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-semibold text-[#C15F3D] hover:underline"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs text-[#5C554E]">
                      <div>
                        <span className="font-semibold text-[#2C2723]">
                          {VIEW_UI_LABELS.punyakalamPeriod[language] || VIEW_UI_LABELS.punyakalamPeriod.en}{' '}
                        </span>
                        <span>{m.punyakalam}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-[#2C2723]">Significance:</span>{' '}
                        <span>{m.significance}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] bg-[#FAF8F5] p-2.5 rounded text-[11px] font-mono text-[#5C554E]">
                    <span className="text-[#8C827A] block font-sans text-[10px] uppercase font-bold">
                      {VIEW_UI_LABELS.sankalpamPhraseLabel[language] || VIEW_UI_LABELS.sankalpamPhraseLabel.en}
                    </span>
                    "{m.sankalpamPhrase}"
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: SHRADDHAM CALCULATOR & RULES */}
      {activeSubtab === 'shraddham' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Interactive Calculator Form */}
            <div className="lg:col-span-1 bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-[#EFE9E0]">
                <Calculator className="w-4 h-4 text-[#D97757]" />
                <h3 className="text-sm font-bold text-[#2C2723]">
                  Annual Shraardham Calculator
                </h3>
              </div>

              <p className="text-xs text-[#8C827A] font-serif">
                Select your parent's departed Solar Month and Death Tithi to locate the exact day and Aparahna timings.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Departed Solar Month:
                </label>
                <select
                  value={calcSolarMonth}
                  onChange={(e) => setCalcSolarMonth(Number(e.target.value))}
                  className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:border-[#D97757]"
                >
                  {SOLAR_MONTHS.map((m) => (
                    <option key={m.index} value={m.index}>
                      {m.index + 1}. {m.sanskrit} ({getLocalizedSolarMonth(m.index, language).name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C554E] mb-1">
                  Departed Tithi:
                </label>
                <select
                  value={calcTithi}
                  onChange={(e) => setCalcTithi(Number(e.target.value))}
                  className="w-full text-xs font-medium text-[#2C2723] p-2 border border-[#DDD5C9] rounded-lg focus:border-[#D97757]"
                >
                  {TITHIS.map((t) => (
                    <option key={t.index} value={t.index}>
                      {t.index}. {t.paksha} {t.sanskrit} ({getLocalizedTithiName(t.index, language)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EDE5DA] text-xs text-[#5C554E] space-y-1">
                <span className="font-bold text-[#C15F3D] block">Vedic Selection Rule:</span>
                <p className="text-[11px] font-serif leading-relaxed">
                  In Sauramana tradition, the annual Shraardham is performed on the day when the thithi prevails during <strong>Aparahna Vyapini</strong> (afternoon) in the respective Solar Month.
                </p>
              </div>
            </div>

            {/* Calculated Result Card & Vedic Shraardham Guidelines */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-linear-to-r from-[#FAF3ED] to-white rounded-xl p-5 shadow-xs border border-[#EADBCE]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C15F3D] block">
                  Calculated Shraardham Day for {selectedYear}:
                </span>
                <h3 className="text-base font-bold text-[#2C2723] mt-1">
                  {calculatedShraddhamResult.dateFormatted}
                </h3>
                <p className="text-xs text-[#70675E] font-serif mt-0.5">
                  Solar Month: <strong>{getLocalizedSolarMonth(calculatedShraddhamResult.solarMonth.index, language).name}</strong> ({calculatedShraddhamResult.solarMonth.sanskrit}) Day {calculatedShraddhamResult.solarDay} • Tithi: <strong>{calculatedShraddhamResult.tithi.paksha} {getLocalizedTithiName(calculatedShraddhamResult.tithi.index, language)}</strong> ({calculatedShraddhamResult.tithi.sanskrit})
                </p>
                <p className="text-[11px] text-[#A65335] mt-1 font-medium">
                  Rule Applied: <strong>{calculatedShraddhamResult.shastraRule}</strong>
                </p>

                <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#EFE9E0]">
                  <div className="p-2.5 bg-white rounded-lg border border-[#EDE5DA]">
                    <span className="text-[10px] font-bold uppercase text-[#8C827A] block">
                      {VIEW_UI_LABELS.kutapaMuhurtham[language] || VIEW_UI_LABELS.kutapaMuhurtham.en}
                    </span>
                    <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                      {calculatedShraddhamResult.kutapaKalam}
                    </span>
                    <span className="text-[10px] text-[#8C827A]">Most sacred window for Pinda Pradanam</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-[#EDE5DA]">
                    <span className="text-[10px] font-bold uppercase text-[#8C827A] block">
                      {VIEW_UI_LABELS.aparahnaMuhurtham[language] || VIEW_UI_LABELS.aparahnaMuhurtham.en}
                    </span>
                    <span className="text-xs font-bold text-[#C15F3D] mt-0.5 block">
                      {calculatedShraddhamResult.aparahnaKalam}
                    </span>
                    <span className="text-[10px] text-[#8C827A]">Mandatory thithi vyapti requirement</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => onSelectDate(calculatedShraddhamResult.date)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-xs cursor-pointer"
                  >
                    {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                  </button>
                </div>
              </div>

              {/* Strict Aparahna Kalam Rules */}
              <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2C2723]">
                  Fundamental Shastric Rules of Shraardham
                </h4>

                <div className="space-y-2 text-xs text-[#5C554E]">
                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Division of the Day into 5 Parts:</strong> A civil day from sunrise to sunset is divided into 5 equal portions: <em>Pratah (morning), Sangava (forenoon), Madhyahna (midday), Aparahna (afternoon), and Sayahna (evening)</em>.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Aparahna Supremacy:</strong> Shraardham MUST be performed on the day when the tithi exists during the 4th portion (Aparahna). If the tithi spans two days, the day having maximum Aparahna overlap is selected.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97757] shrink-0 mt-0.5" />
                    <p>
                      <strong>Kutapa & Rohina Muhurthas:</strong> Kutapa (the 8th muhurtha of the day, around 11:40 AM) dispels all sins; pitrus are said to eagerly await offerings during this hour.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: MAHALAYA PAKSHA (15 DAYS) */}
      {activeSubtab === 'mahalaya' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D97757]" />
              {language === 'en'
                ? 'The Sacred Fortnight of Mahalaya Paksha'
                : `The Sacred Fortnight of Mahalaya Paksha (${TARPANAM_SUBTABS_LOCALIZED.mahalaya[language] || 'மஹாளய பக்ஷம்'})`}
            </h3>
            <p className="leading-relaxed font-serif">
              During the waning fortnight (Krishna Paksha) of Purattasi / Bhadrapada, ancestors from Pitruloka descend to earth
              to receive libations of water and sesame seeds. Performing tarpanam on these 15 days satisfies all pitrus up to seven generations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {mahalayaDays.map((day) => {
              const dateObj = new Date(day.approxDate + 'T12:00:00');
              const isSpecial = Boolean(day.specialTitle);
              const specialObj = getLocalizedMahalayaSpecial(day.specialTitle, language);
              const tithiLocalizedName = getLocalizedTithiName(day.tithiIndex ?? (day.tithiNumber + 15), language);

              return (
                <div
                  key={day.tithiNumber}
                  className={`rounded-xl p-4 shadow-2xs border transition-all flex flex-col justify-between ${
                    isSpecial
                      ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-300/60'
                      : 'bg-white border-[#E8E2D9]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#2C2723]">
                        Day {day.tithiNumber} • {tithiLocalizedName} ({day.tithiName})
                      </span>
                      <button
                        onClick={() => onSelectDate(dateObj)}
                        className="text-xs font-semibold text-[#C15F3D] hover:underline"
                      >
                        {dateObj.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </button>
                    </div>

                    {day.specialTitle && (
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#D97757] text-white tracking-wider mb-2">
                        ⭐ {specialObj ? specialObj.bilingual : day.specialTitle}
                      </span>
                    )}

                    <p className="text-xs text-[#5C554E] leading-relaxed">
                      {day.significance}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#EFE9E0] flex justify-end">
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="text-xs text-[#C15F3D] font-semibold hover:underline"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en} →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 5: ECLIPSE (GRAHANA TARPANAM) */}
      {activeSubtab === 'eclipse' && (
        <div className="space-y-4">
          <div className="bg-[#FAF3ED] p-4 rounded-xl border border-[#EADBCE] text-xs text-[#5C554E]">
            <h3 className="font-bold text-[#C15F3D] text-sm mb-1 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#D97757]" />
              {language === 'en'
                ? 'Grahana Tarpanam & Sutak Rules'
                : `Grahana Tarpanam & Sutak Rules (${TARPANAM_SUBTABS_LOCALIZED.eclipse[language] || 'கிரகண தர்ப்பணம்'})`}
            </h3>
            <p className="leading-relaxed font-serif">
              An eclipse is an extraordinarily potent moment for Pitru Tarpanam, Gayatri Japa, and Mantropadesam.
              Any charity, snanam, or tarpanam done during an eclipse yields a million-fold (Ananta-koti) spiritual fruit.
            </p>
          </div>

          <div className="space-y-4">
            {eclipseList.map((e) => {
              const dateObj = new Date(e.date + 'T12:00:00');
              const eclipseTypeObj = getLocalizedEclipseType(e.type, language);

              return (
                <div
                  key={e.id}
                  className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E0] pb-2.5">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-900 border border-purple-200">
                        {eclipseTypeObj.bilingual}
                      </span>
                      <h4 className="text-sm font-bold text-[#2C2723] mt-1">
                        {dateObj.toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </h4>
                    </div>

                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-2xs cursor-pointer"
                    >
                      {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.sparshaKalam[language] || VIEW_UI_LABELS.sparshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {e.sparshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.madhyaKalam[language] || VIEW_UI_LABELS.madhyaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#C15F3D] mt-0.5 block">
                        {e.madhyaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.mokshaKalam[language] || VIEW_UI_LABELS.mokshaKalam.en}
                      </span>
                      <span className="text-xs font-bold text-[#2C2723] mt-0.5 block">
                        {e.mokshaKalam}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded border border-[#EDE5DA]">
                      <span className="text-[10px] font-bold text-[#8C827A] uppercase block">
                        {VIEW_UI_LABELS.tarpanamTime[language] || VIEW_UI_LABELS.tarpanamTime.en}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 mt-0.5 block">
                        {e.tarpanamTime}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#5C554E] pt-1">
                    <p>
                      <strong className="text-[#2C2723]">Visibility:</strong> {e.visibleRegions}
                    </p>
                    <p>
                      <strong className="text-[#2C2723]">Rules:</strong> {e.rules}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
