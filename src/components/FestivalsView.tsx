import React, { useState, useMemo } from 'react';
import { Search, Filter, Calendar, Sparkles, BookOpen, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { calculateVaishnavaFestivals } from '../utils/festivals';
import { VaishnavaFestival, LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage } from '../context/LanguageContext';
import {
  FESTIVAL_CATEGORIES_LOCALIZED,
  VIEW_UI_LABELS,
  getLocalizedFestival,
  getLocalizedSolarMonth,
  getLocalizedNakshatra,
  getLocalizedTithi,
  getLocalizedVara,
  getLocalizedGeneric
} from '../utils/language';

interface FestivalsViewProps {
  onSelectDate: (date: Date) => void;
  currentLocation?: LocationPreset;
}

export const FestivalsView: React.FC<FestivalsViewProps> = ({
  onSelectDate,
  currentLocation = LOCATION_PRESETS[0]
}) => {
  const { language } = useLanguage();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const festivals = useMemo(() => {
    return calculateVaishnavaFestivals(selectedYear, currentLocation);
  }, [selectedYear, currentLocation]);

  const filteredFestivals = useMemo(() => {
    return festivals
      .filter((fest) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          fest.nameEnglish.toLowerCase().includes(q) ||
          fest.nameTamil.toLowerCase().includes(q) ||
          fest.solarMonth.toLowerCase().includes(q) ||
          fest.tithiOrStar.toLowerCase().includes(q) ||
          fest.significance.toLowerCase().includes(q) ||
          (fest.aliases && fest.aliases.some((a) => a.toLowerCase().includes(q)));

        const matchesCat =
          selectedCategory === 'All' ||
          fest.category === selectedCategory ||
          (fest.secondaryCategories && fest.secondaryCategories.includes(selectedCategory as any));

        return matchesSearch && matchesCat;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [festivals, searchQuery, selectedCategory]);

  const categories = ['All', 'Bhagavan', 'Utsavam', 'Vratam', 'Ekadashi', 'Sankranti', 'Azhvar', 'Acharya'];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: festivals.length };
    categories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = festivals.filter(
          (f) => f.category === cat || f.secondaryCategories?.includes(cat as any)
        ).length;
      }
    });
    return counts;
  }, [festivals]);

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-12">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-xl p-5 shadow-2xs border border-[#E8E2D9]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D97757]/10 text-[#C15F3D]">
                Vaishnavite Almanac & Sampradaya Days
              </span>
              <span className="text-xs text-[#8C827A]">
                • {currentLocation.name} ({currentLocation.stateCountry})
              </span>
            </div>
            <h2 className="text-base font-bold text-[#2C2723] mt-1">
              Sri Vaishnava Critical Festivals & Sacred Days ({selectedYear})
            </h2>
            <p className="text-xs text-[#8C827A] font-serif">
              Comprehensive observances for Bhogi, Pongal, Kanu, Karadayar Nonbu, Maasi Maham, Upakarmas, Navarathri, Deepavali, Srirangam Pagal Pathu & Ira Pathu, Vaikuntha Ekadashi, Sri Jayanthi, and Panguni Uthiram.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#5C554E]">Year:</label>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-20 text-xs font-bold text-[#2C2723] border border-[#DDD5C9] rounded-md px-2 py-1 bg-[#FAF8F5] focus:outline-none focus:border-[#D97757]"
            />
          </div>
        </div>

        {/* Search Input Row */}
        <div className="pt-3 border-t border-[#EFE9E0]">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-[#8C827A] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={VIEW_UI_LABELS.searchFestivals?.[language] || VIEW_UI_LABELS.searchFestivals?.en || 'Search Pongal, Upakarma, Navarathri, Srirangam, Jayanthi...'}
              className="w-full text-xs pl-8 pr-3 py-2 border border-[#DDD5C9] rounded-lg bg-[#FAF8F5] focus:border-[#D97757] focus:outline-none text-[#2C2723]"
            />
          </div>
        </div>

        {/* Category Filter Tabs - Wrapping flex container ensures all categories including Azhvar & Acharya are directly visible */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-[#D97757] text-white shadow-xs font-bold'
                  : 'bg-[#FAF8F5] text-[#5C554E] hover:bg-[#F0EAE1] hover:text-[#2C2723] border border-[#DDD5C9]'
              }`}
            >
              <span>
                {language === 'en'
                  ? cat
                  : `${cat} (${FESTIVAL_CATEGORIES_LOCALIZED[cat]?.[language] || cat})`}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                selectedCategory === cat ? 'bg-black/25 text-white' : 'bg-[#EFE9E0] text-[#70675E]'
              }`}>
                {categoryCounts[cat] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Festival Cards Grid */}
      {filteredFestivals.length === 0 ? (
        <div className="bg-white rounded-xl p-8 text-center text-xs text-[#8C827A] border border-[#E8E2D9]">
          No festivals found matching your search or category filter for {selectedYear}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFestivals.map((fest) => {
            const dateObj = new Date(fest.date + 'T12:00:00');
            const formattedDate = dateObj.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            // Badge styling by category
            let badgeClass = 'bg-[#D97757]/10 text-[#C15F3D] border-[#D97757]/20';
            if (fest.category === 'Ekadashi') {
              badgeClass = 'bg-purple-50 text-purple-900 border-purple-200';
            } else if (fest.category === 'Sankranti') {
              badgeClass = 'bg-amber-50 text-amber-900 border-amber-200';
            } else if (fest.category === 'Vratam') {
              badgeClass = 'bg-emerald-50 text-emerald-900 border-emerald-200';
            } else if (fest.category === 'Utsavam') {
              badgeClass = 'bg-rose-50 text-rose-900 border-rose-200';
            } else if (fest.category === 'Bhagavan') {
              badgeClass = 'bg-blue-50 text-blue-900 border-blue-200';
            } else if (fest.category === 'Azhvar') {
              badgeClass = 'bg-teal-50 text-teal-900 border-teal-200';
            } else if (fest.category === 'Acharya') {
              badgeClass = 'bg-indigo-50 text-indigo-900 border-indigo-200';
            }

            const displayName = language === 'ta' ? fest.nameTamil : (language === 'en' ? fest.nameEnglish : `${fest.nameEnglish} (${fest.nameTamil})`);

            return (
              <div
                key={fest.id}
                className="bg-white rounded-xl p-4 shadow-2xs border border-[#E8E2D9] hover:border-[#D97757]/60 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1 border ${badgeClass}`}
                      >
                        {language === 'en'
                          ? fest.category
                          : `${fest.category} (${FESTIVAL_CATEGORIES_LOCALIZED[fest.category]?.[language] || fest.category})`}
                      </span>
                      <h3 className="text-sm font-bold text-[#2C2723] leading-snug">
                        {getLocalizedFestival(fest.nameEnglish, fest.nameTamil, language).bilingual}
                      </h3>
                    </div>

                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="px-2.5 py-1 rounded bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] text-xs font-semibold text-[#2C2723] hover:text-[#C15F3D] transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                      title="View this day in Daily Panchangam"
                    >
                      <Calendar className="w-3 h-3 text-[#D97757]" />
                      <span>{getLocalizedVara(fest.dayOfWeekIndex ?? dateObj.getDay(), language).short}, {formattedDate}</span>
                    </button>
                  </div>

                  {/* Vasara, Solar Month, Tithi & Nakshatra */}
                  <div className="mt-2.5 pt-2 border-t border-[#F0EAE1] space-y-1.5 text-xs text-[#5C554E]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-semibold text-[#2C2723]">
                        {getLocalizedVara(fest.dayOfWeekIndex ?? dateObj.getDay(), language).name}
                      </span>
                      <span className="text-[#8C827A]">•</span>
                      <span className="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EDE5DA] text-[11px] font-bold text-[#C15F3D]">
                        {fest.solarMonthIndex !== undefined
                          ? `${getLocalizedSolarMonth(fest.solarMonthIndex, language).name} ${fest.solarDay || ''}`
                          : getLocalizedGeneric(fest.solarMonth, fest.solarMonth, language)}
                      </span>
                      <span className="text-[#8C827A]">•</span>
                      <span className="font-medium text-[#2C2723]">
                        {fest.tithiIndex !== undefined
                          ? getLocalizedTithi(fest.tithiIndex, fest.tithiPaksha || 'Shukla', language).name
                          : ''}
                        {fest.tithiIndex !== undefined && fest.nakshatraIndex !== undefined ? ' • ' : ''}
                        {fest.nakshatraIndex !== undefined
                          ? getLocalizedNakshatra(fest.nakshatraIndex, language)
                          : (fest.tithiIndex === undefined ? getLocalizedGeneric(fest.tithiOrStar, fest.tithiOrStar, language) : '')}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#4A453F] pt-1">
                      {fest.significance}
                    </p>
                  </div>
                </div>

                {/* Customs Section */}
                <div className="mt-3 pt-2.5 border-t border-[#F0EAE1] flex flex-col justify-between">
                  <div className="text-[11px] text-[#70675E] bg-[#FAF9F7] p-2.5 rounded-lg border border-[#EFE9E0]">
                    <span className="font-semibold text-[#2C2723] block mb-0.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>
                        {VIEW_UI_LABELS.customsObservance[language] || VIEW_UI_LABELS.customsObservance.en}
                      </span>
                    </span>
                    <p className="italic font-serif leading-relaxed text-[#5C554E]">{fest.customs}</p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-end">
                    <button
                      onClick={() => onSelectDate(dateObj)}
                      className="text-xs font-semibold text-[#C15F3D] hover:text-[#A84B29] cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <span>
                        {VIEW_UI_LABELS.viewPanchangam[language] || VIEW_UI_LABELS.viewPanchangam.en}
                      </span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

