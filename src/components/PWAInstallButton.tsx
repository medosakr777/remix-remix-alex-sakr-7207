import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { Translations } from '../i18n';

interface PWAInstallButtonProps {
  t: Translations;
  compact?: boolean;
}

export function PWAInstallButton({ t, compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#111827] transition-colors hover:border-amber-500/60 hover:text-amber-600 dark:border-[#2A394D] dark:bg-[#121821] dark:text-[#E7ECF2] dark:hover:text-amber-400'
            : 'flex min-h-[38px] items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400'
        }
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t.welcome.installAppBtn}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-6 text-start shadow-2xl dark:border-[#232F40] dark:bg-[#121821]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Smartphone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold text-[#111827] dark:text-[#E7ECF2]">
                  {t.welcome.installGuideTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.modal.close}
                className="rounded-lg p-1 text-[#6B7280] hover:bg-[#EAECEF] dark:text-[#9AA6B6] dark:hover:bg-[#1E293B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#4B5563] dark:text-[#9AA6B6]">
              {isIOS ? (
                <p>{t.welcome.installGuideIos}</p>
              ) : (
                <p>{t.welcome.installGuideAndroid}</p>
              )}
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-[#111827] dark:text-amber-200">
                <p className="font-semibold">{t.welcome.installApkTitle}</p>
                <p className="mt-1 opacity-90">{t.welcome.installApkDesc}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[40px] w-full rounded-lg bg-[#111827] text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
            >
              {t.modal.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator({ t }: { t: Translations }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-18 start-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-[#0B0F14]/95 px-3 py-2 text-xs font-medium text-amber-300 shadow-lg backdrop-blur-md md:bottom-4">
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{t.welcome.offlineNotice}</span>
    </div>
  );
}
