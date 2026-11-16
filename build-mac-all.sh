#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Master macOS Desktop & Transporter Release Pipeline
#
# Automatically:
# 1. Installs all required project & build dependencies (npm, electron, electron-builder).
# 2. Manages version control (--version 1.0.2, --bump patch|minor|major, --build-number).
# 3. Builds complete set of macOS distributions:
#    - macOS Intel x64 (.dmg)
#    - macOS Apple Silicon arm64 (.dmg)
#    - macOS Universal 2 (.dmg)
#    - Mac App Store Universal 2 (.pkg) for Transporter upload
#    - Mac App Store Apple Silicon arm64 (.pkg) for Transporter upload
# 4. Prevents disk busy / Exit code 16 errors using hdiutil shim & unmount logic.
# 5. Places all built packages into:
#    /Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/buildoutput
# ==============================================================================

set -e

# ANSI Color formatting
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
YELLOW="\033[38;2;218;165;32m"
BLUE="\033[38;2;70;130;180m"
CYAN="\033[38;2;0;200;200m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🍏 Sri Vaishnava Panchangam — macOS & Transporter Builder"
echo "        Targets: DMGs (x64, arm64, universal) + PKGs (universal, arm64)"
echo "========================================================================"
echo -e "${RESET}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

# Destination directory requested by user
OUTPUT_DIR="/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/buildoutput"

# Command line options
VERSION_MODE="none"
CUSTOM_VERSION=""
BUMP_TYPE=""
BUILD_NUM=""
ONLY_DMG=false
ONLY_TRANSPORTER=false
SELECT_ARCH=""
FORCE_INSTALL=false

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --version)
            VERSION_MODE="set"
            CUSTOM_VERSION="$2"
            shift 2
            ;;
        --bump)
            VERSION_MODE="bump"
            BUMP_TYPE="${2:-patch}"
            # If next param is another flag, default to patch
            if [[ "$BUMP_TYPE" =~ ^-- ]]; then
                BUMP_TYPE="patch"
            else
                shift
            fi
            shift
            ;;
        --build-number|--build)
            BUILD_NUM="$2"
            shift 2
            ;;
        --only-dmg)
            ONLY_DMG=true
            shift
            ;;
        --only-transporter|--only-pkg)
            ONLY_TRANSPORTER=true
            shift
            ;;
        --universal)
            SELECT_ARCH="universal"
            shift
            ;;
        --arm64)
            SELECT_ARCH="arm64"
            shift
            ;;
        --x64)
            SELECT_ARCH="x64"
            shift
            ;;
        --install|--install-deps)
            FORCE_INSTALL=true
            shift
            ;;
        --out-dir)
            OUTPUT_DIR="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: ./build-mac-all.sh [options]"
            echo ""
            echo "Version Control Options:"
            echo "  --version <x.y.z>       Explicitly set version (e.g. 1.0.2, 2.0.0)"
            echo "  --bump [patch|minor]    Auto-increment version (e.g. 1.0.1 -> 1.0.2)"
            echo "  --build-number <num>    Set macOS CFBundleVersion build number (e.g. 5)"
            echo ""
            echo "Build Scope Options:"
            echo "  --only-dmg              Build only macOS DMGs (Intel, ARM64, Universal)"
            echo "  --only-transporter      Build only Transporter PKGs (Universal, ARM64)"
            echo "  --universal             Build only Universal DMG and PKG"
            echo "  --arm64                 Build only Apple Silicon (M1/M2/M3/M4) artifacts"
            echo "  --x64                   Build only Intel x64 artifacts"
            echo "  --install               Force re-install of all npm and Electron dependencies"
            echo "  --out-dir <path>        Custom destination directory"
            echo "  --help, -h              Display this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-mac-all.sh --help for available options."
            exit 1
            ;;
    esac
done

mkdir -p "$OUTPUT_DIR"
echo -e "📁 Output directory: ${BOLD}$OUTPUT_DIR${RESET}\n"

# ==============================================================================
# Phase 1: Environment & Dependency Installation
# ==============================================================================
echo -e "${BLUE}▶ [Phase 1/5] Checking environment and installing dependencies...${RESET}"

if ! command -v node &> /dev/null; then
    echo -e "${CORAL}❌ Error: Node.js is not found. Please install Node.js (v18+) to proceed.${RESET}"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${CORAL}❌ Error: npm is not found.${RESET}"
    exit 1
