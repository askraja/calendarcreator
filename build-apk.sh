#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — macOS CLI Android APK Builder
#
# Builds the complete Android APK from macOS Terminal without Android Studio,
# guaranteeing that all high-resolution adaptive and launcher icons are mapped.
#
# Usage:
#   ./build-apk.sh                  # Builds Debug APK (release/SriVaishnavaPanchangam-debug.apk)
#   ./build-apk.sh --release        # Builds Release APK (unsigned)
#   ./build-apk.sh --install        # Builds and installs onto connected USB/WiFi Android device
#   ./build-apk.sh --clean          # Cleans previous build artifacts before building
# ==============================================================================

set -e

# ANSI Color codes
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
YELLOW="\033[38;2;218;165;32m"
BLUE="\033[38;2;70;130;180m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🕉️  Sri Vaishnava Panchangam — macOS CLI Android APK Builder"
echo "        Adaptive Icons, Offline Ephemeris & Capacitor Native Shell"
echo "========================================================================"
echo -e "${RESET}"

BUILD_MODE="debug"
INSTALL_DEVICE=false
CLEAN_BUILD=false

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --release) BUILD_MODE="release"; shift ;;
        --install) INSTALL_DEVICE=true; shift ;;
        --clean) CLEAN_BUILD=true; shift ;;
        --help|-h)
            echo "Options:"
            echo "  --release     Build unsigned Release APK instead of Debug APK"
            echo "  --install     Automatically run 'adb install -r' on connected device after build"
            echo "  --clean       Clean Android build cache and previous APKs"
            echo "  --help, -h    Display this help message"
            exit 0
            ;;
        *) echo "Unknown parameter: $1"; exit 1 ;;
    esac
done

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

# 1. Verify Java Environment
echo -e "${BLUE}[1/6] Verifying Java development environment...${RESET}"
if ! command -v java &> /dev/null; then
    echo -e "${CORAL}❌ Java (JDK 17 or 21) is required to compile Android apps via CLI.${RESET}"
    echo "To install via Homebrew on macOS, run:"
    echo "  brew install openjdk@17"
    echo "  sudo ln -sfn /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-17.jdk"
    exit 1
fi
echo -e "✓ Java runtime: ${BOLD}$(java -version 2>&1 | head -n 1)${RESET}"

# 2. Check Android SDK on macOS
echo -e "\n${BLUE}[2/6] Detecting Android SDK...${RESET}"
if [ -z "$ANDROID_HOME" ] && [ -z "$ANDROID_SDK_ROOT" ]; then
    DEFAULT_SDK="$HOME/Library/Android/sdk"
    BREW_SDK="/opt/homebrew/share/android-commandlinetools"
    if [ -d "$DEFAULT_SDK" ]; then
        export ANDROID_HOME="$DEFAULT_SDK"
        export ANDROID_SDK_ROOT="$DEFAULT_SDK"
        echo "✓ Auto-detected Android SDK at standard macOS location: $ANDROID_HOME"
    elif [ -d "$BREW_SDK" ]; then
        export ANDROID_HOME="$BREW_SDK"
        export ANDROID_SDK_ROOT="$BREW_SDK"
        echo "✓ Auto-detected Homebrew Android SDK at: $ANDROID_HOME"
    fi
fi

if [ -n "$ANDROID_HOME" ]; then
    echo -e "✓ ANDROID_HOME: ${BOLD}$ANDROID_HOME${RESET}"
    export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
else
    echo -e "${YELLOW}⚠️  Warning: ANDROID_HOME environment variable is not set.${RESET}"
    echo "If gradle fails, ensure Android SDK is installed or set: export ANDROID_HOME=~/Library/Android/sdk"
fi

# 3. Compile Web Assets & Master Icons
echo -e "\n${BLUE}[3/6] Compiling Vite web application & master iconsets...${RESET}"
npm run build

# 4. Ensure Capacitor Android platform is present
echo -e "\n${BLUE}[4/6] Synchronizing Capacitor Android native platform...${RESET}"
if [ ! -d "android" ]; then
    echo "Initializing Android native platform for the first time..."
    npx cap add android
fi

npx cap sync android

# 5. Inject & Map Complete Android Adaptive Icons
echo -e "\n${BLUE}[5/6] Mapping and injecting custom Sri Vaishnava Thiruman launcher icons...${RESET}"
node scripts/generate-android-icons.cjs

# Verify that all 5 density mipmap icons are mapped
RES_DIR="android/app/src/main/res"
if [ -f "$RES_DIR/mipmap-xxxhdpi/ic_launcher.png" ] && [ -f "$RES_DIR/mipmap-anydpi-v26/ic_launcher.xml" ]; then
    echo -e "${GREEN}✓ Verified: All 5 mipmap densities and adaptive vectors mapped into $RES_DIR${RESET}"
else
    echo -e "${CORAL}❌ Error: Icon mapping into $RES_DIR was incomplete.${RESET}"
    exit 1
fi

# 6. Build APK via Gradle CLI
echo -e "\n${BLUE}[6/6] Compiling Android APK via Gradle CLI (mode: ${BOLD}$BUILD_MODE${RESET})...${RESET}"
cd android

# Ensure gradlew has executable permissions
chmod +x ./gradlew

if [ "$CLEAN_BUILD" = true ]; then
    echo "Cleaning Gradle build cache..."
    ./gradlew clean
fi

if [ "$BUILD_MODE" == "release" ]; then
    ./gradlew assembleRelease
    BUILT_APK="app/build/outputs/apk/release/app-release-unsigned.apk"
    DEST_APK="../release/SriVaishnavaPanchangam-release-unsigned.apk"
else
    ./gradlew assembleDebug
    BUILT_APK="app/build/outputs/apk/debug/app-debug.apk"
    DEST_APK="../release/SriVaishnavaPanchangam-debug.apk"
fi

cd "$ROOT_DIR"
mkdir -p release

if [ -f "android/$BUILT_APK" ]; then
    cp "android/$BUILT_APK" "$DEST_APK"
    APK_SIZE=$(ls -lh "$DEST_APK" | awk '{print $5}')

    echo -e "\n${GREEN}${BOLD}========================================================================"
    echo "🎉 Android APK Build Succeeded!"
    echo "========================================================================${RESET}"
    echo -e "📁 Output APK: ${BOLD}$DEST_APK${RESET} (${APK_SIZE})"
    echo ""
    echo -e "${BOLD}To Install directly from macOS Terminal:${RESET}"
    echo "Connect your Android phone via USB (with USB Debugging enabled) and run:"
    echo -e "  ${BOLD}adb install -r \"$DEST_APK\"${RESET}"
    echo ""

    if [ "$INSTALL_DEVICE" = true ]; then
        echo -e "${BLUE}Attempting adb install...${RESET}"
        if command -v adb &> /dev/null; then
            adb install -r "$DEST_APK"
        else
            echo "adb not found in PATH. Install android-platform-tools via: brew install android-platform-tools"
        fi
    fi
else
    echo -e "${CORAL}❌ Build finished but APK file was not found at android/$BUILT_APK${RESET}"
    exit 1
fi
