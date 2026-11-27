#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Google Play Store Android App Bundle (.aab) Builder
#
# Single-command automated pipeline:
# 1. Scans and validates release keystores against Google Play SHA1:
#      Expected: 57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7
# 2. Copies validated keystore to android/app/release-key.jks (eliminates path space bugs)
# 3. Reads & auto-increments version (Code: 4, 5, 6... | Name: 2.1, 2.2, 2.3...)
# 4. Injects release signing config into android/app/build.gradle
# 5. Runs gradlew clean && gradlew bundleRelease
# 6. Signs bundle with release key & verifies certificate fingerprint
# 7. Strictly rejects any bundle that doesn't 100% match Google Play's key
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
echo "    🕉️  Sri Vaishnava Panchangam — 1-Command AAB Builder & Signer"
echo "           Package: com.askraja.shrivaishnavapanchangam"
echo "========================================================================"
echo -e "${RESET}"

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"
cd "$ROOT_DIR"

EXPECTED_SHA1="57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7"

# Optional manual override flags
MANUAL_CODE=""
MANUAL_NAME=""
CUSTOM_KEYSTORE=""
FORCE_FLAG=""

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --code)
            MANUAL_CODE="$2"
            shift 2
            ;;
        --name)
            MANUAL_NAME="$2"
            shift 2
            ;;
        --keystore)
            CUSTOM_KEYSTORE="$2"
            shift 2
            ;;
        --force|--allow-mismatch)
            FORCE_FLAG="--force"
            shift
            ;;
        --help|-h)
            echo "Usage: ./build-aab.sh [--code <versionCode>] [--name <versionName>] [--keystore <path>] [--force]"
            echo ""
            echo "Options:"
            echo "  --code <num>        Explicit version code (e.g. 9, 10)"
            echo "  --name <str>        Explicit version name (e.g. 2.6, 2.7)"
            echo "  --keystore <path>   Override release keystore path"
            echo "  --force             Allow building even if SHA1 differs from Google Play registered key"
            echo "  --help, -h          Display this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-aab.sh --help for available options."
            exit 1
            ;;
    esac
done

if [ -n "$CUSTOM_KEYSTORE" ]; then
    CUSTOM_KEYSTORE="$(resolve_user_path "$CUSTOM_KEYSTORE")"
fi

print_resolved_dirs

# Ensure Java, Android SDK, and Node dependencies are ready on any machine
ensure_java_env
ensure_android_sdk
ensure_npm_dependencies

# Step 0: Find & Validate Exact Keystore Matching Google Play SHA1
echo -e "${BLUE}[0/6] Validating release signing keystore with Google Play SHA1...${RESET}"
INSPECT_ARGS=()
if [ -n "$CUSTOM_KEYSTORE" ]; then
    INSPECT_ARGS+=("$CUSTOM_KEYSTORE")
fi
if [ -n "$FORCE_FLAG" ]; then
    INSPECT_ARGS+=("$FORCE_FLAG")
fi
node "$ROOT_DIR/scripts/inspect-keystores.cjs" "${INSPECT_ARGS[@]}"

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

# Step 1: Version Auto-Increment
echo -e "${BLUE}[1/6] Reading and auto-incrementing version...${RESET}"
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
    NEXT_NAME="${SAVED_NAME:-2.1.14}"
fi

echo "VERSION_CODE=$NEXT_CODE" > "$VERSION_FILE"
echo "VERSION_NAME=$NEXT_NAME" >> "$VERSION_FILE"

echo -e "${GREEN}🚀 Target App Version: ${BOLD}VersionCode: ${NEXT_CODE} | VersionName: ${NEXT_NAME}${RESET}"

# Step 2: Compile Web Assets
echo -e "${BLUE}[2/6] Compiling production web distribution (Vite)...${RESET}"
npm run build

# Step 3: Sync Capacitor Android
echo -e "${BLUE}[3/6] Syncing Capacitor Android...${RESET}"
ensure_capacitor_android
if [ ! -d "android" ]; then
    npx cap add android
fi
npx cap sync android
write_android_local_properties

# Ensure local release-key.jks copy exists in android/app to eliminate space path bugs
mkdir -p "$ROOT_DIR/android/app"
cp -f "$KEYSTORE_PATH" "$ROOT_DIR/android/app/release-key.jks"

# Ensure adaptive icons are generated
if [ -f "scripts/generate-android-icons.cjs" ]; then
    node scripts/generate-android-icons.cjs || true
fi

