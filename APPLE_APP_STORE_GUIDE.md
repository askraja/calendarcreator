# 🍎 Complete Apple App Store Publishing Guide for iPhone, iPad, and Mac

This guide provides a comprehensive, step-by-step roadmap for publishing **Shri Vaishnava Panchangam** to the **Apple App Store** across **iPhone (iOS)**, **iPad (iPadOS)**, and **Mac (macOS)** as a unified **Universal Purchase**.

---

## 📋 Table of Contents

1. [Prerequisites & Apple Developer Account](#1-prerequisites--apple-developer-account)
2. [Universal Purchase Architecture (One App for iPhone, iPad & Mac)](#2-universal-purchase-architecture-one-app-for-iphone-ipad--mac)
3. [Building for iPhone & iPad (Capacitor iOS)](#3-building-for-iphone--ipad-capacitor-ios)
4. [Building for Mac (Mac App Store / Electron)](#4-building-for-mac-mac-app-store--electron)
5. [Creating the App in App Store Connect](#5-creating-the-app-in-app-store-connect)
6. [App Store Connect Metadata & Visual Assets](#6-app-store-connect-metadata--visual-assets)
7. [App Privacy Nutrition Labels & Age Rating](#7-app-privacy-nutrition-labels--age-rating)
8. [Uploading Builds via Xcode and Transporter](#8-uploading-builds-via-xcode-and-transporter)
9. [Submitting for App Store Review](#9-submitting-for-app-store-review)

---

## 1. Prerequisites & Apple Developer Account

1. **Apple Developer Program Enrollment**:
   - Register at [https://developer.apple.com/programs/](https://developer.apple.com/programs/) ($99 USD/year).
   - Once enrolled, you will have access to:
     - **App Store Connect**: [https://appstoreconnect.apple.com/](https://appstoreconnect.apple.com/)
     - Signing certificates and provisioning profiles.
2. **Mac Hardware & Software**:
   - macOS Sonoma or Sequoia with **Xcode 15 or 16** (free from the Mac App Store).
   - Install Xcode Command Line Tools:
     ```bash
     xcode-select --install
     ```
   - Apple **Transporter app** (free from the Mac App Store) — used for simple drag-and-drop uploads of Mac and iOS packages.

---

## 2. Universal Purchase Architecture (One App for iPhone, iPad & Mac)

Apple supports **Universal Purchase**, allowing customers to enjoy your app across **iPhone, iPad, and Mac** with a single purchase or download:

- **Unified Bundle Identifier**:
  ```text
  com.askraja.shrivaishnavapanchangam
  ```
  Both your iOS/iPadOS project and your macOS desktop app are configured to use this identical bundle ID.
- In App Store Connect, you create **one single app listing**. When you upload your iOS/iPadOS build and macOS build, Apple associates them together under the same product page!

---

## 3. Building for iPhone & iPad (Capacitor iOS)

### Step 3.1: Prepare and Sync the iOS Project

From your project root in Terminal, run:

```bash
# Option A: Run automated build script
./build-ios.sh

# Option B: Run via npm
npm run ios:sync
```

This automatically:
1. Compiles the production web bundle (`npm run build`).
2. Generates all Apple icon sizes (`scripts/generate-apple-store-assets.cjs`).
3. Ensures strict removal of alpha channels in `AppIcon-1024.png` (preventing Apple error `ITMS-90717`).
4. Syncs web assets and native plugins into the `ios/` folder.
5. Injects the complete `AppIcon.appiconset` into Xcode asset catalogs.

### Step 3.2: Open and Sign in Xcode

Run:
```bash
npx cap open ios
# or: ./build-ios.sh --open
```

In Xcode:
1. In the left project navigator, click **App** (blue project icon at the top).
2. Under **Targets**, select **App**.
3. Click the **Signing & Capabilities** tab:
   - Check **Automatically manage signing**.
   - Under **Team**, select your Apple Developer account.
   - Bundle Identifier should show: `com.askraja.shrivaishnavapanchangam`.
4. In the **General** tab:
   - Under **Deployment Info**, ensure both **iPhone** and **iPad** checkboxes are checked.
   - Display Orientations: Portrait and Landscape are enabled.

### Step 3.3: Archive & Upload to App Store Connect

1. In the Xcode top toolbar, click the device selector and choose **Any iOS Device (arm64)**.
2. In the menu bar, select: **Product -> Archive**.
3. Xcode will compile the app and open the **Organizer** window once finished.
4. In the Organizer window:
   - Click **Distribute App** (blue button on the right).
   - Select **App Store Connect** -> Click **Next**.
   - Select **Upload** -> Click **Next**.
   - Leave compiler options checked -> Click **Next**.
   - Choose **Automatically manage signing** -> Click **Next**.
   - Click **Upload**.
5. Your iOS/iPadOS build is now uploaded to App Store Connect and will process in 5–15 minutes!

---

## 4. Building for Mac (Mac App Store / Electron)

Your macOS build is powered by Electron, optimized for Apple Silicon (M1-M4) and Intel x64 with sandbox entitlements.

### Step 4.1: Compile the Mac App Store Package (`.pkg`) for Transporter

Run either of the following commands:
```bash
# Option A: Dedicated Transporter Package Builder
./build-transporter-pkg.sh

# Option B: Run via npm
npm run build:transporter
```

You can also specify target architecture if needed:
```bash
./build-transporter-pkg.sh --arch arm64    # Apple Silicon (M1/M2/M3/M4)
./build-transporter-pkg.sh --arch x64      # Intel Mac
./build-transporter-pkg.sh --arch universal # Universal 2 (default)
```

This automatically compiles the production web app, verifies App Sandbox entitlements (`build/entitlements.mas.plist`), and packages a signed Mac App Store distribution package in:
```
release/Sri Vaishnava Panchangam-universal.pkg
```

### Step 4.2: Uploading Mac Build via Apple Transporter

**Method 1: Apple Transporter App (GUI - Recommended)**
1. Open the **Transporter** app on your Mac (free from Mac App Store).
2. Sign in with your Apple Developer Apple ID.
3. Drag and drop `release/Sri Vaishnava Panchangam-universal.pkg` into Transporter.
4. Click **Deliver**. Transporter validates entitlements, notarization, and signs the package directly into App Store Connect!

**Method 2: Command-Line Upload (`xcrun altool`)**
You can also deliver directly from Terminal using `xcrun altool`:
```bash
xcrun altool --upload-app -f "release/Sri Vaishnava Panchangam-universal.pkg" -t osx \
  --apiKey <KEY_ID> --apiIssuer <ISSUER_UUID>
```

---

## 5. Creating the App in App Store Connect

1. Go to [https://appstoreconnect.apple.com/apps](https://appstoreconnect.apple.com/apps).
2. Click the **"+" button** (top left) -> **New App**.
3. In the modal:
   - **Platforms**: Check **iOS** and **macOS** (enables Universal Purchase).
   - **Name**: `Shri Vaishnava Panchangam`
   - **Primary Language**: `English (U.S.)`
   - **Bundle ID**: Select `com.askraja.shrivaishnavapanchangam`.
   - **SKU**: `sri-vaishnava-panchangam-001`
   - **User Access**: `Full Access`
4. Click **Create**.

---

## 6. App Store Connect Metadata & Visual Assets

All approved copy is in `resources/appstore/STORE_LISTING.md`:

### 1. Store Text:
- **Subtitle**: `Vedic Almanac & Tarpanam` (24/30 chars)
- **Promotional Text**: `Authentic Sri Vaishnava Sauramana & Chandramana Panchangam with complete Tarpanam dates, Shraardham calculator, Alwars Tirunakshatrams & 8-language script support.` (167/170 chars)
- **Keywords**: `panchangam,vaishnava,vadakalai,thengalai,tarpanam,shraardham,alwar,acharya,muhurtham,tamil,tithi,vedic` (99/100 chars)
- **Support URL**: `https://github.com/` (or your personal website)
- **Marketing URL**: Optional

### 2. Visual Assets & Screenshots:
Upload screenshots for each required device form factor:
- **iPhone 6.9" / 6.5" Display**:
  - Run the iOS Simulator in Xcode (`iPhone 16 Pro Max` or `iPhone 15 Pro Max`).
  - Press `Cmd + S` in the simulator to save pixel-perfect screenshots.
  - Upload 3 to 10 screenshots demonstrating Daily Panchangam, Tarpanam Almanac, Muhurthams, and Language selector.
- **iPad Pro 13-inch Display**:
  - Run `iPad Pro 13-inch (M4)` simulator.
  - Press `Cmd + S` and upload screenshots.
- **Mac Display**:
  - Capture 16:10 or 16:9 retina desktop screenshots (e.g. 2880x1800 px) of the macOS app running.

### 3. App Store Master Icon:
- Upload: `resources/appstore/AppStore-Icon-1024.png` (1024x1024 px, flattened RGB, zero alpha channel).

---

## 7. App Privacy Nutrition Labels & Age Rating

### 1. App Privacy (App Store Nutrition Label):
1. In the left sidebar, click **App Privacy**.
2. Click **Get Started**:
   - Question: *Do you or your third-party partners collect data from this app?*
   - Select: **No, we do not collect data from this app**.
3. Provide your Privacy Policy URL:
   - Link to `PRIVACY_POLICY.md` (e.g., hosted on GitHub Pages or Gist).
4. Click **Save** and **Publish**.

### 2. Age Rating:
1. In the left sidebar, click **App Information** -> **Age Rating**.
2. Complete the questionnaire:
   - Violence, Mature/Suggestive themes, Alcohol/Tobacco/Drugs, Gambling, Contests: All **None**.
   - Unrestricted Web Access: **No**.
3. Result: **Rated 4+ (Universal / Family Friendly)**.

---

## 8. Uploading Builds via Xcode and Transporter

Once your builds have uploaded:
1. In App Store Connect, go to your app page -> **TestFlight** tab.
2. Within 5–15 minutes, your build will finish processing and show status **Ready to Submit**.
3. Under **Missing Compliance**:
   - Click **Manage**.
   - Question: *Does your app use encryption?*
   - Select **No** (standard HTTPS/local data only; exempt from export compliance).

---

## 9. Submitting for App Store Review

1. Go back to the **App Store** tab (iOS and macOS).
2. Under the **Build** section:
   - Click **Add Build** ("+").
   - Select the uploaded build from TestFlight.
3. Review all details (Version: `1.0.0`, Copyright, Routing App Coverage, etc.).
4. Under **Review Information**:
   - **Sign-in required**: Uncheck (app is 100% offline and requires no account login).
   - **Notes for Reviewer**:
     ```text
     Shri Vaishnava Panchangam is an offline Vedic astronomical almanac and religious calendar. It requires no login, collects zero user data, and performs all computations locally on-device.
     ```
   - **Contact Information**: Raja Krishnasamy (`askraja@gmail.com`).
5. Click **Save**, then click **Add for Review** -> **Submit to App Review**.
6. Apple review typically takes between **24 to 48 hours**. Once approved, your app will be live globally on the Mac App Store and iOS App Store for iPhone and iPad!
