import React, { useState } from 'react';
import { Smartphone, Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState(false);

  // If already installed, dismissed, or install prompt not available (e.g. on iOS / native build), hide
  if (isInstalled || isDismissed || !isInstallable) {
    return null;
  }

  // Chromium / Android flow
  return (
    <div className="flex items-center gap-2 bg-[#F3EFEA] border border-[#DDD5C9] rounded-lg px-3 py-1.5 shadow-2xs">
      <Smartphone className="w-4 h-4 text-[#D97757]" />
      <div className="hidden sm:block text-[11px] font-medium text-[#5C554E]">
        Install Panchangam App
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
        className="text-[#8C827A] hover:text-[#2C2723] p-0.5 cursor-pointer"
        title="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

