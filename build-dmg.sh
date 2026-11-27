#!/usr/bin/env bash

# ==============================================================================
# Sri Vaishnava Panchangam — Complete macOS .dmg Desktop Builder
#
# Usage:
#   ./build-dmg.sh                  # Builds DMG (with auto-fallback on disk lock)
#   ./build-dmg.sh --native         # Fast native Apple hdiutil DMG (bypasses dmgbuild)
#   ./build-dmg.sh --no-asar        # Prevents ASAR archive corruption errors (default)
#   ./build-dmg.sh --with-asar      # Builds with standard Electron ASAR archive
#   ./build-dmg.sh --export-asar    # Exports & verifies standalone app.asar file
#   ./build-dmg.sh --universal      # Builds Universal 2 DMG (Apple Silicon + Intel)
#   ./build-dmg.sh --arch arm64     # Explicit Apple Silicon (M1/M2/M3/M4)
#   ./build-dmg.sh --arch x64       # Explicit Intel Mac
#   ./build-dmg.sh --clean          # Clean previous builds and rebuild
# ==============================================================================

set -e

# ANSI Color codes
BOLD="\033[1m"
CORAL="\033[38;2;217;119;87m"
GREEN="\033[38;2;46;139;87m"
YELLOW="\033[38;2;218;165;32m"
BLUE="\033[38;2;70;130;180m"
RESET="\033[0m"

echo -e "${CORAL}${BOLD}"
echo "========================================================================"
echo "    🕉️  Sri Vaishnava Panchangam — macOS .dmg Build Pipeline"
echo "        App Version: 2.1.14 (Bundle: 2.0.0) | Swiss Ephemeris Engine"
echo "========================================================================"
echo -e "${RESET}"

# Parse command line flags
TARGET_ARCH=""
SKIP_BACKEND=false
CLEAN_BUILD=false
ASAR_MODE="false"  # Default to false to avoid macOS ASAR integrity & corruption errors
EXPORT_ASAR=false
FORCE_NATIVE_DMG=false

while [[ "$#" -gt 0 ]]; do
    case $1 in
        --universal) TARGET_ARCH="universal"; shift ;;
        --arch) TARGET_ARCH="$2"; shift 2 ;;
        --native|--native-dmg) FORCE_NATIVE_DMG=true; shift ;;
        --no-asar) ASAR_MODE="false"; shift ;;
        --with-asar) ASAR_MODE="true"; shift ;;
        --export-asar) EXPORT_ASAR=true; shift ;;
        --skip-backend) SKIP_BACKEND=true; shift ;;
        --clean) CLEAN_BUILD=true; shift ;;
        --help|-h)
            echo "Options:"
            echo "  --native          Use native Apple hdiutil (immune to 'Resource busy' errors)"
            echo "  --no-asar         Prevent ASAR corruption (unzips directly to app bundle)"
            echo "  --with-asar       Enable standard Electron ASAR archiving"
            echo "  --export-asar     Export standalone release/app.asar and unpack test"
            echo "  --universal       Build Universal binary (Apple Silicon + Intel)"
            echo "  --arch <type>     Target architecture: 'arm64', 'x64', or 'universal'"
            echo "  --skip-backend    Skip compiling the Python Swiss Ephemeris binary"
            echo "  --clean           Remove release/ and dist/ before starting"
            echo "  --help, -h        Display this help message"
            exit 0
            ;;
        *) echo "Unknown parameter passed: $1"; exit 1 ;;
    esac
done

ORIG_PWD="$(pwd)"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$ROOT_DIR/scripts/resolve-gemini-panch.sh"
cd "$ROOT_DIR"

print_resolved_dirs

# 1. Verify macOS Host Environment
echo -e "${BLUE}[1/6] Verifying host environment...${RESET}"
UNAME_S="$(uname -s)"
if [ "$UNAME_S" != "Darwin" ]; then
    echo -e "${YELLOW}⚠️  Warning: This script is designed for macOS (Darwin). Current OS: $UNAME_S.${RESET}"
    echo "To build a true macOS .dmg, this script should run directly in macOS Terminal on your laptop."
fi

NATIVE_ARCH="$(uname -m)"
if [ -z "$TARGET_ARCH" ]; then
    if [ "$NATIVE_ARCH" == "arm64" ]; then
        TARGET_ARCH="arm64"
    else
        TARGET_ARCH="x64"
    fi
fi
echo -e "✓ Native machine: ${BOLD}$NATIVE_ARCH${RESET} | Target build: ${BOLD}$TARGET_ARCH${RESET} | ASAR: ${BOLD}$ASAR_MODE${RESET}"