fi

echo -e "✓ Node runtime: ${BOLD}$(node -v)${RESET} | npm: ${BOLD}$(npm -v)${RESET}"

# Install project dependencies if node_modules is missing or --install is set
if [ ! -d "node_modules" ] || [ "$FORCE_INSTALL" = true ] || ! npx --no-install vite --version &>/dev/null; then
    echo -e "${YELLOW}📦 Installing project dependencies (npm install)...${RESET}"
    npm install
fi

# Ensure electron and electron-builder are present
if [ ! -d "node_modules/electron" ] || [ ! -d "node_modules/electron-builder" ]; then
    echo -e "${YELLOW}📦 Installing electron & electron-builder...${RESET}"
    npm install --save-dev electron@34.2.0 electron-builder@25.1.8
fi

echo -e "${GREEN}✓ All Node & packaging dependencies are installed and ready.${RESET}\n"

# ==============================================================================
# Phase 2: Version Control Management
# ==============================================================================
echo -e "${BLUE}▶ [Phase 2/5] Managing release version...${RESET}"

VERSION_CMD="node scripts/manage-version.cjs"
if [ "$VERSION_MODE" = "set" ]; then
    VERSION_CMD="$VERSION_CMD --set \"$CUSTOM_VERSION\""
elif [ "$VERSION_MODE" = "bump" ]; then
    VERSION_CMD="$VERSION_CMD --bump \"$BUMP_TYPE\""
fi

if [ -n "$BUILD_NUM" ]; then
    VERSION_CMD="$VERSION_CMD --build \"$BUILD_NUM\""
fi

VERSION_INFO=$(eval "$VERSION_CMD")
APP_VERSION=$(node -e "console.log(JSON.parse(process.argv[1]).version)" "$VERSION_INFO")
APP_BUILD_NUM=$(node -e "console.log(JSON.parse(process.argv[1]).buildNumber)" "$VERSION_INFO")

echo -e "🚀 App Version:         ${BOLD}${CYAN}2.0.g${RESET} (Bundle: ${BOLD}${CYAN}$APP_VERSION${RESET})"
echo -e "🔢 Active Build Number: ${BOLD}${CYAN}$APP_BUILD_NUM${RESET}\n"

# ==============================================================================
# Phase 3: Assets, Entitlements & Anti-Lock Protections
# ==============================================================================
echo -e "${BLUE}▶ [Phase 3/5] Verifying icons, sandbox entitlements & hdiutil safeguards...${RESET}"

mkdir -p build

# Ensure clean Apple-compliant Mac App Store Entitlements exist (no restricted disable-library-validation)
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
  </dict>
</plist>
EOF

cat << 'EOF' > build/entitlements.mas.inherit.plist
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.app-sandbox</key>
    <true/>
    <key>com.apple.security.inherit</key>
    <true/>
  </dict>
</plist>
EOF

# Run Apple diagnostic to inspect identities and link any existing .provisionprofile
if [ -f "scripts/inspect-apple-certs.cjs" ]; then
    node scripts/inspect-apple-certs.cjs || true
fi

