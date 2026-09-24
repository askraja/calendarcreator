import React from 'react';
import { Sparkles, Calendar } from 'lucide-react';
import { DailyPanchangamData } from '../types/panchangam';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedSamvatsara,
  getLocalizedAyanam,
  getLocalizedRithu,
  getLocalizedSolarMonth,
  getLocalizedTithiName,
  getLocalizedNakshatra,
  getLocalizedVara
} from '../utils/language';

interface CoreElementsBannerProps {
  panchangam: DailyPanchangamData;
  selectedDate: Date;
  titleSuffix?: string;
}

export const CoreElementsBanner: React.FC<CoreElementsBannerProps> = ({
  panchangam,
  selectedDate,
  titleSuffix,
}) => {
  const { language } = useLanguage();

  const formattedDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const localizedVara = getLocalizedVara(selectedDate.getDay(), language);

  return (
    <div className="bg-linear-to-r from-[#FAF3ED] via-[#FDFBF7] to-[#FAF3ED] rounded-xl p-3.5 sm:p-4 shadow-xs border border-[#E9DFD3]">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C15F3D] mb-2.5 flex items-center justify-between flex-wrap gap-2">
        <span className="flex items-center gap-1.5 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#D97757]" />
          <span>
            Core Panchangam Elements ({language === 'ta' ? 'பஞ்சாங்க அங்கம்' : (language === 'sa' ? 'पञ्चाङ्गाङ्गम्' : (language === 'te' ? 'పంచాంగ అంగములు' : (language === 'kn' ? 'ಪಂಚಾಂಗ ಅಂಗಗಳು' : (language === 'ml' ? 'പഞ്ചാംഗ അംഗങ്ങൾ' : (language === 'mr' ? 'पंचांग अंगे' : (language === 'bn' ? 'পঞ্চাঙ্গ অঙ্গ' : 'Core Elements'))))))})
          </span>
          {titleSuffix && (
            <span className="text-[#8C827A] font-normal lowercase tracking-normal">
              • {titleSuffix}
            </span>
          )}
        </span>
        <div className="flex items-center gap-2 text-[11px] font-medium text-[#70675E]">
          <Calendar className="w-3.5 h-3.5 text-[#D97757]" />
          <span className="font-bold text-[#2C2723]">{formattedDate}</span>
          <span className="text-[#8C827A]">({localizedVara.full})</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {/* 1. Samvatsaram */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Samvatsaram
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.samvatsara.nameSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {getLocalizedSamvatsara(panchangam.samvatsara.index, language)}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E]">60-Yr Cycle</span>
        </div>

        {/* 2. Ayanam */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Ayanam
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.ayanam.nameSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {getLocalizedAyanam(panchangam.ayanam.nameSanskrit as any, language)}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {panchangam.ayanam.nameSanskrit === 'Uttarayana' ? 'Northward Transit' : 'Southward Transit'}
          </span>
        </div>

        {/* 3. Rithu */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Rithu (Season)
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.rithu.nameSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {getLocalizedRithu(panchangam.rithu.nameSanskrit, language)}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E]">Solar Season</span>
        </div>

        {/* 4. Maasam (Solar Month) */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border-2 border-[#B84E29]/60 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-bold uppercase text-[#A83D1B] tracking-wider">
              Maasam
            </span>
            <span className="text-[8px] px-1 py-0.2 bg-[#A83D1B]/15 text-[#8B3216] rounded font-bold">
              Solar
            </span>
          </div>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.solarMonth.nameSanskrit} ({panchangam.solarMonth.dayOfMonth})
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-bold text-[#A83D1B] truncate">
              {getLocalizedSolarMonth(panchangam.solarMonth.index, language).name} ({panchangam.solarMonth.dayOfMonth})
            </span>
          </div>
          <span className="text-[8px] text-[#70675E] truncate">Sun in {panchangam.solarMonth.solarSignName}</span>
        </div>

        {/* 5. Paksham */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Paksham
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.tithi.paksha} Paksha
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {language === 'ta'
                ? panchangam.tithi.pakshaTamil
                : panchangam.tithi.paksha === 'Shukla'
                ? language === 'sa'
                  ? 'शुक्लपक्षः'
                  : language === 'te'
                  ? 'శుక్లపక్షము'
                  : language === 'kn'
                  ? 'ಶುಕ್ಲಪಕ್ಷ'
                  : language === 'ml'
                  ? 'ശുക്ലപക്ഷം'
                  : language === 'mr'
                  ? 'शुक्लपक्ष'
                  : language === 'bn'
                  ? 'শুক্লপক্ষ'
                  : 'Waxing Moon'
                : language === 'sa'
                ? 'कृष्णपक्षः'
                : language === 'te'
                ? 'కృష్ణపక్షము'
                : language === 'kn'
                ? 'ಕೃಷ್ಣಪಕ್ಷ'
                : language === 'ml'
                ? 'കൃഷ്ണപക്ഷം'
                : language === 'mr'
                ? 'कृष्णपक्ष'
                : language === 'bn'
                ? 'কৃষ্ণপক্ষ'
                : 'Waning Moon'}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E]">
            {panchangam.tithi.paksha === 'Shukla' ? 'Waxing Moon' : 'Waning Moon'}
          </span>
        </div>

        {/* 6. Tithi */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Tithi
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.tithi.nameSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {getLocalizedTithiName(panchangam.tithi.index, language)}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E] truncate">until {panchangam.tithi.endTime}</span>
        </div>

        {/* 7. Nakshatram */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Nakshatram
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.nakshatra.nameSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {getLocalizedNakshatra(panchangam.nakshatra.index, language)}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {panchangam.nakshatra.pada ? `P${panchangam.nakshatra.pada} • ` : ''}until {panchangam.nakshatra.endTime}
          </span>
        </div>

        {/* 8. Vasara (Day of Week) */}
        <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-lg border border-[#D9D0C3] flex flex-col justify-between shadow-2xs">
          <span className="text-[9px] font-bold uppercase text-[#5C5248] tracking-wider">
            Vasara (Vara)
          </span>
          <div className="my-1">
            <span className="block text-xs sm:text-sm font-bold text-[#1F1B18] truncate">
              {panchangam.dayOfWeekSanskrit}
            </span>
            <span className="block text-[11px] sm:text-xs font-serif font-semibold text-[#A83D1B] truncate">
              {localizedVara.name}
            </span>
          </div>
          <span className="text-[8px] text-[#70675E] truncate">
            {localizedVara.full}
          </span>
        </div>
      </div>
    </div>
  );
};
