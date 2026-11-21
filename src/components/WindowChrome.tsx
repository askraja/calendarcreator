import React, { useState } from 'react';
import { Globe, MapPin, Sliders, Languages } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { LocationPreset } from '../types/panchangam';
import { LOCATION_PRESETS } from '../utils/locations';
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '../context/LanguageContext';
import { TITLE_BAR_SUBTITLES, NAV_TABS, GHATI_NAZHIGAI_LABELS } from '../utils/language';
import thirumanLogoSrc from '../assets/ThirumanLogo.jpg';

interface WindowChromeProps {
  currentLocation: LocationPreset;
  onSelectLocation: (loc: LocationPreset) => void;
  isDefaultLocationSticky: boolean;
  onToggleDefaultLocation: (makeDefault: boolean, loc: LocationPreset) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenDmgModal?: () => void;
  onOpenAbout?: () => void;
}

// Elegant SVG component representing the sacred Shri Vaishnava Thiruman (Namam) flanked by Sudarshana Chakra and Panchajanya Shankha
function ThirumanIcon({ className = "w-16 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        {/* Shimmering Metallic Gold Gradient */}
        <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2D4" />
          <stop offset="40%" stopColor="#E5A93B" />
          <stop offset="70%" stopColor="#C17A1C" />
          <stop offset="100%" stopColor="#8C4F0D" />
        </linearGradient>
        {/* Luminous Gold-Yellow Gradient for central Srichurnam */}
        <linearGradient id="yellowGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFAA" />
          <stop offset="40%" stopColor="#FFEA30" />
          <stop offset="100%" stopColor="#DCA000" />
        </linearGradient>
        {/* Soft Pink Lotus Base Gradient */}
        <linearGradient id="lotusGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD2E5" />
          <stop offset="100%" stopColor="#E05B8C" />
        </linearGradient>
      </defs>

      {/* UNIFIED BASE ALTAR PLATFORM (Extends full width to anchor the components) */}
      <rect x="4" y="25" width="112" height="2" fill="url(#goldGrad)" rx="0.5" />
      <path d="M 6,27 L 114,27 L 110,31 L 10,31 Z" fill="url(#goldGrad)" opacity="0.9" />

      {/* LEFT: SUDARSHANA CHAKRA (Bigger to fill the background) */}
      <g transform="translate(20, 15) scale(1.4)">
        {/* Green leaf garland decoration */}
        <path d="M-8,6 Q-4,9 0,8 Q4,9 8,6 Q4,4 0,5 Q-4,4 -8,6 Z" fill="#84A95B" opacity="0.7" />
        {/* Pedestal Base */}
        <path d="M-6.5,5 L6.5,5 L5,7.5 L-5,7.5 Z" fill="url(#goldGrad)" />
        {/* Outer ring */}
        <circle cx="0" cy="0" r="8.2" stroke="url(#goldGrad)" strokeWidth="1" fill="#FAF7F2" />
        <circle cx="0" cy="0" r="5.6" stroke="url(#goldGrad)" strokeWidth="0.7" fill="none" />
        {/* Flame pointers */}
        <path d="M0,-8.2 L0,-10 M0,8.2 L0,10 M-8.2,0 L-10.2,0 M8.2,0 L10.2,0" stroke="url(#goldGrad)" strokeWidth="0.8" strokeLinecap="round" />
        <path d="M-5.8,-5.8 L-7.8,-7.8 M5.8,-5.8 L7.8,-7.8 M-5.8,5.8 L-7.8,7.8 M5.8,5.8 L7.8,7.8" stroke="url(#goldGrad)" strokeWidth="0.8" strokeLinecap="round" />
        {/* Hub & Spokes */}
        <circle cx="0" cy="0" r="1.5" fill="url(#goldGrad)" />
        <path d="M0,0 L0,-5.6 M0,0 L0,5.6 M0,0 L-5.6,0 M0,0 L5.6,0 M0,0 L-4,-4 M0,0 L4,-4 M0,0 L-4,4 M0,0 L4,4" stroke="url(#goldGrad)" strokeWidth="0.5" />
      </g>

      {/* CENTER: VADAGALAI THIRUMAN (NAMAM) */}
      <g transform="translate(60, 16) scale(1.3)">
        {/* Lotus Base */}
        <path d="M-12,7 C-12,12 12,12 12,7 C8,9 -8,9 -12,7 Z" fill="url(#lotusGrad)" />
        {/* Lotus Petals */}
        <path d="M-10,7 Q-11,10 -8,11 Q-5,8 -10,7 Z" fill="url(#lotusGrad)" />
        <path d="M10,7 Q11,10 8,11 Q5,8 10,7 Z" fill="url(#lotusGrad)" />
        <path d="M-4,7 Q0,11 4,7 Q0,8 -4,7 Z" fill="url(#lotusGrad)" />

        {/* Elegant U-shape White Namam with lesser top divergence (Rounded U-shaped bottom base, no Y stem) */}
        <path d="M -7.5,-11 L -7.5,1.5 C -7.5,4.8 -4,6 0,6 C 4,6 7.5,4.8 7.5,1.5 L 7.5,-11 L 5.5,-11 L 5.5,1.5 C 5.5,3.2 3.2,4 0,4 C -3.2,4 -5.5,3.2 -5.5,1.5 L -5.5,-11 Z" fill="#FFFFFF" filter="drop-shadow(0px 1px 1.5px rgba(0,0,0,0.35))" />
        {/* Bright luminous white highlighting overlay */}
        <path d="M -7.0,-11 L -7.0,1.5 C -7.0,4.2 -3.5,5.2 0,5.2 C 3.5,5.2 7.0,4.2 7.0,1.5 L 7.0,-11 L 6.0,-11 L 6.0,1.5 C 6.0,2.6 3.0,3.2 0,3.2 C -3.0,3.2 -6.0,2.6 -6.0,1.5 L -6.0,-11 Z" fill="#FFFFFF" opacity="0.9" />

        {/* Tall Bright Yellow Srichurnam (Detached, completely suspended in the center of the U, tallest at top) */}
        <path d="M -0.8, 2.5 C -0.8, 2.5 -0.7, -3 0, -14.5 C 0.7, -3 0.8, 2.5 0.8, 2.5 Z" fill="url(#yellowGrad)" />
        {/* Golden outer outline to make the yellow center Srichurnam shine */}
        <path d="M -0.8, 2.5 C -0.8, 2.5 -0.7, -3 0, -14.5 C 0.7, -3 0.8, 2.5 0.8, 2.5 Z" stroke="url(#goldGrad)" strokeWidth="0.4" fill="none" />
      </g>

      {/* RIGHT: PANCHAJANYA SHANKHA (CONCH) (Bigger to fill the background) */}
      <g transform="translate(100, 15) scale(1.4)">
        {/* Green leaf garland decoration */}
        <path d="M-8,6 Q-4,9 0,8 Q4,9 8,6 Q4,4 0,5 Q-4,4 -8,6 Z" fill="#84A95B" opacity="0.7" />
        {/* Pedestal Base */}
        <path d="M-6.5,5 L6.5,5 L5,7.5 L-5,7.5 Z" fill="url(#goldGrad)" />
        {/* Fiery Conch Outline and Ribs */}
        <path d="M-5,-1 C-8,-4 -3.5,-8.5 1.5,-8 C6.5,-7.5 8.5,-3 7,1.5 C5.5,5.5 1.5,7.5 1.5,7.5 C1.5,7.5 -0.5,5 -1.5,3.5 Q-4,2 -5,-1 Z" fill="#FAF7F2" stroke="url(#goldGrad)" strokeWidth="1" />
        {/* Spirals / Internal curves of Shankha */}
        <path d="M0.5,-8 C3.5,-8 6,-5.5 4.5,-2 C3,1.5 -1,2.5 -1.5,3.5" stroke="url(#goldGrad)" strokeWidth="0.7" fill="none" />
        <path d="M-3,-3.5 C-1.5,-3.5 1,-2 1,0.5 C1,2.5 -1.5,3.5 -1.5,3.5" stroke="url(#goldGrad)" strokeWidth="0.7" fill="none" />
        <path d="M-5,-1 C-3,-1 -1,0.5 -1,2" stroke="url(#goldGrad)" strokeWidth="0.7" fill="none" />
        {/* Top opening tip */}
        <path d="M1.5,-8 L2,-10.5 M-1,-8 L-2,-10" stroke="url(#goldGrad)" strokeWidth="0.8" strokeLinecap="round" />
        {/* Flame pointers */}
        <path d="M7,1.5 L9,2.5 M4.5,5.5 L6.5,7 M-6,-2.5 L-8,-3.5" stroke="url(#goldGrad)" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export const WindowChrome: React.FC<WindowChromeProps> = ({
  currentLocation,
  onSelectLocation,
  isDefaultLocationSticky,
  onToggleDefaultLocation,
  activeTab,
  onSelectTab,
  onOpenDmgModal,
  onOpenAbout,
}) => {
  const { language, setLanguage, showNazhigai, setShowNazhigai } = useLanguage();
  const [showCustomLocModal, setShowCustomLocModal] = useState(false);
  const [customName, setCustomName] = useState('My City');
  const [customLat, setCustomLat] = useState('47.6062');
  const [customLon, setCustomLon] = useState('-122.3321');
  const [customTz, setCustomTz] = useState('America/Los_Angeles');
  const [logoError, setLogoError] = useState(false);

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
    <header 
      className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD5] shadow-xs"
      style={{ paddingTop: 'max(calc(0.45in - 8mm), env(safe-area-inset-top, 0px))' }}
    >
      {/* Centered Top Title Bar */}
      <div className="flex flex-col items-center justify-center text-center px-2 sm:px-4 pt-2 sm:pt-3.5 pb-1.5 sm:pb-2.5 border-b border-[#EFE9E0]">
        <h1 className="flex flex-col items-center tracking-tight">
          <span className="text-[15px] sm:text-base font-bold text-[#2C2723] flex items-center justify-center gap-2">
            <div className="flex items-center justify-center overflow-hidden">
              {!logoError ? (
                <img
                  src={thirumanLogoSrc}
                  alt="Shri Vaishnava Panchangam Logo"
                  className="w-36 h-7 sm:w-56 sm:h-10 object-contain shrink-0"
                  onError={() => setLogoError(true)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <ThirumanIcon className="w-16 h-6 sm:w-22 sm:h-8 shrink-0" />
              )}
            </div>
            <span>Shri Vaishnava Panchangam</span>
          </span>
          <span className="text-[#8C827A] font-normal font-serif italic text-[11px] sm:text-xs mt-0.5">
            {TITLE_BAR_SUBTITLES[language]}
          </span>
        </h1>
      </div>

      {/* Selector Controls Row below Title Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-1 sm:py-1.5 border-b border-[#EFE9E0] bg-[#FAF8F5]/50">
        {/* In-app PWA install trigger for Google Pixel 9 & smartphones */}
        <PWAInstallButton />

        {/* Language Selector Dropdown */}
        <div className="flex items-center bg-white border border-[#DDD5C9] rounded-md px-1.5 py-0.5 shadow-2xs text-xs text-[#2C2723]">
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
        <div className="flex items-center bg-white border border-[#DDD5C9] rounded-md px-1.5 py-0.5 shadow-2xs text-xs text-[#2C2723]">
          <MapPin className="w-3.5 h-3.5 text-[#D97757] mr-1.5 shrink-0" />
          <select
            value={
              LOCATION_PRESETS.some((l) => l.id === currentLocation.id)
                ? currentLocation.id
                : currentLocation.id
            }
            onChange={(e) => {
              if (e.target.value === 'custom') {
                setShowCustomLocModal(true);
              } else if (e.target.value !== currentLocation.id) {
                const found = LOCATION_PRESETS.find((l) => l.id === e.target.value);
                if (found) onSelectLocation(found);
              }
            }}
            className="bg-transparent border-none text-xs font-medium text-[#2C2723] focus:outline-hidden cursor-pointer max-w-[140px] sm:max-w-none"
            title="Change Panchangam Location"
          >
            {!LOCATION_PRESETS.some((l) => l.id === currentLocation.id) && (
              <optgroup label="Selected City">
                <option value={currentLocation.id}>
                  {currentLocation.name} ({currentLocation.stateCountry})
                </option>
              </optgroup>
            )}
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

        {/* Geolocation System Default Checkbox (persists across app launches until unchecked) */}
        <label
          htmlFor="banner-default-location-checkbox"
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md border shadow-2xs text-xs font-medium transition-colors cursor-pointer select-none ${
            isDefaultLocationSticky
              ? 'bg-[#FFF5EC] border-[#D97757] text-[#8B3216]'
              : 'bg-white border-[#DDD5C9] text-[#2C2723] hover:border-[#C9BFB0]'
          }`}
          title="Keep this Geolocation as the system default every time the app opens, until unchecked"
        >
          <input
            id="banner-default-location-checkbox"
            type="checkbox"
            checked={isDefaultLocationSticky}
            onChange={(e) => onToggleDefaultLocation(e.target.checked, currentLocation)}
            className="w-3.5 h-3.5 accent-[#C15F3D] rounded cursor-pointer"
          />
          <span className="whitespace-nowrap">Default Geolocation</span>
        </label>

        {/* Ghati / Nazhigai Toggle Switch (disabled & always ON for 5 tabs) */}
        {(() => {
          const isNazhigaiDisabled = [
            'panchangam-month',
            'festivals',
            'sndg',
            'tarabalam',
            'samvatsara',
          ].includes(activeTab);
          const effectiveNazhigaiChecked = isNazhigaiDisabled ? true : showNazhigai;

          return (
            <button
              type="button"
              role="switch"
              aria-checked={effectiveNazhigaiChecked}
              aria-disabled={isNazhigaiDisabled}
              disabled={isNazhigaiDisabled}
              onClick={() => {
                if (!isNazhigaiDisabled) {
                  setShowNazhigai(!showNazhigai);
                }
              }}
              title={
                isNazhigaiDisabled
                  ? `${GHATI_NAZHIGAI_LABELS[language].tooltip} (Always enabled on this tab)`
                  : GHATI_NAZHIGAI_LABELS[language].tooltip
              }
              className={`flex items-center gap-2 px-2 py-0.5 rounded-md border shadow-2xs text-xs font-medium transition-colors shrink-0 ${
                isNazhigaiDisabled
                  ? 'opacity-60 cursor-not-allowed bg-[#F5EFE8] border-[#DFD5C8] text-[#7A7168]'
                  : effectiveNazhigaiChecked
                  ? 'cursor-pointer bg-[#FFF5EC] border-[#D97757] text-[#8B3216]'
                  : 'cursor-pointer bg-white border-[#DDD5C9] text-[#2C2723] hover:border-[#C9BFB0]'
              }`}
            >
              <span className="whitespace-nowrap">{GHATI_NAZHIGAI_LABELS[language].label}</span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isNazhigaiDisabled
                    ? 'bg-[#D97757]/75'
                    : effectiveNazhigaiChecked
                    ? 'bg-[#D97757]'
                    : 'bg-[#D6CFC5]'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    effectiveNazhigaiChecked ? 'translate-x-3.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
            </button>
          );
        })()}
      </div>

      {/* Segmented Navigation Tab Bar (macOS Native Appearance) */}
      <div className="px-1.5 sm:px-4 pt-0.5 pb-1 flex items-center justify-center relative overflow-x-auto scrollbar-none w-full">
        <div className="nav-tabs-bar p-0.5 bg-[#EDE6DC] rounded-lg gap-0.5 border border-[#DFD7CC]/80">
          {NAV_TABS.map((tab, index) => {
            const isActive = activeTab === tab.id;
            const isRow1 = index < 4; // Daily, Month, Festivals, SNDG (4 items on Row 1 in mobile portrait)
            const rowClass = isRow1 ? 'nav-tab-row-1' : 'nav-tab-row-2';

            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center px-1 sm:px-2 py-0.5 sm:py-1 rounded-md text-[11px] font-medium transition-all duration-150 cursor-pointer ${rowClass} ${
                  isActive
                    ? 'bg-white text-[#C15F3D] shadow-xs font-semibold'
                    : 'text-[#5C554E] hover:text-[#2C2723] hover:bg-white/40'
                }`}
              >
                <span className="leading-tight text-center truncate max-w-full">
                  <span className="max-sm:portrait:hidden inline">{tab.label}</span>
                  <span className="max-sm:portrait:inline hidden">{tab.shortLabel || tab.label}</span>
                </span>
                <span className="text-[9px] text-[#8C827A] font-normal leading-tight font-serif truncate max-w-full text-center">
                  <span className="max-sm:portrait:hidden inline">{tab.translations[language]}</span>
                  <span className="max-sm:portrait:inline hidden">{tab.shortTranslations?.[language] || tab.translations[language]}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Ephemeris Mode Info Badge & Copyright */}
        <div className="hidden 2xl:flex items-center gap-3 absolute right-4 text-xs text-[#7A7168]">
          <button
            onClick={onOpenAbout}
            className="text-[11px] text-[#8C827A] hover:text-[#C15F3D] hover:underline transition-colors cursor-pointer flex items-center gap-1.5"
            title="App Credits, Version 2.1.14 & Copyright"
          >
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#EDE6DC] text-[#70675E] border border-[#DDD5C9]">
              v2.1.14
            </span>
            <span>© Raja Krishnasamy</span>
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