# 2. Check and Force-Unmount Any Stuck Volumes
echo -e "\n${BLUE}[2/6] Checking for stuck disk images and unmounting...${RESET}"
if command -v hdiutil &> /dev/null; then
    # Detach any stuck Panchangam volumes
    for vol in /Volumes/"Sri Vaishnava Panchangam"*; do
        if [ -e "$vol" ]; then
            echo "  Detaching stuck volume: $vol"
            hdiutil detach "$vol" -force 2>/dev/null || true
        fi
    done
    # Kill any hung background hdiutil processes
    killall hdiutil 2>/dev/null || true
    echo "✓ Cleaned mounted disk images and locks."
fi

# 3. Check Node.js and Package Manager
echo -e "\n${BLUE}[3/6] Checking Node.js and dependencies...${RESET}"
if ! command -v node &> /dev/null; then
    echo -e "${CORAL}❌ Node.js is required but not installed. Please install Node 18+ from https://nodejs.org${RESET}"
    exit 1
fi
echo -e "✓ Node.js version: $(node -v)"
echo -e "✓ npm version: $(npm -v)"

# Handle clean build flag or clean corrupted cache
if [ "$CLEAN_BUILD" = true ]; then
    echo "Cleaning previous release/ and dist/ build artifacts..."
    rm -rf release dist server/dist server/build
fi

# Ensure all dependencies and electron build tools are present
if [ ! -d "node_modules" ] || [ ! -d "node_modules/electron" ] || [ ! -d "node_modules/electron-builder" ]; then
    echo "Installing project dependencies and Electron packaging toolset..."
    ensure_npm_dependencies
    ensure_electron_dependencies "true"
else
    echo "✓ Node modules and packaging toolset present."
fi

# 4. Compile Icons (.icns)
echo -e "\n${BLUE}[4/6] Generating macOS application iconset...${RESET}"
node scripts/ensure-icons.cjs || true
if [ -f "scripts/generate-icons.sh" ]; then
    bash scripts/generate-icons.sh || true
fi

# 5. Build React Web Application (Vite)
echo -e "\n${BLUE}[5/6] Compiling Vite + React frontend...${RESET}"
npm run build

if [ ! -f "dist/index.html" ]; then
    echo -e "${CORAL}❌ Frontend compilation failed: dist/index.html not found.${RESET}"
    exit 1
fi
echo -e "✓ Frontend successfully compiled to ${BOLD}dist/${RESET}"

# If user requested to export ASAR file directly
if [ "$EXPORT_ASAR" = true ]; then
    echo -e "\n${BLUE}Exporting & Verifying ASAR Archive...${RESET}"
    node scripts/export-asar.cjs both
fi

# 6. Package Desktop Application (.app and .dmg)
echo -e "\n${BLUE}[6/6] Packaging macOS Desktop Application...${RESET}"

# Configure electron-builder flag based on target architecture
ARCH_FLAG=""
if [ "$TARGET_ARCH" == "universal" ]; then
    ARCH_FLAG="--universal"
elif [ "$TARGET_ARCH" == "arm64" ]; then
    ARCH_FLAG="--arm64"
elif [ "$TARGET_ARCH" == "x64" ]; then
    ARCH_FLAG="--x64"
fi

FINAL_DMG_PATH="release/Sri Vaishnava Panchangam-2.0.0-${TARGET_ARCH}.dmg"

build_native_apple_dmg() {
    local app_path="$1"
    local output_dmg="$2"

    echo -e "\n${BLUE}🍎 Creating DMG via Apple native hdiutil (Bypasses dmgbuild, immune to 'Resource busy')...${RESET}"
    local staging_dir="release/dmg-staging"
    rm -rf "$staging_dir"
    mkdir -p "$staging_dir"

    echo "Copying application bundle to DMG staging area..."
    cp -R "$app_path" "$staging_dir/"

    echo "Creating Applications folder symlink for drag-and-drop install..."
    ln -s /Applications "$staging_dir/Applications"

    echo "Compressing into read-only UDZO DMG: $output_dmg"
    rm -f "$output_dmg"
    hdiutil create -volname "Sri Vaishnava Panchangam" \
        -srcfolder "$staging_dir" \
        -ov -format UDZO \
        "$output_dmg"

    rm -rf "$staging_dir"
    echo -e "${GREEN}✓ Successfully created native macOS DMG installer!${RESET}"
}

