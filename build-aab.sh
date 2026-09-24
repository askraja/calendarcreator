#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — Google Play Store Android App Bundle (.aab) Builder
#
# Compiles an optimized, production-ready Android App Bundle (.aab) suitable
# for direct upload to Google Play Console.
#
# Requirements:
#   - macOS or Linux with Java JDK 17 or 21
#   - Android SDK (installed via Android Studio or commandlinetools)
#   - Node.js 18+ and npm
#
# Usage:
#   ./build-aab.sh                     # Builds release bundle (using existing or auto-generated keystore)
#   ./build-aab.sh --generate-keystore # Generates a new upload keystore first
#   ./build-aab.sh --clean             # Cleans build cache before building
# ==============================================================================

set -e

# ANSI styling
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
YELLOW="\033[38;2;218;165;32m"
BLUE="\033[38;2;70;130;180m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🕉️  Sri Vaishnava Panchangam — Google Play Store Bundle Builder"
echo "           Format: Android App Bundle (.aab) for Google Play"
echo "========================================================================"
echo -e "${RESET}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

GENERATE_KEYSTORE=false
CLEAN_BUILD=false

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --generate-keystore) GENERATE_KEYSTORE=true; shift ;;
        --clean) CLEAN_BUILD=true; shift ;;
        --help|-h)
            echo "Usage: ./build-aab.sh [OPTIONS]"
            echo "Options:"
            echo "  --generate-keystore  Generate a new secure upload-key.keystore"
            echo "  --clean              Clean build cache and previous AAB artifacts"
            echo "  --help, -h           Show this help message"
            exit 0
            ;;
        *) echo "Unknown option: $1"; exit 1 ;;
    esac
done

# 1. Environment Verification
echo -e "${BLUE}[1/7] Checking build toolchains...${RESET}"
if ! command -v java &> /dev/null; then
    echo -e "${CORAL}❌ Java (JDK 17 or 21) is required.${RESET}"
    echo "Install via Homebrew: brew install openjdk@17"
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}')
echo -e "   ${GREEN}✓ Java runtime detected: ${JAVA_VERSION}${RESET}"

# Android SDK detection
if [ -z "$ANDROID_HOME" ]; then
    if [ -d "$HOME/Library/Android/sdk" ]; then
        export ANDROID_HOME="$HOME/Library/Android/sdk"
        echo -e "   ${GREEN}✓ Located Android SDK at: $ANDROID_HOME${RESET}"
    elif [ -d "/usr/local/share/android-sdk" ]; then
        export ANDROID_HOME="/usr/local/share/android-sdk"
        echo -e "   ${GREEN}✓ Located Android SDK at: $ANDROID_HOME${RESET}"
    fi
fi

# 2. Keystore Management
KEYSTORE_PATH="$ROOT_DIR/upload-key.keystore"
KEY_ALIAS="panchangam-upload"

if [ "$GENERATE_KEYSTORE" = true ] || [ ! -f "$KEYSTORE_PATH" ]; then
    if [ ! -f "$KEYSTORE_PATH" ]; then
        echo -e "${YELLOW}⚡ No upload-key.keystore found. Generating Google Play Upload Keystore...${RESET}"
    else
        echo -e "${YELLOW}⚡ Regenerating Google Play Upload Keystore...${RESET}"
    fi

    keytool -genkeypair \
        -v \
        -keystore "$KEYSTORE_PATH" \
        -alias "$KEY_ALIAS" \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -storepass "srivaishnava108" \
        -keypass "srivaishnava108" \
        -dname "CN=Raja Krishnasamy, OU=Panchangam, O=Sri Vaishnava, L=Chennai, ST=Tamil Nadu, C=IN"

    echo -e "   ${GREEN}✓ Generated upload keystore: upload-key.keystore${RESET}"
    echo -e "   ${YELLOW}⚠️  IMPORTANT: Back up upload-key.keystore safely! Google Play requires this key for all future app updates.${RESET}"
fi

