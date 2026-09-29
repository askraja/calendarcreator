#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Google Play Store Android App Bundle (.aab) Builder
#
# Single-command automated pipeline:
# 1. Reads & auto-increments version (Code: 4, 5, 6... | Name: 2.1, 2.2, 2.3...)
# 2. Re-writes android/app/build.gradle with exact literals
# 3. Runs gradlew clean && gradlew bundleRelease
# 4. Signs with pachangamkey.jks
# 5. Overwrites release/SriVaishnavaPanchangam-release.aab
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

# 1. Increment Version
VERSION_FILE="$ROOT_DIR/android-version.properties"
CURRENT_CODE=3

if [ -f "$VERSION_FILE" ]; then
    SAVED_CODE=$(grep -E '^VERSION_CODE=' "$VERSION_FILE" | cut -d '=' -f 2 || true)
    if [ -n "$SAVED_CODE" ] && [ "$SAVED_CODE" -ge 3 ]; then
        CURRENT_CODE=$SAVED_CODE
    fi
fi

NEXT_CODE=$((CURRENT_CODE + 1))
NEXT_NAME="2.$((NEXT_CODE - 3))"

echo "VERSION_CODE=$NEXT_CODE" > "$VERSION_FILE"
echo "VERSION_NAME=$NEXT_NAME" >> "$VERSION_FILE"

echo -e "${GREEN}🚀 Auto-incremented to: ${BOLD}VersionCode: ${NEXT_CODE} | VersionName: ${NEXT_NAME}${RESET}"

# 2. Compile Web Assets
echo -e "${BLUE}[1/5] Compiling production web distribution (Vite)...${RESET}"
npm run build

# 3. Sync Capacitor Android
echo -e "${BLUE}[2/5] Syncing Capacitor Android...${RESET}"
if [ ! -d "android" ]; then
    npx cap add android
fi
npx cap sync android

# 4. Patch android/app/build.gradle with EXACT literal version numbers and signing config
echo -e "${BLUE}[3/5] Injecting version and signing configuration into Gradle...${RESET}"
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

    // Replace versionCode & versionName directly
    content = content.replace(/versionCode\s+[^\n]+/g, `versionCode ${code}`);
    content = content.replace(/versionName\s+[^\n]+/g, `versionName "${name}"`);

    // Ensure signingConfigs exists
    if (!content.includes("signingConfigs {")) {
        const signingBlock = `
    signingConfigs {
        release {
            storeFile file("${kPath}")
            storePassword "${kPass}"
            keyAlias "${kAlias}"
            keyPassword "${kKeyPass}"
        }
    }
`;
        content = content.replace(/defaultConfig\s*\{[\s\S]*?\n    \}/, match => match + signingBlock);
    } else {
        content = content.replace(/release\s*\{[\s\S]*?storeFile[\s\S]*?\}/, `release {
            storeFile file("${kPath}")
            storePassword "${kPass}"
            keyAlias "${kAlias}"
            keyPassword "${kKeyPass}"
        }`);
    }

    // Ensure buildTypes.release uses signingConfig
    if (content.includes("buildTypes {")) {
        if (!content.includes("signingConfig signingConfigs.release")) {
            content = content.replace(/buildTypes\s*\{\s*release\s*\{/, `buildTypes {\n        release {\n            signingConfig signingConfigs.release`);
        }
    }

    fs.writeFileSync(p, content, "utf8");
    ' "$APP_BUILD_GRADLE" "$NEXT_CODE" "$NEXT_NAME" "$KEYSTORE_PATH" "$KEYSTORE_PASS" "$KEY_ALIAS" "$KEY_PASS"
fi

# 5. Clean and Build Bundle
echo -e "${BLUE}[4/5] Running Gradle clean and compiling fresh bundle...${RESET}"
mkdir -p "$ROOT_DIR/release"
# Remove old bundle so there is zero chance of stale files
rm -f "$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
rm -f "$ROOT_DIR/android/app/build/outputs/bundle/release/app-release.aab"

cd "$ROOT_DIR/android"
chmod +x gradlew
./gradlew clean
./gradlew bundleRelease -PversionCode="${NEXT_CODE}" -PversionName="${NEXT_NAME}"
cd "$ROOT_DIR"

# 6. Locate, Sign, Copy & Verify
echo -e "${BLUE}[5/5] Signing and verifying bundle...${RESET}"
FRESH_AAB="$ROOT_DIR/android/app/build/outputs/bundle/release/app-release.aab"

if [ ! -f "$FRESH_AAB" ]; then
    echo -e "${CORAL}❌ Error: Gradle did not output $FRESH_AAB${RESET}"
    exit 1
fi

DEST_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
VERSIONED_AAB="$ROOT_DIR/release/SriVaishnavaPanchangam-v${NEXT_CODE}-release.aab"

# Sign with jarsigner
if [ -f "$KEYSTORE_PATH" ]; then
    jarsigner -verbose \
        -sigalg SHA256withRSA \
        -digestalg SHA-256 \
        -keystore "$KEYSTORE_PATH" \
        -storepass "$KEYSTORE_PASS" \
        -keypass "$KEY_PASS" \
        "$FRESH_AAB" "$KEY_ALIAS" > /dev/null 2>&1 || true
    jarsigner -verify "$FRESH_AAB"
fi

# Copy to release destination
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
echo -e "🔑 Signed With:      ${BOLD}$KEY_ALIAS (${KEYSTORE_PATH})${RESET}"
echo ""
echo -e "${YELLOW}Upload this file to Google Play Console:${RESET}"
echo "  👉 $DEST_AAB"
echo "========================================================================"
