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
echo "           Target: Mac App Store (.pkg) Sandboxed"
echo "========================================================================"
echo -e "${RESET}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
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
  </dict>
</plist>
EOF
fi

node scripts/generate-png-icons.cjs
node scripts/generate-apple-store-assets.cjs

# 3. Compile Mac App Store Package
echo -e "${BLUE}[3/4] Packaging Mac App Store ($ARCH)...${RESET}"
npx electron-builder --mac mas --$ARCH

echo -e "${GREEN}${BOLD}"
echo "========================================================================"
echo "    🎉 Mac App Store Package Compiled in release/!"
echo "========================================================================"
echo -e "${RESET}"
echo "To upload to App Store Connect:"
echo "  1. Download the Apple 'Transporter' app from the Mac App Store"
echo "  2. Drag and drop the generated .pkg file from release/"
echo "  3. Click 'Deliver'"
echo "========================================================================"
