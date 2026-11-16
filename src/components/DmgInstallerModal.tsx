import React, { useState } from 'react';
import {
  Download,
  Terminal,
  CheckCircle2,
  HardDrive,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Package,
  Copy,
  Check,
  FileCode,
  Laptop
} from 'lucide-react';

interface DmgInstallerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DmgInstallerModal: React.FC<DmgInstallerModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'script' | 'manual' | 'asar' | 'gatekeeper'>('script');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleDownloadBuildScript = () => {
    const scriptContent = `#!/usr/bin/env bash
# ==============================================================================
# Sri Vaishnava Panchangam — Complete macOS .dmg Desktop Builder
# ==============================================================================
set -e

BOLD="\\033[1m"
CORAL="\\033[38;2;217;119;87m"
GREEN="\\033[38;2;46;139;87m"
RESET="\\033[0m"

echo -e "\${CORAL}\${BOLD}"
echo "========================================================================"
echo "    🕉️  Sri Vaishnava Panchangam — macOS .dmg Build Pipeline"
echo "========================================================================"
echo -e "\${RESET}"

TARGET_ARCH=""
while [[ "$#" -gt 0 ]]; do
    case $1 in
        --universal) TARGET_ARCH="universal"; shift ;;
        --arch) TARGET_ARCH="$2"; shift 2 ;;
        *) shift ;;
    esac
done

NATIVE_ARCH="$(uname -m)"
[ -z "$TARGET_ARCH" ] && TARGET_ARCH="$NATIVE_ARCH"
echo -e "✓ Machine: \${BOLD}$NATIVE_ARCH\${RESET} | Target: \${BOLD}$TARGET_ARCH\${RESET}"

# Verify tools
command -v node >/dev/null 2>&1 || { echo "❌ Node.js 18+ is required."; exit 1; }

# Install packages
echo "Installing dependencies..."
npm install
npm install --save-dev electron electron-builder

# Compile app icon
[ -f "scripts/generate-icons.sh" ] && bash scripts/generate-icons.sh

# Clear any stuck temporary disk images or mounts
for vol in /Volumes/"Sri Vaishnava Panchangam"*; do
  [ -e "$vol" ] && hdiutil detach "$vol" -force 2>/dev/null || true
done
killall hdiutil 2>/dev/null || true

# Build React app
echo "Compiling frontend..."
npm run build

# Build macOS DMG with native hdiutil fallback if dmgbuild encounters Resource busy
echo "Packaging macOS Desktop App..."
ARCH_FLAG="--$TARGET_ARCH"
[ "$TARGET_ARCH" == "universal" ] && ARCH_FLAG="--universal"

if ! npx electron-builder --mac dmg $ARCH_FLAG -c.asar=false; then
  echo "⚠️ Notice: dmgbuild disk unmount was busy. Switching to Apple native hdiutil..."
  APP_BUNDLE=$(find release -name "Sri Vaishnava Panchangam.app" -type d 2>/dev/null | head -n 1)
  if [ -z "$APP_BUNDLE" ]; then
    npx electron-builder --mac dir $ARCH_FLAG -c.asar=false
    APP_BUNDLE=$(find release -name "Sri Vaishnava Panchangam.app" -type d | head -n 1)
  fi
  STAGING="release/dmg-staging"
  rm -rf "$STAGING" && mkdir -p "$STAGING"
  cp -R "$APP_BUNDLE" "$STAGING/"
  ln -s /Applications "$STAGING/Applications"
  hdiutil create -volname "Sri Vaishnava Panchangam" -srcfolder "$STAGING" -ov -format UDZO "release/Sri Vaishnava Panchangam-2.0.0-$TARGET_ARCH.dmg"
  rm -rf "$STAGING"
  echo "✓ Created DMG successfully via Apple native hdiutil!"
fi

echo -e "\\n\${GREEN}\${BOLD}🎉 Build Complete! Check release/ directory for your .dmg\${RESET}"
open release/ 2>/dev/null || true
`;

