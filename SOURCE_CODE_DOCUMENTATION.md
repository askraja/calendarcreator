# 🕉️ Sri Vaishnava Panchangam — Complete Source Code & Architecture Documentation

> **Application**: Sri Vaishnava Panchangam (Sauramana & Chandramana Almanac)  
> **Author**: Raja Krishnasamy  
> **Repository Path**: `/app/applet`  
> **Documentation Location**: `/app/SOURCE_CODE_DOCUMENTATION.md`  
> **Date Generated**: September 23, 2026  
> **Target Platforms**: Web (PWA), macOS Desktop (.dmg Universal/Apple Silicon/Intel), Windows (.exe), Linux (.AppImage/.deb), Android (Capacitor APK)

---

## 📑 Table of Contents

1. [System Overview & Philosophical Basis](#1-system-overview--philosophical-basis)
2. [High-Level Architectural Blueprint](#2-high-level-architectural-blueprint)
3. [Full Directory & File Hierarchy](#3-full-directory--file-hierarchy)
4. [Core Astronomical & Panchangam Calculation Engine](#4-core-astronomical--panchangam-calculation-engine)
5. [Shastric Domain Modules & Observances](#5-shastric-domain-modules--observances)
   - 5.1 [Tarpanam & Shraardham Almanac](#51-tarpanam--shraardham-almanac)
   - 5.2 [Festivals, Vratams & Tirunakshatrams](#52-festivals-vratams--tirunakshatrams)
   - 5.3 [Tarabalam & Chandrabalam Calculation](#53-tarabalam--chandrabalam-calculation)
   - 5.4 [Sri Nrisimha Desika Granthamala (SNDG) & Stotras](#54-sri-nrisimha-desika-granthamala-sndg--stotras)
   - 5.5 [Automated Dynamic Sankalpam Generator](#55-automated-dynamic-sankalpam-generator)
6. [Localization & Multilingual Script Transliteration](#6-localization--multilingual-script-transliteration)
7. [Frontend Component Architecture (React 19 + Tailwind v4)](#7-frontend-component-architecture-react-19--tailwind-v4)
8. [Apple Ecosystem Architecture: macOS, iPadOS, and iOS Platforms](#8-apple-ecosystem-architecture-macos-ipados-and-ios-platforms)
   - 8.1 [macOS (Mac OS X) Desktop Architecture (.dmg, Universal 2, hdiutil)](#81-macos-mac-os-x-desktop-architecture-dmg-universal-2-hdiutil)
   - 8.2 [iOS (iPhone) Native App & WebClip Architecture](#82-ios-iphone-native-app--webclip-architecture)
   - 8.3 [iPadOS (iPad) Adaptive Architecture (Split View & Stage Manager)](#83-ipados-ipad-adaptive-architecture-split-view--stage-manager)
   - 8.4 [Apple Icon Assets & Catalog Specifications (AppIcon.appiconset)](#84-apple-icon-assets--catalog-specifications-appiconappiconset)
   - 8.5 [CLI Build & Deployment Guide for Apple Platforms](#85-cli-build--deployment-guide-for-apple-platforms)
9. [Android CLI Build Pipeline (Capacitor)](#9-android-cli-build-pipeline-capacitor)
10. [Progressive Web App (PWA) Offline Engine](#10-progressive-web-app-pwa-offline-engine)
11. [Icons & Asset Generation Pipeline](#11-icons--asset-generation-pipeline)
12. [Build & Execution Command Reference](#12-build--execution-command-reference)

---

## 1. System Overview & Philosophical Basis

The **Sri Vaishnava Panchangam** is a specialized, production-grade Vedic astronomical almanac tailored for the **Sri Vaishnava Sampradaya** (following both **Vadakalai** and **Thengalai** traditions). 

### Key Capabilities:
- **Dvi-Paddhati Support**: Seamlessly computes both **Sauramana** (Solar Tamil Calendar: Chithirai, Vaikasi, etc.) and **Chandramana** (Luni-Solar Calendar: Chaitra, Vaishakha, etc.).
- **Astronomical Precision**: Built upon modern planetary equations and high-precision approximations matching the **Swiss Ephemeris** with standard **Lahiri Ayanamsa** (Chitra Paksha).
- **Vedic Angas**: Calculates Tithi, Nakshatram (with Pada), Yogam, Karanam, and Vaaram for any geocoordinates on Earth with accurate local sunrise, sunset, and solar midday (Madhyahna).
- **Tarpanam & Shraardham Engine**: Implements authentic Aparahna Vyapini rules for Pitru Tarpanam (Amavasya, Maasa Sankranti, Mahalaya Paksha, Grahana/Eclipses) and Annual Shraardham.
- **Octa-Lingual Engine**: Supports 8 Indic scripts (English, Tamil, Sanskrit/Devanagari, Telugu, Kannada, Malayalam, Marathi, Bengali) with dynamic phonetic transliteration.
- **Offline First**: Zero reliance on external servers at runtime. All astronomical positions and algorithms run natively inside the client bundle.

---

## 2. High-Level Architectural Blueprint

```
+-----------------------------------------------------------------------------------+
|                            User Interface Layer (React 19)                       |
|   WindowChrome • DailyView • MonthlyCalendar • YearCalendar • FestivalsView       |
|            TarpanamView (6 Subtabs) • TarabalamView • SNDGView • About            |
+-----------------------------------------------------------------------------------+
       |                                    |                             |
       v                                    v                             v
+-----------------------+       +------------------------+      +-------------------+
|  Language & Script    |       | Shastric Calculations  |      | Dynamic Sankalpam |
|  - 8-Language Context |       | - Festivals & Alwars   |      | - Desha/Kaala     |
|  - Transliteration    |       | - Tarpanam & Shraddham |      | - Speech Engine   |
|  - UI Lexicon         |       | - Tarabalam / Chandra  |      | - Text Synthesis  |
+-----------------------+       +------------------------+      +-------------------+
                                            |
                                            v
+-----------------------------------------------------------------------------------+
|                         Core Astronomical Engine (astronomy.ts)                   |
|       Lahiri Ayanamsa • True Solar Longitude • True Lunar Longitude • Julian Day  |
|         Spherical Topocentric Sunrise/Sunset • Aparahna / Kutapa Muhurthams       |
+-----------------------------------------------------------------------------------+
                                            |
                                            v
+-----------------------------------------------------------------------------------+
|                             Target Runtimes & Platforms                           |
|   +-------------------+   +-------------------------+   +---------------------+   |
|   | Progressive Web   |   | Electron Desktop App    |   | Capacitor Android   |   |
|   | App (PWA Service  |   | (macOS .dmg Universal,  |   | (APK compiled via   |   |
|   | Worker + Cache)   |   |  Windows .exe, Linux)   |   |  macOS Gradle CLI)  |   |
|   +-------------------+   +-------------------------+   +---------------------+   |
+-----------------------------------------------------------------------------------+
```

---

## 3. Full Directory & File Hierarchy

```
/app/applet/
├── .env.example                     # Environment template (PWA / build variables)
├── .gitignore                       # Git exclusions (build artifacts, node_modules)
├── BUILD_ANDROID_APK.md             # Complete macOS CLI APK build guide
├── BUILD_MAC_DMG.md                 # Complete macOS .dmg packaging guide
├── SOURCE_CODE_DOCUMENTATION.md     # Full architectural documentation
├── build-apk.sh                     # Automated CLI APK compilation & icon injection
├── build-dmg.sh                     # Automated macOS DMG packaging script (hdiutil/dmgbuild)
├── capacitor.config.json            # Capacitor Android native configuration
├── electron-builder.json            # Electron builder packaging specification
├── index.html                       # HTML5 entry with mobile viewport-fit=cover
├── metadata.json                    # Application metadata & Studio permissions
├── package.json                     # NPM dependencies, scripts, build hooks
├── tsconfig.json                    # TypeScript strict compiler options
├── vite.config.ts                   # Vite 8 + Tailwind CSS v4 build setup
│
├── assets/                          # Capacitor master asset blueprints
│   ├── icon-background.png          # 1024x1024 solid midnight blue background (#010741)
│   ├── icon-foreground.png          # 1024x1024 adaptive icon foreground (72% safe-zone)
│   ├── icon-only.png                # 1024x1024 master icon
│   ├── logo.png                     # Master application branding
│   ├── splash.png                   # 2732x2732 light launch screen
│   └── splash-dark.png              # 2732x2732 dark launch screen
│
├── build/                           # Native compiled OS iconsets
│   ├── icon.icns                    # Multi-density macOS icon bundle (16x16 to 1024x1024)
│   ├── icon.ico                     # Multi-density Windows ICO bundle
│   └── icon.png                     # 1024x1024 Linux PNG icon
│
├── electron/                        # Desktop native layer
│   ├── main.cjs                     # Electron main process (lifecycle, dock, shortcuts)
│   └── preload.cjs                  # Context isolation bridge
│
├── public/                          # Static public assets & service worker
│   ├── ThirumanKappu.png            # 1254x1254 master sacred Thiruman artwork
│   ├── ThirumanLogo.jpg             # High-res horizontal branding banner
│   ├── manifest.json                # PWA web manifest specification
│   ├── sw.js                        # Offline caching Service Worker
│   └── assets/                      # Web icons (icon-192.png, icon-512.png, icon.svg)
│
├── resources/                       # Native platform asset templates
│   └── android/res/                 # Android mipmap densities & adaptive vectors
│       ├── drawable/                # ic_launcher_background.xml
│       ├── values/                  # colors.xml with #010741 background definition
│       ├── mipmap-anydpi-v26/       # Adaptive icon XMLs (ic_launcher.xml, round.xml)
│       ├── mipmap-mdpi/             # 48x48 launcher, round, and 108x108 foreground
│       ├── mipmap-hdpi/             # 72x72 launcher, round, and 162x162 foreground
│       ├── mipmap-xhdpi/            # 96x96 launcher, round, and 216x216 foreground
│       ├── mipmap-xxhdpi/           # 144x144 launcher, round, and 324x324 foreground
│       └── mipmap-xxxhdpi/          # 192x192 launcher, round, and 432x432 foreground
│
├── scripts/                         # Build, export, and automation utilities
│   ├── export-asar.cjs              # Electron standalone ASAR packer & verifier
│   ├── generate-android-icons.cjs   # Sharp-based Android adaptive icon generator
│   ├── generate-icons.sh            # Shell icon generation fallback
│   ├── generate-png-icons.cjs       # Multi-platform PNG, ICNS, and ICO generator
│   └── unmount-disks.sh             # macOS disk image unmount utility
│
├── server/                          # Optional standalone Python Ephemeris engine
│   ├── build_backend.sh             # PyInstaller standalone binary packager
│   ├── main.py                      # Flask ephemeris proxy API
│   ├── panchangam.spec              # PyInstaller build specification
│   └── requirements.txt             # Python dependencies (pyswisseph, flask)
│
└── src/                             # Main React application source code
    ├── App.tsx                      # Root application container & tab router
    ├── main.tsx                     # React 19 root bootstrap
    ├── index.css                    # Tailwind CSS v4 styling rules
    │
    ├── context/
    │   └── LanguageContext.tsx      # Language state provider (8 languages)
    │
    ├── types/
    │   └── panchangam.ts            # Complete TypeScript domain interfaces
    │
    ├── components/
    │   ├── WindowChrome.tsx         # Mobile safe-area / Electron custom titlebar
    │   ├── DailyView.tsx            # Daily panchangam & muhurtham dashboard
    │   ├── MonthlyCalendarView.tsx  # Monthly grid calendar with event markers
    │   ├── YearCalendarView.tsx     # 12-month bird's-eye view
    │   ├── FestivalsView.tsx        # Utsavas, Jayantis, and Ekadashi list
    │   ├── TarpanamView.tsx         # Tarpanam & Shraardham 6-subtab almanac
    │   ├── TarabalamView.tsx        # Birth-star compatibility & Muhurtha finder
    │   ├── SNDGView.tsx             # Sri Nrisimha Desika Granthamala viewer
    │   ├── AboutModal.tsx           # Tradition, credits, and lineage modal
    │   ├── DmgInstallerModal.tsx    # Desktop installer instructions
    │   └── PWAInstallButton.tsx     # In-app install banner
    │
    └── utils/
        ├── astronomy.ts             # Core planetary equations & Lahiri Ayanamsa
        ├── panchangamData.ts        # Sanskrit/Tamil lookup dictionaries
        ├── tarpanamData.ts          # Amavasya, Sankranti, Mahalaya, Shraddham algorithms
        ├── festivals.ts             # Festival date computation & rules
        ├── tarabalam.ts             # 9-fold Tarabalam & Chandrabalam algorithms
        ├── sndgData.ts              # Stotra literature & sacred text repository
        ├── locations.ts             # Global city presets & timezone database
        ├── language.ts              # Multilingual translations dictionary
        ├── indicTransliteration.ts  # Cross-script transliteration engine
        └── sankalpamSpeech.ts       # Spoken & written Vedic Sankalpam synthesis
```

---

## 4. Core Astronomical & Panchangam Calculation Engine

### 4.1 Planetary Model (`src/utils/astronomy.ts`)
The astronomical calculations do not rely on static tables; they compute planetary coordinates dynamically from the **Julian Day (JD)**:

1. **Julian Day Calculation**:
   ```typescript
   export function toJulianDay(date: Date): number;
   ```
   Converts UTC calendar dates to astronomical Julian centuries since J2000.0.

2. **Lahiri Ayanamsa (Chitra Paksha)**:
   Computes the precise precession angle between the Tropical (Sayana) and Sidereal (Nirayana) zodiacs:
   $$\text{Ayanamsa} \approx 23^\circ 51' 11'' + 50.29'' \times T$$
   where $T$ is Julian centuries from epoch 2000.0.

3. **Solar & Lunar Ecliptic Longitude**:
   - Computes solar mean anomaly, equation of the center, and true solar longitude ($\lambda_\odot$).
   - Computes lunar mean longitude, mean anomaly, Evection, Variation, Annual equation, and true lunar longitude ($\lambda_☾$).
   - Applies Ayanamsa subtraction:
     $$\lambda_{\text{nirayana}} = (\lambda_{\text{tropical}} - \text{Ayanamsa}) \pmod{360^\circ}$$

4. **The Five Angas (Panchangam)**:
   - **Tithi**: Defined by the angular separation between Moon and Sun:
     $$\text{Tithi Number} = \left\lfloor \frac{(\lambda_☾ - \lambda_\odot) \pmod{360^\circ}}{12^\circ} \right\rfloor + 1$$
     Each tithi spans exactly $12^\circ$.
   - **Nakshatram**: Defined by the Moon's sidereal longitude:
     $$\text{Nakshatra Index} = \left\lfloor \frac{\lambda_☾}{13^\circ 20'} \right\rfloor$$
     Each nakshatra spans $13^\circ 20'$ ($800'$). The Pada (quarter) is:
     $$\text{Pada} = \left\lfloor \frac{\lambda_☾ \pmod{13^\circ 20'}}{3^\circ 20'} \right\rfloor + 1$$
   - **Yogam**: Defined by the sum of solar and lunar longitudes:
     $$\text{Yoga Index} = \left\lfloor \frac{(\lambda_☾ + \lambda_\odot) \pmod{360^\circ}}{13^\circ 20'} \right\rfloor$$
   - **Karanam**: Half of a tithi ($6^\circ$ arc).
   - **Vaaram**: Seven-day planetary weekday from Sunday (Ravivaara) to Saturday (Shanivaara).

5. **Aparahna & Shastric Time Portions**:
   A civil Vedic day from sunrise ($T_{sr}$) to sunset ($T_{ss}$) is split into five equal parts of 3 Muhurthas each:
   - **Pratah Kalam**: First $\frac{1}{5}$ of the day
   - **Sangava Kalam**: Second $\frac{1}{5}$ of the day
   - **Madhyahna Kalam**: Third $\frac{1}{5}$ of the day
   - **Aparahna Kalam**: Fourth $\frac{1}{5}$ of the day ($60\%$ to $80\%$ of daylight)
   - **Sayahna Kalam**: Fifth $\frac{1}{5}$ of the day

---

## 5. Shastric Domain Modules & Observances

### 5.1 Tarpanam & Shraardham Almanac (`src/utils/tarpanamData.ts`, `src/components/TarpanamView.tsx`)
The Tarpanam module is structured into **6 specialized subtabs**:

1. **`All Tarpanam Dates` (Subtab 1)**:
   - Aggregates **Amavasya**, **Maasa Pirappu**, **Mahalaya Paksha**, and **Grahana** into a single master chronological calendar sorted in ascending order from Jan 1 to Dec 31.
   - Highlights the explicit notice: *"Note: Shraardha Tarpanam dates not included"*.
   - Features category filter pills with live counts and text search.
2. **`Amavasya Tarpanam (12)` (Subtab 2)**:
   - Computes all 12 monthly Amavasyas with exact tithi duration and the mandatory **Sankalpam Maasam** (e.g., *Meda maasE*, *Rishabha maasE*, *Kataka maasE*).
   - Highlights the 3 Mahaparva Amavasyas: **Aadi Amavasya**, **Purattasi (Mahalaya) Amavasya**, and **Thai Amavasya**.
3. **`Maasa Pirappu (Sankranti)` (Subtab 3)**:
   - Computes Sun transit across all 12 Rasis and determines the sacred **Punyakalam** (16 Ghatikas before or after ingress).
4. **`Mahalaya Paksha (15 Days)` (Subtab 4)**:
   - Details the 15 consecutive ancestral days during Bhadrapada / Purattasi Krishna Paksha, identifying special days like **Maha Bharani**, **Avidhavanavami**, **Madhyashtami**, **Yathi Mahalayam**, and **Gaja Chaya**.
5. **`Grahana Tarpanam (Eclipses)` (Subtab 5)**:
   - Computes Solar and Lunar eclipses with Sparsha (beginning), Madhya (peak/tarpanam time), and Moksha (release) timings, along with regional visibility rules and Sutak guidelines.
6. **`Shraardham Calculator` (Subtab 6 — Last Subtab)**:
   - Solves for the annual death anniversary day (*Pratyabdika Shraardham*) based on the parent's departed Solar Month and Tithi.
   - Applies the **Aparahna Vyapini** rule: tests whether the tithi exists during the 4th daylight division and selects the day with maximum overlap.
   - Computes the sacred **Kutapa Muhurtham** (11:40 AM – 12:30 PM) for Pinda Pradanam.

### 5.2 Festivals, Vratams & Tirunakshatrams (`src/utils/festivals.ts`)
- **Ekadashi Calculation**: Implements the distinct Bhagavata / Sri Vaishnava rule (Viddha Ekadashi avoidance where Dashami touches Arunodaya) and provides the Dvadashi Parana window.
- **Sri Vaishnava Tirunakshatrams**:
  - **12 Alwars**: Poygai, Bhutam, Pey, Tirumalisai, Nammalwar, Madhurakavi, Kulasekhara, Periyalwar, Andal (Aadi Pooram), Tondaradippodi, Tiruppan, Tirumangai Alwar.
  - **Acharyas**: Sri Ramanuja (Chithirai Tiruvadirai), Swami Desikan (Purattasi Sravanam), Manavala Mamunigal (Aippasi Moolam), Koorathazhwan, Pillai Lokacharya, and lineage Pontiffs.

### 5.3 Tarabalam & Chandrabalam (`src/utils/tarabalam.ts`)
- **Tarabalam**: Computes the 9-fold astral strength based on the birth star (Janma Nakshatra) and daily star:
  1. *Janma* (Body/Mind, neutral/caution)
  2. *Sampat* (Wealth, highly auspicious)
  3. *Vipat* (Obstacles, avoid)
  4. *Kshema* (Wellbeing, auspicious)
  5. *Pratyak* (Hindrances, avoid)
  6. *Sadhana* (Accomplishment, highly auspicious)
  7. *Naidhana* (Danger, strictly avoid)
  8. *Mitra* (Friendly, auspicious)
  9. *Parama Mitra* (Supreme friend, highly auspicious)
- **Chandrabalam**: Computes the transit house of the Moon relative to the Janma Rasi (auspicious in 1st, 3rd, 6th, 7th, 10th, 11th).

### 5.4 Sri Nrisimha Desika Granthamala (SNDG) (`src/utils/sndgData.ts`)
- Complete reference library containing sacred Stotras, Divya Prabandham selections, Nithyanusandhanam, and commentary across Vadakalai and Thengalai recensions.

### 5.5 Automated Dynamic Sankalpam Generator (`src/utils/sankalpamSpeech.ts`)
- Generates the complete, grammatically authentic Vedic Sankalpam:
  - *Location*: Jambudvipe, Bharata Varshe, Bharata Kande, Meroho Dakshine Parshve...
  - *Current Year*: Prabhava... Krodhi / Vishvavasu nama Samvatsare
  - *Ayana*: Uttarayane / Dakshinayane
  - *Ritu*: Vasanta, Grishma, Varsha, Sharad, Hemanta, Shishira
  - *Maasa*: Mesha / Vrishabha... Sauramana and Chaitra... Chandramana
  - *Paksha*: Shukla / Krishna
  - *Tithi, Vaara, Nakshatra, Yoga, Karana*
- Integrates browser Web Speech Synthesis for spoken playback of the Sankalpam.

---

## 6. Localization & Multilingual Script Transliteration

The localization engine (`src/utils/language.ts` and `src/utils/indicTransliteration.ts`) powers 8 languages:
- **`en`**: English (with diacritics)
- **`ta`**: தமிழ் (Tamil)
- **`sa`**: संस्कृतम् (Sanskrit in Devanagari)
- **`te`**: తెలుగు (Telugu)
- **`kn`**: ಕನ್ನಡ (Kannada)
- **`ml`**: മലയാളം (Malayalam)
- **`mr`**: मराठी (Marathi)
- **`bn`**: বাংলা (Bengali)

The `LanguageContext` maintains user selection across the entire app. Component labels and astronomical terms automatically switch scripts or render bilingual labels (e.g., English + Tamil).

---

## 7. Frontend Component Architecture (React 19 + Tailwind v4)

- **`App.tsx`**: Central orchestrator. Manages selected date, location preset (e.g., Chennai, Srirangam, Tirupati, New York, London, Singapore), and primary tab switching.
- **`WindowChrome.tsx`**: Custom title bar providing macOS window controls when running inside Electron, and automatic padding adjustments (`env(safe-area-inset-top)`) to ensure content is never obscured by mobile camera cutouts.
- **`DailyView.tsx`**: The primary daily panchangam view featuring:
  - Big calendar date badge and solar/lunar month labels
  - The 5 Angas with exact ending times
  - Auspicious timings: Abhijit Muhurtham, Brahma Muhurtham, Amrita Kalam
  - Inauspicious timings: Rahu Kalam, Yamagandam, Gulika Kalam
  - Planetary Horai and Choghadiya table
- **`TarpanamView.tsx`**: The 6-subtab almanac featuring master chronological aggregation, category filtering, and the Shraardham calculator.

---

## 8. Apple Ecosystem Architecture: macOS, iPadOS, and iOS Platforms

The Sri Vaishnava Panchangam is engineered to provide a first-class, native experience across the entire Apple device matrix: **macOS (Mac OS X)**, **iPadOS (iPad)**, and **iOS (iPhone)**.

```
                                  +---------------------------------------+
                                  |         Apple Ecosystem Matrix        |
                                  +---------------------------------------+
                                     /                 |                 \
                                    /                  |                  \
                                   v                   v                   v
              +-------------------------+  +------------------------+  +-----------------------+
              |    macOS (Mac OS X)     |  |      iPadOS (iPad)     |  |      iOS (iPhone)     |
              +-------------------------+  +------------------------+  +-----------------------+
              | • Universal 2 Binary    |  | • Responsive Grids     |  | • Dynamic Island      |
              |   (ARM64 + Intel x64)   |  | • Split View Multitask |  | • Home Indicator      |
              | • Native Window Chrome  |  | • Stage Manager Window |  | • Safe-Area Insets    |
              | • Apple Disk Image .dmg |  | • Slide Over Support   |  | • Safari WebClip PWA  |
              | • Offline Local Bundle  |  | • Tablet Orientation   |  | • Native Capacitor   |
              +-------------------------+  +------------------------+  +-----------------------+
```

---

### 8.1 macOS (Mac OS X) Desktop Architecture (.dmg, Universal 2, hdiutil)

The desktop application runs within an optimized Electron shell that encapsulates the compiled Vite bundle and executes all astronomical math on-device with zero internet latency:

1. **Dual-Architecture Universal 2 Engine**:
   - Compiles simultaneously for **Apple Silicon (ARM64: M1, M2, M3, M4)** and **Intel 64-bit (x64)**.
   - Built with `--universal` via `electron-builder` using lipo merging.
   - Native native module isolation: `npmRebuild: false` and `nodeGypRebuild: false` prevent Rolldown or C++ ABI mismatches on Darwin.

2. **Apple Disk Image (`.dmg`) Packaging Pipeline**:
   - Automated via `build-dmg.sh` with dual build strategies:
     - **Strategy A (Presentation DMG)**: Uses Python `dmgbuild` with custom layout, icon placement, Applications symlink, and 540x380 retina canvas.
     - **Strategy B (Native Apple `hdiutil` Fallback)**: If macOS disk arbitration daemon (`diskarbitrationd`) locks the loopback mount, `build-dmg.sh` automatically falls back to Apple's native `hdiutil create -srcfolder ... -volname "Sri Vaishnava Panchangam" -format UDZO`, guaranteeing clean completion.
   - **ASAR Integrity**: Built with standard ASAR or uncompressed mode (`--no-asar`) for instant startup and zero file-descriptor locking on macOS Sequoia / Sonoma / Ventura.

3. **WindowChrome & macOS Human Interface Guidelines (HIG)**:
   - Features standard macOS traffic light buttons (Close, Minimize, Zoom) in the upper-left with customized titlebar chrome (`WindowChrome.tsx`).
   - Keyboard shortcuts: `Cmd+R` (Reload), `Cmd+Q` (Quit), `Cmd+Option+I` (DevTools toggle).
   - Custom Dock icon (`build/icon.icns`) containing all 10 standard Apple mipmap densities from 16x16 to 1024x1024 (`ic10`).

---

### 8.2 iOS (iPhone) Native App & WebClip Architecture

The iPhone experience is tailored for handheld clarity, one-thumb navigation, and hardware cutout adaptation:

1. **Hardware Cutout & Safe Area Handling**:
   - `index.html` specifies `viewport-fit=cover` to allow edge-to-edge rendering beneath the status bar and navigation indicators.
   - In CSS and components:
     ```css
     padding-top: env(safe-area-inset-top);
     padding-bottom: env(safe-area-inset-bottom);
     ```
   - Automatically avoids collision with the **Dynamic Island** (iPhone 14 Pro, 15, 15 Pro, 16, 16 Pro) and traditional camera notches.
   - Preserves 34px clearance above the bottom **Home Indicator** on gesture-based iPhones.

2. **Capacitor Native iOS Integration**:
   - Configured through `capacitor.config.json` with App ID `com.askraja.shrivaishnavapanchangam`.
   - Native WKWebView container renders with hardware-accelerated Metal compositing.
   - Status bar configured with light/dark adaptive styles and transparent background.

3. **Safari WebClip / PWA on iOS**:
   - Can be pinned to the iOS Home Screen via Safari (*Share -> Add to Home Screen*).
   - Configured with Apple-specific web application headers in `index.html`:
     ```html
     <meta name="apple-mobile-web-app-capable" content="yes" />
     <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
     <meta name="apple-mobile-web-app-title" content="Panchangam" />
     <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
     ```
   - Launches in full-screen standalone mode without Safari address bars.

---

### 8.3 iPadOS (iPad) Adaptive Architecture (Split View & Stage Manager)

On iPad, the Panchangam takes advantage of larger retina displays (iPad mini 8.3", iPad 10.9", iPad Air 11"/13", and iPad Pro 11"/13" M4):

1. **Adaptive Multitasking & Split View**:
   - Fully responds to iPad multitasking modes:
     - **Slide Over**: Compresses into compact 375pt column; navigations and daily panchangam collapse smoothly into vertical single-column layouts.
     - **50/50 Split View**: Automatically adapts to two-column grids for daily angas and festivals.
     - **Full Screen**: Renders the complete 3-column dashboard (Daily Panchangam, Muhurthams, Choghadiya & Horai).
   - **Stage Manager Support**: Resizes fluidly in floating, overlapping windows with continuous responsiveness.

2. **Orientation & Layout Fluidity**:
   - Landscape vs. Portrait: The **12-Month Year Calendar (`YearCalendarView.tsx`)** auto-scales:
     - Full iPad Landscape: 4-column quarterly grid (3 months per row).
     - Full iPad Portrait / Split View: 2-column or 3-column grid with touch-scrollable months.
   - The **Tarpanam & Shraardham Almanac (`TarpanamView.tsx`)** wraps the 6 subtabs horizontally with touch-friendly pills and auto-fits card grids (`md:grid-cols-2 lg:grid-cols-3`).

3. **Universal Apple Target Settings**:
   - Configured in Xcode project settings as a **Universal iOS/iPadOS binary**:
     ```ini
     TARGETED_DEVICE_FAMILY = "1,2" # 1 = iPhone, 2 = iPad
     ```

---

### 8.4 Apple Icon Assets & Catalog Specifications (`AppIcon.appiconset`)

Apple platforms require strict square dimensions with no transparency in app icons. The generation pipeline (`scripts/generate-ios-icons.cjs` and `scripts/generate-png-icons.cjs`) creates complete Apple asset catalogs:

1. **Xcode Modern Universal Icon (`resources/ios/AppIcon.appiconset/`)**:
   - Supports Xcode 14, 15, and 16 single-asset catalog workflow:
     - `AppIcon-1024.png` (1024x1024 universal uncompressed PNG for App Store, iPhone, and iPadOS auto-downsampling).
     - `Contents.json` specifying idiom `universal` and platform `ios`.

2. **Granular iOS/iPadOS Density Table**:
   | Device / Context | Point Size | Scale Factor | Pixel Resolution | File Name |
   | :--- | :--- | :--- | :--- | :--- |
   | **App Store (Universal)** | 1024x1024 pt | 1x | **1024x1024 px** | `AppIcon-1024.png` |
   | **iPhone Home Screen** | 60x60 pt | 3x | **180x180 px** | `AppIcon-60@3x.png` |
   | **iPhone Home Screen** | 60x60 pt | 2x | **120x120 px** | `AppIcon-60@2x.png` |
   | **iPad Pro Home Screen** | 83.5x83.5 pt | 2x | **167x167 px** | `AppIcon-83.5@2x.png` |
   | **iPad Retina Home Screen** | 76x76 pt | 2x | **152x152 px** | `AppIcon-76@2x.png` |
   | **iPad Standard** | 76x76 pt | 1x | **76x76 px** | `AppIcon-76@1x.png` |
   | **Spotlight Search** | 40x40 pt | 3x / 2x | **120x120 / 80x80 px** | `AppIcon-40@3x.png` |
   | **Settings Menu** | 29x29 pt | 3x / 2x | **87x87 / 58x58 px** | `AppIcon-29@3x.png` |
   | **Safari WebClip / PWA** | 180x180 pt | 1x | **180x180 px** | `public/apple-touch-icon.png` |

---

### 8.5 CLI Build & Deployment Guide for Apple Platforms

All builds can be executed directly from macOS Terminal without opening IDE GUIs:

#### 1. macOS Desktop & Mac App Store (MAS) Compilation:
```bash
# Build Universal 2 DMG (Apple Silicon M1-M4 + Intel):
npm run build:dmg:universal

# Build Apple Silicon dedicated DMG:
npm run build:dmg:arm64

# Fast build using native macOS hdiutil:
npm run build:dmg:native

# Build sandboxed Mac App Store Package (.pkg for App Store Connect / Transporter):
npm run build:mas
# or: ./build-mas.sh --arch universal
```

#### 2. iOS & iPadOS App Store Pipeline (Universal Purchase):
```bash
# Step 1: Automated Sync & Apple Store Assets Injection:
npm run build:ios
# or: ./build-ios.sh

# Step 2: Open in Xcode to Archive & Sign:
npm run ios:open
# or: ./build-ios.sh --open

# Step 3: Direct CLI Archive for App Store Connect:
./build-ios.sh --archive

# Step 4: Run directly in iOS Simulator (e.g., iPhone 16 Pro):
npx cap run ios --target "iPhone 16 Pro"

# Step 5: Run directly in iPad Simulator (e.g., iPad Pro 13-inch M4):
npx cap run ios --target "iPad Pro 13-inch (M4)"
```

- **App Store Publishing Guide**: Full step-by-step walkthrough in `APPLE_APP_STORE_GUIDE.md`.
- **App Store Connect Listing**: Text, keywords, and specifications in `resources/appstore/STORE_LISTING.md`.
- **App Store Icon**: `resources/appstore/AppStore-Icon-1024.png` (1024x1024 px, 24-bit RGB, solid background, zero alpha channel).

---

## 9. Android CLI & Google Play Store Pipeline (Capacitor)

The Android pipeline supports two distinct workflows: local device sideloading via APK and official Google Play Store distribution via **Android App Bundle (.aab)**:

### 9.1 Google Play Store App Bundle Pipeline (`build-aab.sh`)
- **Format**: `.aab` (mandatory for Google Play Console).
- **Execution**: `npm run build:aab` or `./build-aab.sh`.
- **Upload Keystore**: Auto-checks or provisions `upload-key.keystore` (Alias: `panchangam-upload`, RSA 2048-bit, 10,000 days validity).
- **Output Artifact**: `release/SriVaishnavaPanchangam-release.aab`.
- **Store Assets**: Generates `resources/playstore/playstore-icon-512.png` (512x512 solid 32-bit PNG) and `resources/playstore/playstore-feature-graphic-1024x500.png` (1024x500 banner).
- **Store Listing & Declarations**: Provided in `resources/playstore/STORE_LISTING.md`, `PRIVACY_POLICY.md`, and `GOOGLE_PLAY_STORE_GUIDE.md`.

### 9.2 Local Testing & Debug APK Pipeline (`build-apk.sh`)
- **Configuration**: `capacitor.config.json` (App ID: `com.askraja.shrivaishnavapanchangam`).
- **Packaging Script**: `build-apk.sh` (No Android Studio required!)
- **Icon Automation**: When building on macOS Terminal, `build-apk.sh` runs:
  1. `npm run build` (compiles `dist/`)
  2. `npx cap sync android` (syncs web assets)
  3. `node scripts/generate-android-icons.cjs` (maps all 5 mipmap densities and adaptive vectors directly into `android/app/src/main/res/`)
  4. `cd android && ./gradlew assembleDebug`
- Output: `release/SriVaishnavaPanchangam-debug.apk`

---

## 10. Progressive Web App (PWA) Offline Engine

- **Service Worker**: `public/sw.js`
- **Cache Strategy**: Cache-First for local assets, enabling 100% offline access.
- **Install Hook**: `src/hooks/usePWAInstall.ts` captures `beforeinstallprompt` to offer one-click installation on Android Chrome, iOS Safari, and Desktop Chrome.

---

## 11. Icons & Asset Generation Pipeline

The project features automated multi-density icon generation from a single master artwork:
- **Master Artwork**: `public/ThirumanKappu.png` (1254x1254)
- **Generator Scripts**:
  - `scripts/generate-png-icons.cjs`: Generates `build/icon.icns` (Apple ICNS), `build/icon.ico` (Windows ICO), `build/icon.png`, `public/assets/icon-192.png`, and `public/assets/icon-512.png`.
  - `scripts/generate-ios-icons.cjs`: Generates `resources/ios/AppIcon.appiconset/` (1024x1024 universal icon, iPad Pro 167px, iPad 152px, iPhone 180px/120px) and `public/apple-touch-icon.png`.
  - `scripts/generate-android-icons.cjs`: Generates Android launcher, circular (`ic_launcher_round.png`), and adaptive (`ic_launcher_foreground.png` with 72% safe-zone margin) icons across `mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, and `xxxhdpi`, plus vector backgrounds in `#010741`.
  - All scripts run automatically before every build via the `prebuild` npm hook.

---

## 12. Build & Execution Command Reference

| Command | Action / Target | Output |
| :--- | :--- | :--- |
| `npm run dev` | Starts Vite local development server on port 3000 | `http://localhost:3000` |
| `npm run build` | Compiles web assets & regenerates all Apple, Android, and OS iconsets | `dist/`, `build/`, `resources/` |
| `npm run lint` | Runs TypeScript type checker (`tsc --noEmit`) | Terminal log |
| `npm run electron:dev` | Runs Electron desktop app in live hot-reload development mode | Desktop window |
| `npm run build:dmg` | Builds macOS DMG installer | `release/*.dmg` |
| `npm run build:dmg:universal` | Builds Universal 2 (Apple Silicon + Intel) macOS DMG | `release/*-universal.dmg` |
| `npm run build:dmg:arm64` | Builds Apple Silicon (M1/M2/M3/M4) macOS DMG | `release/*-arm64.dmg` |
| `npm run build:dmg:native` | Builds DMG using native Apple `hdiutil` (bypasses dmgbuild) | `release/*-native.dmg` |
| `npm run build:apk` | Compiles Android Debug APK via CLI without Android Studio | `release/SriVaishnavaPanchangam-debug.apk` |
| `npm run build:apk:release` | Compiles unsigned Android Release APK via CLI | `release/SriVaishnavaPanchangam-release-unsigned.apk` |
| `npm run ios:sync` | Syncs web assets to Capacitor iOS and generates Apple iconsets | `resources/ios/AppIcon.appiconset` |
| `npm run icons:ios` | Generates Apple AppIcon catalog and Safari Apple touch icon | `resources/ios/`, `public/apple-touch-icon.png` |
| `npm run android:sync` | Syncs web assets to Capacitor Android and injects adaptive icons | `android/app/src/main/res/` |
| `npm run icons:generate` | Generates desktop, iOS/iPadOS, and Android icons | `build/`, `resources/`, `public/assets/` |
| `npm run icons:android` | Generates all Android adaptive and mipmap icon densities | `resources/android/res/` |

---
*Documentation compiled and maintained for Sri Vaishnava Panchangam codebase.*
