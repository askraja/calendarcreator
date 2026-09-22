import React, { useState } from 'react';
import { Smartphone, Download, Check, X, Info } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // If already installed or dismissed, hide
  if (isInstalled || isDismissed) {
    return null;
  }

  // Chromium / Android (including Google Pixel 9) flow
  if (isInstallable) {
    return (
      <div className="flex items-center gap-2 bg-[#F3EFEA] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
        <Smartphone className="w-4 h-4 text-[#D97757]" />
        <div className="hidden sm:block text-[11px] font-medium text-[#5C554E]">
          Install Panchangam on your Android / Pixel 9!
        </div>
        <button
          onClick={install}
          className="flex items-center gap-1 bg-[#D97757] hover:bg-[#C15F3D] text-white px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span>Install App</span>
        </button>
        <button
          onClick={() => setIsDismissed(true)}
          className="text-[#8C827A] hover:text-[#2C2723] p-0.5"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  // iOS Safari flow (fallback instruction since iOS does not support beforeinstallprompt)
  if (isIOS) {
    return (
      <>
        <div className="flex items-center gap-2 bg-[#F3EFEA] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
          <Smartphone className="w-4 h-4 text-[#D97757]" />
          <button
            onClick={() => setShowIOSGuide(true)}
            className="flex items-center gap-1 bg-white border border-[#DDD5C9] hover:bg-gray-50 text-[#2C2723] px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Install on iOS</span>
          </button>
          <button
            onClick={() => setIsDismissed(true)}
            className="text-[#8C827A] hover:text-[#2C2723] p-0.5"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-[#DDD5C9] animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-[#EFE9E0] mb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#D97757]" />
                  <h3 className="text-sm font-semibold text-[#2C2723]">Install on iOS Device</h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="text-[#8C827A] hover:text-[#2C2723] text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs text-[#5C554E]">
                <p>To install **Sri Vaishnava Panchangam** on your iPhone or iPad, follow these simple Safari steps:</p>
                <ol className="list-decimal list-inside space-y-2 pl-1 font-medium">
                  <li>
                    Tap the <strong className="text-[#2C2723]">Share button</strong> (square icon with up arrow <span className="inline-block px-1 border border-gray-300 rounded bg-gray-50">⎋</span>) in Safari's bottom toolbar.
                  </li>
                  <li>
                    Scroll down the share menu and select <strong className="text-[#2C2723]">"Add to Home Screen"</strong> (plus sign icon <span className="inline-block px-1 border border-gray-300 rounded bg-gray-50">+</span>).
                  </li>
                  <li>
                    Tap <strong className="text-[#D97757]">"Add"</strong> in the top right corner to finish.
                  </li>
                </ol>
                <div className="flex items-center gap-2 bg-[#FAF7F2] p-2 rounded-lg border border-[#DDD5C9] text-[10px] mt-2">
                  <Info className="w-4 h-4 text-[#D97757] shrink-0" />
                  <span>The app will launch in standalone offline mode with full screen native appearance!</span>
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-[#EFE9E0] mt-4">
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-xs cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // General fallback: provide an "Install Guide" button for any browser that doesn't trigger the automatic prompt
  return (
    <div className="flex items-center gap-2 bg-[#F3EFEA] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
      <Smartphone className="w-4 h-4 text-[#D97757]" />
      <div className="hidden sm:block text-[11px] font-medium text-[#5C554E]">
        Want to use this app offline on mobile?
      </div>
      <button
        onClick={() => setShowIOSGuide(true)}
        className="flex items-center gap-1 bg-white border border-[#DDD5C9] hover:bg-gray-50 text-[#2C2723] px-2.5 py-1 rounded-md text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer"
      >
        <Info className="w-3 h-3" />
        <span>Install Guide</span>
      </button>
      <button
        onClick={() => setIsDismissed(true)}
        className="text-[#8C827A] hover:text-[#2C2723] p-0.5"
        title="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-2xl border border-[#DDD5C9] animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE9E0] mb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#D97757]" />
                <h3 className="text-sm font-semibold text-[#2C2723]">Mobile Web App Installation</h3>
              </div>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="text-[#8C827A] hover:text-[#2C2723] text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#5C554E]">
              <p>For high-performance offline usage and a native experience on **Google Pixel 9** or any smartphone:</p>
              <div className="space-y-2 pl-1 font-medium">
                <div className="flex gap-2">
                  <span className="text-[#D97757]">✔</span>
                  <p><strong className="text-[#2C2723]">On Android (Chrome/Edge):</strong> Open the browser menu (three dots in top-right) and select <strong className="text-[#2C2723]">"Install app"</strong> or <strong className="text-[#2C2723]">"Add to Home screen"</strong>.</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-[#D97757]">✔</span>
                  <p><strong className="text-[#2C2723]">On iOS Safari:</strong> Tap the Share button and select <strong className="text-[#2C2723]">"Add to Home Screen"</strong>.</p>
                </div>
              </div>
              <div className="bg-[#FAF7F2] p-2.5 rounded-lg border border-[#DDD5C9] text-[10px] text-[#7A7168] mt-2 leading-relaxed">
                Once installed, the app functions directly like a native client, including all high-precision astronomical ephemeris calculations, localized text views, and voice Sankalpam recitations offline!
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-[#EFE9E0] mt-4">
              <button
                onClick={() => setShowIOSGuide(false)}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#D97757] hover:bg-[#C15F3D] rounded-md shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
