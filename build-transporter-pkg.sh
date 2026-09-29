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

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

ARCH="universal"

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --arch)
            ARCH="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: ./build-transporter-pkg.sh [--arch universal|arm64|x64]"
            echo ""
            echo "Options:"
            echo "  --arch universal   Build Universal 2 binary (Apple Silicon + Intel) [Default]"
            echo "  --arch arm64       Build Apple Silicon only (M1/M2/M3/M4)"
            echo "  --arch x64         Build Intel Mac only"
            echo "  --help, -h         Display this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-transporter-pkg.sh --help for available options."
            exit 1
            ;;
    esac
done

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

# Ensure icons are generated if sharp is available
if [ ! -f "build/icon.icns" ] || [ ! -f "build/icon.png" ]; then
    echo "Generating ICNS & Apple icons..."
    node scripts/generate-png-icons.cjs || true
fi

# Step 3: Check Apple Signing Certificates (macOS only)
echo -e "${BLUE}[3/5] Checking macOS code signing environment...${RESET}"
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "Detected macOS host. Checking Keychain for Apple Distribution certificates:"
    security find-identity -p macappstore -v || {
        echo -e "${YELLOW}Note: No 3rd Party Mac Developer / Apple Distribution certificates found in Keychain.${RESET}"
        echo "If you have not installed your Apple Developer certificate yet, electron-builder"
        echo "will package the .pkg without distribution signing, or use CSC_LINK environment variables."
    }
else
    echo "Building in cross-platform/Linux environment."
fi

# Step 4: Run Electron Builder with MAS target
echo -e "${BLUE}[4/5] Packaging Mac App Store installer (${ARCH})...${RESET}"
npx electron-builder --mac mas --${ARCH}

# Step 5: Locate Output and Print Transporter Instructions
echo -e "${BLUE}[5/5] Verifying generated package...${RESET}"

PKG_FILE=$(find release -maxdepth 1 -name "*.pkg" | head -n 1)

if [ -n "$PKG_FILE" ] && [ -f "$PKG_FILE" ]; then
    PKG_SIZE=$(du -h "$PKG_FILE" | cut -f1)
    echo -e "${GREEN}${BOLD}"
    echo "========================================================================"
    echo "    ✅ Package Successfully Built for Transporter!"
    echo "========================================================================"
    echo -e "${RESET}"
    echo -e "Artifact:  ${BOLD}${PKG_FILE}${RESET} (${PKG_SIZE})"
    echo ""
    echo "------------------------------------------------------------------------"
    echo -e "${BOLD}HOW TO PUSH THROUGH APPLE TRANSPORTER:${RESET}"
    echo "------------------------------------------------------------------------"
    echo "Method 1: Apple Transporter App (Recommended - GUI)"
    echo "  1. Download and open the free 'Transporter' app from the Mac App Store."
    echo "  2. Sign in with your Apple Developer Apple ID."
    echo "  3. Drag and drop '${PKG_FILE}' into Transporter."
    echo "  4. Click 'Deliver'. Transporter will verify and upload directly"
    echo "     to App Store Connect."
    echo ""
    echo "Method 2: Command Line (xcrun altool / Transporter CLI)"
    echo "  Using App Store Connect API Key:"
    echo "    xcrun altool --upload-app -f \"${PKG_FILE}\" -t osx \\"
    echo "      --apiKey <KEY_ID> --apiIssuer <ISSUER_UUID>"
    echo ""
    echo "  Or using Apple ID & App-Specific Password:"
    echo "    xcrun altool --upload-app -f \"${PKG_FILE}\" -t osx \\"
    echo "      -u \"your-apple-id@example.com\" -p \"xxxx-xxxx-xxxx-xxxx\""
    echo "========================================================================"
else
    echo -e "${YELLOW}Build completed. Check the 'release/' directory for output files.${RESET}"
fi
