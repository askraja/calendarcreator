# Sri Vaishnava Panchangam — macOS .dmg Build Guide

This document contains complete, step-by-step instructions and scripts to build the native **Sri Vaishnava Panchangam macOS `.dmg` application** directly on your Apple Silicon (M1/M2/M3/M4) or Intel laptop.

---

## 1. Quick Start (1-Command Build)

Open **Terminal** on your Mac, navigate to the project directory, and run:

```bash
chmod +x build-dmg.sh
./build-dmg.sh
```

That's it! The script will:
1. Detect your Mac's CPU architecture (Apple Silicon `arm64` or Intel `x64`).
2. Verify and install necessary build tools (`electron`, `electron-builder`).
3. Render the application icons (`icon.icns` with sacred Thirumann, Shanku & Chakra).
4. Compile the React + Vite frontend and (optional) Python Swiss Ephemeris backend.
5. Package the complete macOS `.dmg` installer into the `release/` folder.
6. Automatically open the output folder in macOS Finder.

---

## 2. Prerequisites on your Mac

Before running the build script, ensure you have:

1. **macOS**: 10.15 (Catalina) or newer (Big Sur, Monterey, Ventura, Sonoma, Sequoia supported).
2. **Node.js**: Version 18 or higher (Download from [nodejs.org](https://nodejs.org) or install via Homebrew `brew install node`).
3. **Xcode Command Line Tools** (if not already installed):
   ```bash
   xcode-select --install
   ```
4. *(Optional)* **Python 3**: For building the native Swiss Ephemeris PyInstaller backend (`brew install python`). If omitted, the app operates automatically with its built-in astronomical engine.

---

## 3. Targeted Build Commands

You can specify the exact architecture or options using flags:

| Target Mac Model | Terminal Command |
| :--- | :--- |
| **Current Machine (Auto-detected)** | `./build-dmg.sh` |
| **Apple Silicon (M1 / M2 / M3 / M4)** | `./build-dmg.sh --arch arm64` |
| **Intel Mac (x86_64)** | `./build-dmg.sh --arch x64` |
| **Universal 2 (Both Apple Silicon & Intel)** | `./build-dmg.sh --universal` |
| **Fast Build (Skip Python backend freeze)** | `./build-dmg.sh --skip-backend` |
| **Clean Rebuild** | `./build-dmg.sh --clean` |

---

## 4. Testing in Local Development Mode

To test the application as an Electron desktop app with live reload before building the final `.dmg`:

```bash
# Start Vite development server
npm run dev

# In a separate terminal window, launch Electron
npm run electron:dev
```

---

## 5. What Happens During the Build Pipeline

```
┌────────────────────────────────────────────────────────┐
│               Sri Vaishnava Panchangam                 │
├────────────────────────────────────────────────────────┤
│ 1. Host Verification (macOS Darwin arm64/x64)          │
│ 2. Dependency Resolution (npm install & electron-tool) │
│ 3. Iconset Synthesis (build/icon.svg -> icon.icns)     │
│ 4. Optional Backend Compilation (PyInstaller)          │
│ 5. Frontend Production Compilation (npm run build)     │
│ 6. DMG Packaging (electron-builder --mac dmg)          │
└────────────────────────────────────────────────────────┘
```

The resulting file is saved in:
```
release/Sri Vaishnava Panchangam-1.0.0.dmg
```

---

## 6. Installing the App on macOS

1. Double-click the generated `.dmg` file in `release/` to mount it.
2. Drag the **Sri Vaishnava Panchangam** icon into the **Applications** folder shortcut.
3. Eject the mounted DMG disk image.
4. Launch **Sri Vaishnava Panchangam** from your Launchpad, Applications, or Spotlight (`Cmd + Space`).

---

## 7. Troubleshooting & macOS Gatekeeper

### Gatekeeper Prompt: "App is damaged or can't be opened"
Because this is a locally compiled binary without an Apple Developer ID signature ($99/year), macOS Gatekeeper may show a warning on first launch.

To bypass this safely on your own laptop:
```bash
xattr -cr /Applications/"Sri Vaishnava Panchangam.app"
```
Or:
1. In Finder, open `/Applications`.
2. **Right-click (or Control-click)** on `Sri Vaishnava Panchangam`.
3. Select **Open**, and in the dialog box, click **Open**.

### Optional: Signing with an Apple Developer Certificate
If you have an Apple Developer account, you can sign and notarize the DMG by setting environment variables before running `./build-dmg.sh`:

```bash
export CSC_LINK="/path/to/developer_certificate.p12"
export CSC_KEY_PASSWORD="your-certificate-password"
export APPLE_ID="your-apple-id@example.com"
export APPLE_APP_SPECIFIC_PASSWORD="xxxx-xxxx-xxxx-xxxx"
export APPLE_TEAM_ID="YOUR_TEAM_ID"

./build-dmg.sh --universal
```
