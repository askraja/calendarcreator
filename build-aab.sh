#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Google Play Store Android App Bundle (.aab) Builder
#
# Single-command automated pipeline:
# 1. Reads & auto-increments version (Code: 4, 5, 6... | Name: 2.1, 2.2, 2.3...)
# 2. Re-writes android/app/build.gradle with exact literals & release signing config
# 3. Runs gradlew clean && gradlew bundleRelease
# 4. Strips debug signatures & signs with pachangamkey.jks (SHA1: 25:39:83...)
# 5. Verifies SHA1 fingerprint against Google Play expected fingerprint
# 6. Outputs release/SriVaishnavaPanchangam-release.aab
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

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

KEYSTORE_PATH="/Users/rkrishnasamy/Personal Files/coding/GeminiPanch/DoNotDelete/pachangamkey.jks"
KEYSTORE_PASS="nimqu3-nygvur-seXgot"
KEY_ALIAS="key0"
KEY_PASS="nimqu3-nygvur-seXgot"
EXPECTED_SHA1="25:39:83:01:04:3C:83:16:7F:D0:54:2C:6C:37:D5:3D:BC:41:50:58"
DEBUG_SHA1="FD:E8:A4:2C:DF:15:04:66:2E:C4:FB:32:B5:4C:2B:33:FF:68:63:6A"

# Optional manual override flags
MANUAL_CODE=""
MANUAL_NAME=""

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
        --help|-h)
            echo "Usage: ./build-aab.sh [--code <versionCode>] [--name <versionName>]"
            echo ""
            echo "Options:"
            echo "  --code <num>    Explicit version code (e.g. 4, 5, 6)"
            echo "  --name <str>    Explicit version name (e.g. 2.1, 2.2)"
            echo "  --help, -h      Display this help message"
            exit 0
            ;;
        *)
            echo "Unknown option: $1"
            echo "Run ./build-aab.sh --help for available options."
            exit 1
            ;;
    esac
done

# Step 0: Validate Keystore
echo -e "${BLUE}[0/6] Validating release signing keystore...${RESET}"
if [ ! -f "$KEYSTORE_PATH" ]; then
    echo -e "${CORAL}❌ Error: Keystore not found at:${RESET}"
    echo "   \"$KEYSTORE_PATH\""
    echo "Please make sure pachangamkey.jks is present at that location."
    exit 1
fi

KEYSTORE_FINGERPRINT=$(keytool -list -v -keystore "$KEYSTORE_PATH" -storepass "$KEYSTORE_PASS" -alias "$KEY_ALIAS" 2>/dev/null | grep -i "SHA1:" | head -n 1 | awk '{print $2}' || true)
if [ -n "$KEYSTORE_FINGERPRINT" ]; then
    echo -e "   Found Keystore: ${BOLD}$KEYSTORE_PATH${RESET}"
    echo -e "   Keystore SHA1:  ${BOLD}${KEYSTORE_FINGERPRINT}${RESET}"
    if [ "$KEYSTORE_FINGERPRINT" == "$EXPECTED_SHA1" ]; then
        echo -e "   ${GREEN}✓ Keystore fingerprint matches Google Play Store expected key!${RESET}"
    else
        echo -e "   ${YELLOW}⚠ Warning: Keystore SHA1 is $KEYSTORE_FINGERPRINT (Google Play expects $EXPECTED_SHA1)${RESET}"
    fi
fi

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
    # 3 -> 2.0, 4 -> 2.1, 5 -> 2.2, etc.
    SUB_VERSION=$((NEXT_CODE - 3))
    if [ "$SUB_VERSION" -lt 0 ]; then
        SUB_VERSION=0
    fi
    NEXT_NAME="2.${SUB_VERSION}"
fi

echo "VERSION_CODE=$NEXT_CODE" > "$VERSION_FILE"
echo "VERSION_NAME=$NEXT_NAME" >> "$VERSION_FILE"

echo -e "${GREEN}🚀 Target Version: ${BOLD}VersionCode: ${NEXT_CODE} | VersionName: ${NEXT_NAME}${RESET}"

# Step 2: Compile Web Assets
echo -e "${BLUE}[2/6] Compiling production web distribution (Vite)...${RESET}"
npm run build

# Step 3: Sync Capacitor Android
echo -e "${BLUE}[3/6] Syncing Capacitor Android...${RESET}"
if [ ! -d "android" ]; then
    npx cap add android
