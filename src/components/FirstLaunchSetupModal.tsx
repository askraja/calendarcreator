import React, { useState, useMemo } from 'react';
import {
  Languages,
  MapPin,
  LocateFixed,
  Search,
  Sliders,
  Check,
  Loader2,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { LocationPreset } from '../types/panchangam';
import {
  LOCATION_PRESETS,
  ALL_KNOWN_CITIES,
  searchOfflineCities,
  resolveCityGeoLocation,
} from '../utils/locations';
import {
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
  useLanguage,
} from '../context/LanguageContext';
import thirumanLogoSrc from '../assets/ThirumanLogo.jpg';

interface FirstLaunchSetupModalProps {
  isOpen: boolean;
  initialLocation: LocationPreset;
  onComplete: (language: SupportedLanguage, location: LocationPreset) => void;
}

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestKnownCity(lat: number, lon: number, maxKm = 45): LocationPreset | null {
  let nearest: LocationPreset | null = null;
  let bestDist = Infinity;
  for (const city of ALL_KNOWN_CITIES) {
    const d = haversineDistanceKm(lat, lon, city.latitude, city.longitude);
    if (d < bestDist) {
      bestDist = d;
      nearest = city;
    }
  }
  return bestDist <= maxKm ? nearest : null;
}

export const FirstLaunchSetupModal: React.FC<FirstLaunchSetupModalProps> = ({
  isOpen,
  initialLocation,
  onComplete,
}) => {
  const { language, setLanguage } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(language);
  const [selectedLocation, setSelectedLocation] = useState<LocationPreset>(initialLocation);

  // Geolocator states
  const [isLocating, setIsLocating] = useState(false);
  const [geoMessage, setGeoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // City search states
  const [cityQuery, setCityQuery] = useState('');
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const [remoteResults, setRemoteResults] = useState<LocationPreset[]>([]);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  // Custom coordinates drawer
  const [showCustomCoords, setShowCustomCoords] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customLat, setCustomLat] = useState(initialLocation.latitude.toFixed(4));
  const [customLon, setCustomLon] = useState(initialLocation.longitude.toFixed(4));
  const [customTz, setCustomTz] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || initialLocation.timezone
  );
  const [customError, setCustomError] = useState<string | null>(null);

  const offlineMatches = useMemo(() => {
    if (!cityQuery.trim()) return [];
    return searchOfflineCities(cityQuery, 6);
  }, [cityQuery]);

  const displayedSearchResults = useMemo(() => {
    if (!cityQuery.trim()) return [];
    if (remoteResults.length > 0) return remoteResults;
    return offlineMatches;
  }, [cityQuery, remoteResults, offlineMatches]);

  if (!isOpen) return null;

  const handleLanguagePick = (code: SupportedLanguage) => {
    setSelectedLang(code);
    setLanguage(code);
  };

  const handleDetectGpsLocation = () => {
    setGeoMessage(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoMessage({
        type: 'error',
        text: 'Automatic GPS detection is not supported on this device. Please pick a city or enter coordinates below.',
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lon = Number(position.coords.longitude.toFixed(4));
        const detectedTz =
          Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        const nearest = findNearestKnownCity(lat, lon, 45);

        if (nearest) {
          const matched: LocationPreset = {
            ...nearest,
            latitude: lat,
            longitude: lon,
            timezone: detectedTz || nearest.timezone,
          };
          setSelectedLocation(matched);
          setCustomName(matched.name);
          setCustomLat(lat.toFixed(4));
          setCustomLon(lon.toFixed(4));
          setCustomTz(matched.timezone);
          setGeoMessage({
            type: 'success',
            text: `Detected near ${nearest.name} (${lat.toFixed(3)}°, ${lon.toFixed(3)}°).`,
          });
        } else {
          const customDetected: LocationPreset = {
            id: `gps_${lat.toFixed(3)}_${lon.toFixed(3)}`,
            name: 'My Current Location',
            stateCountry: `${lat.toFixed(3)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(3)}°${lon >= 0 ? 'E' : 'W'}`,
            latitude: lat,
            longitude: lon,
            timezone: detectedTz,
          };
          setSelectedLocation(customDetected);
          setCustomName(customDetected.name);
          setCustomLat(lat.toFixed(4));
          setCustomLon(lon.toFixed(4));
          setCustomTz(detectedTz);
          setGeoMessage({
            type: 'success',
            text: `Location detected (${lat.toFixed(3)}°, ${lon.toFixed(3)}° • ${detectedTz}).`,
          });
        }
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        const reason =
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. You can search for your city, choose from the list, or enter coordinates below.'
            : 'Unable to determine your GPS location right now. Please search or select your city below.';
        setGeoMessage({ type: 'error', text: reason });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleCitySearch = async () => {
    const q = cityQuery.trim();
    if (!q) return;
    setIsSearchingCity(true);
    setSearchMessage(null);
    try {
      const results = await resolveCityGeoLocation(q);
      setRemoteResults(results);
      if (results.length === 0) {
        setSearchMessage('No matching city found. Try another spelling or use Custom Coordinates.');
      }
    } catch {
      setSearchMessage('Could not search online right now. Showing offline city matches.');
    } finally {
      setIsSearchingCity(false);
    }
  };

  const handleSelectLocationChoice = (loc: LocationPreset) => {
    setSelectedLocation(loc);
    setCustomName(loc.name);
    setCustomLat(loc.latitude.toFixed(4));
    setCustomLon(loc.longitude.toFixed(4));
    setCustomTz(loc.timezone);
    setGeoMessage(null);
    setSearchMessage(null);
  };

  const handleApplyCustomCoords = () => {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lon) || lon < -180 || lon > 180) {
      setCustomError('Enter valid coordinates (Latitude -90 to 90, Longitude -180 to 180).');
      return;
    }
    if (!customTz.trim()) {
      setCustomError('Please enter a valid IANA timezone (e.g. Asia/Kolkata, America/Los_Angeles).');
      return;
    }
    setCustomError(null);
    const customLoc: LocationPreset = {
      id: `custom_${Date.now()}`,
      name: customName.trim() || 'Custom Location',
      stateCountry: 'Custom Coordinates',
      latitude: lat,
      longitude: lon,
      timezone: customTz.trim(),
    };
    setSelectedLocation(customLoc);
    setShowCustomCoords(false);
    setGeoMessage({
      type: 'success',
      text: `Custom location set: ${customLoc.name} (${lat.toFixed(3)}°, ${lon.toFixed(3)}°).`,
    });
  };

  const handleConfirmDefaults = () => {
    onComplete(selectedLang, selectedLocation);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-launch-setup-title"
    >
      <div className="bg-[#FAF7F2] border border-[#DDD5C9] rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden text-[#2C2723] my-auto max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="px-4 sm:px-6 pt-4 pb-3 bg-gradient-to-b from-[#FFF9F2] to-[#FAF7F2] border-b border-[#EAE2D6] text-center">
          <div className="flex justify-center mb-1.5">
            <img
              src={thirumanLogoSrc}
              alt="Shri Vaishnava Panchangam"
              className="h-8 sm:h-10 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <h2
            id="first-launch-setup-title"
            className="text-base sm:text-lg font-bold text-[#2C2723] tracking-tight"
          >
            Welcome to Shri Vaishnava Panchangam
          </h2>
          <p className="text-xs text-[#70675E] font-serif mt-0.5">
            Choose your default display language and geolocation for accurate local sunrise, Tithi, and Sankalpam timings.
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Section 1: Language Selector */}
          <section className="bg-white rounded-xl p-3.5 border border-[#E8E2D9] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#D97757] shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-[#2C2723]">
                  1. Default Display Language
                </h3>
              </div>
              <span className="text-[11px] font-medium text-[#8B3216] bg-[#FFF5EC] border border-[#F0D6C4] px-2 py-0.5 rounded">
                {SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang)?.nativeName}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
              {SUPPORTED_LANGUAGES.map((langOpt) => {
                const isSelected = selectedLang === langOpt.code;
                return (
                  <button
                    key={langOpt.code}
                    type="button"
                    onClick={() => handleLanguagePick(langOpt.code)}
                    className={`flex flex-col items-start px-2.5 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF5EC] border-[#D97757] text-[#8B3216] ring-1 ring-[#D97757]/40 shadow-2xs'
                        : 'bg-[#FAF8F5] border-[#E5DDD2] text-[#2C2723] hover:bg-white hover:border-[#CBBFA8]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1">
                      <span className="text-xs sm:text-[13px] font-bold leading-tight">
                        {langOpt.nativeName}
                      </span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#C15F3D] shrink-0" />}
                    </div>
                    <span className="text-[10px] text-[#7A7168] mt-0.5 leading-tight truncate max-w-full">
                      {langOpt.code === 'en' ? 'English' : langOpt.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Geolocator */}
          <section className="bg-white rounded-xl p-3.5 border border-[#E8E2D9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D97757] shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-[#2C2723]">
                  2. Default Geolocation
                </h3>
              </div>

              <button
                type="button"
                onClick={handleDetectGpsLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#D97757] hover:bg-[#C15F3D] disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer"
              >
                {isLocating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="w-3.5 h-3.5" />
                )}
                <span>{isLocating ? 'Detecting...' : 'Detect My Location'}</span>
              </button>
            </div>

            {geoMessage && (
              <div
                className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${
                  geoMessage.type === 'success'
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#14532D]'
                    : 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
                }`}
              >
                {geoMessage.text}
              </div>
            )}

            {/* Selected Location Preview Card */}
            <div className="bg-[#FAF5EE] border border-[#E6D9C7] rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#2C2723] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#C15F3D]" />
                  <span>{selectedLocation.name}</span>
                  <span className="font-normal text-[#70675E]">
                    ({selectedLocation.stateCountry})
                  </span>
                </div>
                <div className="text-[10px] text-[#7A7168] font-mono mt-0.5">
                  {selectedLocation.latitude.toFixed(4)}°{selectedLocation.latitude >= 0 ? 'N' : 'S'},{' '}
                  {Math.abs(selectedLocation.longitude).toFixed(4)}°{selectedLocation.longitude >= 0 ? 'E' : 'W'} •{' '}
                  {selectedLocation.timezone}
                </div>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white text-[#8B3216] border border-[#E5D3BE]">
                Selected Default
              </span>
            </div>

            {/* Search City */}
            <div className="space-y-1.5">
              <label
                htmlFor="setup-city-search"
                className="block text-[11px] font-semibold text-[#5C554E]"
              >
                Search Any City Worldwide
              </label>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#8C827A] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-city-search"
                    type="text"
                    value={cityQuery}
                    onChange={(e) => {
                      setCityQuery(e.target.value);
                      setRemoteResults([]);
                      setSearchMessage(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCitySearch();
                      }
                    }}
                    placeholder="Type city name (e.g., Chennai, Srirangam, San Jose, London)..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#DDD5C9] rounded-lg focus:outline-hidden focus:border-[#D97757] text-[#2C2723]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCitySearch}
                  disabled={isSearchingCity || !cityQuery.trim()}
                  className="px-3 py-1.5 text-xs font-semibold bg-[#EDE6DC] hover:bg-[#E2D9CE] disabled:opacity-50 text-[#2C2723] rounded-lg border border-[#DDD5C9] transition-colors cursor-pointer shrink-0"
                >
                  {isSearchingCity ? '...' : 'Find'}
                </button>
              </div>

              {displayedSearchResults.length > 0 && (
                <div className="max-h-32 overflow-y-auto rounded-lg border border-[#E5DDD2] divide-y divide-[#F0EAE1] bg-white">
                  {displayedSearchResults.map((city) => (
                    <button
                      key={`${city.id}_${city.latitude}_${city.longitude}`}
                      type="button"
                      onClick={() => {
                        handleSelectLocationChoice(city);
                        setCityQuery('');
                        setRemoteResults([]);
                      }}
                      className="w-full px-2.5 py-1.5 text-left hover:bg-[#FFF5EC] flex items-center justify-between gap-2 text-xs cursor-pointer"
                    >
                      <span className="font-medium text-[#2C2723] truncate">
                        {city.name}{' '}
                        <span className="text-[#7A7168] font-normal">({city.stateCountry})</span>
                      </span>
                      <span className="text-[10px] text-[#8C827A] font-mono shrink-0">
                        {city.timezone}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchMessage && (
                <p className="text-[11px] text-[#92400E]">{searchMessage}</p>
              )}
            </div>

            {/* Preset Dropdown + Custom Coordinates Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label
                  htmlFor="setup-preset-city"
                  className="block text-[11px] font-semibold text-[#5C554E] mb-1"
                >
                  Or Pick from Preset Cities
                </label>
                <select
                  id="setup-preset-city"
                  value={
                    LOCATION_PRESETS.some((p) => p.id === selectedLocation.id)
                      ? selectedLocation.id
                      : ''
                  }
                  onChange={(e) => {
                    const found = LOCATION_PRESETS.find((p) => p.id === e.target.value);
                    if (found) handleSelectLocationChoice(found);
                  }}
                  className="w-full text-xs font-medium text-[#2C2723] px-2.5 py-1.5 bg-[#FAF8F5] border border-[#DDD5C9] rounded-lg focus:outline-hidden focus:border-[#D97757] cursor-pointer"
                >
                  {!LOCATION_PRESETS.some((p) => p.id === selectedLocation.id) && (
                    <option value="">{selectedLocation.name} (Selected)</option>
                  )}
                  <optgroup label="India (Holy & Tech Hubs)">
                    {LOCATION_PRESETS.filter((p) => p.timezone === 'Asia/Kolkata').map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.stateCountry})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="United States & Canada">
                    {LOCATION_PRESETS.filter(
                      (p) =>
                        p.stateCountry.includes('USA') || p.stateCountry.includes('Canada')
                    ).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.stateCountry})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Global">
                    {LOCATION_PRESETS.filter(
                      (p) =>
                        p.timezone !== 'Asia/Kolkata' &&
                        !p.stateCountry.includes('USA') &&
                        !p.stateCountry.includes('Canada')
                    ).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.stateCountry})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={() => setShowCustomCoords((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5C554E] bg-[#FAF8F5] hover:bg-[#F0EAE1] border border-[#DDD5C9] rounded-lg transition-colors cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#D97757]" />
                  <span>{showCustomCoords ? 'Hide Custom Coordinates' : 'Enter Custom Lat / Lon'}</span>
                </button>
              </div>
            </div>

            {showCustomCoords && (
              <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5DDD2] space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#5C554E] mb-0.5">
                      Location Name
                    </label>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g., My City"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#5C554E] mb-0.5">
                      IANA Timezone
                    </label>
                    <input
                      type="text"
                      value={customTz}
                      onChange={(e) => setCustomTz(e.target.value)}
                      placeholder="Asia/Kolkata or America/Los_Angeles"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-[#5C554E] mb-0.5">
                      Latitude (°N positive)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={customLat}
                      onChange={(e) => setCustomLat(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-[#5C554E] mb-0.5">
                      Longitude (°E positive)
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={customLon}
                      onChange={(e) => setCustomLon(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-[#DDD5C9] rounded-md focus:outline-hidden focus:border-[#D97757]"
                    />
                  </div>
                </div>
                {customError && (
                  <p className="text-[11px] font-medium text-[#B91C1C]">{customError}</p>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleApplyCustomCoords}
                    className="px-3 py-1 text-xs font-semibold text-white bg-[#2C2723] hover:bg-[#4A433D] rounded-md cursor-pointer"
                  >
                    Use Coordinates
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Footer CTA */}
        <div className="px-4 sm:px-5 py-3 bg-[#F6F1EA] border-t border-[#E5DDD2] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-1.5 text-[11px] text-[#70675E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#1B6B3A] shrink-0 mt-0.5" />
            <span>
              Saved automatically for future launches and preserved across app version upgrades. You can change these anytime in the top bar.
            </span>
          </div>
          <button
            type="button"
            onClick={handleConfirmDefaults}
            className="px-5 py-2 rounded-lg text-xs sm:text-sm font-bold text-white bg-[#D97757] hover:bg-[#C15F3D] shadow-xs transition-colors cursor-pointer shrink-0"
          >
            Save Defaults & Continue
          </button>
        </div>
      </div>
    </div>
  );
};
