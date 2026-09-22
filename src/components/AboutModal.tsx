import React, { useState } from 'react';
import { X, Award, Info, ShieldCheck, Sparkles, Code2, Globe, Heart, BookOpen, Check, Copy } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<'credits' | 'about' | 'license'>('credits');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const appVersion = '2026.09.20';
  const copyrightText = 'Copyright © 2026 Raja Krishnasamy. All rights reserved.';
  const author = 'Raja Krishnasamy';

  const copyDetails = () => {
    const details = `Sri Vaishnava Panchangam
App Version: ${appVersion}
App Copyright: ${copyrightText}
Author & Developer: ${author}
Astronomical Engine: NASA JPL Data / Swiss Ephemeris Lahiri Ayanamsa
Sampradayam: Sri Vaishnava (Vadakalai & Thengalai)`;
    navigator.clipboard.writeText(details);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      {/* macOS Native About Dialog Window */}
      <div className="bg-[#FAF7F2] border border-[#DDD5C9] rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden text-[#2C2723] animate-in fade-in zoom-in-95 duration-150">
        
        {/* macOS Window Titlebar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#EDE6DC]/90 border-b border-[#E0D7CC] select-none">
          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] hover:opacity-80 transition-opacity cursor-pointer inline-flex items-center justify-center group"
              title="Close"
            >
              <X className="w-2 h-2 text-[#6e0000] opacity-0 group-hover:opacity-100" />
            </button>
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] inline-block opacity-60" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] inline-block opacity-60" />
          </div>

          <span className="text-xs font-medium text-[#70675E] font-sans">
            About Sri Vaishnava Panchangam
          </span>

          <button
            onClick={onClose}
            className="text-[#8C827A] hover:text-[#2C2723] p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Content */}
        <div className="p-6">
          {/* Header Identity */}
          <div className="flex flex-col items-center text-center pb-4 border-b border-[#EFE9E0]">
            {/* Sacred Icon Aura */}
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#D97757] to-[#A65335] text-white flex items-center justify-center shadow-md mb-3 border border-[#C15F3D]">
              <span className="text-2xl font-serif select-none" title="Thiruman / Om">
                ௐ
              </span>
            </div>

            <h2 className="text-lg font-bold text-[#2C2723] tracking-tight font-serif">
              Sri Vaishnava Panchangam
            </h2>
            <p className="text-xs text-[#8C827A] font-serif italic mt-0.5">
              ஸ்ரீ வைஷ்ணவ வாக்கிய / திருக்கணித பஞ்சாங்கம்
            </p>

            {/* Version & Build Badges */}
            <div className="flex items-center gap-2 mt-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#D97757]/15 text-[#C15F3D] border border-[#D97757]/30">
                Version {appVersion}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#EDE6DC] text-[#70675E] border border-[#DDD5C9]">
                macOS Desktop
              </span>
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex border-b border-[#EFE9E0] mt-3">
            <button
              onClick={() => setActiveSection('credits')}
              className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeSection === 'credits'
                  ? 'border-[#D97757] text-[#C15F3D] font-semibold'
                  : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
              }`}
            >
              Credits & Authors
            </button>
            <button
              onClick={() => setActiveSection('about')}
              className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeSection === 'about'
                  ? 'border-[#D97757] text-[#C15F3D] font-semibold'
                  : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
              }`}
            >
              Traditions & Engine
            </button>
            <button
              onClick={() => setActiveSection('license')}
              className={`flex-1 py-2 text-xs font-medium border-b-2 transition-colors ${
                activeSection === 'license'
                  ? 'border-[#D97757] text-[#C15F3D] font-semibold'
                  : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
              }`}
            >
              Copyright & Notice
            </button>
          </div>

          {/* Section Bodies */}
          <div className="py-4 text-xs min-h-[190px]">
            {activeSection === 'credits' && (
              <div className="space-y-3">
                <div className="bg-white p-3 rounded-lg border border-[#E7DFD5]">
                  <div className="flex items-center gap-2 text-[#C15F3D] font-semibold mb-1">
                    <Award className="w-4 h-4" />
                    <span>Application Author & Creator</span>
                  </div>
                  <div className="text-sm font-bold text-[#2C2723]">
                    {author}
                  </div>
                  <p className="text-[11px] text-[#70675E] mt-0.5">
                    Conceived, architected, and curated for the global Sri Vaishnava community.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-white p-2.5 rounded-lg border border-[#E7DFD5]">
                    <span className="font-semibold text-[#2C2723] block">Astronomical Calculations</span>
                    <span className="text-[#70675E]">
                      <a
                        href="https://ssd.jpl.nasa.gov/planets/eph_export.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#C15F3D] hover:underline"
                      >
                        NASA JPL Data
                      </a> / Swiss Ephemeris analytical ephemeris with Lahiri Ayanāṁsa.
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-lg border border-[#E7DFD5]">
                    <span className="font-semibold text-[#2C2723] block">Shastric Decision Engine</span>
                    <span className="text-[#70675E]">Aparahna Vyapini, Kutapa Muhurtham, and Purvaviddha / Paraviddha rules.</span>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'about' && (
              <div className="space-y-2.5 text-[11px] leading-relaxed text-[#5C554E]">
                <div className="bg-white p-3 rounded-lg border border-[#E7DFD5] space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#2C2723]">
                    <BookOpen className="w-3.5 h-3.5 text-[#D97757]" />
                    <span>Sampradayam & Shastric Lineage</span>
                  </div>
                  <p>
                    Rooted in the teachings of Bhagavad Ramanuja and Swami Vedanta Desikan. Calculations align with the traditional guidelines followed across Sri Ahobila Mutt, Srirangam Srimath Andavan Ashramam, and Sri Parakala Mutt.
                  </p>
                </div>

                <div className="bg-white p-3 rounded-lg border border-[#E7DFD5] space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-[#2C2723]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D97757]" />
                    <span>Features Included</span>
                  </div>
                  <p>
                    Daily 5-limbed Panchangam, high-precision Sankalpam recitation generator, Tarabalam/Chandrabalam checker, Annual Sauramana Solar calendar, Vaishnavite festival calendar, Thirunakshatram schedules, and Tarpanam/Shraardham calculators.
                  </p>
                </div>
              </div>
            )}

            {activeSection === 'license' && (
              <div className="space-y-3">
                <div className="bg-white p-3.5 rounded-lg border border-[#E7DFD5]">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>App Copyright</span>
                  </div>
                  <p className="text-xs font-semibold text-[#2C2723]">
                    {copyrightText}
                  </p>
                  <p className="text-[11px] text-[#70675E] mt-1.5 leading-normal">
                    This software is provided for personal, cultural, and spiritual observance of Vedic rites, Nitya karmas, and astronomical timings.
                  </p>
                </div>

                <div className="p-2.5 bg-[#F3EFEA] rounded-lg border border-[#DDD5C9] text-[11px] text-[#70675E]">
                  <strong>Notice:</strong> Sunrise, sunset, and Tithi transitions are calculated using exact geographic coordinates and topocentric corrections.
                </div>
              </div>
            )}
          </div>

          {/* Dialog Footer Actions */}
          <div className="flex items-center justify-between pt-3 mt-2 border-t border-[#EFE9E0]">
            <button
              onClick={copyDetails}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#70675E] hover:text-[#2C2723] px-2 py-1 rounded transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Info'}</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-[#D97757] hover:bg-[#C15F3D] text-white text-xs font-medium rounded-md shadow-xs transition-colors cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