fi
npx cap sync android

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
    const p = process.argv[1];
    const code = process.argv[2];
    const name = process.argv[3];
    const kPath = process.argv[4];
    const kPass = process.argv[5];
    const kAlias = process.argv[6];
    const kKeyPass = process.argv[7];

    let content = fs.readFileSync(p, "utf8");

    // Replace versionCode & versionName directly with exact integers/strings
    content = content.replace(/versionCode\s+[^\n]+/g, `versionCode ${code}`);
    content = content.replace(/versionName\s+[^\n]+/g, `versionName "${name}"`);

    // Clean escaped path for Groovy
    const groovyPath = kPath.replace(/\\/g, "/");

    // Ensure signingConfigs block exists
    const signingBlock = `
    signingConfigs {
        release {
            storeFile file("${groovyPath}")
            storePassword "${kPass}"
            keyAlias "${kAlias}"
            keyPassword "${kKeyPass}"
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
    ' "$APP_BUILD_GRADLE" "$NEXT_CODE" "$NEXT_NAME" "$KEYSTORE_PATH" "$KEYSTORE_PASS" "$KEY_ALIAS" "$KEY_PASS"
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

# Step 6: Sign with pachangamkey.jks and Verify Fingerprint
echo -e "${BLUE}[6/6] Enforcing release signing with pachangamkey.jks & verifying fingerprint...${RESET}"

# Strip any debug/old signatures that might be inside the AAB zip container
if command -v zip &> /dev/null; then
    echo "   Removing any default/debug signature metadata..."
    zip -d "$FRESH_AAB" "META-INF/*.RSA" "META-INF/*.DSA" "META-INF/*.EC" "META-INF/*.SF" "META-INF/*.MF" 2>/dev/null || true
fi

# Explicitly sign using jarsigner with double-quoted paths
echo "   Signing bundle with jarsigner..."
jarsigner -verbose \
    -sigalg SHA256withRSA \
    -digestalg SHA-256 \
    -keystore "$KEYSTORE_PATH" \
    -storepass "$KEYSTORE_PASS" \
    -keypass "$KEY_PASS" \
    "$FRESH_AAB" \
    "$KEY_ALIAS"

# Verify bundle signature
echo "   Verifying bundle signature with jarsigner..."
jarsigner -verify "$FRESH_AAB"

# Check certificate SHA1 fingerprint
BUNDLE_SHA1=$(keytool -printcert -jarfile "$FRESH_AAB" 2>/dev/null | grep -i "SHA1:" | head -n 1 | awk '{print $2}' || true)

DEST_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
VERSIONED_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab"

cp "$FRESH_AAB" "$DEST_AAB"
cp "$FRESH_AAB" "$VERSIONED_AAB"
FILE_SIZE=$(du -h "$DEST_AAB" | cut -f1)

echo ""
echo -e "${GREEN}${BOLD}========================================================================"
echo "    🎉 SUCCESS: Signed Google Play Store App Bundle Ready!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📦 Bundle Path:      ${BOLD}$DEST_AAB${RESET}"
echo -e "🔢 Version Code:     ${BOLD}$NEXT_CODE${RESET}"
echo -e "🏷️  Version Name:     ${BOLD}$NEXT_NAME${RESET}"
echo -e "📊 Bundle Size:      ${BOLD}$FILE_SIZE${RESET}"
echo -e "🔑 Keystore:         ${BOLD}$KEYSTORE_PATH${RESET}"
echo -e "🔏 Keystore Alias:   ${BOLD}$KEY_ALIAS${RESET}"
echo -e "🛡️  Certificate SHA1: ${BOLD}$BUNDLE_SHA1${RESET}"

if [ "$BUNDLE_SHA1" == "$EXPECTED_SHA1" ]; then
    echo -e "${GREEN}${BOLD}✓ 100% MATCH: Certificate fingerprint matches Google Play Store expected key!${RESET}"
elif [ "$BUNDLE_SHA1" == "$DEBUG_SHA1" ]; then
    echo -e "${CORAL}${BOLD}❌ ERROR: Bundle still has the Android debug key! Do not upload.${RESET}"
    exit 1
else
    echo -e "${YELLOW}Notice: Expected fingerprint: $EXPECTED_SHA1${RESET}"
fi

echo ""
echo -e "${YELLOW}Upload this file to Google Play Console:${RESET}"
echo "  👉 $DEST_AAB"
echo "========================================================================"
