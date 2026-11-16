#!/usr/bin/env bash
# ==============================================================================
# Quick Signer for existing Android App Bundle (.aab)
#
# Strips any default/debug signatures and signs directly with pachangamkey.jks
# ==============================================================================
set -e

BOLD="\033[1m"
GREEN="\033[38;2;46;139;87m"
CORAL="\033[38;2;217;119;87m"
BLUE="\033[38;2;70;130;180m"
RESET="\033[0m"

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
EXPECTED_SHA1="25:39:83:01:04:3C:83:16:7F:D0:54:2C:6C:37:D5:3D:BC:41:50:58"

AAB_TARGET="${1:-release/SriVaishnavaPanchangam-release.aab}"

if [ ! -f "$AAB_TARGET" ]; then
    echo -e "${CORAL}❌ Error: AAB file not found at: \"$AAB_TARGET\"${RESET}"
    echo "Usage: ./sign-existing-aab.sh [path/to/your.aab]"
    exit 1
fi

if [ ! -f "$KEYSTORE_PATH" ]; then
    echo -e "${CORAL}❌ Error: Keystore not found at: \"$KEYSTORE_PATH\"${RESET}"
    exit 1
fi

echo -e "${BLUE}1. Stripping any previous or debug signatures from \"$AAB_TARGET\"...${RESET}"
zip -d "$AAB_TARGET" "META-INF/*.RSA" "META-INF/*.DSA" "META-INF/*.EC" "META-INF/*.SF" "META-INF/*.MF" 2>/dev/null || true

echo -e "${BLUE}2. Signing with pachangamkey.jks (alias: $KEY_ALIAS)...${RESET}"
jarsigner -verbose \
    -sigalg SHA256withRSA \
    -digestalg SHA-256 \
    -keystore "$KEYSTORE_PATH" \
    -storepass "$KEYSTORE_PASS" \
    -keypass "$KEY_PASS" \
    "$AAB_TARGET" \
    "$KEY_ALIAS"

echo -e "${BLUE}3. Verifying signature...${RESET}"
jarsigner -verify "$AAB_TARGET"

BUNDLE_SHA1=$(keytool -printcert -jarfile "$AAB_TARGET" 2>/dev/null | grep -i "SHA1:" | head -n 1 | awk '{print $2}' || true)

echo ""
echo -e "${GREEN}${BOLD}========================================================================"
echo "    🎉 AAB SUCCESSFULLY SIGNED!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📦 Target:           ${BOLD}$AAB_TARGET${RESET}"
echo -e "🛡️  Certificate SHA1: ${BOLD}$BUNDLE_SHA1${RESET}"

if [ "$BUNDLE_SHA1" == "$EXPECTED_SHA1" ]; then
    echo -e "${GREEN}${BOLD}✓ 100% MATCH: Fingerprint matches Google Play expected key:${RESET}"
    echo -e "   ${GREEN}$EXPECTED_SHA1${RESET}"
else
    echo -e "${CORAL}⚠ Fingerprint ($BUNDLE_SHA1) does not match expected ($EXPECTED_SHA1)${RESET}"
fi
echo "========================================================================"