    const blob = new Blob([scriptContent], { type: 'application/x-sh;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'build-dmg.sh';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-[#DDD5C9] animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE9E0] mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#D97757]/10 flex items-center justify-center text-[#C15F3D]">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2C2723]">
                macOS .dmg Desktop Build Scripts
              </h3>
              <p className="text-xs text-[#8C827A] font-serif">
                Compile & package the standalone Sri Vaishnava Panchangam app on your laptop
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#8C827A] hover:text-[#2C2723] text-lg font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#EFE9E0] gap-1 mb-4 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('script')}
            className={`px-3.5 py-2 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'script'
                ? 'border-[#D97757] text-[#C15F3D]'
                : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>1-Click Build Script</span>
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`px-3.5 py-2 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'manual'
                ? 'border-[#D97757] text-[#C15F3D]'
                : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Architecture & Flags</span>
          </button>
          <button
            onClick={() => setActiveTab('asar')}
            className={`px-3.5 py-2 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'asar'
                ? 'border-[#D97757] text-[#C15F3D]'
                : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>ASAR Fix & Export</span>
          </button>
          <button
            onClick={() => setActiveTab('gatekeeper')}
            className={`px-3.5 py-2 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'gatekeeper'
                ? 'border-[#D97757] text-[#C15F3D]'
                : 'border-transparent text-[#70675E] hover:text-[#2C2723]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>macOS Gatekeeper Fix</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1">
          {activeTab === 'script' && (
            <div className="space-y-4">
              {/* Main 1-Click Command */}
              <div className="bg-linear-to-r from-[#FAF3ED] to-white p-4 rounded-xl border border-[#EADBCE] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
                    One-Command Automated Pipeline
                  </span>
                  <h4 className="text-sm font-bold text-[#2C2723] mt-1">
                    Run in your Mac Terminal
                  </h4>
                  <p className="text-xs text-[#70675E]">
                    Detects Apple Silicon/Intel, creates icons, builds frontend, and generates the .dmg
                  </p>
                </div>

                <button
                  onClick={handleDownloadBuildScript}
                  className="flex items-center gap-2 px-3.5 py-2 bg-[#D97757] hover:bg-[#C15F3D] text-white text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download build-dmg.sh</span>
                </button>
              </div>

              {/* Terminal Code Snippet */}
              <div className="bg-[#211F1D] text-white p-4 rounded-xl space-y-2 text-xs font-mono relative">
                <div className="flex items-center justify-between text-[11px] text-[#A69C92] pb-1 border-b border-[#3D3833]">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-[#D97757]" />
                    <span>Run in project root on macOS</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard('chmod +x build-dmg.sh && ./build-dmg.sh', 1)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-white/10 transition-all cursor-pointer"
                  >
                    {copiedIndex === 1 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 1 ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="text-emerald-400 overflow-x-auto text-[11px] leading-relaxed pt-1">
{`# 1. Give execute permission
chmod +x build-dmg.sh

# 2. Run the complete build script
./build-dmg.sh`}
                </pre>
              </div>

              {/* What It Bundles */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EDE5DA]">
                  <Cpu className="w-4 h-4 text-[#D97757] mb-1" />
                  <span className="font-bold text-[#2C2723] block">Apple Silicon & Intel</span>
                  <span className="text-[11px] text-[#8C827A]">Auto-detects M1-M4 or x86</span>
                </div>

                <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EDE5DA]">
                  <HardDrive className="w-4 h-4 text-emerald-700 mb-1" />
                  <span className="font-bold text-[#2C2723] block">Output Location</span>
                  <span className="text-[11px] text-[#8C827A]">release/*.dmg</span>
                </div>

                <div className="p-3 bg-[#FAF8F5] rounded-lg border border-[#EDE5DA]">
                  <ShieldCheck className="w-4 h-4 text-indigo-700 mb-1" />
                  <span className="font-bold text-[#2C2723] block">Native Window</span>
                  <span className="text-[11px] text-[#8C827A]">Traffic lights & macOS chrome</span>
                </div>
              </div>

              {/* Checklist */}
              <div className="space-y-1 text-xs text-[#5C554E] pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Generates macOS <code className="font-mono bg-zinc-100 px-1 py-0.5 rounded text-[11px]">icon.icns</code> automatically using Apple <code className="font-mono bg-zinc-100 px-1 py-0.5 rounded text-[11px]">sips</code> & <code className="font-mono bg-zinc-100 px-1 py-0.5 rounded text-[11px]">iconutil</code></span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Configures native drag-and-drop to <code className="font-mono bg-zinc-100 px-1 py-0.5 rounded text-[11px]">/Applications</code> window inside the DMG</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Includes offline Sauramana solar calendar, Dina Sankalpam voice audio, and Tarabalam</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manual' && (
            <div className="space-y-3">
              <p className="text-xs text-[#5C554E]">
                Run any of these targeted commands from your Mac terminal based on the hardware you are building for:
              </p>

              {/* Apple Silicon */}
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#2C2723] flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-[#D97757]" />
                    Apple Silicon (M1 / M2 / M3 / M4)
                  </span>
                  <code className="text-[11px] font-mono text-[#C15F3D] block mt-0.5">
                    ./build-dmg.sh --arch arm64
                  </code>
                </div>
                <button
                  onClick={() => copyToClipboard('./build-dmg.sh --arch arm64', 2)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#5C554E] hover:bg-white rounded border border-[#DDD5C9] flex items-center gap-1 cursor-pointer"
                >
                  {copiedIndex === 2 ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedIndex === 2 ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Universal 2 */}
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#2C2723] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    Universal 2 Binary (Runs natively on both Apple Silicon & Intel)
                  </span>
                  <code className="text-[11px] font-mono text-indigo-700 block mt-0.5">
                    ./build-dmg.sh --universal
                  </code>
                </div>
                <button
                  onClick={() => copyToClipboard('./build-dmg.sh --universal', 3)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#5C554E] hover:bg-white rounded border border-[#DDD5C9] flex items-center gap-1 cursor-pointer"
                >
                  {copiedIndex === 3 ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedIndex === 3 ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Intel x64 */}
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#2C2723] flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5 text-emerald-600" />
                    Intel Mac (x86_64)
                  </span>
                  <code className="text-[11px] font-mono text-emerald-700 block mt-0.5">
                    ./build-dmg.sh --arch x64
                  </code>
                </div>
                <button
                  onClick={() => copyToClipboard('./build-dmg.sh --arch x64', 4)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#5C554E] hover:bg-white rounded border border-[#DDD5C9] flex items-center gap-1 cursor-pointer"
                >
                  {copiedIndex === 4 ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedIndex === 4 ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Dev Mode */}
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#2C2723] flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-amber-600" />
                    Electron Dev Mode (Test desktop window with live reload)
                  </span>
                  <code className="text-[11px] font-mono text-amber-800 block mt-0.5">
                    npm run electron:dev
                  </code>
                </div>
                <button
                  onClick={() => copyToClipboard('npm run electron:dev', 5)}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#5C554E] hover:bg-white rounded border border-[#DDD5C9] flex items-center gap-1 cursor-pointer"
                >
                  {copiedIndex === 5 ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedIndex === 5 ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'asar' && (
            <div className="space-y-3.5 text-xs text-[#5C554E]">
              {/* Explanation of the error */}
              <div className="p-3.5 bg-red-50 rounded-xl border border-red-200 text-red-950 leading-relaxed">
                <span className="font-bold block text-sm mb-1 text-red-900">
                  Why does the &ldquo;Corrupted ASAR&rdquo; Error Occur?
                </span>
                <p className="mb-2">
                  In modern Electron (v16+) on macOS, Apple and Electron enforce <strong>ASAR Integrity Verification</strong>. If an ASAR archive is created with mismatched headers, missing the <code className="bg-red-100 px-1 py-0.5 rounded font-mono text-[11px]">&quot;main&quot;</code> script entry point, or contains unsigned files, Electron throws a <em>&ldquo;corrupted asar&rdquo;</em> or <em>&ldquo;failed integrity check&rdquo;</em> error on export or launch.
                </p>
                <div className="font-semibold text-red-900">
                  ✅ Solution: We have updated your configuration to bypass this issue!
                </div>
              </div>

              {/* Solution 1: Safe No-ASAR packaging */}
              <div className="p-3.5 bg-white rounded-xl border border-[#EDE5DA] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2C2723] text-sm">
                    Option 1: Recommended Fix — Build with No-ASAR (Now Default)
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    100% Reliable
                  </span>
                </div>
                <p className="text-[#70675E] text-xs">
                  We set <code className="font-mono text-[#C15F3D]">&quot;asar&quot;: false</code> in <code className="font-mono text-[#C15F3D]">electron-builder.json</code>. This places application files directly into the macOS app bundle under <code className="font-mono text-zinc-700">Resources/app/</code>. No ASAR archive is created, completely eliminating corrupt headers or extraction failures.
                </p>
                <div className="p-2.5 bg-[#211F1D] text-white rounded-lg flex items-center justify-between font-mono text-[11px]">
                  <span className="text-emerald-400">./build-dmg.sh --no-asar</span>
                  <button
                    onClick={() => copyToClipboard('./build-dmg.sh --no-asar', 10)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-white/10"
                  >
                    {copiedIndex === 10 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 10 ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Solution 2: Clean ASAR export tool */}
              <div className="p-3.5 bg-white rounded-xl border border-[#EDE5DA] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2C2723] text-sm">
                    Option 2: Safe ASAR Exporter & Unpacker Tool
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                    Automated Tool
                  </span>
                </div>
                <p className="text-[#70675E] text-xs">
                  If you need a verified standalone <code className="font-mono text-[#C15F3D]">release/app.asar</code> file, run our verified exporter script. It validates all headers, embeds the correct entry point, and verifies extraction:
                </p>
                <div className="p-2.5 bg-[#211F1D] text-white rounded-lg flex items-center justify-between font-mono text-[11px]">
                  <span className="text-emerald-400">npm run export:asar</span>
                  <button
                    onClick={() => copyToClipboard('npm run export:asar', 11)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-white/10"
                  >
                    {copiedIndex === 11 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 11 ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Manual extraction command */}
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] space-y-1.5">
                <span className="font-bold text-[#2C2723] block text-xs">
                  How to extract an existing ASAR file without errors:
                </span>
                <div className="p-2 bg-[#211F1D] text-white rounded font-mono text-[11px] flex items-center justify-between">
                  <span className="text-emerald-400">npx @electron/asar extract release/app.asar release/unpacked</span>
                  <button
                    onClick={() => copyToClipboard('npx @electron/asar extract release/app.asar release/unpacked', 12)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-white/10"
                  >
                    {copiedIndex === 12 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 12 ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gatekeeper' && (
            <div className="space-y-3 text-xs text-[#5C554E]">
              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 leading-relaxed">
                <span className="font-bold block text-sm mb-1 text-amber-950">
                  macOS Gatekeeper Note for Locally Built Apps
                </span>
                When you build a macOS app locally on your laptop without an official paid Apple Developer certificate ($99/yr), macOS Gatekeeper displays a security notice: <em>&ldquo;App is damaged or can&apos;t be opened&rdquo;</em> or <em>&ldquo;Unidentified developer&rdquo;</em>.
              </div>

              <div className="p-4 bg-[#211F1D] text-white rounded-xl space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between text-[11px] text-[#A69C92] pb-1 border-b border-[#3D3833]">
                  <span>Run this once in Terminal after dragging to /Applications:</span>
                  <button
                    onClick={() => copyToClipboard('xattr -cr /Applications/"Sri Vaishnava Panchangam.app"', 6)}
                    className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white px-2 py-0.5 rounded bg-white/10 transition-all cursor-pointer"
                  >
                    {copiedIndex === 6 ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 6 ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="text-emerald-400 text-[11px]">
                  xattr -cr /Applications/&quot;Sri Vaishnava Panchangam.app&quot;
                </pre>
              </div>

              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EDE5DA] space-y-1 text-xs">
                <span className="font-bold text-[#2C2723] block">Alternative (Without Terminal):</span>
                <ol className="list-decimal list-inside space-y-0.5 text-[#70675E]">
                  <li>Open Finder and go to <code className="font-mono bg-white px-1 rounded border border-[#EDE5DA]">/Applications</code></li>
                  <li><strong>Right-click (or Control-click)</strong> on <strong className="text-[#2C2723]">Sri Vaishnava Panchangam</strong></li>
                  <li>Click <strong className="text-[#2C2723]">Open</strong> from the menu, then click <strong className="text-[#2C2723]">Open</strong> in the confirmation box.</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#EFE9E0] mt-3">
          <div className="text-[11px] text-[#8C827A] font-serif">
            See <code className="font-mono text-[#C15F3D]">BUILD_MAC_DMG.md</code> in project root for full documentation
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#5C554E] hover:bg-[#F3EDE4] rounded-md border border-[#DDD5C9] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
