#!/usr/bin/env bash
set -e

# ==============================================================================
# Sri Vaishnava Panchangam — macOS Iconset Generator
# Converts public/ThirumanKappu.png or build/icon.png to high-resolution Apple ICNS
# using macOS native sips & iconutil and syncs across all lookup paths.
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
BUILD_DIR="$ROOT_DIR/build"
ICONSET_DIR="$BUILD_DIR/icon.iconset"

mkdir -p "$BUILD_DIR" "$BUILD_DIR/build" "$ROOT_DIR/resources/mac"

if [ -f "$BUILD_DIR/icon.icns" ] && ! command -v iconutil &> /dev/null; then
    echo "✓ Existing build/icon.icns found."
    exit 0
fi

echo "🎨 Generating macOS application icon (.icns)..."

# Ensure build/icon.png exists from master icon source
if [ ! -s "$BUILD_DIR/icon.png" ]; then
    for cand in "$ROOT_DIR/public/ThirumanKappu.png" "$ROOT_DIR/assets/icon-only.png" "$ROOT_DIR/public/assets/icon-512.png"; do
        if [ -s "$cand" ]; then
            if command -v sips &> /dev/null; then
                sips -s format png -z 1024 1024 "$cand" --out "$BUILD_DIR/icon.png" > /dev/null
            else
                cp -f "$cand" "$BUILD_DIR/icon.png"
            fi
            break
        fi
    done
fi

# Fallback to SVG rendering if still missing
if [ ! -s "$BUILD_DIR/icon.png" ]; then
    SVG_SRC="$BUILD_DIR/icon.svg"
    [ ! -f "$SVG_SRC" ] && SVG_SRC="$ROOT_DIR/public/assets/icon.svg"
    if command -v qlmanage &> /dev/null && [ -f "$SVG_SRC" ]; then
        qlmanage -t -s 1024 -o "$BUILD_DIR" "$SVG_SRC" 2>/dev/null || true
        [ -f "$BUILD_DIR/icon.svg.png" ] && mv "$BUILD_DIR/icon.svg.png" "$BUILD_DIR/icon.png"
    elif command -v rsvg-convert &> /dev/null && [ -f "$SVG_SRC" ]; then
        rsvg-convert -w 1024 -h 1024 "$SVG_SRC" -o "$BUILD_DIR/icon.png"
    fi
fi

# Build Apple ICNS using native macOS sips and iconutil
if command -v sips &> /dev/null && command -v iconutil &> /dev/null && [ -s "$BUILD_DIR/icon.png" ]; then
    rm -rf "$ICONSET_DIR"
    mkdir -p "$ICONSET_DIR"

    sips -s format png -z 16 16     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_16x16.png" > /dev/null
    sips -s format png -z 32 32     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_16x16@2x.png" > /dev/null
    sips -s format png -z 32 32     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_32x32.png" > /dev/null
    sips -s format png -z 64 64     "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_32x32@2x.png" > /dev/null
    sips -s format png -z 128 128   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_128x128.png" > /dev/null
    sips -s format png -z 256 256   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_128x128@2x.png" > /dev/null
    sips -s format png -z 256 256   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_256x256.png" > /dev/null
    sips -s format png -z 512 512   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_256x256@2x.png" > /dev/null
    sips -s format png -z 512 512   "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_512x512.png" > /dev/null
    sips -s format png -z 1024 1024 "$BUILD_DIR/icon.png" --out "$ICONSET_DIR/icon_512x512@2x.png" > /dev/null

    iconutil -c icns "$ICONSET_DIR" -o "$BUILD_DIR/icon.icns"
    rm -rf "$ICONSET_DIR"

    cp -f "$BUILD_DIR/icon.png"  "$ROOT_DIR/resources/mac/icon.png"
    cp -f "$BUILD_DIR/icon.icns" "$ROOT_DIR/icon.icns"
    cp -f "$BUILD_DIR/icon.icns" "$BUILD_DIR/build/icon.icns"
    cp -f "$BUILD_DIR/icon.icns" "$ROOT_DIR/resources/mac/icon.icns"
    echo "✓ Created & synced $BUILD_DIR/icon.icns"
else
    echo "ℹ️  Note: Running Node icon generator fallback..."
    node "$SCRIPT_DIR/ensure-icons.cjs" || true
fi
