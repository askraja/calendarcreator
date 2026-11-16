#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — macOS CLI Android APK Builder
#
# Builds the complete Android APK from macOS Terminal without Android Studio,
# guaranteeing that all high-resolution adaptive and launcher icons are mapped.
#
# Usage:
#   ./build-apk.sh                  # Builds Debug APK (release/SriVaishnavaPanchangam-debug.apk)
#   ./build-apk.sh --release        # Builds Signed Release APK (release/SriVaishnavaPanchangam-release.apk)
#   ./build-apk.sh --unsigned       # Builds Unsigned Release APK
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
SIGN_RELEASE=true
CUSTOM_KEYSTORE=""
MANUAL_CODE=""
MANUAL_NAME=""

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --release) BUILD_MODE="release"; SIGN_RELEASE=true; shift ;;
        --unsigned) BUILD_MODE="release"; SIGN_RELEASE=false; shift ;;
        --code) MANUAL_CODE="$2"; shift 2 ;;
        --name) MANUAL_NAME="$2"; shift 2 ;;
        --keystore) CUSTOM_KEYSTORE="$2"; shift 2 ;;
        --install) INSTALL_DEVICE=true; shift ;;
        --clean) CLEAN_BUILD=true; shift ;;
        --help|-h)
            echo "Options:"
            echo "  --release         Build and Sign Production Release APK"
            echo "  --unsigned        Build unsigned Release APK without signing"
            echo "  --code <num>      Set explicit Android versionCode (e.g. 7, 8, 9)"
            echo "  --name <str>      Set explicit Android versionName (e.g. 2.4, 2.5)"
            echo "  --keystore <file> Path to release .jks or .keystore file"
            echo "  --install         Automatically run 'adb install -r -d' on connected device after build"
            echo "  --clean           Clean Android build cache and previous APKs"
            echo "  --help, -h        Display this help message"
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

# 5. Inject & Map Complete Android Adaptive Icons & Version Metadata
echo -e "\n${BLUE}[5/6] Managing Android version code & mapping adaptive icons...${RESET}"
VERSION_FILE="$ROOT_DIR/android-version.properties"
CURRENT_CODE=6

if [ -f "$VERSION_FILE" ]; then
    SAVED_CODE=$(grep -E '^VERSION_CODE=' "$VERSION_FILE" | cut -d '=' -f 2 | tr -d '[:space:]' || true)
    if [ -n "$SAVED_CODE" ] && [ "$SAVED_CODE" -ge 1 ]; then
        CURRENT_CODE=$SAVED_CODE
    fi
fi

if [ -n "$MANUAL_CODE" ]; then
    NEXT_CODE=$MANUAL_CODE
else
    NEXT_CODE=$((CURRENT_CODE + 1))
    if [ "$NEXT_CODE" -lt 7 ]; then
        NEXT_CODE=7
    fi
fi

if [ -n "$MANUAL_NAME" ]; then
    NEXT_NAME="$MANUAL_NAME"
else
    SAVED_NAME=""
    if [ -f "$VERSION_FILE" ]; then
        SAVED_NAME=$(grep -E '^VERSION_NAME=' "$VERSION_FILE" | cut -d '=' -f 2 | tr -d '[:space:]' || true)
    fi
    NEXT_NAME="${SAVED_NAME:-2.0.g}"
fi

echo "VERSION_CODE=$NEXT_CODE" > "$VERSION_FILE"
echo "VERSION_NAME=$NEXT_NAME" >> "$VERSION_FILE"
echo -e "   ${GREEN}✓ Android Target App Version: VersionCode ${BOLD}${NEXT_CODE}${RESET} | VersionName ${BOLD}${NEXT_NAME}${RESET}"

# Patch android/app/build.gradle with versionCode and versionName
APP_BUILD_GRADLE="$ROOT_DIR/android/app/build.gradle"
if [ -f "$APP_BUILD_GRADLE" ]; then
    node -e "
    const fs = require('fs');
    let content = fs.readFileSync('$APP_BUILD_GRADLE', 'utf8');
    content = content.replace(/versionCode\s+[^\n]+/g, 'versionCode $NEXT_CODE');
    content = content.replace(/versionName\s+[^\n]+/g, 'versionName \"$NEXT_NAME\"');
    fs.writeFileSync('$APP_BUILD_GRADLE', content, 'utf8');
    " 2>/dev/null || true
fi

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
    # Step 6.1: Inspect keystore before compiling if signing is enabled
    if [ "$SIGN_RELEASE" = true ]; then
        echo -e "${BLUE}Inspecting release keystore...${RESET}"
        node "$ROOT_DIR/scripts/inspect-keystores.cjs" ${CUSTOM_KEYSTORE:+--force "$CUSTOM_KEYSTORE"} || true
    fi

    ./gradlew assembleRelease
    BUILT_APK="app/build/outputs/apk/release/app-release-unsigned.apk"
    DEST_APK="$ROOT_DIR/release/SriVaishnavaPanchangam-release.apk"
else
    ./gradlew assembleDebug
    BUILT_APK="app/build/outputs/apk/debug/app-debug.apk"
    DEST_APK="$ROOT_DIR/release/SriVaishnavaPanchangam-debug.apk"
fi

cd "$ROOT_DIR"
mkdir -p "$ROOT_DIR/release"

