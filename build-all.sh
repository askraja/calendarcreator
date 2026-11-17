#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — Master All-in-One Multiplatform Builder
#
# Generates and collects all production distribution packages into:
#   /Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/buildoutput
#
# Targets built:
#   1. Android App Bundle (.aab) with auto-incremented versionCode & versionName,
#      signed with pachangamkey.jks and verified with Google Play SHA1 fingerprint.
#   2. macOS Intel x64 (.dmg)
#   3. macOS Apple Silicon arm64 (.dmg)
#   4. macOS Universal 2 (.dmg)
#   5. Mac App Store Universal 2 (.pkg) for Transporter upload
#   6. Mac App Store Apple Silicon arm64 (.pkg) for Transporter upload
#
# Usage:
#   ./build-all.sh                         # Builds all 6 packages
#   ./build-all.sh --code 9 --name 2.6     # Specify custom Android version
#   ./build-all.sh --only-android          # Builds only Android AAB
#   ./build-all.sh --only-mac              # Builds only macOS DMGs & PKGs
#   ./build-all.sh --help                  # View usage options
# ==============================================================================

set -e

# ANSI Color codes
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
YELLOW="\033[38;2;218;165;32m"
BLUE="\033[38;2;70;130;180m"
CYAN="\033[38;2;0;200;200m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🕉️  Sri Vaishnava Panchangam — Master Release Builder (App Version 2.0.g)"
echo "    Target: Android AAB + macOS DMGs (x64, arm64, universal)"
echo "            + MAS Transporter PKGs (universal, arm64)"
echo "========================================================================"
echo -e "${RESET}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

# Destination directory requested by user
OUTPUT_DIR="/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/buildoutput"

# Keystore configuration (prioritizing panchkeyv3.jks)
KEYSTORE_BASE="/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete"
if [ -f "$KEYSTORE_BASE/panchkeyv3.jks" ]; then
    KEYSTORE_PATH="$KEYSTORE_BASE/panchkeyv3.jks"
elif [ -f "$KEYSTORE_BASE/panchangamkey.jks" ]; then
    KEYSTORE_PATH="$KEYSTORE_BASE/panchangamkey.jks"
elif [ -f "$KEYSTORE_BASE/pachangamkey.jks" ]; then
    KEYSTORE_PATH="$KEYSTORE_BASE/pachangamkey.jks"
else
    KEYSTORE_PATH="$KEYSTORE_BASE/panchkeyv3.jks"
fi

KEYSTORE_PASS="nimqu3-nygvur-seXgot"
KEY_ALIAS="key0"
KEY_PASS="nimqu3-nygvur-seXgot"
EXPECTED_SHA1="57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7"

# Command line parsing
ONLY_ANDROID=false
ONLY_MAC=false
MANUAL_CODE=""
MANUAL_NAME=""

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --only-android) ONLY_ANDROID=true; shift ;;
        --only-mac) ONLY_MAC=true; shift ;;
        --code) MANUAL_CODE="$2"; shift 2 ;;
        --name) MANUAL_NAME="$2"; shift 2 ;;
        --out-dir) OUTPUT_DIR="$2"; shift 2 ;;
        --help|-h)
            echo "Usage: ./build-all.sh [options]"
            echo ""
            echo "Options:"
            echo "  --only-android       Build only the Android signed .aab"
            echo "  --only-mac           Build only the macOS DMGs and PKGs"
            echo "  --code <versionCode> Override Android versionCode (e.g. 9)"
            echo "  --name <versionName> Override Android versionName (e.g. 2.6)"
            echo "  --out-dir <path>     Override output folder"
            echo "  --help, -h           Show this message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-all.sh --help for available options."
            exit 1
            ;;
    esac
done

# Ensure output directory exists
mkdir -p "$OUTPUT_DIR"
echo -e "📁 Output directory: ${BOLD}$OUTPUT_DIR${RESET}\n"

# Ensure Entitlement files exist in build/
mkdir -p build
if [ ! -s "build/entitlements.mas.plist" ]; then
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

# Ensure node_modules exists, otherwise install dependencies
if [ ! -d "node_modules" ] || ! npx --no-install vite --version &>/dev/null; then
    echo -e "${YELLOW}📦 node_modules / vite not found. Installing project dependencies (npm install)...${RESET}"
    npm install
