import { Music, Phone, Square, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND_LOGO_URL, SPLASH_BACKDROP_URL, SUPPORT_PHONE } from '../data/demoData';
import { Translations } from '../i18n';
import { sanitizeImageUrl } from '../utils/security';

interface WelcomeSplashProps {
  brandName: string;
  welcomeName: string;
  logoUrl?: string;
  isAnthemPlaying: boolean;
  onToggleAnthem: () => void;
  onDismiss: () => void;
  t: Translations;
}

export function WelcomeSplash({
  brandName,
  welcomeName,
  logoUrl,
  isAnthemPlaying,
  onToggleAnthem,
  onDismiss,
  t,
}: WelcomeSplashProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const effectiveLogo = sanitizeImageUrl(logoUrl) || BRAND_LOGO_URL;

  useEffect(() => {
    setLogoFailed(false);
  }, [effectiveLogo]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      onDismiss();
    }, 2800);
    return () => window.clearTimeout(id);
  }, [onDismiss]);

  return (
    <div
      role="dialog"
      aria-label={brandName}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#060D1F] via-[#08132B] to-[#050A14] px-6 text-center text-white"
    >
      {/* Subtle Football & Cinema Backdrop */}
      <img
        src={SPLASH_BACKDROP_URL}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060D1F]/80 via-[#08132B]/70 to-[#050A14]/95"
      />

      {/* Football & Cinema Emblem */}
      <div className="relative z-10 mb-6 h-32 w-32 overflow-hidden rounded-full border border-amber-400/50 bg-[#08132B] shadow-[0_0_60px_rgba(245,158,11,0.3)] sm:h-36 sm:w-36">
        {!logoFailed ? (
          <img
            src={effectiveLogo}
            alt={brandName}
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#0B1733]">
            <Trophy className="h-14 w-14 text-amber-400" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* App Brand Name */}
      <p className="relative z-10 text-3xl font-bold tracking-tight text-white sm:text-4xl">{brandName}</p>

      {/* Welcome Name Screen */}
      <p className="relative z-10 mt-2.5 text-lg font-medium text-amber-300 sm:text-xl">
        {t.welcome.osdWelcome} {welcomeName}
      </p>

      {/* Enter & Anthem actions */}
      <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[42px] rounded-lg bg-amber-500 px-7 py-2 text-sm font-semibold text-[#0B0F14] transition-colors hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {t.devices.enterAppBtn}
        </button>
        <button
          type="button"
          onClick={onToggleAnthem}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-400/50 bg-[#0B1733]/75 px-5 py-2 text-sm font-medium text-amber-200 backdrop-blur-sm transition-colors hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {isAnthemPlaying ? (
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Music className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isAnthemPlaying ? t.welcome.anthemStopLabel : t.welcome.anthemPlayLabel}</span>
        </button>
      </div>

      {/* Support Line */}
      <a
        href={`tel:${SUPPORT_PHONE}`}
        dir="ltr"
        className="relative z-10 mt-8 inline-flex items-center gap-1.5 font-mono text-xs text-white/65 transition-colors hover:text-white"
      >
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{SUPPORT_PHONE}</span>
      </a>
    </div>
  );
}