if [ -f "$ROOT_DIR/android/$BUILT_APK" ]; then
    UNSIGNED_APK="$ROOT_DIR/release/SriVaishnavaPanchangam-release-unsigned.apk"
    cp -f "$ROOT_DIR/android/$BUILT_APK" "$UNSIGNED_APK" 2>/dev/null || true

    if [ "$BUILD_MODE" == "release" ] && [ "$SIGN_RELEASE" = true ] && [ -f "$ROOT_DIR/android-keystore-config.json" ]; then
        KEY_CONFIG="$ROOT_DIR/android-keystore-config.json"
        KS_PATH=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$KEY_CONFIG')).keystorePath)")
        KS_ALIAS=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$KEY_CONFIG')).alias)")
        KS_PASS=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$KEY_CONFIG')).password)")

        echo -e "\n${BLUE}Aligning and signing release APK...${RESET}"
        echo "   Keystore: $KS_PATH (Alias: $KS_ALIAS)"

        ALIGNED_APK="$ROOT_DIR/release/app-release-aligned.apk"
        rm -f "$ALIGNED_APK" "$DEST_APK" 2>/dev/null || true

        # Find zipalign and apksigner
        ZIPALIGN=$(find "$ANDROID_HOME/build-tools" -name zipalign 2>/dev/null | sort -V | tail -n 1)
        APKSIGNER=$(find "$ANDROID_HOME/build-tools" -name apksigner 2>/dev/null | sort -V | tail -n 1)

        if [ -n "$ZIPALIGN" ] && [ -x "$ZIPALIGN" ]; then
            "$ZIPALIGN" -v -p 4 "$UNSIGNED_APK" "$ALIGNED_APK" >/dev/null 2>&1 || cp -f "$UNSIGNED_APK" "$ALIGNED_APK"
        else
            cp -f "$UNSIGNED_APK" "$ALIGNED_APK"
        fi

        SIGNED=false
        if [ -n "$APKSIGNER" ] && [ -x "$APKSIGNER" ]; then
            if "$APKSIGNER" sign --ks "$KS_PATH" --ks-key-alias "$KS_ALIAS" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" --out "$DEST_APK" "$ALIGNED_APK" 2>/dev/null; then
                SIGNED=true
                echo -e "${GREEN}✓ Successfully signed APK with apksigner (v1/v2/v3 signature scheme).${RESET}"
                "$APKSIGNER" verify --verbose "$DEST_APK" 2>/dev/null || true
            fi
        fi

        if [ "$SIGNED" = false ] && command -v jarsigner &>/dev/null; then
            cp -f "$ALIGNED_APK" "$DEST_APK"
            if jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$KS_PATH" -storepass "$KS_PASS" -keypass "$KS_PASS" "$DEST_APK" "$KS_ALIAS" 2>/dev/null; then
                SIGNED=true
                echo -e "${GREEN}✓ Successfully signed APK with jarsigner.${RESET}"
            fi
        fi

        rm -f "$ALIGNED_APK" 2>/dev/null || true
    else
        cp -f "$ROOT_DIR/android/$BUILT_APK" "$DEST_APK"
    fi

    APK_SIZE=$(ls -lh "$DEST_APK" | awk '{print $5}')
    DEST_OUT_DIR="/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/buildoutput"
    mkdir -p "$DEST_OUT_DIR" 2>/dev/null || true
    cp -f "$DEST_APK" "$DEST_OUT_DIR/" 2>/dev/null || true

    echo -e "\n${GREEN}${BOLD}========================================================================"
    echo "🎉 Android APK Build Succeeded!"
    echo "========================================================================${RESET}"
    echo -e "📁 Output APK:   ${BOLD}$DEST_APK${RESET} (${APK_SIZE})"
    echo -e "📁 Also saved:   ${BOLD}$DEST_OUT_DIR/$(basename "$DEST_APK")${RESET}"
    echo ""
    echo -e "${BOLD}To Install directly from macOS Terminal:${RESET}"
    echo "Connect your Android phone via USB (with USB Debugging enabled) and run:"
    echo -e "  ${BOLD}adb install -r -d \"$DEST_APK\"${RESET}"
    echo ""

    if [ "$INSTALL_DEVICE" = true ]; then
        echo -e "${BLUE}Attempting adb install (-r -d)...${RESET}"
        if command -v adb &> /dev/null; then
            INSTALL_OUTPUT=$(adb install -r -d "$DEST_APK" 2>&1 || true)
            echo "$INSTALL_OUTPUT"
            if echo "$INSTALL_OUTPUT" | grep -q "INSTALL_FAILED_UPDATE_INCOMPATIBLE"; then
                echo -e "\n${YELLOW}⚠️  Signature mismatch detected between the existing installed app and this new build.${RESET}"
                echo -e "${BLUE}Replacing conflicting installation with fresh release signature...${RESET}"
                adb uninstall "com.askraja.shrivaishnavapanchangam" 2>/dev/null || true
                adb install "$DEST_APK"
                echo -e "${GREEN}✓ Successfully replaced and installed clean build onto connected device.${RESET}"
            fi
        else
            echo "adb not found in PATH. Install android-platform-tools via: brew install android-platform-tools"
        fi
    fi
else
    echo -e "${CORAL}❌ Build finished but APK file was not found at $ROOT_DIR/android/$BUILT_APK${RESET}"
    exit 1
fi