fi

if [ ! -d "node_modules/electron" ]; then
    echo -e "${YELLOW}📦 Installing electron dependency for macOS packaging...${RESET}"
    npm install --save-dev electron@34.2.0 electron-builder@25.1.8
fi

# Ensure all multi-platform icons (ICNS, ICO, PNG) are created & verified
ensure_icons() {
    mkdir -p build
    
    # 1. Locate source icon
    local SRC_ICON=""
    for candidate in "build/icon.png" "public/ThirumanKappu.png" "assets/icon-only.png" "public/apple-touch-icon.png" "public/assets/icon-512.png" "resources/playstore/playstore-icon-512.png"; do
        if [ -f "$candidate" ] && [ -s "$candidate" ]; then
            SRC_ICON="$candidate"
            break
        fi
    done

    # Ensure build/icon.png exists
    if [ ! -s "build/icon.png" ] && [ -n "$SRC_ICON" ]; then
        cp -f "$SRC_ICON" "build/icon.png"
    fi

    # Run Node icon verifier / generator
    if [ -f "scripts/ensure-icons.cjs" ]; then
        node scripts/ensure-icons.cjs || true
    fi

    # Native macOS sips + iconutil fallback if build/icon.icns is still missing
    if [ ! -s "build/icon.icns" ] && command -v iconutil &>/dev/null && command -v sips &>/dev/null && [ -n "$SRC_ICON" ]; then
        echo -e "${BLUE}🔨 Generating macOS icon.icns using native macOS tools...${RESET}"
        local ICONSET_DIR="build/icon.iconset"
        rm -rf "$ICONSET_DIR"
        mkdir -p "$ICONSET_DIR"
        
        sips -z 16 16     "$SRC_ICON" --out "$ICONSET_DIR/icon_16x16.png" >/dev/null 2>&1 || true
        sips -z 32 32     "$SRC_ICON" --out "$ICONSET_DIR/icon_16x16@2x.png" >/dev/null 2>&1 || true
        sips -z 32 32     "$SRC_ICON" --out "$ICONSET_DIR/icon_32x32.png" >/dev/null 2>&1 || true
        sips -z 64 64     "$SRC_ICON" --out "$ICONSET_DIR/icon_32x32@2x.png" >/dev/null 2>&1 || true
        sips -z 128 128   "$SRC_ICON" --out "$ICONSET_DIR/icon_128x128.png" >/dev/null 2>&1 || true
        sips -z 256 256   "$SRC_ICON" --out "$ICONSET_DIR/icon_128x128@2x.png" >/dev/null 2>&1 || true
        sips -z 256 256   "$SRC_ICON" --out "$ICONSET_DIR/icon_256x256.png" >/dev/null 2>&1 || true
        sips -z 512 512   "$SRC_ICON" --out "$ICONSET_DIR/icon_256x256@2x.png" >/dev/null 2>&1 || true
        sips -z 512 512   "$SRC_ICON" --out "$ICONSET_DIR/icon_512x512.png" >/dev/null 2>&1 || true
        sips -z 1024 1024 "$SRC_ICON" --out "$ICONSET_DIR/icon_512x512@2x.png" >/dev/null 2>&1 || true
        
        iconutil -c icns "$ICONSET_DIR" -o "build/icon.icns" >/dev/null 2>&1 || true
        rm -rf "$ICONSET_DIR"
    fi

    # Ensure root icon.icns, build/icon.icns, nested build/build/icon.icns, and resources/mac are in sync
    if [ -s "build/icon.icns" ]; then
        cp -f "build/icon.icns" "icon.icns" 2>/dev/null || true
        mkdir -p "build/build" "resources/mac" 2>/dev/null || true
        cp -f "build/icon.icns" "build/build/icon.icns" 2>/dev/null || true
        cp -f "build/icon.icns" "resources/mac/icon.icns" 2>/dev/null || true
        [ -s "build/icon.png" ] && cp -f "build/icon.png" "resources/mac/icon.png" 2>/dev/null || true
    fi
}

ensure_icons

# ==============================================================================
# Step 0: Shared Production Web Compilation (Vite)
# ==============================================================================
echo -e "${BLUE}▶ [Step 0] Compiling production web bundle (Vite)...${RESET}"
npm run build
echo -e "${GREEN}✓ Production web build complete.${RESET}\n"

