import { Check, MonitorSmartphone, X } from 'lucide-react';
import { Translations } from '../i18n';
import { ReceiverProfile } from '../types';

interface ConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  receivers: ReceiverProfile[];
  activeReceiverId: string;
  onSelectReceiver: (id: string) => void;
  onGoToDevices: () => void;
  t: Translations;
}

export function ConnectModal({
  isOpen,
  onClose,
  receivers,
  activeReceiverId,
  onSelectReceiver,
  onGoToDevices,
  t,
}: ConnectModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={t.modal.connectTitle}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#D9DFE7] bg-[#FFFFFF] shadow-xl dark:border-[#232F40] dark:bg-[#121821]">
        <div className="flex items-start justify-between gap-4 border-b border-[#EAECEF] px-5 py-4 dark:border-[#202B3B]">
          <div>
            <h2 className="text-base font-bold text-[#111827] dark:text-[#E7ECF2]">
              {t.modal.connectTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9AA6B6]">
              {t.modal.connectSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] hover:bg-black/5 dark:text-[#9AA6B6] dark:hover:bg-white/10"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-[#EAECEF] p-2 dark:divide-[#1D2736]">
          {receivers.map((rx) => {
            const active = rx.id === activeReceiverId;
            return (
              <button
                key={rx.id}
                type="button"
                onClick={() => {
                  onSelectReceiver(rx.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-3 text-start transition-colors ${
                  active
                    ? 'bg-amber-500/12 text-amber-700 dark:text-amber-400'
                    : 'text-[#111827] hover:bg-[#F4F5F7] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <MonitorSmartphone className="h-5 w-5 shrink-0 opacity-80" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{rx.name}</p>
                    <p className="font-mono text-xs text-[#6B7280] tabular-nums dark:text-[#707E92]">
                      {t.devices.protocols[rx.protocol]} · {rx.host}
                    </p>
                  </div>
                </div>
                {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 border-t border-[#EAECEF] p-4 dark:border-[#202B3B]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onGoToDevices();
            }}
            className="min-h-[42px] w-full rounded-lg bg-[#111827] text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
          >
            {t.modal.manageAll}
          </button>
          <p className="text-center text-xs text-[#6B7280] dark:text-[#9AA6B6]">
            {t.devices.supportTitle}:{' '}
            <a
              href="tel:01280191772"
              dir="ltr"
              className="font-mono font-semibold text-amber-600 hover:underline dark:text-amber-400"
            >
              01280191772
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
