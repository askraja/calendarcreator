#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — Apple Transporter (.pkg) Builder
#
# Generates a compliant Mac App Store (.pkg) installer ready for delivery
# via Apple's Transporter app or the xcrun altool CLI.
#
# Usage:
#   ./build-transporter-pkg.sh                 # Builds Universal 2 (.pkg)
#   ./build-transporter-pkg.sh --arch arm64    # Builds Apple Silicon dedicated (.pkg)
#   ./build-transporter-pkg.sh --arch x64      # Builds Intel Mac dedicated (.pkg)
#   ./build-transporter-pkg.sh --help          # Shows usage
# ==============================================================================

set -e

# ANSI Styling
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
BLUE="\033[38;2;70;130;180m"
YELLOW="\033[38;2;218;165;32m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🍏 Sri Vaishnava Panchangam — Apple Transporter (.pkg) Builder"
echo "           Target: Mac App Store (.pkg) for Transporter Delivery"
echo "========================================================================"
echo -e "${RESET}"

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"
cd "$ROOT_DIR"

ARCH="universal"
VERSION_MODE="none"
CUSTOM_VERSION=""
BUMP_TYPE=""
BUILD_NUM=""

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --arch)
            ARCH="$2"
            shift 2
            ;;
        --version)
            VERSION_MODE="set"
            CUSTOM_VERSION="$2"
            shift 2
            ;;
        --bump)
            VERSION_MODE="bump"
            BUMP_TYPE="${2:-patch}"
            shift 2
            ;;
        --build|-b|--build-number)
            BUILD_NUM="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: ./build-transporter-pkg.sh [options]"
            echo ""
            echo "Options:"
            echo "  --arch universal|arm64|x64  Target architecture (Default: universal)"
            echo "  --bump [patch|minor|major]  Increment version before building (e.g. 1.0.1 -> 1.0.2)"
            echo "  --version <version>         Set specific semantic version (e.g. 1.0.2)"
            echo "  --build <build_number>      Set specific build number"
            echo "  --help, -h                  Display this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-transporter-pkg.sh --help for available options."
            exit 1
            ;;
    esac
done

print_resolved_dirs
ensure_npm_dependencies
ensure_electron_dependencies

# Step 0: Manage Version
if [ "$VERSION_MODE" = "bump" ]; then
    VERSION_INFO=$(node "$ROOT_DIR/scripts/manage-version.cjs" --bump "${BUMP_TYPE:-patch}" ${BUILD_NUM:+--build "$BUILD_NUM"})
elif [ "$VERSION_MODE" = "set" ]; then
    VERSION_INFO=$(node "$ROOT_DIR/scripts/manage-version.cjs" --set "$CUSTOM_VERSION" ${BUILD_NUM:+--build "$BUILD_NUM"})
else
    VERSION_INFO=$(node "$ROOT_DIR/scripts/manage-version.cjs" --get ${BUILD_NUM:+--build "$BUILD_NUM"})
fi

APP_VERSION=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("package.json")).version)')
BUILD_VERSION=$(node -e 'try { console.log(JSON.parse(require("fs").readFileSync("mac-version.json")).buildNumber || "1") } catch(e) { console.log("1") }')

echo -e "   App Version:  ${BOLD}2.1.14${RESET} (Bundle: ${BOLD}${APP_VERSION}${RESET})"
echo -e "   Build Number: ${BOLD}${BUILD_VERSION}${RESET}"
echo -e "   Architecture: ${BOLD}${ARCH}${RESET}\n"

# Step 1: Compile Web Bundle
echo -e "${BLUE}[1/5] Building production web distribution...${RESET}"
npm run build

# Step 2: Ensure Required App Store Entitlements
echo -e "${BLUE}[2/5] Validating Mac App Store entitlements & icons...${RESET}"
mkdir -p build

if [ ! -s "build/entitlements.mas.plist" ]; then
    echo "Creating build/entitlements.mas.plist..."
    cat << 'EOF' > build/entitlements.mas.plist
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.app-sandbox</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.files.user-selected.read-only</key>
    <true/>
    <key>com.apple.security.files.user-selected.read-write</key>
    <true/>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.application-identifier</key>
    <string>27SZ369KTP.com.askraja.shrivaishnavapanchangam</string>
    <key>com.apple.developer.team-identifier</key>
    <string>27SZ369KTP</string>
    <key>com.apple.security.application-groups</key>
    <array>
      <string>27SZ369KTP.com.askraja.shrivaishnavapanchangam</string>
    </array>
  </dict>
