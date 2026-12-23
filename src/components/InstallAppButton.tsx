import { useEffect, useState } from 'react';
import { Check, Copy, Download, Laptop, Smartphone, X } from 'lucide-react';
import { InstallPlatform, usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppButtonProps {
  variant: 'sidebar' | 'compact';
}

export function InstallAppButton({ variant }: InstallAppButtonProps) {
  const { canNativeInstall, isInstalled, platform, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [selectedTab, setSelectedTab] = useState<InstallPlatform>(platform);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedTab(platform);
  }, [platform]);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  // Automatically hide once running as an installed desktop or mobile app
  if (isInstalled) return null;

  const handleClick = async () => {
    if (canNativeInstall) {
      await install();
      return;
    }
    setSelectedTab(platform);
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0F766E] dark:text-[#5EEAD4] bg-[#F0FDFA] dark:bg-[#134E4A]/45 hover:bg-[#CCFBF1]/80 dark:hover:bg-[#134E4A]/70 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <Download size={18} strokeWidth={2.1} className="shrink-0" />
          <span>Install app</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install app on your device"
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl text-xs font-semibold text-[#0F766E] dark:text-[#5EEAD4] bg-[#F0FDFA] dark:bg-[#134E4A]/50 border border-[#0F766E]/20 dark:border-[#5EEAD4]/20 hover:bg-[#CCFBF1]/80 dark:hover:bg-[#134E4A]/80 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <Download size={15} strokeWidth={2.2} />
          <span>Install</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-dialog-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131C1A] border border-slate-200 dark:border-[#22302D] p-6 shadow-xl animate-subtle-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="install-dialog-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  Install PocketLedger
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add it to your laptop or phone so it opens full-screen and works offline.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-w-[36px] min-h-[36px] -mr-1 -mt-1 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Platform Tabs */}
            <div
              role="tablist"
              aria-label="Choose device type"
              className="mt-5 grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0B1110]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedTab === 'desktop'}
                onClick={() => setSelectedTab('desktop')}
                className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  selectedTab === 'desktop'
                    ? 'bg-white dark:bg-[#1C2825] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Laptop size={14} />
                <span>Laptop</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedTab === 'android'}
                onClick={() => setSelectedTab('android')}
                className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  selectedTab === 'android'
                    ? 'bg-white dark:bg-[#1C2825] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone size={14} />
                <span>Android</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedTab === 'ios'}
                onClick={() => setSelectedTab('ios')}
                className={`min-h-[38px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  selectedTab === 'ios'
                    ? 'bg-white dark:bg-[#1C2825] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Smartphone size={14} />
                <span>iPhone</span>
              </button>
            </div>

            {/* Step-by-step instructions */}
            <div className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
              {selectedTab === 'desktop' && (
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Open the app URL directly in <strong>Chrome</strong> or <strong>Edge</strong> on Windows or Mac.</li>
                  <li>Click the <strong>Install</strong> icon inside the right side of the address bar.</li>
                  <li>Click <strong>Install</strong> to add PocketLedger to your desktop or Start menu.</li>
                </ol>
              )}

              {selectedTab === 'android' && (
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Open the app URL in <strong>Chrome</strong> on your Android phone.</li>
                  <li>Tap the <strong>three dots menu</strong> in the top right corner.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                </ol>
              )}

              {selectedTab === 'ios' && (
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Open the app URL in <strong>Safari</strong> on your iPhone or iPad.</li>
                  <li>Tap the <strong>Share</strong> button at the bottom of the screen.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
                </ol>
              )}
            </div>

            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D645E] text-white text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Link copied' : 'Copy app link'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#2A3B37] text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1C2825] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
