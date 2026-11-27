#!/usr/bin/env bash
# ==============================================================================
# Portable Base Directory & Environment Resolver for Sri Vaishnava Panchangam
#
# Expected multi-machine directory layout:
#   <any-base-path>/GeminiPanch/
#     ├── DoNotDelete/
#     │   ├── panchkeyv3.jks (or *.jks / *.keystore)
#     │   ├── embedded.provisionprofile (optional, for Mac App Store builds)
#     │   └── buildoutput/
#     └── sri-vaishnava-panchangam/   (extracted from sri-vaishnava-panchangam.zip)
#         ├── build-*.sh
#         └── ...
#
# Can be invoked from either:
#   - <any-base-path>/GeminiPanch/  (e.g. ./sri-vaishnava-panchangam/build-all.sh)
#   - <any-base-path>/GeminiPanch/sri-vaishnava-panchangam/  (e.g. ./build-all.sh)
#   - Or with an explicit override: GEMINI_PANCH_DIR=/path/to/GeminiPanch
# ==============================================================================

# Preserve caller's original working directory (before any cd "$ROOT_DIR")
if [ -z "${ORIG_PWD:-}" ]; then
    ORIG_PWD="$(pwd)"
fi
export ORIG_PWD

# Project root directory (the extracted sri-vaishnava-panchangam directory)
if [ -z "${ROOT_DIR:-}" ]; then
    ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
fi
export ROOT_DIR