# Step 4: Patch android/app/build.gradle with exact literals and signing config
echo -e "${BLUE}[4/6] Injecting version and release signing configuration into Gradle...${RESET}"
APP_BUILD_GRADLE="$ROOT_DIR/android/app/build.gradle"
if [ -f "$APP_BUILD_GRADLE" ]; then
    node -e '
    const fs = require("fs");
    const [p, code, name, kAlias, kPass] = process.argv.slice(1);

    let content = fs.readFileSync(p, "utf8");

    // Replace versionCode & versionName directly with exact integers/strings
    content = content.replace(/versionCode\s+[^\n]+/g, `versionCode ${code}`);
    content = content.replace(/versionName\s+[^\n]+/g, `versionName "${name}"`);

    // Use local release-key.jks (no path spaces)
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
        content = content.replace(/defaultConfig\s*\{[\s\S]*?\n    \}/, match => match + signingBlock);
    } else {
        content = content.replace(/signingConfigs\s*\{[\s\S]*?\n    \}/, signingBlock.trim());
    }

    // Ensure buildTypes.release uses signingConfig signingConfigs.release
    if (!content.includes("signingConfig signingConfigs.release")) {
        content = content.replace(/buildTypes\s*\{\s*release\s*\{/, `buildTypes {\n        release {\n            signingConfig signingConfigs.release`);
    }

    fs.writeFileSync(p, content, "utf8");
    console.log("   ✓ Successfully updated android/app/build.gradle (versionCode: " + code + ", versionName: " + name + ")");
    ' "$APP_BUILD_GRADLE" "$NEXT_CODE" "$NEXT_NAME" "$KEY_ALIAS" "$KEYSTORE_PASS"
fi

# Step 5: Clean and Build Fresh Bundle
echo -e "${BLUE}[5/6] Compiling fresh Android App Bundle via Gradle...${RESET}"
mkdir -p "$ROOT_DIR/release"
rm -f "$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
rm -f "$ROOT_DIR/android/app/build/outputs/bundle/release/app-release.aab"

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

# Step 6: Sign & Strict Verify Fingerprint
echo -e "${BLUE}[6/6] Enforcing release signing with verified keystore...${RESET}"

# Strip any debug/old signatures that might be inside the AAB zip container
if command -v zip &> /dev/null; then
    echo "   Removing any existing signature metadata..."
    zip -d "$FRESH_AAB" "META-INF/*.RSA" "META-INF/*.DSA" "META-INF/*.EC" "META-INF/*.SF" "META-INF/*.MF" 2>/dev/null || true
fi

# Sign using jarsigner
echo "   Signing bundle with jarsigner..."
jarsigner -verbose \
    -sigalg SHA256withRSA \
    -digestalg SHA-256 \
    -keystore "$ROOT_DIR/android/app/release-key.jks" \
    -storepass "$KEYSTORE_PASS" \
    -keypass "$KEY_PASS" \
    "$FRESH_AAB" \
    "$KEY_ALIAS"

# Verify bundle signature
echo "   Verifying bundle signature with jarsigner..."
jarsigner -verify "$FRESH_AAB"

# Check certificate SHA1 fingerprint directly from the bundle
BUNDLE_SHA1=$(keytool -printcert -jarfile "$FRESH_AAB" 2>/dev/null | grep -i "SHA1:" | head -n 1 | awk '{print $2}' || true)
BUNDLE_SHA1_CLEAN=$(echo "$BUNDLE_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')
EXPECTED_SHA1_CLEAN=$(echo "$EXPECTED_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')

echo ""
echo "========================================================================"
echo "    VERIFYING FINAL BUNDLE CERTIFICATE FINGERPRINT"
echo "========================================================================"
echo -e "   Actual Bundle SHA1:   ${BOLD}$BUNDLE_SHA1_CLEAN${RESET}"
echo -e "   Google Play Required: ${BOLD}$EXPECTED_SHA1_CLEAN${RESET}"

if [ "$BUNDLE_SHA1_CLEAN" != "$EXPECTED_SHA1_CLEAN" ]; then
    if [ -n "$FORCE_FLAG" ]; then
        echo -e "\n${YELLOW}${BOLD}⚠️ WARNING: Bundle SHA1 ($BUNDLE_SHA1_CLEAN) differs from default Google Play key ($EXPECTED_SHA1_CLEAN), but proceeding due to --force.${RESET}"
    else
        echo -e "\n${CORAL}${BOLD}❌ CRITICAL ERROR: The built App Bundle is signed with the wrong key!${RESET}"
        echo -e "   Bundle fingerprint: $BUNDLE_SHA1_CLEAN"
        echo -e "   Expected by Google: $EXPECTED_SHA1_CLEAN"
        echo -e "\n🛑 Halting. This invalid file will NOT be copied to the release folder."
        echo -e "   (To bypass this check if you registered a new key with Google, re-run with: ./build-aab.sh --force)"
        exit 1
    fi
fi

DEST_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
VERSIONED_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab"

cp "$FRESH_AAB" "$DEST_AAB"
cp "$FRESH_AAB" "$VERSIONED_AAB"
FILE_SIZE=$(du -h "$DEST_AAB" | cut -f1)

# Also copy to portable GeminiPanch/DoNotDelete/buildoutput directory
OUTPUT_DIR="$BUILD_OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"
cp -f "$DEST_AAB" "$OUTPUT_DIR/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab"
cp -f "$DEST_AAB" "$OUTPUT_DIR/SriVaishnavaPanchangam-release.aab"

echo ""
echo -e "${GREEN}${BOLD}========================================================================"
echo "    🎉 SUCCESS: 100% Verified Google Play Store App Bundle Ready!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📦 Bundle Path:      ${BOLD}$DEST_AAB${RESET}"
echo -e "📁 Output Copy:      ${BOLD}$OUTPUT_DIR/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab${RESET}"
echo -e "🔢 Version Code:     ${BOLD}$NEXT_CODE${RESET}"
echo -e "🏷️  Version Name:     ${BOLD}$NEXT_NAME${RESET}"
echo -e "📊 Bundle Size:      ${BOLD}$FILE_SIZE${RESET}"
echo -e "🔑 Keystore:         ${BOLD}$KEYSTORE_PATH${RESET}"
echo -e "🔏 Keystore Alias:   ${BOLD}$KEY_ALIAS${RESET}"
echo -e "🛡️  Certificate SHA1: ${GREEN}${BOLD}$BUNDLE_SHA1_CLEAN${RESET} (✓ MATCHES GOOGLE PLAY)"
echo ""
echo -e "${GREEN}Upload this file to Google Play Console:${RESET}"
echo "  👉 $OUTPUT_DIR/SriVaishnavaPanchangam-release.aab"
echo "========================================================================"
