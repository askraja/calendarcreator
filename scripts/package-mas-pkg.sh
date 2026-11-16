#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Apple productbuild MAS PKG Packager
#
# Takes a signed sandboxed macOS .app bundle and packages it into a verified
# Mac App Store (.pkg) installer using Apple's official 'productbuild' CLI.
# ==============================================================================

set -e

APP_PATH="$1"
OUTPUT_PKG="$2"
INSTALLER_CERT="${3:-3rd Party Mac Developer Installer: Raja Krishnasamy (27SZ369KTP)}"

if [ -z "$APP_PATH" ] || [ ! -d "$APP_PATH" ]; then
    echo "❌ Error: App bundle not found at '$APP_PATH'"
    exit 1
fi

mkdir -p "$(dirname "$OUTPUT_PKG")"
rm -f "$OUTPUT_PKG" 2>/dev/null || true

echo "📦 Creating Mac App Store Product Archive (.pkg)..."
echo "   Source App: $APP_PATH"
echo "   Target PKG: $OUTPUT_PKG"

# Try signing with specified installer cert, known SHA, or discover any installer identity in Keychain
SIGNED=false
if [ -n "$INSTALLER_CERT" ]; then
    echo "   Attempting signing with: $INSTALLER_CERT"
    if productbuild --component "$APP_PATH" /Applications --sign "$INSTALLER_CERT" "$OUTPUT_PKG" 2>/dev/null; then
        echo "✓ Successfully created and signed .pkg with $INSTALLER_CERT"
        SIGNED=true
    fi
fi

# Try known installer certificate SHA
if [ "$SIGNED" = false ]; then
    KNOWN_SHA="04D4604B8C7A621707C9656E32DA773C6483A4FD"
    if productbuild --component "$APP_PATH" /Applications --sign "$KNOWN_SHA" "$OUTPUT_PKG" 2>/dev/null; then
        echo "✓ Successfully created and signed .pkg with installer SHA ($KNOWN_SHA)"
        SIGNED=true
    fi
fi

# If not signed, search keychain for any valid installer identity
if [ "$SIGNED" = false ] && command -v security &>/dev/null; then
    KEYCHAIN_INSTALLER_CERT=$(security find-identity -v | grep -i "Installer" | head -n 1 | sed -E 's/.*"([^"]+)".*/\1/' || true)
    if [ -n "$KEYCHAIN_INSTALLER_CERT" ]; then
        echo "   Found Keychain Installer Certificate: $KEYCHAIN_INSTALLER_CERT"
        if productbuild --component "$APP_PATH" /Applications --sign "$KEYCHAIN_INSTALLER_CERT" "$OUTPUT_PKG" 2>/dev/null; then
            echo "✓ Successfully created and signed .pkg with $KEYCHAIN_INSTALLER_CERT"
            SIGNED=true
        fi
    fi
fi

# Fallback to standard product archive if no installer certificate is available
if [ "$SIGNED" = false ]; then
    echo "ℹ️  Building clean product archive (.pkg) with productbuild..."
    productbuild --component "$APP_PATH" /Applications "$OUTPUT_PKG"
    echo "✓ Created .pkg product archive: $OUTPUT_PKG"
fi

if [ -f "$OUTPUT_PKG" ]; then
    echo ""
    echo "🔍 Package Signature Verification (pkgutil --check-signature):"
    pkgutil --check-signature "$OUTPUT_PKG" || true
    echo ""
fi
