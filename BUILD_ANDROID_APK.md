# 📱 Building Sri Vaishnava Panchangam Android APK (macOS CLI Guide)

This guide explains how to build the complete Android APK directly from your macOS Terminal **without using Android Studio**, ensuring that all high-resolution custom Thiruman icons, adaptive launcher icons, and circular icons are mapped every time.

---

## ⚡ Quick One-Command Build

From your terminal in the project root folder, simply run:

```bash
npm run build:apk
```
*or directly:*
```bash
./build-apk.sh
```

### What this automated script does:
1. Verifies your Java (`JDK 17/21`) and Android SDK environment.
2. Compiles the Vite web frontend into `dist/`.
3. Runs `npx cap sync android` to sync web assets.
4. **Maps and overwrites all Android adaptive icons** across all 5 screen densities (`mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, `xxxhdpi`) with your custom Thiruman icon.
5. Invokes `./gradlew assembleDebug` via CLI.
6. Outputs the final APK into:
   ```
   release/SriVaishnavaPanchangam-debug.apk
   ```

---

## 📲 Install Directly to Connected Android Device

If your Android phone is connected to your Mac via USB (with **USB Debugging** enabled in Developer Options):

```bash
./build-apk.sh --install
```
*or manually:*
```bash
adb install -r release/SriVaishnavaPanchangam-debug.apk
```

---

## 🛠️ Step-by-Step Manual CLI Commands

If you prefer running each step individually:

```bash
# 1. Compile the web app & generate all icons
npm run build

# 2. Sync web code with Capacitor native Android
npx cap sync android

# 3. Explicitly map and overwrite all Android launcher & adaptive icons
node scripts/generate-android-icons.cjs

# 4. Compile the APK using Gradle
cd android
./gradlew assembleDebug
cd ..

# 5. Your APK is ready at:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 🎯 How the Icon Mapping Works

Android 8.0+ (through Android 15) uses **Adaptive Icons** which require:
- `mipmap-anydpi-v26/ic_launcher.xml` (Adaptive XML)
- `mipmap-*/ic_launcher_foreground.png` (Centered foreground icon with 72% safe-zone margin)
- `mipmap-*/ic_launcher.png` (Standard launcher)
- `mipmap-*/ic_launcher_round.png` (Circular launcher for Pixel/Galaxy)
- `drawable/ic_launcher_background.xml` (Deep royal blue `#010741`)

The script `scripts/generate-android-icons.cjs` generates and injects all these files directly into `android/app/src/main/res/` before Gradle packages the APK, guaranteeing that Android never falls back to the default Capacitor icon.

---

## 📋 macOS Prerequisites (Command Line Only)

If you have never set up the Android SDK tools on macOS via CLI:

1. **Install Java 17:**
   ```bash
   brew install openjdk@17
   sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk
   ```

2. **Install Android Command Line Tools & Platform Tools:**
   ```bash
   brew install --cask android-platform-tools
   brew install --cask android-commandlinetools
   ```

3. **Set Environment Variables (add to `~/.zshrc`):**
   ```bash
   export ANDROID_HOME="$HOME/Library/Android/sdk"
   export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
   ```