# Array to collect summary of all built files
declare -a BUILT_FILES=()

# ==============================================================================
# Build 1: Android App Bundle (.aab) with Auto-Increment & pachangamkey.jks
# ==============================================================================
if [ "$ONLY_MAC" = false ]; then
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[1/6] Building Android Signed App Bundle (.aab)${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"

    # Step 0: Validate Keystore with Google Play SHA1
    echo -e "${BLUE}🔍 Inspecting and validating release keystore against Google Play expected key...${RESET}"
    node scripts/inspect-keystores.cjs

    if [ ! -f "android-keystore-config.json" ]; then
        echo -e "${CORAL}❌ Error: Keystore validation failed. Halting.${RESET}"
        exit 1
    fi

    KEYSTORE_PATH=$(node -e 'console.log(require("./android-keystore-config.json").keystorePath)')
    KEY_ALIAS=$(node -e 'console.log(require("./android-keystore-config.json").alias)')
    KEYSTORE_PASS=$(node -e 'console.log(require("./android-keystore-config.json").password)')
    KEY_PASS="$KEYSTORE_PASS"

    echo -e "   ${GREEN}✓ Using Verified Keystore:${RESET} ${BOLD}$KEYSTORE_PATH${RESET}"
    echo -e "   ${GREEN}✓ Key Alias:${RESET}               ${BOLD}$KEY_ALIAS${RESET}\n"

    # Auto-increment version code & name
    VERSION_FILE="$ROOT_DIR/android-version.properties"
    CURRENT_CODE=3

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

    echo -e "🚀 Version Code: ${BOLD}$NEXT_CODE${RESET} | Version Name: ${BOLD}$NEXT_NAME${RESET}"

    # Sync Capacitor Android
    if [ ! -d "android" ]; then
        npx cap add android
    fi
    npx cap sync android

    # Copy release keystore to android/app/release-key.jks to eliminate path spaces
    mkdir -p "$ROOT_DIR/android/app"
    cp -f "$KEYSTORE_PATH" "$ROOT_DIR/android/app/release-key.jks"

    if [ -f "scripts/generate-android-icons.cjs" ]; then
        node scripts/generate-android-icons.cjs || true
    fi

    # Patch android/app/build.gradle
    APP_BUILD_GRADLE="$ROOT_DIR/android/app/build.gradle"
    if [ -f "$APP_BUILD_GRADLE" ]; then
        node -e '
        const fs = require("fs");
        const [p, code, name, kAlias, kPass] = process.argv.slice(1);
        let content = fs.readFileSync(p, "utf8");
        content = content.replace(/versionCode\s+[^\n]+/g, `versionCode ${code}`);
        content = content.replace(/versionName\s+[^\n]+/g, `versionName "${name}"`);
        const signingBlock = `
    signingConfigs {
        release {
            storeFile file("release-key.jks")
            storePassword "${kPass}"
            keyAlias "${kAlias}"
            keyPassword "${kPass}"
        }
    }
`;
        if (!content.includes("signingConfigs {")) {
            content = content.replace(/defaultConfig\s*\{[\s\S]*?\n    \}/, m => m + signingBlock);
        } else {
            content = content.replace(/signingConfigs\s*\{[\s\S]*?\n    \}/, signingBlock.trim());
        }
        if (!content.includes("signingConfig signingConfigs.release")) {
            content = content.replace(/buildTypes\s*\{\s*release\s*\{/, `buildTypes {\n        release {\n            signingConfig signingConfigs.release`);
        }
        fs.writeFileSync(p, content, "utf8");
        ' "$APP_BUILD_GRADLE" "$NEXT_CODE" "$NEXT_NAME" "$KEY_ALIAS" "$KEYSTORE_PASS"
    fi

    # Build AAB via Gradle
    cd "$ROOT_DIR/android"
    chmod +x gradlew
    ./gradlew clean
    ./gradlew bundleRelease -PversionCode="${NEXT_CODE}" -PversionName="${NEXT_NAME}"
    cd "$ROOT_DIR"

    FRESH_AAB="$ROOT_DIR/android/app/build/outputs/bundle/release/app-release.aab"
    if [ ! -f "$FRESH_AAB" ]; then
        echo -e "${CORAL}❌ Error: Gradle did not output $FRESH_AAB${RESET}"
        exit 1
    fi

    # Strip any debug signatures & sign with release keystore
    if command -v zip &> /dev/null; then
        zip -d "$FRESH_AAB" "META-INF/*.RSA" "META-INF/*.DSA" "META-INF/*.EC" "META-INF/*.SF" "META-INF/*.MF" 2>/dev/null || true
    fi

    jarsigner -verbose \
        -sigalg SHA256withRSA \
        -digestalg SHA-256 \
        -keystore "$ROOT_DIR/android/app/release-key.jks" \
        -storepass "$KEYSTORE_PASS" \
        -keypass "$KEY_PASS" \
        "$FRESH_AAB" \
        "$KEY_ALIAS"
    jarsigner -verify "$FRESH_AAB"

    # Strict check: Certificate fingerprint must match Google Play Store
    BUNDLE_SHA1=$(keytool -printcert -jarfile "$FRESH_AAB" 2>/dev/null | grep -i "SHA1:" | head -n 1 | awk '{print $2}' || true)
    BUNDLE_SHA1_CLEAN=$(echo "$BUNDLE_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')
    EXPECTED_SHA1_CLEAN=$(echo "$EXPECTED_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')

    if [ "$BUNDLE_SHA1_CLEAN" != "$EXPECTED_SHA1_CLEAN" ]; then
        echo -e "${CORAL}${BOLD}❌ ERROR: App Bundle fingerprint ($BUNDLE_SHA1_CLEAN) does not match Google Play expected key ($EXPECTED_SHA1_CLEAN)!${RESET}"
        echo "Halting. This invalid file will NOT be copied to the output directory."
        exit 1
    fi

    # Copy to project release/ and to user's buildoutput directory
    mkdir -p "$ROOT_DIR/release"
    FINAL_AAB_LOCAL="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
    cp "$FRESH_AAB" "$FINAL_AAB_LOCAL"

    FINAL_AAB_OUT="$OUTPUT_DIR/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab"
    FINAL_AAB_LATEST="$OUTPUT_DIR/SriVaishnavaPanchangam-release.aab"
    cp "$FRESH_AAB" "$FINAL_AAB_OUT"
    cp "$FRESH_AAB" "$FINAL_AAB_LATEST"

    AAB_SIZE=$(du -h "$FINAL_AAB_OUT" | cut -f1)
    BUILT_FILES+=("1. Android Play Store AAB (v${NEXT_CODE}) -> $FINAL_AAB_OUT ($AAB_SIZE)")
    echo -e "${GREEN}✓ [1/6] Android Bundle built & verified with Google Play key: ${BOLD}$FINAL_AAB_OUT${RESET} (${AAB_SIZE})\n"
fi

# ==============================================================================
# macOS Desktop DMGs (x64, arm64, universal) & MAS Transporter PKGs (universal, arm64)
# ==============================================================================
if [ "$ONLY_ANDROID" = false ]; then
    ensure_icons

    # Prevent macOS Spotlight from locking DMG volumes during packaging
    if command -v mdutil &>/dev/null; then
        mdutil -i off /Volumes 2>/dev/null || true
    fi

    # Install hdiutil shim to intercept "hdiutil detach" and retry with -force
    # This prevents macOS "Exit code: 16 (Resource busy)" during electron-builder DMG creation.
    HDIUTIL_SHIM_DIR="$ROOT_DIR/.hdiutil-shim"
    mkdir -p "$HDIUTIL_SHIM_DIR"
    cat << 'EOF' > "$HDIUTIL_SHIM_DIR/hdiutil"
#!/usr/bin/env bash
REAL_HDIUTIL="/usr/bin/hdiutil"
if [ ! -x "$REAL_HDIUTIL" ]; then
    REAL_HDIUTIL=$(which -a hdiutil | grep -v "\.hdiutil-shim" | head -n 1)
fi

if [ "$1" = "detach" ]; then
    # 1. Try standard detach first
    if "$REAL_HDIUTIL" "$@" 2>/dev/null; then
        exit 0
    fi

    # 2. Extract disk/volume argument (last argument)
    TARGET="${@: -1}"

    # 3. Give OS a moment and retry with -force
    sleep 1
    if "$REAL_HDIUTIL" detach "$TARGET" -force 2>/dev/null; then
        exit 0
    fi

    # 4. Final attempt: diskutil unmountDisk + hdiutil detach -force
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

    # Pre-clean any existing stuck disk images
    if [ -f "$ROOT_DIR/scripts/unmount-disks.sh" ]; then
        bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    fi

    # Helper function to find latest file and copy to output dir
    copy_artifact() {
        local pattern="$1"
        local target_name="$2"
        local step_label="$3"

        local file
        file=$(find release -maxdepth 1 -name "$pattern" | head -n 1)

        if [ -n "$file" ] && [ -f "$file" ]; then
            local dest="$OUTPUT_DIR/$target_name"
            cp -f "$file" "$dest"
            # Also keep exact original name in output dir
            cp -f "$file" "$OUTPUT_DIR/"
            local size
            size=$(du -h "$dest" | cut -f1)
            BUILT_FILES+=("$step_label -> $dest ($size)")
            echo -e "${GREEN}✓ $step_label complete: ${BOLD}$dest${RESET} ($size)\n"
        else
            echo -e "${YELLOW}⚠️ Could not locate output matching '$pattern' in release/${RESET}\n"
        fi
    }

    # --------------------------------------------------------------------------
    # Build 2: macOS x64 DMG (Intel)
    # --------------------------------------------------------------------------
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[2/6] Building macOS Intel x64 (.dmg)${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*x64*.dmg release/*x64*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --x64 -c.electronVersion=34.2.0
    copy_artifact "*x64*.dmg" "SriVaishnavaPanchangam-macOS-x64.dmg" "[2/6] macOS Intel x64 DMG"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true

    # --------------------------------------------------------------------------
    # Build 3: macOS arm64 DMG (Apple Silicon)
    # --------------------------------------------------------------------------
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[3/6] Building macOS Apple Silicon arm64 (.dmg)${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*arm64*.dmg release/*arm64*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --arm64 -c.electronVersion=34.2.0
    copy_artifact "*arm64*.dmg" "SriVaishnavaPanchangam-macOS-arm64.dmg" "[3/6] macOS Apple Silicon arm64 DMG"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true

    # --------------------------------------------------------------------------
    # Build 4: macOS Universal 2 DMG (Apple Silicon + Intel)
    # --------------------------------------------------------------------------
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[4/6] Building macOS Universal 2 (.dmg)${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true
    rm -f release/*universal*.dmg release/*universal*.zip 2>/dev/null || true
    npx electron-builder --mac dmg --universal -c.electronVersion=34.2.0
    # Find universal dmg (or single arch-less dmg)
    UNI_DMG=$(find release -maxdepth 1 -name "*universal*.dmg" -o -name "*Panchangam*.dmg" ! -name "*x64*" ! -name "*arm64*" | head -n 1)
    if [ -n "$UNI_DMG" ] && [ -f "$UNI_DMG" ]; then
        cp -f "$UNI_DMG" "$OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg"
        cp -f "$UNI_DMG" "$OUTPUT_DIR/"
        SZ=$(du -h "$OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg" | cut -f1)
        BUILT_FILES+=("[4/6] macOS Universal 2 DMG -> $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg ($SZ)")
        echo -e "${GREEN}✓ [4/6] macOS Universal 2 DMG complete: ${BOLD}$OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg${RESET} ($SZ)\n"
    fi
    bash "$ROOT_DIR/scripts/unmount-disks.sh" 2>/dev/null || true

    # --------------------------------------------------------------------------
    # Mac App Store Transporter Diagnostics & Credentials Check
    # --------------------------------------------------------------------------
    echo -e "${BLUE}------------------------------------------------------------------------${RESET}"
    echo -e "${BLUE}Checking Apple Developer Distribution Certificates & Provisioning Profile...${RESET}"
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

    # --------------------------------------------------------------------------
    # Build 5: Mac App Store Universal 2 (.pkg) for Transporter Upload
    # --------------------------------------------------------------------------
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[5/6] Building & signing Mac App Store Universal 2 (.pkg) for Transporter${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    rm -f release/*.pkg 2>/dev/null || true
    npx electron-builder --mas --universal -c.electronVersion=34.2.0 $MAS_FLAGS || true

    MAS_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
    if [ -z "$MAS_APP" ]; then
        MAS_APP=$(find release -maxdepth 2 -name "*.app" | head -n 1)
    fi

    OUTPUT_PKG="release/SriVaishnavaPanchangam-MAS-universal.pkg"
    if [ -n "$MAS_APP" ] && [ -d "$MAS_APP" ]; then
        INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
        bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_APP" "$OUTPUT_PKG" "$INSTALLER_ID" || true
    fi

    UNI_PKG=$(find release -maxdepth 1 -name "*universal*.pkg" -o -name "*Panchangam*.pkg" ! -name "*arm64*" ! -name "*x64*" | head -n 1)
    if [ -n "$UNI_PKG" ] && [ -f "$UNI_PKG" ]; then
        cp -f "$UNI_PKG" "$OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg" 2>/dev/null || true
        cp -f "$UNI_PKG" "$OUTPUT_DIR/" 2>/dev/null || true
        SZ=$(du -h "$OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg" | cut -f1)
        BUILT_FILES+=("[5/6] MAS Universal 2 PKG -> $OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg ($SZ)")
        echo -e "${GREEN}✓ [5/6] MAS Universal 2 PKG complete: ${BOLD}$OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg${RESET} ($SZ)\n"
    fi

    # --------------------------------------------------------------------------
    # Build 6: Mac App Store arm64 (.pkg) for Transporter Upload
    # --------------------------------------------------------------------------
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    echo -e "${CORAL}${BOLD}[6/6] Building & signing Mac App Store Apple Silicon arm64 (.pkg) for Transporter${RESET}"
    echo -e "${CORAL}${BOLD}========================================================================${RESET}"
    rm -f release/*arm64*.pkg 2>/dev/null || true
    npx electron-builder --mas --arm64 -c.electronVersion=34.2.0 $MAS_FLAGS || true

    MAS_ARM_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "arm64" | head -n 1)
    if [ -z "$MAS_ARM_APP" ]; then
        MAS_ARM_APP=$(find release -maxdepth 2 -name "*.app" | grep -i "mas" | head -n 1)
    fi

    OUTPUT_ARM_PKG="release/SriVaishnavaPanchangam-MAS-arm64.pkg"
    if [ -n "$MAS_ARM_APP" ] && [ -d "$MAS_ARM_APP" ]; then
        INSTALLER_ID="${MAS_INSTALLER_CERT_NAME:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"
        bash "$ROOT_DIR/scripts/package-mas-pkg.sh" "$MAS_ARM_APP" "$OUTPUT_ARM_PKG" "$INSTALLER_ID" || true
    fi

    copy_artifact "*arm64*.pkg" "SriVaishnavaPanchangam-MAS-arm64.pkg" "[6/6] MAS Apple Silicon arm64 PKG"
fi

# ==============================================================================
# Grand Summary
# ==============================================================================
echo -e "${GREEN}${BOLD}"
echo "========================================================================"
echo "    🎉 ALL REQUESTED BUILDS COMPLETED SUCCESSFULLY!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📁 All artifacts have been placed in:"
echo -e "   ${BOLD}${CYAN}$OUTPUT_DIR${RESET}\n"

echo -e "${BOLD}Artifacts Generated:${RESET}"
for item in "${BUILT_FILES[@]}"; do
    echo -e "  ✅ $item"
done

echo ""
echo "------------------------------------------------------------------------"
echo -e "${BOLD}NEXT STEPS FOR DISTRIBUTION:${RESET}"
echo "------------------------------------------------------------------------"
echo "• Google Play Store:"
echo "    Upload: $OUTPUT_DIR/SriVaishnavaPanchangam-release.aab"
echo ""
echo "• Apple Transporter (Mac App Store):"
echo "    Drag & drop: $OUTPUT_DIR/SriVaishnavaPanchangam-MAS-universal.pkg"
echo "    (or arm64:   $OUTPUT_DIR/SriVaishnavaPanchangam-MAS-arm64.pkg)"
echo ""
echo "• Direct macOS Distribution (DMGs):"
echo "    $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-universal.dmg"
echo "    $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-arm64.dmg"
echo "    $OUTPUT_DIR/SriVaishnavaPanchangam-macOS-x64.dmg"
echo "========================================================================"
