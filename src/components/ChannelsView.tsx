import {
  Download,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import { Translations } from '../i18n';
import { BouquetId, Channel } from '../types';
import { parseM3uPlaylist } from '../utils/openwebif';
import { MAX_M3U_BYTES, sanitizeMediaUrl } from '../utils/security';

interface ChannelsViewProps {
  channels: Channel[];
  currentChannelId: string;
  favoriteIds: string[];
  autoUpdateEnabled: boolean;
  onToggleAutoUpdate: () => void;
  onRunChannelUpdate: () => number;
  lastUpdateLabel: string;
  onToggleFavorite: (channelId: string) => void;
  onTuneChannel: (channel: Channel) => void;
  onSaveChannel: (channel: Channel, isNew: boolean) => void;
  onDeleteChannel: (channelId: string) => void;
  onImportChannels: (imported: Channel[]) => void;
  onClearCustomChannels: () => void;
  t: Translations;
}

const BOUQUET_ORDER: BouquetId[] = [
  'all',
  'favorites',
  'aerial',
  'sports',
  'news',
  'movies',
  'drama',
  'documentary',
  'family',
  'custom',
];

const EDITABLE_BOUQUETS: Array<Exclude<BouquetId, 'all' | 'favorites'>> = [
  'aerial',
  'sports',
  'news',
  'movies',
  'drama',
  'documentary',
  'family',
  'custom',
];

export function ChannelsView({
  channels,
  currentChannelId,
  favoriteIds,
  autoUpdateEnabled,
  onToggleAutoUpdate,
  onRunChannelUpdate,
  lastUpdateLabel,
  onToggleFavorite,
  onTuneChannel,
  onSaveChannel,
  onDeleteChannel,
  onImportChannels,
  onClearCustomChannels,
  t,
}: ChannelsViewProps) {
  const [selectedBouquet, setSelectedBouquet] = useState<BouquetId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [chNumber, setChNumber] = useState('');
  const [chName, setChName] = useState('');
  const [chBouquet, setChBouquet] = useState<Exclude<BouquetId, 'all' | 'favorites'>>('aerial');
  const [chSat, setChSat] = useState('DVB-T2 أرضي');
  const [chFreq, setChFreq] = useState('562');
  const [chPol, setChPol] = useState<'H' | 'V' | 'T'>('T');
  const [chSr, setChSr] = useState('8000');
  const [chStream, setChStream] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasCustomChannels = useMemo(() => channels.some((c) => c.isCustom), [channels]);

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...channels]
      .sort((a, b) => a.number - b.number)
      .filter((ch) => {
        if (selectedBouquet === 'favorites' && !favoriteIds.includes(ch.id)) return false;
        if (
          selectedBouquet !== 'all' &&
          selectedBouquet !== 'favorites' &&
          ch.bouquet !== selectedBouquet
        ) {
          return false;
        }
        if (!q) return true;
        return (
          ch.name.toLowerCase().includes(q) ||
          String(ch.number).includes(q) ||
          String(ch.frequency).includes(q) ||
          ch.satellite.toLowerCase().includes(q) ||
          (ch.uhfChannel || '').toLowerCase().includes(q)
        );
      });
  }, [channels, favoriteIds, searchQuery, selectedBouquet]);

  const openNewForm = () => {
    const nextNum = channels.reduce((acc, c) => Math.max(acc, c.number), 15) + 1;
    setEditingChannelId(null);
    setChNumber(String(nextNum));
    setChName('');
    setChBouquet('aerial');
    setChSat('DVB-T2 أرضي');
    setChFreq('562');
    setChPol('T');
    setChSr('8000');
    setChStream('');
    setShowForm(true);
  };

  const openEditForm = (ch: Channel) => {
    setEditingChannelId(ch.id);
    setChNumber(String(ch.number));
    setChName(ch.name);
    setChBouquet(ch.bouquet);
    setChSat(ch.satellite);
    setChFreq(String(ch.frequency));
    setChPol(ch.polarization);
    setChSr(String(ch.symbolRate));
    setChStream(ch.streamUrl || '');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chName.trim()) return;

    const existing = editingChannelId ? channels.find((c) => c.id === editingChannelId) : undefined;
    const isAerial = chBouquet === 'aerial' || chPol === 'T';
    const numVal = Math.max(1, Number(chNumber) || (existing ? existing.number : channels.length + 1));

    const safeStream = chStream.trim() ? sanitizeMediaUrl(chStream) : '';
    if (chStream.trim() && !safeStream) {
      setNotice({ kind: 'err', text: t.channels.importErrorMsg });
      return;
    }

    const payload: Channel = {
      id: existing ? existing.id : `custom-${Date.now()}`,
      number: numVal,
      name: chName.trim().slice(0, 100),
      bouquet: chBouquet,
      satellite: chSat.trim().slice(0, 80) || (isAerial ? 'DVB-T2 أرضي' : 'Nilesat 7.0°W'),
      frequency: Number(chFreq) || 0,
      polarization: chPol,
      symbolRate: Number(chSr) || (isAerial ? 8000 : 27500),
      fec: existing?.fec || (isAerial ? '2/3' : '3/4'),
      resolution: existing?.resolution || 'HD',
      audioLang: existing?.audioLang || 'AR',
      fta: existing?.fta ?? true,
      snrBase: existing?.snrBase ?? 88,
      agcBase: existing?.agcBase ?? 84,
      berBase: existing?.berBase ?? 0,
      serviceRef: existing?.serviceRef || `1:0:19:${numVal}:0:0:0:0:0:0:`,
      backdropUrl: existing?.backdropUrl,
      backdropAccent: existing?.backdropAccent || '#F59E0B',
      streamUrl: safeStream || undefined,
      isRadio: existing?.isRadio,
      isCustom: existing ? existing.isCustom : true,
      isAerial,
      uhfChannel: isAerial ? existing?.uhfChannel || 'UHF' : undefined,
    };

    onSaveChannel(payload, !existing);
    setShowForm(false);
    setEditingChannelId(null);
    setNotice({ kind: 'ok', text: `${t.channels.importedMsg} (${payload.name})` });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_M3U_BYTES) {
      setNotice({ kind: 'err', text: t.channels.importErrorMsg });
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const maxNum = channels.reduce((acc, c) => Math.max(acc, c.number), 100);
      const parsed = parseM3uPlaylist(text, maxNum + 1);
      if (parsed.length === 0) {
        setNotice({ kind: 'err', text: t.channels.importErrorMsg });
      } else {
        onImportChannels(parsed);
        setSelectedBouquet('custom');
        setNotice({ kind: 'ok', text: `${t.channels.importedMsg} (${parsed.length})` });
      }
    } catch {
      setNotice({ kind: 'err', text: t.channels.importErrorMsg });
    } finally {
      e.target.value = '';
    }
  };

  const handleExportM3u = () => {
    const lines = ['#EXTM3U'];
    channels.forEach((ch) => {
      lines.push(`#EXTINF:-1 group-title="${ch.satellite}",${ch.name}`);
      lines.push(ch.streamUrl || `http://alexsakr.local/stream/${ch.serviceRef}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'audio/x-mpegurl;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alex-sakr-channels.m3u';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateNow = () => {
    const added = onRunChannelUpdate();
    if (added > 0) {
      setNotice({ kind: 'ok', text: `${t.channels.updatedMsg} (+${added})` });
    } else {
      setNotice({ kind: 'ok', text: t.channels.upToDateMsg });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#E7ECF2]">
            {t.channels.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
            {t.channels.subtitle}
            {lastUpdateLabel && (
              <span className="ms-2 font-mono text-xs text-amber-600 tabular-nums dark:text-amber-400">
                · {lastUpdateLabel}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUpdateNow}
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-[#0B0F14] transition-colors hover:bg-amber-400"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.channels.updateLatestBtn}</span>
          </button>

          <button
            type="button"
            onClick={openNewForm}
            className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-[#1E293B] dark:hover:bg-[#2A394D]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.channels.addChannelBtn}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".m3u,.m3u8,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D9DFE7] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#232F40] dark:bg-[#121821] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.channels.importM3u}</span>
          </button>

          <button
            type="button"
            onClick={handleExportM3u}
            className="flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D9DFE7] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#232F40] dark:bg-[#121821] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.channels.exportM3u}</span>
          </button>

          {hasCustomChannels && (
            <button
              type="button"
              onClick={onClearCustomChannels}
              className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-500/30 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.channels.clearCustom}</span>
            </button>
          )}
        </div>
      </div>

      {/* Auto-update toggle row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D9DFE7] bg-[#FFFFFF] px-4 py-2.5 text-xs dark:border-[#232F40] dark:bg-[#121821]">
        <span className="text-[#4B5563] dark:text-[#9AA6B6]">{t.channels.aerialHint}</span>
        <label className="flex cursor-pointer items-center gap-2 font-medium text-[#111827] dark:text-[#E7ECF2]">
          <input
            type="checkbox"
            checked={autoUpdateEnabled}
            onChange={onToggleAutoUpdate}
            className="h-4 w-4 accent-amber-500"
          />
          <span>{t.channels.autoUpdateLabel}</span>
        </label>
      </div>

      {notice && (
        <div
          className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-sm ${
            notice.kind === 'ok'
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
          >
            {t.modal.close}
          </button>
        </div>
      )}

      {/* Add / Edit Channel Form */}
      {showForm && (
        <form
          onSubmit={handleSaveSubmit}
          className="rounded-xl border border-amber-500/40 bg-[#FFFFFF] p-5 dark:bg-[#121821]"
        >
          <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
            {editingChannelId ? t.channels.editChannelTitle : t.channels.addChannelTitle}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                #
              </label>
              <input
                type="number"
                dir="ltr"
                value={chNumber}
                onChange={(e) => setChNumber(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.channelNameLabel}
              </label>
              <input
                type="text"
                required
                value={chName}
                onChange={(e) => setChName(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.satLabel}
              </label>
              <input
                type="text"
                value={chSat}
                onChange={(e) => setChSat(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.bouquets.all}
              </label>
              <select
                value={chBouquet}
                onChange={(e) => setChBouquet(e.target.value as Exclude<BouquetId, 'all' | 'favorites'>)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              >
                {EDITABLE_BOUQUETS.map((bq) => (
                  <option key={bq} value={bq}>
                    {t.channels.bouquets[bq]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.freqLabel}
              </label>
              <input
                type="number"
                dir="ltr"
                value={chFreq}
                onChange={(e) => setChFreq(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.polLabel}
              </label>
              <select
                value={chPol}
                onChange={(e) => setChPol(e.target.value as 'H' | 'V' | 'T')}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              >
                <option value="H">H (Satellite)</option>
                <option value="V">V (Satellite)</option>
                <option value="T">T (DVB-T2 Aerial)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.srLabel}
              </label>
              <input
                type="number"
                dir="ltr"
                value={chSr}
                onChange={(e) => setChSr(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.channels.streamOptionalLabel}
              </label>
              <input
                type="url"
                dir="ltr"
                value={chStream}
                onChange={(e) => setChStream(e.target.value)}
                placeholder="https://example.com/stream.m3u8"
                className="min-h-[38px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-xs text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[38px] rounded-lg bg-amber-500 px-5 text-xs font-semibold text-[#0B0F14] transition-colors hover:bg-amber-400"
            >
              {t.channels.saveChannelBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingChannelId(null);
              }}
              className="min-h-[38px] rounded-lg border border-[#D9DFE7] px-3.5 text-xs font-medium text-[#6B7280] dark:border-[#2A394D] dark:text-[#9AA6B6]"
            >
              {t.welcome.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {/* Search & Bouquet Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.channels.searchPlaceholder}
            className="min-h-[42px] w-full rounded-lg border border-[#D9DFE7] bg-[#FFFFFF] py-2 ps-9 pe-3 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-[#232F40] dark:bg-[#121821] dark:text-[#E7ECF2] dark:placeholder:text-[#707E92]"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#EAECEF] p-1 dark:bg-[#121821]">
          {BOUQUET_ORDER.map((bq) => {
            if (bq === 'custom' && !hasCustomChannels) return null;
            const active = selectedBouquet === bq;
            return (
              <button
                key={bq}
                type="button"
                onClick={() => setSelectedBouquet(bq)}
                className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                    : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]'
                }`}
              >
                {t.channels.bouquets[bq]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count readout */}
      <p className="text-xs text-[#6B7280] dark:text-[#707E92] tabular-nums">
        {filteredChannels.length} {t.channels.countSuffix}
      </p>

      {/* Channel List Table / Empty State */}
      {filteredChannels.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D9DFE7] bg-[#FFFFFF] p-10 text-center dark:border-[#232F40] dark:bg-[#121821]">
          <p className="text-base font-semibold text-[#111827] dark:text-[#E7ECF2]">{t.channels.emptyTitle}</p>
          <p className="mt-1 text-sm text-[#6B7280] dark:text-[#9AA6B6]">{t.channels.emptyDesc}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] dark:border-[#232F40] dark:bg-[#121821]">
          <table className="w-full min-w-[680px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-[#D9DFE7] bg-[#F8F9FA] text-xs font-medium text-[#6B7280] dark:border-[#232F40] dark:bg-[#0F151E] dark:text-[#707E92]">
                <th className="w-16 px-4 py-3 text-start">{t.channels.tableHeaders.num}</th>
                <th className="px-4 py-3 text-start">{t.channels.tableHeaders.channel}</th>
                <th className="px-4 py-3 text-start">{t.channels.tableHeaders.frequency}</th>
                <th className="px-4 py-3 text-start">{t.channels.tableHeaders.satellite}</th>
                <th className="px-4 py-3 text-start">{t.channels.tableHeaders.signal}</th>
                <th className="w-44 px-4 py-3 text-end">{t.channels.tableHeaders.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECEF] dark:divide-[#1D2736]">
              {filteredChannels.map((ch) => {
                const isFav = favoriteIds.includes(ch.id);
                const isCurrent = ch.id === currentChannelId;
                return (
                  <tr
                    key={ch.id}
                    className={`transition-colors hover:bg-[#F4F5F7] dark:hover:bg-[#18212E] ${
                      isCurrent ? 'bg-amber-500/8 dark:bg-amber-500/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#6B7280] tabular-nums dark:text-[#9AA6B6]">
                      {String(ch.number).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onTuneChannel(ch)}
                        className="flex flex-col text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <span
                          className={`font-semibold ${
                            isCurrent
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-[#111827] dark:text-[#E7ECF2]'
                          }`}
                        >
                          {ch.name}
                        </span>
                        <span className="mt-0.5 text-xs text-[#6B7280] dark:text-[#707E92]">
                          {t.channels.bouquets[ch.bouquet]} · {ch.resolution} · {ch.audioLang}
                          {ch.uhfChannel ? ` · ${ch.uhfChannel}` : ''}
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#4B5563] tabular-nums dark:text-[#9AA6B6]">
                      {ch.frequency > 0
                        ? ch.polarization === 'T'
                          ? `${ch.frequency} MHz · 8 MHz`
                          : `${ch.frequency} ${ch.polarization} / ${ch.symbolRate}`
                        : 'IP / HTTP'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4B5563] dark:text-[#9AA6B6]">{ch.satellite}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      <span
                        className={
                          ch.snrBase >= 80
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }
                      >
                        {ch.snrBase}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditForm(ch)}
                          aria-label={t.channels.editChannelBtn}
                          title={t.channels.editChannelBtn}
                          className="flex h-8.5 w-8.5 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-black/5 hover:text-amber-600 dark:text-[#9AA6B6] dark:hover:bg-white/5 dark:hover:text-amber-400"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(ch.id)}
                          aria-label={isFav ? t.channels.removeFavorite : t.channels.addFavorite}
                          title={isFav ? t.channels.removeFavorite : t.channels.addFavorite}
                          className={`flex h-8.5 w-8.5 items-center justify-center rounded-lg transition-colors ${
                            isFav
                              ? 'text-amber-500 hover:bg-amber-500/15'
                              : 'text-[#6B7280] hover:bg-black/5 dark:text-[#707E92] dark:hover:bg-white/5'
                          }`}
                        >
                          <Star className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} aria-hidden="true" />
                        </button>
                        {ch.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteChannel(ch.id)}
                            aria-label={t.channels.deleteChannelBtn}
                            title={t.channels.deleteChannelBtn}
                            className="flex h-8.5 w-8.5 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-[#707E92] dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onTuneChannel(ch)}
                          className="flex min-h-[34px] items-center gap-1 whitespace-nowrap rounded-lg bg-[#111827] px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                        >
                          <Play className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                          <span>{t.channels.watchNow}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
