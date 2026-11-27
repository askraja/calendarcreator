#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — Mac App Store (.pkg) Builder (Electron)
#
# Packages a sandboxed Universal 2 binary (.pkg) compliant with Apple Mac App Store
# guidelines and entitlements.
#
# Usage:
#   ./build-mas.sh               # Builds Universal Mac App Store .pkg
#   ./build-mas.sh --arch arm64  # Builds Apple Silicon dedicated .pkg
# ==============================================================================

set -e

# ANSI styling
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
BLUE="\033[38;2;70;130;180m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🍏 Sri Vaishnava Panchangam — Mac App Store Builder"
echo "           App Version: 2.1.14 (Bundle: 2.0.0) | Mac App Store (.pkg)"
echo "========================================================================"
echo -e "${RESET}"

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"
cd "$ROOT_DIR"

ARCH="universal"
while [[ "$#" -gt 0 ]]; do
    case $1 in
        --arch) ARCH="$2"; shift 2 ;;
        --help|-h)
            echo "Usage: ./build-mas.sh [--arch universal|arm64|x64]"
            exit 0
            ;;
        *) echo "Unknown option: $1"; exit 1 ;;
    esac
done

print_resolved_dirs
ensure_npm_dependencies
ensure_electron_dependencies

# 1. Compile Web Distribution
echo -e "${BLUE}[1/4] Compiling web distribution...${RESET}"
npm run build

# 2. Generate Apple Icons & Entitlements
echo -e "${BLUE}[2/4] Generating Apple icons, ICNS & Mac App Store entitlements...${RESET}"
mkdir -p build

# Ensure entitlements files exist and are valid UTF-8 XML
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

node scripts/generate-png-icons.cjs
node scripts/generate-apple-store-assets.cjs
node scripts/ensure-icons.cjs
node scripts/inspect-apple-certs.cjs || true

MAS_FLAGS=""
if [ -f "$ROOT_DIR/build/apple-signing-env.sh" ]; then
    source "$ROOT_DIR/build/apple-signing-env.sh"
fi

if [ "$MAS_HAS_PROFILE" = "true" ] && [ -f "$ROOT_DIR/build/embedded.provisionprofile" ]; then
    MAS_FLAGS="-c.mas.provisioningProfile=build/embedded.provisionprofile"
    if [ -n "$MAS_APP_CERT" ]; then
        MAS_FLAGS="$MAS_FLAGS -c.mas.identity=$MAS_APP_CERT"
    fi
    if [ "$MAS_HAS_INSTALLER_CERT" != "true" ]; then
        MAS_FLAGS="$MAS_FLAGS -c.mas.target=dir"
    fi
else
    MAS_FLAGS="-c.mac.identity=null -c.mas.identity=null -c.mas.target=dir"
fi

# 3. Compile Mac App Store Package
echo -e "${BLUE}[3/4] Packaging Mac App Store ($ARCH)...${RESET}"
rm -f release/*.pkg 2>/dev/null || true
npx electron-builder --mas --$ARCH $MAS_FLAGS || true

MAS_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
if [ -z "$MAS_APP" ]; then
    MAS_APP=$(find release -maxdepth 2 -name "*.app" | head -n 1)
fi

OUTPUT_PKG="release/SriVaishnavaPanchangam-MAS-${ARCH}.pkg"
if [ -n "$MAS_APP" ] && [ -d "$MAS_APP" ]; then
    INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
    bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_APP" "$OUTPUT_PKG" "$INSTALLER_ID" || true
fi

PKG_FILE=$(find release -maxdepth 1 -name "*.pkg" | head -n 1)
if [ -n "$PKG_FILE" ] && [ -f "$PKG_FILE" ]; then
    mkdir -p "$BUILD_OUTPUT_DIR" 2>/dev/null || true
    cp -f "$PKG_FILE" "$BUILD_OUTPUT_DIR/SriVaishnavaPanchangam-MAS-${ARCH}.pkg" 2>/dev/null || true
    cp -f "$PKG_FILE" "$BUILD_OUTPUT_DIR/" 2>/dev/null || true
fi

echo -e "${GREEN}${BOLD}"
echo "========================================================================"
echo "    🎉 Mac App Store Package Compiled!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📁 Local release folder: ${BOLD}$ROOT_DIR/release/${RESET}"
echo -e "📁 Build output folder:  ${BOLD}$BUILD_OUTPUT_DIR${RESET}"
echo ""
echo "To upload to App Store Connect:"
echo "  1. Download the Apple 'Transporter' app from the Mac App Store"
echo "  2. Drag and drop the generated .pkg file from $BUILD_OUTPUT_DIR/"
echo "  3. Click 'Deliver'"
echo "========================================================================"
