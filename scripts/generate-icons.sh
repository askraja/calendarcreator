#!/usr/bin/env bash
set -e

# ==============================================================================
# Sri Vaishnava Panchangam — macOS Iconset Generator
# Converts build/icon.svg to high-resolution Apple ICNS file using sips & iconutil
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="$ROOT_DIR/build"
ICONSET_DIR="$BUILD_DIR/icon.iconset"

mkdir -p "$BUILD_DIR"

if [ -f "$BUILD_DIR/icon.icns" ] && ! command -v iconutil &> /dev/null; then
    echo "✓ Existing build/icon.icns found."
    exit 0
fi

echo "🎨 Generating macOS application icon (.icns)..."

# Check if qlmanage or sips is available on macOS
if command -v qlmanage &> /dev/null && [ -f "$BUILD_DIR/icon.svg" ]; then
    qlmanage -t -s 1024 -o "$BUILD_DIR" "$BUILD_DIR/icon.svg" 2>/dev/null || true
    if [ -f "$BUILD_DIR/icon.svg.png" ]; then
        mv "$BUILD_DIR/icon.svg.png" "$BUILD_DIR/icon.png"
    fi
fi

# Fallback: if icon.png doesn't exist, create a basic canvas png or copy
if [ ! -f "$BUILD_DIR/icon.png" ]; then
    # Try svgexport, rsvg-convert or inkscape if present
    if command -v rsvg-convert &> /dev/null; then
        rsvg-convert -w 1024 -h 1024 "$BUILD_DIR/icon.svg" -o "$BUILD_DIR/icon.png"
    fi
fi

# If sips and iconutil are present (standard on macOS)
if command -v sips &> /dev/null && command -v iconutil &> /dev/null && [ -f "$BUILD_DIR/icon.png" ]; then
    rm -rf "$ICONSET_DIR"
    mkdir -p "$ICONSET_DIR"

    sips -z 16 16     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_16x16.png" > /dev/null
    sips -z 32 32     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_16x16@2x.png" > /dev/null
    sips -z 32 32     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_32x32.png" > /dev/null
    sips -z 64 64     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_32x32@2x.png" > /dev/null
    sips -z 128 128   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_128x128.png" > /dev/null
    sips -z 256 256   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_128x128@2x.png" > /dev/null
    sips -z 256 256   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_256x256.png" > /dev/null
    sips -z 512 512   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_256x256@2x.png" > /dev/null
    sips -z 512 512   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_512x512.png" > /dev/null
    sips -z 1024 1024 "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_512x512@2x.png" > /dev/null

    iconutil -c icns "$ICONSET_DIR" -o "$BUILD_DIR/icon.icns"
    rm -rf "$ICONSET_DIR"
    echo "✓ Created $BUILD_DIR/icon.icns"
else
    echo "ℹ️  Note: build/icon.svg is ready. When built on macOS with sips/iconutil, full .icns will be compiled automatically."
fi
