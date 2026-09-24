# 🚀 Complete Google Play Store Publishing Guide for Shri Vaishnava Panchangam

This guide walks you step-by-step through building your signed **Android App Bundle (.aab)** and publishing **Shri Vaishnava Panchangam** to the **Google Play Store**.

---

## 📋 Table of Contents

1. [Prerequisites & Google Play Account](#1-prerequisites--google-play-account)
2. [Step 1: Build the Production Android App Bundle (.aab)](#step-1-build-the-production-android-app-bundle-aab)
3. [Step 2: Understand the Upload Keystore](#step-2-understand-the-upload-keystore)
4. [Step 3: Create the Application in Google Play Console](#step-3-create-the-application-in-google-play-console)
5. [Step 4: Set Up Store Listing & Visual Assets](#step-4-set-up-store-listing--visual-assets)
6. [Step 5: Complete Policy & Content Declarations](#step-5-complete-policy--content-declarations)
7. [Step 6: Upload the .aab & Create a Release Track](#step-6-upload-the-aab--create-a-release-track)
8. [Step 7: Testing Tracks & Production Rollout](#step-7-testing-tracks--production-rollout)
9. [Step 8: Releasing Future Updates](#step-8-releasing-future-updates)

---

## 1. Prerequisites & Google Play Account

1. **Google Play Developer Account**:
   - Register at: [https://play.google.com/console/signup](https://play.google.com/console/signup)
   - One-time registration fee: **$25 USD**
   - Verify identity (Government ID verification usually takes 24–48 hours).
2. **Development Machine (macOS or Linux)**:
   - Java JDK 17 or 21 (`brew install openjdk@17`)
   - Android SDK (`export ANDROID_HOME="$HOME/Library/Android/sdk"`)
   - Node.js 18+ and npm

---

## Step 1: Build the Production Android App Bundle (.aab)

Google Play **requires** applications to be submitted in the **Android App Bundle (.aab)** format rather than APK.

From your project directory, run:

```bash
# Option A: Using npm script
npm run build:aab

# Option B: Running the standalone builder directly
./build-aab.sh
```

### What this script does automatically:
1. Verifies Java 17/21 runtime and Android SDK.
2. Checks for or auto-generates your Google Play `upload-key.keystore`.
3. Runs `scripts/generate-playstore-assets.cjs` to produce the **512x512 Store Icon** and **1024x500 Feature Graphic**.
4. Syncs the web build into Capacitor Android (`npx cap sync android`).
5. Injects all 5 mipmap densities and adaptive icons into `android/app/src/main/res/`.
6. Executes `./gradlew bundleRelease` to compile the optimized AAB.
7. Signs the bundle with your upload key using `jarsigner`.
8. Places the final artifact in:
   ```
   release/SriVaishnavaPanchangam-release.aab
   ```

---

## Step 2: Understand the Upload Keystore

Your keystore file is saved at:
```
/upload-key.keystore
```

- **Keystore Password**: `srivaishnava108`
- **Key Alias**: `panchangam-upload`
- **Key Password**: `srivaishnava108`

> ⚠️ **CRITICAL SECURITY WARNING:**  
> **Back up `upload-key.keystore` in a safe, secure location (e.g., password manager, encrypted backup drive).**  
> Google Play links this upload key to your app listing on the very first upload. You will need this exact keystore to sign every future update of the app!

---

## Step 3: Create the Application in Google Play Console

1. Navigate to: **[https://play.google.com/console](https://play.google.com/console)**
2. Click **Create app** (top right).
3. Fill in basic details:
   - **App name**: `Shri Vaishnava Panchangam`
   - **Default language**: `English (United States) – en-US`
   - **App or game**: Select **App**
   - **Free or paid**: Select **Free**
4. Check the **Declarations** checkboxes (Developer Program Policies & US export laws).
5. Click **Create app**.

---

## Step 4: Set Up Store Listing & Visual Assets

In the left sidebar, navigate to: **Grow users -> Store presence -> Main store listing**.

### 1. Text Details (Copy from `resources/playstore/STORE_LISTING.md`):
- **App name**: `Shri Vaishnava Panchangam` (25/30 chars)
- **Short description**:  
  `Sauramana & Chandramana almanac, Tarpanam, Shraardham & Tirunakshatrams.` (72/80 chars)
- **Full description**:  
  Copy the rich text from `resources/playstore/STORE_LISTING.md`.

### 2. Graphic Assets (Already generated in your repository):
| Asset Requirement | Source File in Your Project | Specifications |
| :--- | :--- | :--- |
| **App Icon** | `resources/playstore/playstore-icon-512.png` | 512x512 px, Solid 32-bit PNG |
| **Feature Graphic** | `resources/playstore/playstore-feature-graphic-1024x500.png` | 1024x500 px PNG |
| **Phone Screenshots** | Capture 2 to 8 screenshots from Android or browser (min 1080px wide) | 16:9 or 9:16 aspect ratio |
| **7-inch / 10-inch Tablet Screenshots** | Optional but recommended for tablet listing visibility | 16:10 or 4:3 aspect ratio |

---

## Step 5: Complete Policy & Content Declarations

In the left sidebar, go to: **Policy and programs -> App content**. Complete each of the required questionnaires:

### 1. Privacy Policy:
- Provide a public URL linking to your `PRIVACY_POLICY.md`.
- *Easy Option:* Host it on GitHub Pages (e.g., `https://askraja.github.io/panchangam-privacy/`) or as a public GitHub Gist.

### 2. Ads:
- Select: **No, my app does not contain ads**.

### 3. App Access:
- Select: **All functionality is available without special access** (no login or paywall required).

### 4. Content Rating Questionnaire:
- Category: **Utility, Productivity, Communication, or Other**
- Violence: **No**
- Explicit Sexual Content: **No**
- Language/Profanity: **No**
- Controlled Substances: **No**
- User Interactions / Shares Location: **No**
- Result: **Rated Everyone (PEGI 3, ESRB E, USK 0)**.

### 5. Target Audience:
- Select: **All ages** (or 13+, 16+, 18+).

### 6. Data Safety Form:
- Does your app collect or share user data?  
  👉 Select: **No** (All calculations are performed locally on the device; zero data is collected or sent to servers).

### 7. Financial Features / Government Apps:
- Select: **No**.

---

## Step 6: Upload the .aab & Create a Release Track

1. In the left sidebar, go to: **Release -> Production** (or **Testing -> Internal testing** for testing first).
2. Click **Create new release** (top right).
3. **Google Play App Signing**:
   - Google will offer to manage your app signing key. Click **Choose signing key** -> **Use Google-generated key** (Recommended).
4. **App Bundles**:
   - Drag and drop your compiled bundle:
     ```
     release/SriVaishnavaPanchangam-release.aab
     ```
   - Google Play will inspect the bundle and display:
     - Version Code: `1`
     - Version Name: `1.0.0` (or `2026.1.0`)
     - Target SDK: `34` or `35`
     - Architecture: Universal (arm64-v8a, armeabi-v7a, x86_64)
5. **Release Notes**:
   ```text
   Initial release of Shri Vaishnava Panchangam:
   - Dual Sauramana (Tamil Solar) and Chandramana (Lunar) calendars
   - The Five Vedic Angas (Tithi, Nakshatram, Yogam, Karanam, Vaaram)
   - All Tarpanam Dates, Amavasya, Sankranti, and Mahalaya Paksha
   - Authentic Annual Shraardham calculator with Aparahna Vyapini
   - Tirunakshatrams of 12 Alwars and revered Acharyas
   - 100% offline calculation with 8 Indic language scripts
   ```
6. Click **Next**, review any warnings, and click **Save**.

---

## Step 7: Testing Tracks & Production Rollout

### Option A: Internal Testing (Fastest — within minutes)
- Add your own email (`askraja@gmail.com`) to the Internal Testers list.
- Google Play provides an instant link to download the app directly from Google Play on your Android phone before public launch.

### Option B: Production Rollout (Public)
- Go to: **Publishing overview**.
- Ensure all prerequisite dashboard tasks have green checkmarks.
- Click **Send changes for review**.
- Google typically reviews new developer accounts and apps within **24 to 72 hours**. Once approved, it appears live globally on the Google Play Store!

---

## Step 8: Releasing Future Updates

When releasing a new update in the future:

1. Increment the `versionCode` (e.g. from `1` to `2`) and update `versionName` in `android/app/build.gradle`.
2. Run:
   ```bash
   ./build-aab.sh
   ```
3. In Google Play Console, go to **Production -> Create new release**, upload the new `.aab`, enter your release notes, and submit!