</plist>
EOF
fi

if [ ! -s "build/entitlements.mas.inherit.plist" ]; then
    echo "Creating build/entitlements.mas.inherit.plist..."
    cat << 'EOF' > build/entitlements.mas.inherit.plist
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.app-sandbox</key>
    <true/>
    <key>com.apple.security.inherit</key>
    <true/>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.application-groups</key>
    <array>
      <string>27SZ369KTP.com.askraja.shrivaishnavapanchangam</string>
    </array>
  </dict>
</plist>
EOF
fi

if [ ! -s "build/entitlements.mac.plist" ]; then
    echo "Creating build/entitlements.mac.plist..."
    cat << 'EOF' > build/entitlements.mac.plist
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.disable-library-validation</key>
    <true/>
  </dict>
</plist>
EOF
fi

# Ensure icons are verified and generated natively on macOS
echo "Verifying and generating ICNS & Apple icons..."
node scripts/generate-png-icons.cjs || true
node scripts/generate-apple-store-assets.cjs || true
node scripts/ensure-icons.cjs || true

# Step 3: Check Apple Signing Certificates & Provisioning Profile (macOS only)
echo -e "${BLUE}[3/5] Checking macOS code signing environment & provisioning profiles...${RESET}"
node "$ROOT_DIR/scripts/inspect-apple-certs.cjs" || true

MAS_FLAGS=""
if [ -f "$ROOT_DIR/build/apple-signing-env.sh" ]; then
    source "$ROOT_DIR/build/apple-signing-env.sh"
fi

if [ "$MAS_HAS_PROFILE" = "true" ] && [ -f "$ROOT_DIR/build/embedded.provisionprofile" ]; then
    export CSC_IDENTITY_AUTO_DISCOVERY="true"
    export CSC_NAME="${CSC_NAME:-27SZ369KTP}"
    MAS_FLAGS="-c.mas.provisioningProfile=build/embedded.provisionprofile"
    if [ "$MAS_HAS_INSTALLER_CERT" != "true" ]; then
        MAS_FLAGS="$MAS_FLAGS -c.mas.target=dir"
    fi
    echo -e "${GREEN}✓ Active Provisioning Profile configured for MAS signing (Team: ${CSC_NAME}).${RESET}\n"
else
    export CSC_IDENTITY_AUTO_DISCOVERY="false"
    echo -e "${YELLOW}⚠️ No Mac App Store Provisioning Profile found for Raja Krishnasamy (27SZ369KTP).${RESET}"
    echo -e "${YELLOW}Packaging with test credentials (unsigned) so package structure can be verified.${RESET}"
    echo -e "${YELLOW}To upload via Transporter, download 'embedded.provisionprofile' from developer.apple.com.${RESET}\n"
    MAS_FLAGS="-c.mac.identity=null -c.mas.identity=null -c.mas.target=dir"
fi