# Resolve a potentially relative path passed by the user against ORIG_PWD first,
# then against ROOT_DIR, returning an absolute path when possible.
resolve_user_path() {
    local input_path="$1"
    if [ -z "$input_path" ]; then
        echo ""
        return 0
    fi

    # Already absolute
    if [[ "$input_path" = /* ]]; then
        echo "$input_path"
        return 0
    fi

    # Expand leading ~/
    if [[ "$input_path" == "~/"* ]]; then
        echo "$HOME/${input_path#\~/}"
        return 0
    fi

    # Check relative to caller's original directory first
    if [ -e "$ORIG_PWD/$input_path" ]; then
        local dir_part base_part
        dir_part="$(dirname "$ORIG_PWD/$input_path")"
        base_part="$(basename "$ORIG_PWD/$input_path")"
        echo "$(cd "$dir_part" && pwd)/$base_part"
        return 0
    fi

    # Check relative to project ROOT_DIR
    if [ -e "$ROOT_DIR/$input_path" ]; then
        local dir_part base_part
        dir_part="$(dirname "$ROOT_DIR/$input_path")"
        base_part="$(basename "$ROOT_DIR/$input_path")"
        echo "$(cd "$dir_part" && pwd)/$base_part"
        return 0
    fi

    # Non-existent target (e.g. --out-dir to be created): anchor to ORIG_PWD
    echo "$ORIG_PWD/$input_path"
}

# Resolve GeminiPanch base directory portably across machines
_resolve_gemini_panch_dir() {
    # 1. Explicit environment override
    if [ -n "${GEMINI_PANCH_DIR:-}" ]; then
        if [ -d "$GEMINI_PANCH_DIR" ]; then
            (cd "$GEMINI_PANCH_DIR" && pwd)
        else
            echo "$GEMINI_PANCH_DIR"
        fi
        return 0
    fi

    # 2. Walk upward from ROOT_DIR looking for a directory named "GeminiPanch"
    local cur="$ROOT_DIR"
    while [ -n "$cur" ] && [ "$cur" != "/" ]; do
        local base
        base="$(basename "$cur")"
        if [ "$base" = "GeminiPanch" ] || [ "$(echo "$base" | tr '[:upper:]' '[:lower:]')" = "geminipanch" ]; then
            echo "$cur"
            return 0
        fi
        local parent
        parent="$(dirname "$cur")"
        if [ "$parent" = "$cur" ]; then
            break
        fi
        cur="$parent"
    done

    # 3. Check if parent of ROOT_DIR contains DoNotDelete/ (e.g. renamed base folder)
    local root_parent
    root_parent="$(dirname "$ROOT_DIR")"
    if [ -d "$root_parent/DoNotDelete" ]; then
        echo "$root_parent"
        return 0
    fi

    # 4. Check if ROOT_DIR itself contains DoNotDelete/
    if [ -d "$ROOT_DIR/DoNotDelete" ]; then
        echo "$ROOT_DIR"
        return 0
    fi

    # 5. Check caller's working directory (e.g. invoked from GeminiPanch)
    if [ -d "$ORIG_PWD/DoNotDelete" ] || [ "$(basename "$ORIG_PWD")" = "GeminiPanch" ]; then
        echo "$ORIG_PWD"
        return 0
    fi

    # 6. Check common portable locations under $HOME
    local candidate
    for candidate in \
        "$HOME/GeminiPanch" \
        "$HOME/repos/GeminiPanch" \
        "$HOME/Documents/GeminiPanch" \
        "$HOME/Desktop/GeminiPanch" \
        "$HOME/Development/GeminiPanch" \
        "$HOME/Projects/GeminiPanch"; do
        if [ -d "$candidate" ]; then
            (cd "$candidate" && pwd)
            return 0
        fi
    done

    # 7. Default fallback: parent of sri-vaishnava-panchangam, or ROOT_DIR itself
    if [ "$(basename "$ROOT_DIR")" = "sri-vaishnava-panchangam" ]; then
        echo "$root_parent"
    else
        echo "$ROOT_DIR"
    fi
}

GEMINI_PANCH_DIR="$(_resolve_gemini_panch_dir)"
DO_NOT_DELETE_DIR="${DO_NOT_DELETE_DIR:-$GEMINI_PANCH_DIR/DoNotDelete}"
BUILD_OUTPUT_DIR="${BUILD_OUTPUT_DIR:-$DO_NOT_DELETE_DIR/buildoutput}"
KEYSTORE_BASE="$DO_NOT_DELETE_DIR"

export GEMINI_PANCH_DIR
export DO_NOT_DELETE_DIR
export BUILD_OUTPUT_DIR
export KEYSTORE_BASE

# Resolve primary Android release keystore inside $DO_NOT_DELETE_DIR
resolve_android_keystore() {
    local ks
    for ks in \
        "$DO_NOT_DELETE_DIR/panchkeyv3.jks" \
        "$DO_NOT_DELETE_DIR/panchangamkey.jks" \
        "$DO_NOT_DELETE_DIR/pachangamkey.jks"; do
        if [ -f "$ks" ]; then
            echo "$ks"
            return 0
        fi
    done

    # Fallback: first .jks or .keystore file in DoNotDelete
    if [ -d "$DO_NOT_DELETE_DIR" ]; then
        local first_ks
        first_ks=$(find "$DO_NOT_DELETE_DIR" -maxdepth 1 \( -name "*.jks" -o -name "*.keystore" \) 2>/dev/null | head -n 1 || true)
        if [ -n "$first_ks" ] && [ -f "$first_ks" ]; then
            echo "$first_ks"
            return 0
        fi
    fi

    # Default expected path (for clear diagnostics if missing)
    echo "$DO_NOT_DELETE_DIR/panchkeyv3.jks"
}

# Print resolved directories for build transparency
print_resolved_dirs() {
    echo -e "📂 Base Directory (GeminiPanch): ${BOLD:-}$GEMINI_PANCH_DIR${RESET:-}"
    echo -e "📦 Project Directory:            ${BOLD:-}$ROOT_DIR${RESET:-}"
    echo -e "🔐 Assets / Keystore Directory:  ${BOLD:-}$DO_NOT_DELETE_DIR${RESET:-}"
    echo -e "📁 Build Output Directory:       ${BOLD:-}$BUILD_OUTPUT_DIR${RESET:-}"
    echo ""
}

# Portable npm install helper (falls back to --legacy-peer-deps on newer npm versions)
npm_install_portable() {
    if ! npm install "$@"; then
        echo -e "${YELLOW:-}⚠️  Retrying npm install with --legacy-peer-deps...${RESET:-}"
        npm install --legacy-peer-deps "$@"
    fi
}

# Ensure node_modules & vite are installed before running builds
ensure_npm_dependencies() {
    if ! command -v node &> /dev/null; then
        echo -e "${CORAL:-}❌ Node.js (v18+) is required but not found in PATH.${RESET:-}"
        exit 1
    fi
    if ! command -v npm &> /dev/null; then
        echo -e "${CORAL:-}❌ npm is required but not found in PATH.${RESET:-}"
        exit 1
    fi
    if [ ! -d "$ROOT_DIR/node_modules" ] || ! npx --no-install vite --version &>/dev/null; then
        echo -e "${YELLOW:-}📦 node_modules / vite not found. Installing project dependencies...${RESET:-}"
        (cd "$ROOT_DIR" && npm_install_portable)
    fi
}

# Ensure Electron + electron-builder are installed for macOS packaging
ensure_electron_dependencies() {
    local want_asar="${1:-false}"
    if [ ! -d "$ROOT_DIR/node_modules/electron" ] || [ ! -d "$ROOT_DIR/node_modules/electron-builder" ]; then
        echo -e "${YELLOW:-}📦 Installing electron & electron-builder for macOS packaging...${RESET:-}"
        if [ "$want_asar" = "true" ]; then
            (cd "$ROOT_DIR" && npm_install_portable --save-dev electron@34.2.0 electron-builder@25.1.8 @electron/asar)
        else
            (cd "$ROOT_DIR" && npm_install_portable --save-dev electron@34.2.0 electron-builder@25.1.8)
        fi
    fi
}

# Ensure Capacitor native platform package (@capacitor/android or @capacitor/ios)
# is installed and aligned with @capacitor/core major version.
_ensure_capacitor_platform() {
    local platform="$1"
    local pkg="@capacitor/${platform}"
    if [ ! -d "$ROOT_DIR/node_modules/$pkg" ]; then
        local cap_major
        cap_major=$(node -e '
            try {
                const v = require(process.argv[1]).version || "";
                const m = v.match(/^(\d+)\./);
                if (m) console.log(m[1]);
            } catch (e) {}
        ' "$ROOT_DIR/node_modules/@capacitor/core/package.json" 2>/dev/null || true)
        if [ -n "$cap_major" ]; then
            echo -e "${YELLOW:-}📦 Installing ${pkg}@${cap_major} to match @capacitor/core v${cap_major}...${RESET:-}"
            (cd "$ROOT_DIR" && npm_install_portable "${pkg}@${cap_major}")
        else
            echo -e "${YELLOW:-}📦 Installing ${pkg}...${RESET:-}"
            (cd "$ROOT_DIR" && npm_install_portable "$pkg")
        fi
    fi
}

ensure_capacitor_android() {
    _ensure_capacitor_platform "android"
}

ensure_capacitor_ios() {
    _ensure_capacitor_platform "ios"
}

# Portable Java (JDK 21+ for Capacitor 8 Android builds) detection & keytool check
# Note: On macOS, /usr/bin/java and /usr/bin/keytool exist as stub wrappers that
# pass `command -v` but fail at runtime if no JDK is installed/linked. Always
# verify by actually invoking `java -version` and checking the major version.
_java_major_version() {
    local java_bin="$1"
    local ver_line major
    ver_line=$("$java_bin" -version 2>&1 | head -n 1 || true)
    major=$(echo "$ver_line" | sed -nE 's/.*version "([0-9]+)(\.[0-9]+)?.*".*/\1/p')
    if [ "$major" = "1" ]; then
        major=$(echo "$ver_line" | sed -nE 's/.*version "1\.([0-9]+).*".*/\1/p')
    fi
    echo "${major:-0}"
}

_is_working_jdk_home() {
    local home="$1"
    local min_major="${2:-21}"
    if [ -z "$home" ] || [ ! -x "$home/bin/java" ] || [ ! -x "$home/bin/keytool" ]; then
        return 1
    fi
    local major
    major=$(_java_major_version "$home/bin/java")
    [ -n "$major" ] && [ "$major" -ge "$min_major" ] 2>/dev/null
}

ensure_java_env() {
    local min_major="${1:-21}"

    # 1. If JAVA_HOME is set and meets minimum JDK version, put it first on PATH
    if _is_working_jdk_home "${JAVA_HOME:-}" "$min_major"; then
        export PATH="$JAVA_HOME/bin:$PATH"
        return 0
    fi

    # 2. Check whether current PATH already has a working java + keytool >= min_major
    if command -v java >/dev/null 2>&1 && command -v keytool >/dev/null 2>&1 && \
       keytool -help >/dev/null 2>&1; then
        local path_major
        path_major=$(_java_major_version "java")
        if [ -n "$path_major" ] && [ "$path_major" -ge "$min_major" ] 2>/dev/null; then
            if [ -z "${JAVA_HOME:-}" ] && [ -x "/usr/libexec/java_home" ]; then
                local mac_jh
                mac_jh=$(/usr/libexec/java_home -v "${min_major}+" 2>/dev/null || /usr/libexec/java_home 2>/dev/null || true)
                if _is_working_jdk_home "$mac_jh" "$min_major"; then
                    export JAVA_HOME="$mac_jh"
                fi
            fi
            return 0
        fi
    fi

    # 3. Auto-discover a working JDK >= min_major (Homebrew openjdk@21, Android Studio JBR, /Library/Java, Linux)
    local jdk_home=""
    if [ -x "/usr/libexec/java_home" ]; then
        local mac_jh
        for ver in "${min_major}+" 21 23 22 ""; do
            if [ -n "$ver" ]; then
                mac_jh=$(/usr/libexec/java_home -v "$ver" 2>/dev/null || true)
            else
                mac_jh=$(/usr/libexec/java_home 2>/dev/null || true)
            fi
            if _is_working_jdk_home "$mac_jh" "$min_major"; then
                jdk_home="$mac_jh"
                break
            fi
        done
    fi

    if [ -z "$jdk_home" ]; then
        local candidate
        for candidate in \
            "/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home" \
            "/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home" \
            "/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
            "$HOME/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
            "/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home" \
            "/usr/local/opt/openjdk/libexec/openjdk.jdk/Contents/Home" \
            /Library/Java/JavaVirtualMachines/*/Contents/Home \
            /usr/lib/jvm/java-21-openjdk* \
            /usr/lib/jvm/default-java \
            "/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home" \
            "/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home" \
            /usr/lib/jvm/java-17-openjdk*; do
            if _is_working_jdk_home "$candidate" "$min_major"; then
                jdk_home="$candidate"
                break
            fi
        done
    fi

    if [ -n "$jdk_home" ]; then
        export JAVA_HOME="$jdk_home"
        export PATH="$JAVA_HOME/bin:$PATH"
        echo -e "${GREEN:-}✓ Auto-detected working JDK $(_java_major_version "$JAVA_HOME/bin/java"):${RESET:-} ${BOLD:-}$JAVA_HOME${RESET:-}"
        return 0
    fi

    local detected_ver=""
    if command -v java >/dev/null 2>&1; then
        detected_ver=$(_java_major_version "java")
    fi

    echo -e "${CORAL:-}❌ Java JDK ${min_major}+ is required to compile Capacitor 8 Android packages.${RESET:-}"
    if [ -n "$detected_ver" ] && [ "$detected_ver" -gt 0 ] 2>/dev/null; then
        echo "   Detected Java version: JDK ${detected_ver} (too old — Gradle requires JDK ${min_major}+)."
    else
        echo "   (Note: macOS includes a stub /usr/bin/java & /usr/bin/keytool that fails until a JDK is installed.)"
    fi
    echo ""
    echo "To install JDK 21 via Homebrew on macOS, run:"
    echo "  brew install openjdk@21"
    echo "  sudo ln -sfn /opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-21.jdk"
    echo "  export JAVA_HOME=\"/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home\""
    echo "  export PATH=\"\$JAVA_HOME/bin:\$PATH\""
    exit 1
}

# Portable Android SDK detection (macOS & Linux)
ensure_android_sdk() {
    if [ -z "${ANDROID_HOME:-}" ] && [ -n "${ANDROID_SDK_ROOT:-}" ]; then
        export ANDROID_HOME="$ANDROID_SDK_ROOT"
    fi

    if [ -z "${ANDROID_HOME:-}" ] || [ ! -d "${ANDROID_HOME:-}" ]; then
        local sdk_candidate
        for sdk_candidate in \
            "$HOME/Library/Android/sdk" \
            "$HOME/Android/Sdk" \
            "/opt/homebrew/share/android-commandlinetools" \
            "/usr/local/share/android-commandlinetools" \
            "/Library/Android/sdk"; do
            if [ -d "$sdk_candidate" ]; then
                export ANDROID_HOME="$sdk_candidate"
                export ANDROID_SDK_ROOT="$sdk_candidate"
                break
            fi
        done
    fi

    if [ -n "${ANDROID_HOME:-}" ] && [ -d "$ANDROID_HOME" ]; then
        export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"
        export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
        echo -e "${GREEN:-}✓ Auto-detected Android SDK:${RESET:-} ${BOLD:-}$ANDROID_HOME${RESET:-}"
        return 0
    fi

    echo -e "${CORAL:-}❌ Android SDK not found on this machine.${RESET:-}"
    echo "   Gradle requires an Android SDK at \$ANDROID_HOME (default on macOS: ~/Library/Android/sdk)."
    echo ""
    echo "Install it using either option:"
    echo "  Option A (Android Studio — Recommended):"
    echo "    1. Open Android Studio and complete the initial SDK setup wizard (installs to ~/Library/Android/sdk)."
    echo "    2. Re-run this build script."
    echo ""
    echo "  Option B (CLI-only via Homebrew on macOS):"
    echo "    brew install --cask android-commandlinetools"
    echo "    mkdir -p ~/Library/Android/sdk"
    echo "    yes | sdkmanager --sdk_root=~/Library/Android/sdk --licenses"
    echo "    sdkmanager --sdk_root=~/Library/Android/sdk \"platform-tools\" \"platforms;android-36\" \"build-tools;36.0.0\""
    echo ""
    echo "  (Or if you only want macOS builds right now, run: ./build-all.sh --only-mac)"
    exit 1
}

# Write android/local.properties with sdk.dir so Gradle always resolves ANDROID_HOME
write_android_local_properties() {
    if [ -n "${ANDROID_HOME:-}" ] && [ -d "$ROOT_DIR/android" ]; then
        printf "sdk.dir=%s\n" "$ANDROID_HOME" > "$ROOT_DIR/android/local.properties"
    fi
}
