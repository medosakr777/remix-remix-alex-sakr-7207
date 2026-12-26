import { CalendarDays, Compass, List, MonitorSmartphone, SlidersHorizontal, Trophy, Tv } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND_LOGO_URL } from '../data/demoData';
import { Translations } from '../i18n';
import { ReceiverProfile, TabId } from '../types';
import { sanitizeImageUrl } from '../utils/security';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  activeReceiver: ReceiverProfile;
  onOpenConnect: () => void;
  brandName: string;
  logoUrl?: string;
  t: Translations;
}

export function TopBar({ activeTab, onSelectTab, activeReceiver, onOpenConnect, brandName, logoUrl, t }: TopBarProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const effectiveLogo = sanitizeImageUrl(logoUrl) || BRAND_LOGO_URL;

  useEffect(() => {
    setLogoFailed(false);
  }, [effectiveLogo]);

  const navItems: Array<{ id: TabId; label: string; icon: typeof Tv }> = [
    { id: 'remote', label: t.nav.remote, icon: Tv },
    { id: 'channels', label: t.nav.channels, icon: List },
    { id: 'epg', label: t.nav.epg, icon: CalendarDays },
    { id: 'tools', label: t.nav.tools, icon: Compass },
    { id: 'devices', label: t.nav.devices, icon: SlidersHorizontal },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-[#D9DFE7] bg-[#FFFFFF]/90 backdrop-blur-md dark:border-[#232F40] dark:bg-[#0B0F14]/90">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Starry crest emblem + brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('remote')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-[#111827] transition-colors hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-[#E7ECF2] dark:hover:text-amber-400"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-500/40 bg-[#08132B]">
              {!logoFailed ? (
                <img
                  src={effectiveLogo}
                  alt={brandName}
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
              )}
            </span>
            <span>{brandName}</span>
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[11px] h-0.5 bg-amber-600 dark:bg-amber-400" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action button */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
            >
              <MonitorSmartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="max-w-[120px] truncate">
                {activeReceiver.isDemo ? t.nav.connect : activeReceiver.name}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar — compact thumb zone (h-14 <= 15% of viewport) */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#D9DFE7] bg-[#FFFFFF]/95 backdrop-blur-md dark:border-[#232F40] dark:bg-[#0B0F14]/95 md:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[#6B7280] dark:text-[#707E92]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span className="max-w-full truncate px-1 text-[10px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