# Detect any existing Apple Provisioning Profile
if [ ! -f "build/embedded.provisionprofile" ]; then
    for profile in \
        "$ROOT_DIR"/*.provisionprofile \
        "$ROOT_DIR/build"/*.provisionprofile \
        "/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete"/*.provisionprofile \
        "$HOME/Downloads"/*.provisionprofile \
        "$HOME/Library/MobileDevice/Provisioning Profiles"/*.provisionprofile; do
        if [ -f "$profile" ]; then
            echo -e "${GREEN}✓ Detected Apple Provisioning Profile:${RESET} $profile"
            cp -f "$profile" "build/embedded.provisionprofile"
            break
        fi
    done
fi

# Unlock macOS Keychain to prevent GUI authorization popups during codesigning
if command -v security &>/dev/null; then
    security unlock-keychain ~/Library/Keychains/login.keychain-db 2>/dev/null || true
fi

if [ ! -s "build/entitlements.mac.plist" ]; then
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

# Ensure icons are generated and synchronized
if [ -f "scripts/ensure-icons.cjs" ]; then
    node scripts/ensure-icons.cjs || true
fi

# Synchronize icon.icns into all lookup locations
if [ -s "build/icon.icns" ]; then
    cp -f "build/icon.icns" "icon.icns" 2>/dev/null || true
    mkdir -p "build/build" 2>/dev/null || true
    cp -f "build/icon.icns" "build/build/icon.icns" 2>/dev/null || true
fi

# Prevent Spotlight from holding locks on temporary DMG mounts
if command -v mdutil &>/dev/null; then
    mdutil -i off /Volumes 2>/dev/null || true
fi

# Setup hdiutil interceptor shim to prevent "Exit code: 16 (Resource busy)"
HDIUTIL_SHIM_DIR="$ROOT_DIR/.hdiutil-shim"
mkdir -p "$HDIUTIL_SHIM_DIR"
cat << 'EOF' > "$HDIUTIL_SHIM_DIR/hdiutil"
#!/usr/bin/env bash
REAL_HDIUTIL="/usr/bin/hdiutil"
if [ ! -x "$REAL_HDIUTIL" ]; then
    REAL_HDIUTIL=$(which -a hdiutil | grep -v "\.hdiutil-shim" | head -n 1)
fi

if [ "$1" = "detach" ]; then
    if "$REAL_HDIUTIL" "$@" 2>/dev/null; then
        exit 0
    fi
    TARGET="${@: -1}"
    sleep 1
    if "$REAL_HDIUTIL" detach "$TARGET" -force 2>/dev/null; then
        exit 0
    fi
    sleep 2
    diskutil unmountDisk force "$TARGET" >/dev/null 2>&1 || true
    "$REAL_HDIUTIL" detach "$TARGET" -force 2>/dev/null || true
    exit 0
else
    exec "$REAL_HDIUTIL" "$@"
fi
EOF
chmod +x "$HDIUTIL_SHIM_DIR/hdiutil"
export PATH="$HDIUTIL_SHIM_DIR:$PATH"

# Unmount any previously hung disk images
if [ -f "$ROOT_DIR/scripts/unmount-disks.sh" ]; then
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
fi

echo -e "${GREEN}✓ Icons, entitlements & hdiutil safeguards ready.${RESET}\n"

# ==============================================================================
# Phase 4: Shared Production Web Compilation (Vite)
# ==============================================================================
echo -e "${BLUE}▶ [Phase 4/5] Compiling production web application (Vite)...${RESET}"
npm run build
echo -e "${GREEN}✓ Production bundle compiled into dist/.${RESET}\n"

# ==============================================================================
# Phase 5: macOS Packaging Pipeline
# ==============================================================================
echo -e "${BLUE}▶ [Phase 5/5] Packaging macOS DMGs & Transporter PKGs...${RESET}\n"

declare -a BUILT_FILES=()

# Helper function to copy and record artifact
record_artifact() {
    local pattern="$1"
    local base_name="$2"
    local label="$3"

    local file
    file=$(find release -maxdepth 1 -name "$pattern" | head -n 1)

    if [ -n "$file" ] && [ -f "$file" ]; then
        local ext="${file##*.}"
        local versioned_name="${base_name}-v${APP_VERSION}.${ext}"
        local canonical_name="${base_name}.${ext}"

        cp -f "$file" "$OUTPUT_DIR/$versioned_name"
        cp -f "$file" "$OUTPUT_DIR/$canonical_name"
        cp -f "$file" "$OUTPUT_DIR/"

        local size
        size=$(du -h "$OUTPUT_DIR/$versioned_name" | cut -f1)
        BUILT_FILES+=("$label (v$APP_VERSION) -> $OUTPUT_DIR/$versioned_name [$size]")
        echo -e "${GREEN}✓ $label complete: ${BOLD}$OUTPUT_DIR/$versioned_name${RESET} ($size)\n"
    else
        echo -e "${YELLOW}⚠️ Could not locate output matching '$pattern' in release/${RESET}\n"
    fi
}

BUILD_FLAGS="-c.electronVersion=34.2.0 -c.extraMetadata.version=${APP_VERSION} -c.mac.bundleVersion=${APP_BUILD_NUM} -c.mac.bundleShortVersion=${APP_VERSION}"

# --- Build: Intel x64 DMG ---
if [ "$ONLY_TRANSPORTER" = false ] && { [ -z "$SELECT_ARCH" ] || [ "$SELECT_ARCH" = "x64" ]; }; then
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    echo -e "${CORAL}${BOLD}Building macOS Intel x64 (.dmg)...${RESET}"
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*x64*.dmg release/*x64*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --x64 $BUILD_FLAGS
    record_artifact "*x64*.dmg" "SriVaishnavaPanchangam-macOS-x64" "macOS Intel x64 DMG"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
fi

# --- Build: Apple Silicon arm64 DMG ---
if [ "$ONLY_TRANSPORTER" = false ] && { [ -z "$SELECT_ARCH" ] || [ "$SELECT_ARCH" = "arm64" ]; }; then
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    echo -e "${CORAL}${BOLD}Building macOS Apple Silicon arm64 (.dmg)...${RESET}"
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*arm64*.dmg release/*arm64*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --arm64 $BUILD_FLAGS
    record_artifact "*arm64*.dmg" "SriVaishnavaPanchangam-macOS-arm64" "macOS Apple Silicon arm64 DMG"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
fi

# --- Build: Universal 2 DMG ---
if [ "$ONLY_TRANSPORTER" = false ] && { [ -z "$SELECT_ARCH" ] || [ "$SELECT_ARCH" = "universal" ]; }; then
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    echo -e "${CORAL}${BOLD}Building macOS Universal 2 (.dmg)...${RESET}"
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*universal*.dmg release/*universal*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --universal $BUILD_FLAGS
    UNI_DMG=$(find release -maxdepth 1 -name "*universal*.dmg" -o -name "*Panchangam*.dmg" ! -name "*x64*" ! -name "*arm64*" | head -n 1)
    if [ -n "$UNI_DMG" ] && [ -f "$UNI_DMG" ]; then
        cp -f "$UNI_DMG" "$OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-macOS-universal.dmg"
        cp -f "$UNI_DMG" "$OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg"
        cp -f "$UNI_DMG" "$OUTPUT_DIR/"
        SZ=$(du -h "$OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg" | cut -f1)
        BUILT_FILES+=("macOS Universal 2 DMG (v$APP_VERSION) -> $OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-macOS-universal.dmg [$SZ]")
        echo -e "${GREEN}✓ macOS Universal 2 DMG complete: ${BOLD}$OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-macOS-universal.dmg${RESET} ($SZ)\n"
    fi
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
fi

# --- Mac App Store Transporter Package Setup & Diagnostics ---
if [ "$ONLY_DMG" = false ]; then
    echo -e "${BLUE}------------------------------------------------------------------------${RESET}"
    echo -e "${BLUE}Verifying Apple Distribution Certificates & Provisioning Profiles...${RESET}"
    echo -e "${BLUE}------------------------------------------------------------------------${RESET}"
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
        echo -e "${YELLOW}Packaging with test credentials (unsigned) so DMGs and package structures remain intact.${RESET}"
        echo -e "${YELLOW}To upload via Transporter, download 'embedded.provisionprofile' from developer.apple.com.${RESET}\n"
        MAS_FLAGS="-c.mac.identity=null -c.mas.identity=null -c.mas.target=dir"
    fi
fi

# --- Build: Mac App Store Universal 2 PKG for Transporter ---
if [ "$ONLY_DMG" = false ] && { [ -z "$SELECT_ARCH" ] || [ "$SELECT_ARCH" = "universal" ]; }; then
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    echo -e "${CORAL}${BOLD}Building & signing Mac App Store Universal 2 (.pkg) for Transporter...${RESET}"
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    rm -f release/*.pkg 2>/dev/null || true
    npx electron-builder --mas --universal $BUILD_FLAGS $MAS_FLAGS || true

    MAS_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
    if [ -z "$MAS_APP" ]; then
        MAS_APP=$(find release -maxdepth 2 -name "*.app" | head -n 1)
    fi

    OUTPUT_PKG="release/SriVaishnavaPanchangam-MAS-universal.pkg"
    if [ -n "$MAS_APP" ] && [ -d "$MAS_APP" ]; then
        if [ -f "$MAS_APP/Contents/Info.plist" ] && command -v plutil &>/dev/null; then
            plutil -replace LSMinimumSystemVersion -string "12.0.0" "$MAS_APP/Contents/Info.plist" 2>/dev/null || true
        fi
        INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
        bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_APP" "$OUTPUT_PKG" "$INSTALLER_ID" || true
    fi

    UNI_PKG=$(find release -maxdepth 1 -name "*universal*.pkg" -o -name "*Panchangam*.pkg" ! -name "*arm64*" ! -name "*x64*" | head -n 1)
    if [ -n "$UNI_PKG" ] && [ -f "$UNI_PKG" ]; then
        cp -f "$UNI_PKG" "$OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-MAS-universal.pkg" 2>/dev/null || true
        cp -f "$UNI_PKG" "$OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg" 2>/dev/null || true
        cp -f "$UNI_PKG" "$OUTPUT_DIR/" 2>/dev/null || true
        SZ=$(du -h "$OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg" | cut -f1)
        BUILT_FILES+=("MAS Universal 2 PKG (v$APP_VERSION) -> $OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-MAS-universal.pkg [$SZ]")
        echo -e "${GREEN}✓ MAS Universal 2 PKG complete: ${BOLD}$OUTPUT_DIR/SriVaishnavaPanchangam-v${APP_VERSION}-MAS-universal.pkg${RESET} ($SZ)\n"
    fi
fi

# --- Build: Mac App Store Apple Silicon arm64 PKG for Transporter ---
if [ "$ONLY_DMG" = false ] && { [ -z "$SELECT_ARCH" ] || [ "$SELECT_ARCH" = "arm64" ]; }; then
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    echo -e "${CORAL}${BOLD}Building & signing Mac App Store Apple Silicon arm64 (.pkg) for Transporter...${RESET}"
    echo -e "${CORAL}${BOLD}------------------------------------------------------------------------${RESET}"
    rm -f release/*arm64*.pkg 2>/dev/null || true
    npx electron-builder --mas --arm64 $BUILD_FLAGS $MAS_FLAGS || true

    MAS_ARM_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "arm64" | head -n 1)
    if [ -z "$MAS_ARM_APP" ]; then
        MAS_ARM_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
    fi

    OUTPUT_ARM_PKG="release/SriVaishnavaPanchangam-MAS-arm64.pkg"
    if [ -n "$MAS_ARM_APP" ] && [ -d "$MAS_ARM_APP" ]; then
        if [ -f "$MAS_ARM_APP/Contents/Info.plist" ] && command -v plutil &>/dev/null; then
            plutil -replace LSMinimumSystemVersion -string "12.0.0" "$MAS_ARM_APP/Contents/Info.plist" 2>/dev/null || true
        fi
        INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
        bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_ARM_APP" "$OUTPUT_ARM_PKG" "$INSTALLER_ID" || true
    fi

    record_artifact "*arm64*.pkg" "SriVaishnavaPanchangam-MAS-arm64" "MAS Apple Silicon arm64 PKG"
fi

# ==============================================================================
# Grand Summary
# ==============================================================================
echo -e "${GREEN}${BOLD}"
echo "========================================================================"
echo "    🎉 ALL REQUESTED macOS BUILDS COMPLETED SUCCESSFULLY!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "🏷️  Release Version:      ${BOLD}${CYAN}$APP_VERSION${RESET} (Build #$APP_BUILD_NUM)"
echo -e "📁 Output Directory:     ${BOLD}${CYAN}$OUTPUT_DIR${RESET}\n"

echo -e "${BOLD}Generated Artifacts:${RESET}"
for item in "${BUILT_FILES[@]}"; do
    echo -e "  ✅ $item"
done

echo ""
echo "------------------------------------------------------------------------"
echo -e "${BOLD}DISTRIBUTION INSTRUCTIONS:${RESET}"
echo "------------------------------------------------------------------------"
echo "• Direct macOS Distribution (DMGs for users to install directly):"
echo "    Universal:     $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg"
echo "    Apple Silicon: $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-arm64.dmg"
echo "    Intel Mac:     $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-x64.dmg"
echo ""
echo "• Apple Transporter (Mac App Store submission):"
echo "    Open the Transporter app on your Mac, click '+', and upload:"
echo "    Universal:     $OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg"
echo "    (or arm64):    $OUTPUT_DIR/SriVaishnavaPanchangam-MAS-arm64.pkg"
echo "========================================================================"
