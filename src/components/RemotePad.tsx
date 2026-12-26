import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  CornerUpLeft,
  FastForward,
  Info,
  Menu,
  Minus,
  Pause,
  Play,
  Plus,
  Power,
  Rewind,
  Square,
  Star,
  Subtitles,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Translations } from '../i18n';
import { RemoteActionKey } from '../types';

interface RemotePadProps {
  isPoweredOn: boolean;
  isMuted: boolean;
  isRecording: boolean;
  isPaused: boolean;
  isFavorite: boolean;
  onAction: (key: RemoteActionKey) => void;
  t: Translations;
}

export function RemotePad({
  isPoweredOn,
  isMuted,
  isRecording,
  isPaused,
  isFavorite,
  onAction,
  t,
}: RemotePadProps) {
  const [showKeypad, setShowKeypad] = useState(true);

  const keyBase =
    'rc-key flex min-h-[44px] items-center justify-center rounded-lg border border-[#D9DFE7] bg-[#F4F5F7] text-[#111827] hover:bg-[#E5E7EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-[#243143] dark:bg-[#192230] dark:text-[#E7ECF2] dark:hover:bg-[#222F42]';

  const digits: Array<{ key: RemoteActionKey; label: string }> = [
    { key: 'digit_1', label: '1' },
    { key: 'digit_2', label: '2' },
    { key: 'digit_3', label: '3' },
    { key: 'digit_4', label: '4' },
    { key: 'digit_5', label: '5' },
    { key: 'digit_6', label: '6' },
    { key: 'digit_7', label: '7' },
    { key: 'digit_8', label: '8' },
    { key: 'digit_9', label: '9' },
  ];

  return (
    <section
      aria-label="Satellite receiver remote control"
      className="flex flex-col rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-4 shadow-sm dark:border-[#232F40] dark:bg-[#121821] sm:p-5"
    >
      {/* Top row: Power / Mute / Aspect / Recall */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onAction('power')}
          title={t.remote.power}
          aria-label={t.remote.power}
          className={`rc-key flex min-h-[44px] items-center justify-center rounded-lg border font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isPoweredOn
              ? 'border-red-500/40 bg-red-500/12 text-red-600 hover:bg-red-500/20 dark:text-red-400'
              : 'border-red-500 bg-red-600 text-white hover:bg-red-500'
          }`}
        >
          <Power className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onAction('mute')}
          title={t.remote.mute}
          aria-label={t.remote.mute}
          className={`rc-key flex min-h-[44px] items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isMuted
              ? 'border-amber-500 bg-amber-500 text-[#0B0F14]'
              : 'border-[#D9DFE7] bg-[#F4F5F7] text-[#111827] hover:bg-[#E5E7EB] dark:border-[#243143] dark:bg-[#192230] dark:text-[#E7ECF2] dark:hover:bg-[#222F42]'
          }`}
        >
          {isMuted ? <VolumeX className="h-4.5 w-4.5" aria-hidden="true" /> : <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => onAction('aspect')}
          className={`${keyBase} text-xs font-medium`}
        >
          {t.remote.aspect}
        </button>

        <button
          type="button"
          onClick={() => onAction('recall')}
          title={t.remote.recall}
          aria-label={t.remote.recall}
          className={`${keyBase} text-xs font-medium`}
        >
          <Undo2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation utility row: Menu / Info / EPG / Fav */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        <button type="button" onClick={() => onAction('menu')} className={`${keyBase} gap-1 px-2 text-xs font-medium`}>
          <Menu className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate">{t.remote.menu}</span>
        </button>
        <button type="button" onClick={() => onAction('info')} className={`${keyBase} gap-1 px-2 text-xs font-medium`}>
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="truncate">{t.remote.info}</span>
        </button>
        <button type="button" onClick={() => onAction('epg')} className={`${keyBase} px-2 text-xs font-medium`}>
          {t.remote.epg}
        </button>
        <button
          type="button"
          onClick={() => onAction('fav')}
          aria-label={t.remote.fav}
          className={`rc-key flex min-h-[44px] items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors ${
            isFavorite
              ? 'border-amber-500/60 bg-amber-500/15 text-amber-600 dark:text-amber-400'
              : 'border-[#D9DFE7] bg-[#F4F5F7] text-[#111827] hover:bg-[#E5E7EB] dark:border-[#243143] dark:bg-[#192230] dark:text-[#E7ECF2] dark:hover:bg-[#222F42]'
          }`}
        >
          <Star className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
          <span className="truncate">{t.remote.fav}</span>
        </button>
      </div>

      {/* Center tactile D-Pad (forced LTR inside arrows so Left/Right stay physically true) */}
      <div className="my-4 flex items-center justify-center gap-3">
        {/* Back button */}
        <button
          type="button"
          onClick={() => onAction('back')}
          aria-label={t.remote.back}
          title={t.remote.back}
          className="rc-key flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9DFE7] bg-[#F4F5F7] text-[#4B5563] hover:bg-[#E5E7EB] dark:border-[#243143] dark:bg-[#192230] dark:text-[#9AA6B6] dark:hover:bg-[#222F42]"
        >
          <CornerUpLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Circular D-Pad */}
        <div
          dir="ltr"
          className="grid h-[156px] w-[156px] shrink-0 grid-cols-3 grid-rows-3 place-items-center rounded-full border border-[#D9DFE7] bg-[#EAECEF] p-2 dark:border-[#263549] dark:bg-[#0D131B]"
        >
          <div />
          <button
            type="button"
            onClick={() => onAction('up')}
            aria-label="Up"
            className="rc-key flex h-11 w-11 items-center justify-center rounded-full text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/10"
          >
            <ChevronUp className="h-5 w-5" aria-hidden="true" />
          </button>
          <div />

          <button
            type="button"
            onClick={() => onAction('left')}
            aria-label="Left"
            className="rc-key flex h-11 w-11 items-center justify-center rounded-full text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onAction('ok')}
            className="rc-key flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-[#0B0F14] shadow-sm hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            OK
          </button>

          <button
            type="button"
            onClick={() => onAction('right')}
            aria-label="Right"
            className="rc-key flex h-11 w-11 items-center justify-center rounded-full text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/10"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div />
          <button
            type="button"
            onClick={() => onAction('down')}
            aria-label="Down"
            className="rc-key flex h-11 w-11 items-center justify-center rounded-full text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/10"
          >
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          </button>
          <div />
        </div>

        {/* Exit button */}
        <button
          type="button"
          onClick={() => onAction('exit')}
          aria-label={t.remote.exit}
          title={t.remote.exit}
          className="rc-key flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D9DFE7] bg-[#F4F5F7] text-[#4B5563] hover:bg-[#E5E7EB] dark:border-[#243143] dark:bg-[#192230] dark:text-[#9AA6B6] dark:hover:bg-[#222F42]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Volume & Channel Rockers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#D9DFE7] bg-[#F4F5F7] dark:border-[#243143] dark:bg-[#192230]">
          <button
            type="button"
            onClick={() => onAction('vol_up')}
            aria-label="Volume up"
            className="rc-key flex min-h-[44px] items-center justify-center text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/5"
          >
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <span className="border-y border-[#D9DFE7] py-1 text-center text-[11px] font-medium text-[#6B7280] dark:border-[#243143] dark:text-[#8E9BAF]">
            {t.remote.volume}
          </span>
          <button
            type="button"
            onClick={() => onAction('vol_down')}
            aria-label="Volume down"
            className="rc-key flex min-h-[44px] items-center justify-center text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/5"
          >
            <Minus className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col overflow-hidden rounded-xl border border-[#D9DFE7] bg-[#F4F5F7] dark:border-[#243143] dark:bg-[#192230]">
          <button
            type="button"
            onClick={() => onAction('ch_up')}
            aria-label="Channel up"
            className="rc-key flex min-h-[44px] items-center justify-center text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/5"
          >
            <ChevronUp className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <span className="border-y border-[#D9DFE7] py-1 text-center text-[11px] font-medium text-[#6B7280] dark:border-[#243143] dark:text-[#8E9BAF]">
            {t.remote.channel}
          </span>
          <button
            type="button"
            onClick={() => onAction('ch_down')}
            aria-label="Channel down"
            className="rc-key flex min-h-[44px] items-center justify-center text-[#111827] hover:bg-black/5 dark:text-[#E7ECF2] dark:hover:bg-white/5"
          >
            <ChevronDown className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Authentic 4 Color Keys */}
      <div className="mt-3 grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => onAction('red')}
          className="rc-key flex min-h-[38px] items-center justify-center rounded-md border border-red-500/40 bg-red-600/15 px-1 text-[11px] font-semibold text-red-700 hover:bg-red-600/25 dark:text-red-400"
        >
          <span className="truncate">{t.remote.redLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onAction('green')}
          className="rc-key flex min-h-[38px] items-center justify-center rounded-md border border-emerald-500/40 bg-emerald-600/15 px-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-600/25 dark:text-emerald-400"
        >
          <span className="truncate">{t.remote.greenLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onAction('yellow')}
          className="rc-key flex min-h-[38px] items-center justify-center rounded-md border border-amber-500/45 bg-amber-500/15 px-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
        >
          <span className="truncate">{t.remote.yellowLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onAction('blue')}
          className="rc-key flex min-h-[38px] items-center justify-center rounded-md border border-sky-500/40 bg-sky-500/15 px-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-500/25 dark:text-sky-400"
        >
          <span className="truncate">{t.remote.blueLabel}</span>
        </button>
      </div>

      {/* Media / PVR controls */}
      <div className="mt-3 grid grid-cols-5 gap-1.5">
        <button type="button" onClick={() => onAction('rewind')} aria-label="Rewind" className={keyBase}>
          <Rewind className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onAction(isPaused ? 'play' : 'pause')}
          aria-label={isPaused ? 'Play' : 'Pause'}
          className={keyBase}
        >
          {isPaused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => onAction('stop')} aria-label="Stop" className={keyBase}>
          <Square className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onAction('record')}
          aria-label="Record"
          className={`rc-key flex min-h-[44px] items-center justify-center rounded-lg border transition-colors ${
            isRecording
              ? 'border-red-500 bg-red-600 text-white'
              : 'border-[#D9DFE7] bg-[#F4F5F7] text-red-600 hover:bg-red-500/15 dark:border-[#243143] dark:bg-[#192230] dark:text-red-400'
          }`}
        >
          <Circle className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => onAction('forward')} aria-label="Forward" className={keyBase}>
          <FastForward className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Toggle numeric keypad */}
      <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-3 dark:border-[#202B3B]">
        <button
          type="button"
          onClick={() => setShowKeypad((prev) => !prev)}
          className="text-xs font-medium text-[#4B5563] transition-colors hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
        >
          {showKeypad ? t.remote.keypadHide : t.remote.keypadShow}
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onAction('subtitle')}
            title={t.remote.subtitle}
            className="flex items-center gap-1 text-xs text-[#4B5563] transition-colors hover:text-amber-500 dark:text-[#9AA6B6]"
          >
            <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.remote.subtitle}</span>
          </button>
          <button
            type="button"
            onClick={() => onAction('audio')}
            className="text-xs text-[#4B5563] transition-colors hover:text-amber-500 dark:text-[#9AA6B6]"
          >
            {t.remote.audio}
          </button>
        </div>
      </div>

      {/* Numeric Keypad 0–9 */}
      {showKeypad && (
        <div dir="ltr" className="mt-3 grid grid-cols-3 gap-2">
          {digits.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => onAction(d.key)}
              className={`${keyBase} font-mono text-sm font-semibold tabular-nums`}
            >
              {d.label}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => onAction('digit_0')}
            className={`${keyBase} font-mono text-sm font-semibold tabular-nums`}
          >
            0
          </button>
          <div />
        </div>
      )}
    </section>
  );
}
