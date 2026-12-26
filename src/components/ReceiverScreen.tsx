import {
  CircleDot,
  Pause,
  Power,
  Radio,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Translations } from '../i18n';
import {
  Channel,
  EpgProgram,
  Language,
  ReceiverProfile,
  ReceiverRuntimeState,
} from '../types';
import { sanitizeImageUrl, sanitizeMediaUrl } from '../utils/security';

interface ReceiverScreenProps {
  channel: Channel;
  currentProgram?: EpgProgram;
  nextProgram?: EpgProgram;
  state: ReceiverRuntimeState;
  activeReceiver: ReceiverProfile;
  customStreamUrl: string;
  onExitCustomStream: () => void;
  onSelectMenuIndex: (idx: number) => void;
  onCloseMenu: () => void;
  onOpenTabFromMenu: (idx: number) => void;
  lang: Language;
  t: Translations;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ReceiverScreen({
  channel,
  currentProgram,
  nextProgram,
  state,
  activeReceiver,
  customStreamUrl,
  onExitCustomStream,
  onSelectMenuIndex,
  onCloseMenu,
  onOpenTabFromMenu,
  lang,
  t,
}: ReceiverScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })
  );

  useEffect(() => {
    setImgFailed(false);
  }, [channel.backdropUrl, channel.id]);

  useEffect(() => {
    setVideoFailed(false);
  }, [customStreamUrl]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }, 15000);
    return () => window.clearInterval(id);
  }, [lang]);

  // Subtle realistic signal jitter when powered on
  const [jitter, setJitter] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setJitter(Math.floor(Math.random() * 3) - 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const snr = Math.max(0, Math.min(100, channel.snrBase + jitter));
  const agc = Math.max(0, Math.min(100, channel.agcBase + jitter));
  const effectiveStream = sanitizeMediaUrl(customStreamUrl || channel.streamUrl || '');
  const safeBackdropUrl = sanitizeImageUrl(channel.backdropUrl);
  const showCustomVideo = Boolean(effectiveStream) && state.isPoweredOn && !videoFailed;

  const progressPct = currentProgram
    ? Math.max(
        5,
        Math.min(
          95,
          Math.round(((Math.max(0, -currentProgram.startOffsetMin) + 12) / currentProgram.durationMin) * 100)
        )
      )
    : 45;

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#232F40] bg-[#070A0E] shadow-sm">
      {/* Aspect 16:9 TV viewport */}
      <div
        className={`relative aspect-video w-full overflow-hidden bg-[#06090D] ${
          state.aspectMode === '4:3' ? 'px-[12%]' : ''
        }`}
      >
        {/* Standby Screen */}
        {!state.isPoweredOn && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#06090D] text-center">
            <Power className="mb-3 h-10 w-10 text-red-500/80" aria-hidden="true" />
            <p className="text-base font-semibold text-[#E7ECF2]">{t.status.standby}</p>
            <p className="mt-1 font-mono text-xs text-[#707E92] tabular-nums">{clock}</p>
          </div>
        )}

        {/* Active Video / Broadcast Backdrop */}
        {state.isPoweredOn && (
          <div className="relative h-full w-full overflow-hidden bg-[#080C12]">
            {showCustomVideo ? (
              <video
                src={effectiveStream}
                controls
                autoPlay
                muted={state.isMuted}
                playsInline
                onError={() => setVideoFailed(true)}
                className="h-full w-full object-contain bg-black"
              />
            ) : channel.isRadio ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F1722] via-[#131C28] to-[#0B0F14] p-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10">
                  <Radio className="h-8 w-8 text-amber-400" aria-hidden="true" />
                </div>
                <p className="text-xl font-bold text-[#E7ECF2]">{channel.name}</p>
                <p className="mt-1 font-mono text-xs text-[#9AA6B6] tabular-nums">
                  {channel.frequency} {channel.polarization} · {channel.symbolRate} · {channel.satellite}
                </p>
              </div>
            ) : safeBackdropUrl && !imgFailed ? (
              <img
                src={safeBackdropUrl}
                alt={channel.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-full w-full object-cover ${state.isPaused ? '' : 'screen-motion'}`}
              />
            ) : (
              <div
                className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${channel.backdropAccent}26, #0B0F14 70%)`,
                }}
              >
                <Tv className="mb-3 h-10 w-10 text-[#9AA6B6]" aria-hidden="true" />
                <p className="text-xl font-bold text-[#E7ECF2]">{channel.name}</p>
                {videoFailed && (
                  <p className="mt-2 max-w-md text-xs text-amber-400">{t.remote.videoErrorMsg}</p>
                )}
              </div>
            )}

            {/* Measured subtle scrim so OSD text is always >= 4.5:1 */}
            {!showCustomVideo && (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45" />
            )}

            {/* Channel zap dark flash */}
            {state.isZapping && <div className="zap-flash pointer-events-none absolute inset-0 z-20 bg-black" />}

            {/* Top-left/right minimal broadcast metadata bar */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-3 sm:p-4">
              <div className="flex items-center gap-2 text-xs text-white/90">
                <span className="font-mono font-semibold text-amber-400 tabular-nums">
                  {String(channel.number).padStart(2, '0')}
                </span>
                <span className="font-semibold">{channel.name}</span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="font-mono text-[11px] text-white/75">{channel.resolution}</span>
              </div>

              <div className="flex items-center gap-3 text-xs text-white/85">
                {state.isRecording && (
                  <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-red-400 tabular-nums">
                    <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.status.recording} {formatTime(state.recordSeconds)}
                  </span>
                )}
                {state.isPaused && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.status.paused}
                  </span>
                )}
                {state.isMuted && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.status.muted}
                  </span>
                )}
                {showCustomVideo && (
                  <span className="text-[11px] text-amber-300">{t.remote.livePlaybackActive}</span>
                )}
                <span className="font-mono text-[11px] text-white/80 tabular-nums">{clock}</span>
              </div>
            </div>

            {/* Numeric entry buffer (e.g. pressing 1 then 2) */}
            {state.numericBuffer && (
              <div className="pointer-events-none absolute top-12 start-4 z-20 rounded-md border border-amber-400/50 bg-black/80 px-3 py-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                {state.numericBuffer}
              </div>
            )}

            {/* On-Screen Message Toast */}
            {state.osdMessage && (
              <div className="pointer-events-none absolute inset-x-6 top-14 z-20 mx-auto max-w-md rounded-lg border border-amber-400/40 bg-[#0B0F14]/92 px-4 py-2.5 text-center text-sm font-medium text-white backdrop-blur-md">
                {state.osdMessage}
              </div>
            )}

            {/* Volume Overlay */}
            {state.showVolumeBar && (
              <div className="pointer-events-none absolute top-14 end-4 z-20 flex w-44 items-center gap-2.5 rounded-lg border border-white/15 bg-black/80 px-3 py-2 backdrop-blur-md">
                {state.isMuted || state.volume === 0 ? (
                  <VolumeX className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                )}
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-amber-400 transition-all duration-150"
                    style={{ width: `${state.isMuted ? 0 : state.volume}%` }}
                  />
                </div>
                <span className="w-7 text-end font-mono text-xs text-white tabular-nums">
                  {state.isMuted ? 0 : state.volume}
                </span>
              </div>
            )}

            {/* Interactive Receiver OSD Menu Overlay */}
            {state.showMenu && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
                <div className="w-full max-w-sm overflow-hidden rounded-xl border border-white/15 bg-[#0F1620]/95 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <h3 className="text-sm font-semibold text-white">{t.remote.osdMenuTitle}</h3>
                    <button
                      type="button"
                      onClick={onCloseMenu}
                      className="text-xs text-[#9AA6B6] transition-colors hover:text-white"
                    >
                      {t.remote.exit}
                    </button>
                  </div>
                  <div className="divide-y divide-white/5 py-1">
                    {t.remote.osdMenuItems.map((label, idx) => {
                      const active = state.menuIndex === idx;
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => {
                            onSelectMenuIndex(idx);
                            onOpenTabFromMenu(idx);
                          }}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-start text-sm transition-colors ${
                            active
                              ? 'bg-amber-500 text-[#0B0F14] font-semibold'
                              : 'text-[#E7ECF2] hover:bg-white/5'
                          }`}
                        >
                          <span>{label}</span>
                          <span className="font-mono text-xs opacity-70 tabular-nums">0{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Mini EPG Overlay */}
            {state.showMiniEpg && !state.showMenu && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 rounded-xl border border-white/15 bg-[#0B0F14]/90 p-4 backdrop-blur-md">
                <p className="text-xs font-medium text-amber-400">{t.remote.nowPlaying}</p>
                <p className="mt-1 text-base font-bold text-white">
                  {currentProgram ? currentProgram.title[lang] : channel.name}
                </p>
                {currentProgram && (
                  <p className="mt-1 line-clamp-2 text-xs text-white/75">{currentProgram.description[lang]}</p>
                )}
                {nextProgram && (
                  <p className="mt-2.5 border-t border-white/10 pt-2 text-xs text-white/75">
                    <span className="text-white/50">{t.remote.nextProgram}: </span>
                    {nextProgram.title[lang]}
                  </p>
                )}
              </div>
            )}

            {/* Receiver Info Banner Overlay */}
            {state.showInfoBanner && !state.showMenu && !state.showMiniEpg && !showCustomVideo && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-base font-bold text-white sm:text-lg">
                      {currentProgram ? currentProgram.title[lang] : channel.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-white/80">
                      <span>{channel.satellite}</span>
                      <span aria-hidden="true" className="text-white/35">·</span>
                      <span className="font-mono tabular-nums">
                        {channel.frequency} {channel.polarization} {channel.symbolRate}
                      </span>
                      <span aria-hidden="true" className="text-white/35">·</span>
                      <span className="font-mono tabular-nums">FEC {channel.fec}</span>
                      <span aria-hidden="true" className="text-white/35">·</span>
                      <span>{t.status.fta}</span>
                    </div>
                  </div>

                  {/* Compact Signal Quality Meters */}
                  <div className="flex shrink-0 items-center gap-4 text-xs text-white/85">
                    <div className="w-24">
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>SNR</span>
                        <span className="font-mono font-semibold text-emerald-400 tabular-nums">{snr}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-300"
                          style={{ width: `${snr}%` }}
                        />
                      </div>
                    </div>
                    <div className="w-24">
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>AGC</span>
                        <span className="font-mono font-semibold text-amber-400 tabular-nums">{agc}%</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full bg-amber-400 transition-all duration-300"
                          style={{ width: `${agc}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Program progress bar */}
                <div className="mt-2.5 h-0.5 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Slim info footer strip directly under TV viewport (no boxed pill soup) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#232F40] bg-[#0F151E] px-4 py-2.5 text-xs text-[#9AA6B6]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[#E7ECF2]">
            {activeReceiver.isDemo ? t.status.demoMode : `${t.status.liveMode} (${activeReceiver.host})`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {channel.audioLang}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{state.aspectMode}</span>
          {state.subtitleEnabled && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-400">{t.remote.subtitle}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {customStreamUrl && (
            <button
              type="button"
              onClick={onExitCustomStream}
              className="text-amber-400 transition-colors hover:text-amber-300"
            >
              {t.remote.returnToDemo}
            </button>
          )}
          <span className="font-mono text-[11px] tabular-nums">
            BER {channel.berBase}
          </span>
        </div>
      </div>
    </div>
  );
}