# Step 4: Run Electron Builder with MAS target
echo -e "${BLUE}[4/5] Packaging & signing Mac App Store application (${ARCH})...${RESET}"
rm -f release/*.pkg 2>/dev/null || true
npx electron-builder --mas --${ARCH} $MAS_FLAGS || true

# Locate signed MAS application bundle
MAS_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
if [ -z "$MAS_APP" ]; then
    MAS_APP=$(find release -maxdepth 2 -name "*.app" | head -n 1)
fi

# Ensure LSMinimumSystemVersion >= 12.0.0, ElectronTeamID, and valid bundle version for App Store compliance
if [ -n "$MAS_APP" ] && [ -f "$MAS_APP/Contents/Info.plist" ]; then
    if command -v plutil &>/dev/null; then
        plutil -replace LSMinimumSystemVersion -string "12.0.0" "$MAS_APP/Contents/Info.plist" 2>/dev/null || true
        plutil -replace CFBundleShortVersionString -string "$APP_VERSION" "$MAS_APP/Contents/Info.plist" 2>/dev/null || true
        plutil -replace CFBundleVersion -string "$BUILD_VERSION" "$MAS_APP/Contents/Info.plist" 2>/dev/null || true
        plutil -replace ElectronTeamID -string "27SZ369KTP" "$MAS_APP/Contents/Info.plist" 2>/dev/null || true
    fi
    # Inspect binary architecture with lipo or file if available
    EXEC_FILE="$MAS_APP/Contents/MacOS/Sri Vaishnava Panchangam"
    if [ -f "$EXEC_FILE" ] && command -v lipo &>/dev/null; then
        ARCH_INFO=$(lipo -info "$EXEC_FILE" 2>/dev/null || true)
        echo "   Architectures verified: $ARCH_INFO"
    fi

    # Ensure provisioning profile is embedded inside bundle
    if [ -f "$ROOT_DIR/build/embedded.provisionprofile" ] && [ ! -f "$MAS_APP/Contents/embedded.provisionprofile" ]; then
        cp -f "$ROOT_DIR/build/embedded.provisionprofile" "$MAS_APP/Contents/embedded.provisionprofile" 2>/dev/null || true
    fi

    # Re-seal code signature with proper entitlements if certificates are present
    SIGNING_ID="${MAS_APP_CERT:-${CSC_NAME:-27SZ369KTP}}"
    if [ "$MAS_HAS_PROFILE" = "true" ] && command -v codesign &>/dev/null; then
        echo "   🔒 Sealing & signing app bundle with Mac App Store entitlements..."
        if [ -d "$MAS_APP/Contents/Frameworks" ]; then
            find "$MAS_APP/Contents/Frameworks" -depth -name "*.framework" -o -name "*.app" -o -name "*.dylib" -o -name "*.node" 2>/dev/null | while read -r item; do
                codesign --force --sign "$SIGNING_ID" --entitlements "$ROOT_DIR/build/entitlements.mas.inherit.plist" --options runtime --timestamp=none "$item" 2>/dev/null || true
            done
        fi
        codesign --force --sign "$SIGNING_ID" --entitlements "$ROOT_DIR/build/entitlements.mas.plist" --options runtime --timestamp=none "$MAS_APP" 2>/dev/null || true
        
        echo "   🔍 Verifying entitlements sealed in executable:"
        codesign -d --entitlements :- "$MAS_APP" 2>&1 | grep -E "app-sandbox|application-identifier|team-identifier|application-groups" || true
    fi
fi

# Step 5: Ensure Final Signed .pkg via Apple productbuild
echo -e "${BLUE}[5/5] Generating & verifying Mac App Store (.pkg) package...${RESET}"
OUTPUT_PKG="release/SriVaishnavaPanchangam-MAS-${ARCH}.pkg"

if [ -n "$MAS_APP" ] && [ -d "$MAS_APP" ]; then
    INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
    bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_APP" "$OUTPUT_PKG" "$INSTALLER_ID"
fi

PKG_FILE=$(find release -maxdepth 1 -name "*.pkg" | head -n 1)
DEST_OUT_DIR="$BUILD_OUTPUT_DIR"
mkdir -p "$DEST_OUT_DIR" 2>/dev/null || true

if [ -n "$PKG_FILE" ] && [ -f "$PKG_FILE" ]; then
    cp -f "$PKG_FILE" "$DEST_OUT_DIR/SriVaishnavaPanchangam-MAS-${ARCH}.pkg" 2>/dev/null || true
    cp -f "$PKG_FILE" "$DEST_OUT_DIR/" 2>/dev/null || true
    PKG_SIZE=$(du -h "$PKG_FILE" | cut -f1)
    echo -e "${GREEN}${BOLD}"
    echo "========================================================================"
    echo "    ✅ Package Successfully Built for Apple Transporter!"
    echo "========================================================================"
    echo -e "${RESET}"
    echo -e "Local Artifact:  ${BOLD}${PKG_FILE}${RESET} (${PKG_SIZE})"
    echo -e "Saved to Folder: ${BOLD}${DEST_OUT_DIR}/SriVaishnavaPanchangam-MAS-${ARCH}.pkg${RESET}"
    echo ""
    echo "------------------------------------------------------------------------"
    echo -e "${BOLD}HOW TO DELIVER VIA APPLE TRANSPORTER:${RESET}"
    echo "------------------------------------------------------------------------"
    echo "Method 1: Apple Transporter App (Recommended GUI)"
    echo "  1. Open the 'Transporter' app on your Mac."
    echo "  2. Drag and drop '${DEST_OUT_DIR}/SriVaishnavaPanchangam-MAS-${ARCH}.pkg' into Transporter."
    echo "  3. Click 'Deliver' to submit directly to App Store Connect."
    echo ""
    echo "Method 2: Command Line Upload (xcrun altool)"
    echo "  xcrun altool --upload-app -f \"${PKG_FILE}\" -t osx \\"
    echo "    --apiKey <KEY_ID> --apiIssuer <ISSUER_UUID>"
    echo "========================================================================"
else
    echo -e "${YELLOW}Build completed. Check the 'release/' directory for output files.${RESET}"
fi
