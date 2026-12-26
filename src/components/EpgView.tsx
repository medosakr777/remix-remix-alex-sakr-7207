import { Bell, BellRing, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Translations } from '../i18n';
import { Channel, EpgProgram, Language } from '../types';

interface EpgViewProps {
  channels: Channel[];
  epgPrograms: EpgProgram[];
  favoriteIds: string[];
  reminderIds: string[];
  onToggleReminder: (programId: string) => void;
  onTuneChannel: (channel: Channel) => void;
  lang: Language;
  t: Translations;
}

function formatClockOffset(offsetMin: number, lang: Language): string {
  const base = new Date();
  base.setMinutes(0, 0, 0);
  const target = new Date(base.getTime() + offsetMin * 60_000);
  return target.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function EpgView({
  channels,
  epgPrograms,
  favoriteIds,
  reminderIds,
  onToggleReminder,
  onTuneChannel,
  lang,
  t,
}: EpgViewProps) {
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const grouped = useMemo(() => {
    return channels
      .filter((ch) => (onlyFavorites ? favoriteIds.includes(ch.id) : true))
      .map((ch) => ({
        channel: ch,
        programs: epgPrograms
          .filter((p) => p.channelId === ch.id)
          .sort((a, b) => a.startOffsetMin - b.startOffsetMin),
      }))
      .filter((entry) => entry.programs.length > 0);
  }, [channels, epgPrograms, favoriteIds, onlyFavorites]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#E7ECF2]">
            {t.epg.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563] dark:text-[#9AA6B6]">{t.epg.subtitle}</p>
        </div>

        <div className="flex w-fit items-center gap-1 rounded-lg bg-[#EAECEF] p-1 dark:bg-[#121821]">
          <button
            type="button"
            onClick={() => setOnlyFavorites(false)}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !onlyFavorites
                ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6]'
            }`}
          >
            {t.epg.allChannels}
          </button>
          <button
            type="button"
            onClick={() => setOnlyFavorites(true)}
            className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              onlyFavorites
                ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6]'
            }`}
          >
            {t.epg.favoritesOnly}
          </button>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D9DFE7] bg-[#FFFFFF] p-10 text-center dark:border-[#232F40] dark:bg-[#121821]">
          <p className="text-base font-semibold text-[#111827] dark:text-[#E7ECF2]">{t.epg.emptyTitle}</p>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9AA6B6]">{t.epg.emptyDesc}</p>
        </div>
      ) : (
        <div className="divide-y divide-[#D9DFE7] overflow-hidden rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] dark:divide-[#232F40] dark:border-[#232F40] dark:bg-[#121821]">
          {grouped.map(({ channel, programs }) => (
            <div key={channel.id} className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-[240px_1fr] lg:items-start lg:p-5">
              {/* Channel column */}
              <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start">
                <div>
                  <p className="font-mono text-xs text-[#6B7280] tabular-nums dark:text-[#707E92]">
                    {String(channel.number).padStart(2, '0')} · {channel.satellite}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-[#111827] dark:text-[#E7ECF2]">
                    {channel.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTuneChannel(channel)}
                  className="flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:border-amber-500 hover:text-amber-600 dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:border-amber-400 dark:hover:text-amber-400"
                >
                  <Play className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                  <span>{t.epg.tuneTo}</span>
                </button>
              </div>

              {/* Programs timeline columns */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {programs.map((prog, idx) => {
                  const isCurrent = idx === 0;
                  const reminded = reminderIds.includes(prog.id);
                  const startStr = formatClockOffset(prog.startOffsetMin, lang);
                  const endStr = formatClockOffset(prog.startOffsetMin + prog.durationMin, lang);
                  const progressPct = isCurrent
                    ? Math.max(8, Math.min(92, Math.round(((Math.max(0, -prog.startOffsetMin) + 12) / prog.durationMin) * 100)))
                    : 0;

                  return (
                    <div
                      key={prog.id}
                      className={`flex flex-col justify-between rounded-lg p-3.5 ${
                        isCurrent
                          ? 'bg-[#F4F5F7] dark:bg-[#192230]'
                          : 'bg-[#FAFAFB] dark:bg-[#10161F]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`font-medium ${
                              isCurrent ? 'text-amber-600 dark:text-amber-400' : 'text-[#6B7280] dark:text-[#707E92]'
                            }`}
                          >
                            {isCurrent ? t.epg.nowBadge : t.epg.upNext} ·{' '}
                            <span className="font-mono tabular-nums">
                              {startStr}–{endStr}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] text-[#6B7280] tabular-nums dark:text-[#707E92]">
                            {prog.durationMin} {t.epg.minutesUnit}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                          {prog.title[lang]}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5563] dark:text-[#9AA6B6]">
                          {prog.description[lang]}
                        </p>
                      </div>

                      <div className="mt-3">
                        {isCurrent ? (
                          <div className="h-1 w-full overflow-hidden rounded-full bg-[#D9DFE7] dark:bg-[#2A374A]">
                            <div className="h-full bg-amber-500" style={{ width: `${progressPct}%` }} />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleReminder(prog.id)}
                            className={`flex min-h-[34px] items-center gap-1.5 text-xs font-medium transition-colors ${
                              reminded
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]'
                            }`}
                          >
                            {reminded ? (
                              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{reminded ? t.epg.reminderActive : t.epg.setReminder}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