if [ "$FORCE_NATIVE_DMG" = true ]; then
    echo "⚡ Native Apple DMG mode requested (--native)..."
    echo "Building .app bundle via electron-builder (target: dir)..."
    npx electron-builder --mac dir $ARCH_FLAG -c.asar=$ASAR_MODE

    APP_BUNDLE=$(find release -name "Sri Vaishnava Panchangam.app" -type d | head -n 1)
    if [ -z "$APP_BUNDLE" ]; then
        echo -e "${CORAL}❌ Error: Sri Vaishnava Panchangam.app bundle was not found in release/.${RESET}"
        exit 1
    fi
    build_native_apple_dmg "$APP_BUNDLE" "$FINAL_DMG_PATH"

else
    # Try standard electron-builder DMG first
    echo "Running electron-builder (target: dmg, asar=$ASAR_MODE)..."
    set +e
    BUILD_OUTPUT=$(npx electron-builder --mac dmg $ARCH_FLAG -c.asar=$ASAR_MODE 2>&1)
    BUILD_EXIT_CODE=$?
    set -e

    echo "$BUILD_OUTPUT"

    # Check if dmgbuild failed with the classic "Resource busy" or "couldn't unmount"
    if [ $BUILD_EXIT_CODE -ne 0 ]; then
        if echo "$BUILD_OUTPUT" | grep -iqE "Resource busy|couldn't unmount|dmgbuild"; then
            echo -e "\n${YELLOW}⚠️  Notice: electron-builder's dmgbuild encountered a volume unmount lock (Resource busy).${RESET}"
            echo -e "${YELLOW}macOS Spotlight or Finder held the temporary disk mount. Switching to Native Apple hdiutil...${RESET}"

            # Force detach any lingering disks
            if [ -f "scripts/unmount-disks.sh" ]; then
                bash scripts/unmount-disks.sh
            fi

            # Check if .app bundle exists, or build it directly
            APP_BUNDLE=$(find release -name "Sri Vaishnava Panchangam.app" -type d 2>/dev/null | head -n 1)
            if [ -z "$APP_BUNDLE" ]; then
                echo "Compiling .app directory bundle..."
                npx electron-builder --mac dir $ARCH_FLAG -c.asar=$ASAR_MODE
                APP_BUNDLE=$(find release -name "Sri Vaishnava Panchangam.app" -type d | head -n 1)
            fi

            if [ -n "$APP_BUNDLE" ]; then
                build_native_apple_dmg "$APP_BUNDLE" "$FINAL_DMG_PATH"
            else
                echo -e "${CORAL}❌ Could not locate or build Sri Vaishnava Panchangam.app bundle.${RESET}"
                exit 1
            fi
        else
            echo -e "${CORAL}❌ electron-builder failed with code $BUILD_EXIT_CODE${RESET}"
            exit $BUILD_EXIT_CODE
        fi
    fi
fi

# Summary of generated DMG
echo -e "\n${GREEN}${BOLD}========================================================================"
echo "🎉 Build Complete! macOS .dmg is ready on your laptop!"
echo "========================================================================${RESET}"

DMG_FILE=$(find release -name "*.dmg" -maxdepth 1 2>/dev/null | head -n 1)

if [ -n "$DMG_FILE" ] && [ -f "$DMG_FILE" ]; then
    DMG_SIZE=$(ls -lh "$DMG_FILE" | awk '{print $5}')
    mkdir -p "$BUILD_OUTPUT_DIR" 2>/dev/null || true
    cp -f "$DMG_FILE" "$BUILD_OUTPUT_DIR/" 2>/dev/null || true
    echo -e "📁 Output DMG: ${BOLD}$DMG_FILE${RESET} (${DMG_SIZE})"
    echo -e "📁 Also saved: ${BOLD}$BUILD_OUTPUT_DIR/$(basename "$DMG_FILE")${RESET}"
    echo ""
    echo -e "${BOLD}To Install and Run:${RESET}"
    echo "1. Double-click the .dmg file to mount it."
    echo "2. Drag 'Sri Vaishnava Panchangam' to your /Applications folder."
    echo "3. Launch from Applications or Spotlight (Cmd + Space)."
    echo ""
    echo -e "${YELLOW}macOS Gatekeeper Note (for unsigned local builds):${RESET}"
    echo "If macOS blocks opening on first launch, open Terminal and run:"
    echo -e "  ${BOLD}xattr -cr /Applications/\"Sri Vaishnava Panchangam.app\"${RESET}"
    echo "Or right-click the app in Applications and click 'Open'."

    # Reveal in Finder on macOS
    if [ "$UNAME_S" == "Darwin" ]; then
        echo -e "\nOpening output folder in macOS Finder..."
        open release/ || true
    fi
else
    echo -e "Build completed. Check the ${BOLD}release/${RESET} directory for your .app or .dmg."
fi
