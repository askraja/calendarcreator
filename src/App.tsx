/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { WindowChrome } from './components/WindowChrome';
import { DailyView } from './components/DailyView';
import { TodaySnapshotView } from './components/TodaySnapshotView';
import { TarabalamView } from './components/TarabalamView';
import { FestivalsView } from './components/FestivalsView';
import { SNDGView } from './components/SNDGView';
import { TarpanamView } from './components/TarpanamView';
import { PanchangamMonthView } from './components/PanchangamMonthView';
import { SamvatsaraPanchangamView } from './components/SamvatsaraPanchangamView';
import { DmgInstallerModal } from './components/DmgInstallerModal';
import { AboutModal } from './components/AboutModal';
import { FirstLaunchSetupModal } from './components/FirstLaunchSetupModal';
import { DEFAULT_LOCATION } from './utils/locations';
import {
  loadAppPreferences,
  saveAppPreferences,
  hydrateAppPreferencesFromBackups,
} from './utils/appPreferences';
import { initializeShraddhamStorage } from './utils/shraddhamSchedule';
import { LocationPreset, SupportedLanguage } from './types/panchangam';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [initialPrefs] = useState(() => loadAppPreferences());
  const [isDefaultLocationSticky, setIsDefaultLocationSticky] = useState<boolean>(
    () => initialPrefs.isDefaultLocationSticky
  );
  const [currentLocation, setCurrentLocation] = useState<LocationPreset>(
    () => initialPrefs.defaultLocation || DEFAULT_LOCATION
  );
  const [showFirstLaunchSetup, setShowFirstLaunchSetup] = useState<boolean>(
    () => !initialPrefs.onboardingCompleted
  );
  const [activeTab, setActiveTab] = useState<string>('snapshot');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [isDmgModalOpen, setIsDmgModalOpen] = useState<boolean>(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState<boolean>(false);
  const [festivalsTabClickKey, setFestivalsTabClickKey] = useState<number>(0);

  useEffect(() => {
    // Initialize & hydrate Shrardham schedule across upgrades immediately on launch
    initializeShraddhamStorage();

    // Hydrate saved app defaults (language, geolocation, onboarding state) from IndexedDB / Electron backups
    hydrateAppPreferencesFromBackups((restored) => {
      if (restored.defaultLocation) {
        setCurrentLocation(restored.defaultLocation);
      }
      setIsDefaultLocationSticky(restored.isDefaultLocationSticky);
      if (restored.onboardingCompleted) {
        setShowFirstLaunchSetup(false);
      }
    });

    // Listen to native Electron menu 'About' trigger if available
    if (typeof window !== 'undefined' && (window as any).electronAPI?.onOpenAbout) {
      (window as any).electronAPI.onOpenAbout(() => {
        setIsAboutModalOpen(true);
      });
    }
  }, []);

  const handleSelectLocation = (loc: LocationPreset) => {
    setCurrentLocation(loc);
    if (isDefaultLocationSticky) {
      saveAppPreferences({
        defaultLocation: loc,
        isDefaultLocationSticky: true,
      });
    }
  };

  const handleToggleDefaultLocation = (makeDefault: boolean, loc: LocationPreset) => {
    setIsDefaultLocationSticky(makeDefault);
    saveAppPreferences({
      isDefaultLocationSticky: makeDefault,
      defaultLocation: makeDefault ? loc : null,
    });
  };

  const handleCompleteFirstLaunchSetup = (
    selectedLanguage: SupportedLanguage,
    selectedLoc: LocationPreset
  ) => {
    setCurrentLocation(selectedLoc);
    setIsDefaultLocationSticky(true);
    saveAppPreferences({
      language: selectedLanguage,
      defaultLocation: selectedLoc,
      isDefaultLocationSticky: true,
      onboardingCompleted: true,
    });
    setShowFirstLaunchSetup(false);
  };

  const handleSelectTab = (tab: string) => {
    if (tab === 'festivals') {
      setFestivalsTabClickKey((k) => k + 1);
    }
    setActiveTab(tab);
  };

  const handleSelectDayFromOtherViews = (date: Date) => {
    setSelectedDate(date);
    setActiveTab('daily');
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-[#FAF7F2] text-[#2C2723] flex flex-col selection:bg-[#D97757]/20 selection:text-[#C15F3D]">
        {/* First-Launch Language & Geolocator Default Setup */}
        <FirstLaunchSetupModal
          isOpen={showFirstLaunchSetup}
          initialLocation={currentLocation}
          onComplete={handleCompleteFirstLaunchSetup}
        />

        {/* Native macOS Window Header & Location Preset Bar */}
        <WindowChrome
          currentLocation={currentLocation}
          onSelectLocation={handleSelectLocation}
          isDefaultLocationSticky={isDefaultLocationSticky}
          onToggleDefaultLocation={handleToggleDefaultLocation}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenDmgModal={() => setIsDmgModalOpen(true)}
          onOpenAbout={() => setIsAboutModalOpen(true)}
        />

        {/* Main View Container */}
        <main className="flex-1 pt-1 sm:pt-3.5 lg:pt-5 pb-4 sm:pb-8 px-1.5 sm:px-5 lg:px-8 max-w-7xl w-full mx-auto">
          <ErrorBoundary onResetDate={() => setSelectedDate(new Date())}>
            {activeTab === 'snapshot' && (
              <TodaySnapshotView
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
              />
            )}

            {activeTab === 'daily' && (
              <DailyView
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
              />
            )}

            {activeTab === 'festivals' && (
              <FestivalsView
                key={`festivals_${festivalsTabClickKey}`}
                onSelectDate={handleSelectDayFromOtherViews}
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
              />
            )}

            {activeTab === 'sndg' && (
              <SNDGView
                onSelectDate={handleSelectDayFromOtherViews}
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
              />
            )}

            {activeTab === 'tarabalam' && (
              <TarabalamView
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
                onSelectDay={handleSelectDayFromOtherViews}
              />
            )}

            {activeTab === 'tarpanam' && (
              <TarpanamView
                onSelectDate={handleSelectDayFromOtherViews}
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
              />
            )}

            {activeTab === 'panchangam-month' && (
              <PanchangamMonthView
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
                onSelectDay={handleSelectDayFromOtherViews}
              />
            )}

            {activeTab === 'samvatsara' && (
              <SamvatsaraPanchangamView
                currentLocation={currentLocation}
                selectedDate={selectedDate}
                onChangeDate={setSelectedDate}
                onSelectDay={handleSelectDayFromOtherViews}
              />
            )}
          </ErrorBoundary>
        </main>

        {/* macOS .dmg Installer Modal */}
        <DmgInstallerModal
          isOpen={isDmgModalOpen}
          onClose={() => setIsDmgModalOpen(false)}
        />

        {/* macOS Desktop About Popup Window */}
        <AboutModal
          isOpen={isAboutModalOpen}
          onClose={() => setIsAboutModalOpen(false)}
        />

        {/* Footer */}
        <footer className="py-2.5 sm:py-4 px-2.5 sm:px-4 border-t border-[#EFE9E0] text-center text-xs text-[#7A7168] bg-white/60 font-serif space-y-1 sm:space-y-1.5">
          <div>
            Sri Vaishnava Panchangam • Sauramana Solar Calendar • Anchored to 60-Year Samvatsara Cycle
          </div>
          <div className="text-[11px] text-[#8C827A] flex flex-wrap items-center justify-center gap-2 font-sans">
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="hover:text-[#C15F3D] hover:underline cursor-pointer transition-colors"
              title="View App Version details"
            >
              <span>App Version: <strong className="text-[#4A433D]">2.1.14</strong></span>
            </button>
            <span>•</span>
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="hover:text-[#C15F3D] hover:underline cursor-pointer transition-colors"
              title="View Copyright and License details"
            >
              <span>App Copyright © 2026 <strong className="text-[#4A433D]">Raja Krishnasamy</strong>. All rights reserved.</span>
            </button>
            <span>•</span>
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className="px-2 py-0.5 rounded bg-[#EDE6DC] hover:bg-[#E2D9CE] text-[#70675E] hover:text-[#2C2723] border border-[#DDD5C9] text-[10px] font-semibold transition-colors cursor-pointer"
              title="Open About, Credits and Shastric Traditions dialog"
            >
              About & Credits
            </button>
          </div>
        </footer>
      </div>
    </LanguageProvider>
  );
}
