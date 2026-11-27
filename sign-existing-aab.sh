#!/usr/bin/env bash
# ==============================================================================
# Quick Signer for existing Android App Bundle (.aab)
#
# Strips any default/debug signatures and signs directly with the release
# keystore located in <GeminiPanch>/DoNotDelete/
# ==============================================================================
set -e

BOLD="\033[1m"
GREEN="\033[38;2;46;139;87m"
CORAL="\033[38;2;217;119;87m"
BLUE="\033[38;2;70;130;180m"
YELLOW="\033[38;2;218;165;32m"
RESET="\033[0m"

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"

CUSTOM_KEYSTORE=""
RAW_AAB_TARGET=""

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --keystore)
            CUSTOM_KEYSTORE="$2"
            shift 2
            ;;
        --help|-h)
            echo "Usage: ./sign-existing-aab.sh [--keystore <path>] [path/to/your.aab]"
            echo ""
            echo "Options:"
            echo "  --keystore <path>   Override release keystore path (default: <GeminiPanch>/DoNotDelete/panchkeyv3.jks)"
            echo "  --help, -h          Display this help message"
            exit 0
            ;;
        -*)
            echo "Unknown option: $1"
            echo "Run ./sign-existing-aab.sh --help for usage."
            exit 1
            ;;
        *)
            if [ -z "$RAW_AAB_TARGET" ]; then
                RAW_AAB_TARGET="$1"
            fi
            shift
            ;;
    esac
done

print_resolved_dirs
ensure_java_env 17

if [ -n "$CUSTOM_KEYSTORE" ]; then
    KEYSTORE_PATH="$(resolve_user_path "$CUSTOM_KEYSTORE")"
else
    KEYSTORE_PATH="$(resolve_android_keystore)"
fi

KEYSTORE_PASS="nimqu3-nygvur-seXgot"
KEY_ALIAS="key0"
KEY_PASS="nimqu3-nygvur-seXgot"
EXPECTED_SHA1="57:19:A1:5A:77:DF:17:7B:BB:5C:F9:B3:65:30:F8:13:70:63:40:B7"

if [ -n "$RAW_AAB_TARGET" ]; then
    AAB_TARGET="$(resolve_user_path "$RAW_AAB_TARGET")"
elif [ -f "$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab" ]; then
    AAB_TARGET="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
elif [ -f "$BUILD_OUTPUT_DIR/SriVaishnavaPanchangam-release.aab" ]; then
    AAB_TARGET="$BUILD_OUTPUT_DIR/SriVaishnavaPanchangam-release.aab"
else
    AAB_TARGET="$ROOT_DIR/release/SriVaishnavaPanchangam-release.aab"
fi

if [ ! -f "$AAB_TARGET" ]; then
    echo -e "${CORAL}❌ Error: AAB file not found at: \"$AAB_TARGET\"${RESET}"
    echo "Usage: ./sign-existing-aab.sh [--keystore <path>] [path/to/your.aab]"
    exit 1
fi

if [ ! -f "$KEYSTORE_PATH" ]; then
    echo -e "${CORAL}❌ Error: Keystore not found at: \"$KEYSTORE_PATH\"${RESET}"
    echo "   Expected keystore in: $DO_NOT_DELETE_DIR"
    exit 1
fi

echo -e "${BLUE}1. Stripping any previous or debug signatures from \"$AAB_TARGET\"...${RESET}"
if command -v zip &> /dev/null; then
    zip -d "$AAB_TARGET" "META-INF/*.RSA" "META-INF/*.DSA" "META-INF/*.EC" "META-INF/*.SF" "META-INF/*.MF" 2>/dev/null || true
fi

echo -e "${BLUE}2. Signing with $(basename "$KEYSTORE_PATH") (alias: $KEY_ALIAS)...${RESET}"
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
BUNDLE_SHA1_CLEAN=$(echo "$BUNDLE_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')
EXPECTED_SHA1_CLEAN=$(echo "$EXPECTED_SHA1" | tr '[:lower:]' '[:upper:]' | tr -d '[:space:]')

echo ""
echo -e "${GREEN}${BOLD}========================================================================"
echo "    🎉 AAB SUCCESSFULLY SIGNED!"
echo "========================================================================"
echo -e "${RESET}"
echo -e "📦 Target:           ${BOLD}$AAB_TARGET${RESET}"
echo -e "🔑 Keystore:         ${BOLD}$KEYSTORE_PATH${RESET}"
echo -e "🛡️  Certificate SHA1: ${BOLD}$BUNDLE_SHA1_CLEAN${RESET}"

if [ "$BUNDLE_SHA1_CLEAN" == "$EXPECTED_SHA1_CLEAN" ]; then
    echo -e "${GREEN}${BOLD}✓ 100% MATCH: Fingerprint matches Google Play expected key:${RESET}"
    echo -e "   ${GREEN}$EXPECTED_SHA1_CLEAN${RESET}"
else
    echo -e "${CORAL}⚠ Fingerprint ($BUNDLE_SHA1_CLEAN) does not match expected ($EXPECTED_SHA1_CLEAN)${RESET}"
fi
echo "========================================================================"
