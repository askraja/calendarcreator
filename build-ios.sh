#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — iOS & iPadOS App Store Build Pipeline (Capacitor)
#
# Builds and prepares the Universal iOS (iPhone) and iPadOS (iPad) application
# for Apple App Store Connect submission.
#
# Requirements:
#   - macOS with Xcode 15+ and Command Line Tools
#   - CocoaPods (gem install cocoapods) or SPM
#   - Node.js 18+ and npm
#
# Usage:
#   ./build-ios.sh               # Syncs web assets, injects Apple icons & prepares project
#   ./build-ios.sh --open        # Syncs and immediately opens Xcode
#   ./build-ios.sh --archive     # Builds release .xcarchive for App Store upload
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
echo "    🍎 Sri Vaishnava Panchangam — Apple iOS & iPadOS App Store Pipeline"
echo "           App Version: 2.1.14 (Bundle: 2.0.0) | Universal iPhone & iPad"
echo "========================================================================"
echo -e "${RESET}"

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"
cd "$ROOT_DIR"

OPEN_XCODE=false
BUILD_ARCHIVE=false

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --open) OPEN_XCODE=true; shift ;;
        --archive) BUILD_ARCHIVE=true; shift ;;
        --help|-h)
            echo "Usage: ./build-ios.sh [OPTIONS]"
            echo "Options:"
            echo "  --open       Sync assets and open Xcode workspace (App.xcworkspace)"
            echo "  --archive    Compile production .xcarchive using xcodebuild CLI"
            echo "  --help, -h   Show this help message"
            exit 0
            ;;
        *) echo "Unknown option: $1"; exit 1 ;;
    esac
done

print_resolved_dirs

# 1. Environment Verification
echo -e "${BLUE}[1/6] Checking Apple build environment...${RESET}"
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo -e "${YELLOW}⚠️  Note: Full iOS/iPadOS compilation requires macOS with Xcode.${RESET}"
    echo "   (Pre-flight asset compilation and project sync will continue normally)."
fi
ensure_npm_dependencies

# 2. Compile Web Assets
echo -e "${BLUE}[2/6] Compiling production web bundle (Vite)...${RESET}"
npm run build

# 3. Generate Apple AppIcon & App Store Graphics
echo -e "${BLUE}[3/6] Generating Apple App Store assets & AppIcon catalog...${RESET}"
node scripts/generate-apple-store-assets.cjs

# 4. Initialize / Sync Capacitor iOS Platform
echo -e "${BLUE}[4/6] Initializing & syncing Capacitor iOS platform...${RESET}"
ensure_capacitor_ios
if [ ! -d "ios" ]; then
    echo "Creating iOS platform project (Universal iPhone + iPad)..."
    npx cap add ios
fi

npx cap sync ios

# Ensure capacitor.config.json exists in native App folder for Xcode build phase
if [ -d "ios/App/App" ]; then
    cp -f "$ROOT_DIR/capacitor.config.json" "$ROOT_DIR/ios/App/App/capacitor.config.json" 2>/dev/null || true
    mkdir -p "$ROOT_DIR/ios/App/App/public" 2>/dev/null || true
    cp -f "$ROOT_DIR/capacitor.config.json" "$ROOT_DIR/ios/App/App/public/capacitor.config.json" 2>/dev/null || true
    echo -e "   ${GREEN}✓ Synced capacitor.config.json into Xcode App bundle directory${RESET}"
fi

# 5. Inject High-Res AppIcon.appiconset & Splash.imageset into Xcode Assets
echo -e "${BLUE}[5/6] Injecting AppIcon & Splash catalogs into Xcode Asset Catalog...${RESET}"
XCODE_ASSETS="$ROOT_DIR/ios/App/App/Assets.xcassets"
XCODE_ICONSET="$XCODE_ASSETS/AppIcon.appiconset"
XCODE_SPLASHSET="$XCODE_ASSETS/Splash.imageset"
SOURCE_ICONSET="$ROOT_DIR/resources/ios/AppIcon.appiconset"
SOURCE_SPLASHSET="$ROOT_DIR/resources/ios/Splash.imageset"

if [ -d "$SOURCE_ICONSET" ]; then
    mkdir -p "$XCODE_ICONSET"
    rm -rf "$XCODE_ICONSET"/*
    cp -R "$SOURCE_ICONSET/"* "$XCODE_ICONSET/"
    echo -e "   ${GREEN}✓ Injected Xcode Universal AppIcon catalog (AppIcon-512@2x.png, 1024x1024 RGB)${RESET}"
fi

if [ -d "$SOURCE_SPLASHSET" ]; then
    mkdir -p "$XCODE_SPLASHSET"
    rm -rf "$XCODE_SPLASHSET"/*
    cp -R "$SOURCE_SPLASHSET/"* "$XCODE_SPLASHSET/"
    echo -e "   ${GREEN}✓ Injected Xcode Splash catalog (Splash.imageset)${RESET}"
fi

# 6. Archive or Open
if [ "$BUILD_ARCHIVE" = true ]; then
    echo -e "${BLUE}[6/6] Compiling Xcode production archive (.xcarchive)...${RESET}"
    mkdir -p release/ios
    ARCHIVE_PATH="$ROOT_DIR/release/ios/SriVaishnavaPanchangam.xcarchive"
    
    cd ios/App
    xcodebuild archive \
        -workspace App.xcworkspace \
        -scheme App \
        -configuration Release \
        -archivePath "$ARCHIVE_PATH" \
        -destination 'generic/platform=iOS' \
        CODE_SIGNING_REQUIRED=NO \
        CODE_SIGNING_ALLOWED=YES
    
    cd "$ROOT_DIR"
    mkdir -p "$BUILD_OUTPUT_DIR" 2>/dev/null || true
    if [ -d "$ARCHIVE_PATH" ]; then
        rm -rf "$BUILD_OUTPUT_DIR/SriVaishnavaPanchangam.xcarchive" 2>/dev/null || true
        cp -R "$ARCHIVE_PATH" "$BUILD_OUTPUT_DIR/SriVaishnavaPanchangam.xcarchive" 2>/dev/null || true
    fi
    echo -e "${GREEN}✓ Production archive created at: $ARCHIVE_PATH${RESET}"
    echo -e "${GREEN}✓ Also copied to: $BUILD_OUTPUT_DIR/SriVaishnavaPanchangam.xcarchive${RESET}"
    echo "You can now open this archive in Xcode Organizer (Window -> Organizer) to Distribute App."
elif [ "$OPEN_XCODE" = true ]; then
    echo -e "${BLUE}[6/6] Opening project in Xcode...${RESET}"
    npx cap open ios
else
    echo -e "${GREEN}${BOLD}"
    echo "========================================================================"
    echo "    🎉 iOS & iPadOS Project Successfully Prepared!"
    echo "========================================================================"
    echo -e "${RESET}"
    echo "To finalize your App Store upload:"
    echo "  1. Open the project in Xcode:"
    echo "     npx cap open ios"
    echo "  2. In Xcode: Select your Apple Developer Team in Signing & Capabilities"
    echo "  3. Select 'Any iOS Device (arm64)' as build target"
    echo "  4. Menu: Product -> Archive"
    echo "  5. In Xcode Organizer: Click 'Distribute App' -> 'App Store Connect'"
    echo "========================================================================"
fi
