import React, { useState } from 'react';
import { Globe, MapPin, Sliders, Volume2, Sparkles, Languages } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../context/LanguageContext';
import { TITLE_BAR_SUBTITLES, NAV_TABS } from '../utils/language';

interface WindowChromeProps {
  currentLocation: LocationPreset;
  onSelectLocation: (loc: LocationPreset) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenDmgModal?: () => void;
  onOpenAbout?: () => void;
}

export const WindowChrome: React.FC<WindowChromeProps> = ({
  currentLocation,
  onSelectLocation,
  activeTab,
  onSelectTab,
  onOpenDmgModal,
  onOpenAbout,
}) => {
  const { language, setLanguage } = useLanguage();
  const [showCustomLocModal, setShowCustomLocModal] = useState(false);
  const [customName, setCustomName] = useState('My City');
  const [customLat, setCustomLat] = useState('47.6062');
  const [customLon, setCustomLon] = useState('-122.3321');
  const [customTz, setCustomTz] = useState('America/Los_Angeles');

  const handleApplyCustomLoc = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (isNaN(lat) || isNaN(lon)) {
      alert('Please enter valid numeric latitude and longitude.');
      return;
    }
    const newLoc: LocationPreset = {
      id: `custom_${Date.now()}`,
      name: customName || 'Custom Location',
      stateCountry: 'Custom Coordinates',
      latitude: lat,
      longitude: lon,
      timezone: customTz || 'UTC',
    };
    onSelectLocation(newLoc);
    setShowCustomLocModal(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD5] shadow-xs">
      {/* Top macOS Window Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#EFE9E0]">
        {/* macOS Traffic Lights */}
        <div className="flex items-center gap-2">
          <div className="flex items-center space-x-2 mr-3" aria-label="macOS Window Controls">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E] hover:opacity-80 transition-opacity cursor-pointer shadow-2xs inline-block" title="Close" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123] hover:opacity-80 transition-opacity cursor-pointer shadow-2xs inline-block" title="Minimize" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29] hover:opacity-80 transition-opacity cursor-pointer shadow-2xs inline-block" title="Full Screen" />
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide uppercase bg-[#D97757]/10 text-[#C15F3D] border border-[#D97757]/20">
              macOS Desktop
            </span>
            <button
              onClick={onOpenAbout}
              className="px-2 py-0.5 rounded text-[10px] font-medium tracking-wide bg-[#EDE6DC] hover:bg-[#E2D9CE] text-[#70675E] hover:text-[#2C2723] border border-[#DDD5C9] transition-colors cursor-pointer inline-flex items-center gap-1"
              title="Open About Window (Credits, Version & Copyright)"
            >
              <span>v2026.09.20</span>
              <span className="text-[9px] text-[#A65335] font-semibold uppercase">About</span>
            </button>
            <h1 className="text-xs font-semibold text-[#2C2723] tracking-tight flex items-baseline">
              <span>Sri Vaishnava Panchangam</span>
              <span className="text-[#8C827A] font-normal font-serif italic text-[11px] ml-1.5 hidden sm:inline">
                {TITLE_BAR_SUBTITLES[language]}
              </span>
            </h1>
          </div>
        </div>

        {/* Location & Language Controls */}
        <div className="flex items-center gap-2">
          {/* In-app PWA install trigger for Google Pixel 9 & smartphones */}
          <PWAInstallButton />

          {/* Language Selector Dropdown */}
          <div className="flex items-center bg-white border border-[#DDD5C9] rounded-md px-2 py-1 shadow-2xs text-xs text-[#2C2723]">
            <Languages className="w-3.5 h-3.5 text-[#D97757] mr-1.5 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent border-none text-xs font-medium text-[#2C2723] focus:outline-hidden cursor-pointer"
              title="Choose Display Language"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Location Dropdown */}
          <div className="flex items-center bg-white border border-[#DDD5C9] rounded-md px-2 py-1 shadow-2xs text-xs text-[#2C2723]">
            <MapPin className="w-3.5 h-3.5 text-[#D97757] mr-1.5 shrink-0" />
            <select
              value={currentLocation.id.startsWith('custom') ? 'custom' : currentLocation.id}
              onChange={(e) => {
                if (e.target.value === 'custom') {
                  setShowCustomLocModal(true);
                } else {
                  const found = LOCATION_PRESETS.find((l) => l.id === e.target.value);
                  if (found) onSelectLocation(found);
                }
              }}
              className="bg-transparent border-none text-xs font-medium text-[#2C2723] focus:outline-hidden cursor-pointer max-w-[140px] sm:max-w-none"
              title="Change Panchangam Location"
            >
              <optgroup label="Default Location">
                <option value="seattle">Seattle, USA (Default)</option>
              </optgroup>
              <optgroup label="India (Holy & Tech Hubs)">
                <option value="chennai">Chennai, Tamil Nadu</option>
                <option value="srirangam">Srirangam (Divya Desam)</option>
                <option value="kanchipuram">Kanchipuram (Hasthigiri)</option>
                <option value="tirupati">Tirupati (Seven Hills)</option>
                <option value="bengaluru">Bengaluru, Karnataka</option>
                <option value="new_delhi">New Delhi, NCR</option>
                <option value="mumbai">Mumbai, Maharashtra</option>
                <option value="hyderabad">Hyderabad, Telangana</option>
                <option value="kolkata">Kolkata, West Bengal</option>
              </optgroup>
              <optgroup label="United States">
                <option value="sf_bay">San Francisco / Bay Area</option>
                <option value="los_angeles">Los Angeles, CA</option>
                <option value="new_york">New York, NY</option>
                <option value="dallas">Dallas, TX</option>
                <option value="chicago">Chicago, IL</option>
                <option value="atlanta">Atlanta, GA</option>
                <option value="washington_dc">Washington DC</option>
                <option value="boston">Boston, MA</option>
              </optgroup>
              <optgroup label="Global">
                <option value="london">London, UK</option>
                <option value="singapore">Singapore</option>
                <option value="sydney">Sydney, Australia</option>
                <option value="toronto">Toronto, Canada</option>
              </optgroup>
              <option value="custom">⚙️ Custom Lat / Lon / Timezone...</option>
            </select>

            <button
              onClick={() => setShowCustomLocModal(true)}
              className="ml-1 p-0.5 text-[#8C827A] hover:text-[#C15F3D] hover:bg-[#F3EFEA] rounded transition-colors"
              title="Custom Coordinates"
            >
              <Sliders className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Navigation Tab Bar (macOS Native Appearance) */}
      <div className="px-4 py-2 flex items-center justify-between overflow-x-auto scrollbar-none">
        <div className="inline-flex p-1 bg-[#EDE6DC] rounded-lg gap-1 border border-[#DFD7CC]/80">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#C15F3D] shadow-xs font-semibold'
                    : 'text-[#5C554E] hover:text-[#2C2723] hover:bg-white/40'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] text-[#8C827A] font-normal leading-tight font-serif">
                  {tab.translations[language]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Ephemeris Mode Info Badge & Copyright */}
        <div className="hidden lg:flex items-center gap-3 pl-4 text-xs text-[#7A7168]">
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <a
              href="https://ssd.jpl.nasa.gov/planets/eph_export.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#C15F3D] hover:underline transition-colors cursor-pointer"
              title="NASA JPL Planetary and Lunar Ephemerides"
            >
              NASA JPL Data / Swiss Ephemeris Lahiri Ayanamsa
            </a>
          </div>
          <span className="text-[#D0C7BC]">|</span>
          <button
            onClick={onOpenAbout}
            className="text-[11px] text-[#8C827A] hover:text-[#C15F3D] hover:underline transition-colors cursor-pointer"
            title="App Credits, Version & Copyright"
          >
            © Raja Krishnasamy
          </button>
        </div>
      </div>

      {/* Custom Location Modal */}
      {showCustomLocModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-[#DDD5C9] animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE9E0] mb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#D97757]" />
                <h3 className="text-sm font-semibold text-[#2C2723]">Set Custom Geographic Location</h3>
              </div>
              <button
                onClick={() => setShowCustomLocModal(false)}
                className="text-[#8C827A] hover:text-[#2C2723] text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplyCustomLoc} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#5C554E] mb-1">Location Name</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Cupertino, CA"
                  className="w-full text-xs px-3 py-2 border border-[#DDD5C9] rounded-md focus:border-[#D97757] focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C554E] mb-1">Latitude (°N is positive)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    placeholder="47.6062"
                    className="w-full text-xs px-3 py-2 border border-[#DDD5C9] rounded-md focus:border-[#D97757] focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C554E] mb-1">Longitude (°E is positive)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                    placeholder="-122.3321"
                    className="w-full text-xs px-3 py-2 border border-[#DDD5C9] rounded-md focus:border-[#D97757] focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554E] mb-1">Timezone IANA identifier</label>
                <input
                  type="text"
                  value={customTz}
                  onChange={(e) => setCustomTz(e.target.value)}
                  placeholder="America/Los_Angeles or Asia/Kolkata"
                  className="w-full text-xs px-3 py-2 border border-[#DDD5C9] rounded-md focus:border-[#D97757] focus:outline-hidden"
                  required
                />
                <p className="text-[10px] text-[#8C827A] mt-1">
                  Examples: America/Los_Angeles, America/New_York, Asia/Kolkata, Europe/London
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE9E0] mt-4">
                <button
                  type="button"
                  onClick={() => setShowCustomLocModal(false)}
                  className="px-3 py-1.5 text-xs text-[#5C554E] hover:bg-[#F3EFEA] rounded-md border border-[#DDD5C9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-medium text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-xs"
                >
                  Apply Coordinates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