# 3. Clean if requested
if [ "$CLEAN_BUILD" = true ]; then
    echo -e "${BLUE}[2/7] Cleaning previous build caches...${RESET}"
    rm -rf dist release/*.aab
    if [ -d "android" ]; then
        cd android && ./gradlew clean && cd ..
    fi
fi

# 4. Generate all graphics & app icons
echo -e "${BLUE}[3/7] Generating Play Store graphics & multi-density icons...${RESET}"
node scripts/generate-png-icons.cjs
node scripts/generate-android-icons.cjs
node scripts/generate-playstore-assets.cjs

# 5. Compile Web Distribution
echo -e "${BLUE}[4/7] Compiling production web distribution (Vite)...${RESET}"
npm run build

# 6. Initialize / Sync Android Native Project
echo -e "${BLUE}[5/7] Syncing Capacitor Android project...${RESET}"
if [ ! -d "android" ]; then
    echo "Creating Android platform project..."
    npx cap add android
fi
npx cap sync android

# Copy Android Adaptive Icons into Android project
TARGET_RES="$ROOT_DIR/android/app/src/main/res"
if [ -d "$TARGET_RES" ] && [ -d "$ROOT_DIR/resources/android/res" ]; then
    cp -R "$ROOT_DIR/resources/android/res/"* "$TARGET_RES/"
    echo -e "   ${GREEN}✓ Copied adaptive iconsets into android/app/src/main/res/${RESET}"
fi

# 7. Compile Android App Bundle (.aab)
echo -e "${BLUE}[6/7] Compiling Android App Bundle via Gradle...${RESET}"
mkdir -p release
cd android

# Ensure gradlew executable
chmod +x gradlew

./gradlew bundleRelease

cd ..

# 8. Locate & Sign AAB
echo -e "${BLUE}[7/7] Finalizing and signing release bundle...${RESET}"
SOURCE_AAB=$(find android/app/build/outputs/bundle/release -name "*.aab" | head -n 1)

if [ -z "$SOURCE_AAB" ] || [ ! -f "$SOURCE_AAB" ]; then
    echo -e "${CORAL}❌ Failed to locate compiled .aab file.${RESET}"
    exit 1
fi

DEST_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
cp "$SOURCE_AAB" "$DEST_AAB"

# Sign AAB if jarsigner is available
if command -v jarsigner &> /dev/null && [ -f "$KEYSTORE_PATH" ]; then
    echo "Signing bundle with upload keystore..."
    jarsigner -verbose \
        -sigalg SHA256withRSA \
        -digestalg SHA-256 \
        -keystore "$KEYSTORE_PATH" \
        -storepass "srivaishnava108" \
        -keypass "srivaishnava108" \
        "$DEST_AAB" "$KEY_ALIAS"
    echo -e "   ${GREEN}✓ Successfully signed Android App Bundle with: $KEY_ALIAS${RESET}"
fi

FILE_SIZE=$(du -h "$DEST_AAB" | cut -f1)
SHA256_HASH=$(shasum -a 256 "$DEST_AAB" 2>/dev/null | cut -d ' ' -f 1 || sha256sum "$DEST_AAB" | cut -d ' ' -f 1)

echo ""
echo -e "${GREEN}${BOLD}========================================================================"
echo "    🎉 SUCCESS: Google Play Store App Bundle Ready for Upload!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📦 Bundle Path:      ${BOLD}$DEST_AAB${RESET}"
echo -e "📊 Bundle Size:      ${BOLD}$FILE_SIZE${RESET}"
echo -e "🔒 SHA-256 Hash:     ${BOLD}$SHA256_HASH${RESET}"
echo -e "🔑 Keystore:         ${BOLD}$KEYSTORE_PATH${RESET}"
echo -e "🏷️  Key Alias:        ${BOLD}$KEY_ALIAS${RESET}"
echo ""
echo -e "${YELLOW}Next Steps on Google Play Console:${RESET}"
echo "  1. Log in to https://play.google.com/console"
echo "  2. Go to 'App Releases' -> 'Production' (or 'Internal Testing')"
echo "  3. Click 'Create New Release' and upload:"
echo "     $DEST_AAB"
echo "  4. Upload Store Assets from:"
echo "     resources/playstore/playstore-icon-512.png"
echo "     resources/playstore/playstore-feature-graphic-1024x500.png"
echo "========================================================================"
