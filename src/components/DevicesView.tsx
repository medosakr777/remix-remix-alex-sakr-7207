import {
  Camera,
  Check,
  Copy,
  Download,
  Globe,
  LogOut,
  Mail,
  MessageCircle,
  Moon,
  Music,
  Phone,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Shield,
  Square,
  Sun,
  Trash2,
  Trophy,
  Upload,
  User,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  BRAND_LOGO_URL,
  DEFAULT_OPENWEBIF_ENDPOINT,
  DEVELOPER_EMAILS,
  LOGO_PRESETS,
  SUPPORT_PHONE,
  SUPPORT_WHATSAPP_URL,
} from '../data/demoData';
import { PWAInstallButton } from './PWAInstallButton';
import { Translations } from '../i18n';
import {
  CommandLogEntry,
  Language,
  ReceiverProfile,
  ReceiverProtocol,
  ThemeMode,
} from '../types';
import { BuiltInTrackId } from '../utils/audio';
import {
  DEFAULT_OPENWEBIF_TIMEOUT_MS,
  buildPowerUrl,
  buildReceiverBaseUrl,
  dispatchReceiverRequest,
} from '../utils/openwebif';
import {
  MAX_BACKUP_BYTES,
  isSafeRasterImageMime,
  sanitizeHttpsUrl,
  sanitizeImageUrl,
  sanitizePort,
  sanitizeReceiverHost,
} from '../utils/security';

interface DevicesViewProps {
  receivers: ReceiverProfile[];
  activeReceiverId: string;
  onSelectReceiver: (id: string) => void;
  onAddReceiver: (profile: ReceiverProfile) => void;
  onDeleteReceiver: (id: string) => void;
  commandLog: CommandLogEntry[];
  onClearLog: () => void;
  onQuickPowerAction: (action: 'standby' | 'restart_gui' | 'reboot' | 'screenshot') => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  welcomeName: string;
  onSaveWelcomeName: (name: string) => void;
  customBrandName: string;
  onSaveBrandName: (name: string) => void;
  customLogoUrl: string;
  onSaveLogoUrl: (dataUrl: string) => void;
  isAnthemPlaying: boolean;
  onToggleAnthem: () => void;
  activeTrackId: BuiltInTrackId;
  onSelectTrackId: (track: BuiltInTrackId) => void;
  anthemVolume: number;
  onChangeAnthemVolume: (vol: number) => void;
  customAnthemName: string;
  onUploadCustomAnthem: (file: File) => void;
  onResetCustomAnthem: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => boolean;
  onReplayWelcome: () => void;
  userEmail?: string | null;
  userName?: string | null;
  userPhotoUrl?: string | null;
  onSignOut: () => void;
  onDeleteAccount: () => Promise<void>;
  onOpenPrivacyPolicy: () => void;
  t: Translations;
}

export function DevicesView({
  receivers,
  activeReceiverId,
  onSelectReceiver,
  onAddReceiver,
  onDeleteReceiver,
  commandLog,
  onClearLog,
  onQuickPowerAction,
  lang,
  onChangeLang,
  theme,
  onChangeTheme,
  soundEnabled,
  onToggleSound,
  welcomeName,
  onSaveWelcomeName,
  customBrandName,
  onSaveBrandName,
  customLogoUrl,
  onSaveLogoUrl,
  isAnthemPlaying,
  onToggleAnthem,
  activeTrackId,
  onSelectTrackId,
  anthemVolume,
  onChangeAnthemVolume,
  customAnthemName,
  onUploadCustomAnthem,
  onResetCustomAnthem,
  onExportBackup,
  onImportBackup,
  onReplayWelcome,
  userEmail,
  userName,
  userPhotoUrl,
  onSignOut,
  onDeleteAccount,
  onOpenPrivacyPolicy,
  t,
}: DevicesViewProps) {
  const activeReceiver = receivers.find((r) => r.id === activeReceiverId) || receivers[0];
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [protocol, setProtocol] = useState<ReceiverProtocol>('openwebif');
  const [host, setHost] = useState(DEFAULT_OPENWEBIF_ENDPOINT.host);
  const [port, setPort] = useState(String(DEFAULT_OPENWEBIF_ENDPOINT.port));
  const [useHttps, setUseHttps] = useState(DEFAULT_OPENWEBIF_ENDPOINT.useHttps);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [testState, setTestState] = useState<{ id: string; loading: boolean; ok?: boolean; message?: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [draftWelcomeName, setDraftWelcomeName] = useState(welcomeName);
  const [draftBrandName, setDraftBrandName] = useState(customBrandName);
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [anthemError, setAnthemError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const anthemInputRef = useRef<HTMLInputElement>(null);

  const handleConfirmDeleteAccount = async () => {
    setDeleteError(null);
    setDeletingAccount(true);
    try {
      await onDeleteAccount();
      setConfirmingDelete(false);
    } catch (error) {
      const code = (error as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        setDeleteError(t.welcome.deleteAccountError);
      } else {
        setDeleteError(t.welcome.deleteAccountError);
      }
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleAnthemFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setAnthemError(t.welcome.anthemErrorMsg);
      e.target.value = '';
      return;
    }
    setAnthemError(null);
    onUploadCustomAnthem(file);
    e.target.value = '';
  };

  const handleLogoFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSafeRasterImageMime(file.type) || file.size > 2 * 1024 * 1024) {
      setLogoError(t.welcome.logoErrorMsg);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const safeDataUrl = typeof reader.result === 'string' ? sanitizeImageUrl(reader.result) : '';
      if (safeDataUrl) {
        onSaveLogoUrl(safeDataUrl);
        setLogoError(null);
      } else {
        setLogoError(t.welcome.logoErrorMsg);
      }
    };
    reader.onerror = () => setLogoError(t.welcome.logoErrorMsg);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  useEffect(() => {
    setDraftWelcomeName(welcomeName);
  }, [welcomeName]);

  useEffect(() => {
    setDraftBrandName(customBrandName);
  }, [customBrandName]);

  const handleBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setBackupNotice({ ok: false, text: t.devices.backupError });
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const ok = onImportBackup(text);
      setBackupNotice({ ok, text: ok ? t.devices.backupSuccess : t.devices.backupError });
    } catch {
      setBackupNotice({ ok: false, text: t.devices.backupError });
    } finally {
      e.target.value = '';
    }
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeHost = sanitizeReceiverHost(host);
    if (!name.trim() || !safeHost) return;
    const safePort = sanitizePort(port, useHttps);
    const profile: ReceiverProfile = {
      id: `rx-${Date.now()}`,
      name: name.trim().slice(0, 80),
      protocol,
      host: safeHost,
      port: safePort,
      useHttps,
      username: username.trim().slice(0, 80) || undefined,
      password: password || undefined,
      model: protocol === 'satip' ? 'SAT>IP Tuner' : 'Enigma2 / HTTP',
    };
    onAddReceiver(profile);
    setName('');
    setHost(DEFAULT_OPENWEBIF_ENDPOINT.host);
    setPort(String(DEFAULT_OPENWEBIF_ENDPOINT.port));
    setUseHttps(DEFAULT_OPENWEBIF_ENDPOINT.useHttps);
    setUsername('');
    setPassword('');
    setShowAddForm(false);
  };

  const handleTest = async (profile: ReceiverProfile) => {
    setTestState({ id: profile.id, loading: true });
    if (profile.isDemo || profile.protocol === 'demo') {
      await new Promise((r) => window.setTimeout(r, 250));
      setTestState({ id: profile.id, loading: false, ok: true, message: t.devices.testDemoOk });
      return;
    }
    const url = `${buildReceiverBaseUrl(profile)}/api/about`;
    const res = await dispatchReceiverRequest(profile, url, DEFAULT_OPENWEBIF_TIMEOUT_MS);
    setTestState({
      id: profile.id,
      loading: false,
      ok: res.ok,
      message: res.ok ? t.devices.testHttpOk : t.devices.testCorsFail,
    });
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedUrl(text);
      window.setTimeout(() => setCopiedUrl(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const sampleEndpoints = [
    { label: 'RCU Power', url: `${buildReceiverBaseUrl(activeReceiver)}/web/remotecontrol?command=116` },
    { label: 'Device Info', url: `${buildReceiverBaseUrl(activeReceiver)}/api/about` },
    { label: 'Screenshot', url: `${buildReceiverBaseUrl(activeReceiver)}/grab?format=jpg&mode=all` },
    { label: 'Restart GUI', url: buildPowerUrl(activeReceiver, 3) },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] dark:text-[#E7ECF2]">
            {t.devices.title}
          </h1>
          <p className="mt-1 text-sm text-[#4B5563] dark:text-[#9AA6B6]">{t.devices.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="flex min-h-[40px] w-fit items-center gap-2 whitespace-nowrap rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.devices.addReceiver}</span>
        </button>
      </div>

      {/* Add Receiver Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]"
        >
          <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
            {t.devices.addReceiver}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.nameLabel}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="غرفة الجلوس — Zgemma"
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.protocolLabel}
              </label>
              <select
                value={protocol}
                onChange={(e) => setProtocol(e.target.value as ReceiverProtocol)}
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              >
                <option value="openwebif">{t.devices.protocols.openwebif}</option>
                <option value="satip">{t.devices.protocols.satip}</option>
                <option value="custom">{t.devices.protocols.custom}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.hostLabel}
              </label>
              <input
                type="text"
                dir="ltr"
                required
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="192.168.1.105"
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.portLabel}
              </label>
              <input
                type="number"
                dir="ltr"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.usernameLabel}
              </label>
              <input
                type="text"
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#4B5563] dark:text-[#9AA6B6]">
                {t.devices.passwordLabel}
              </label>
              <input
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
              />
            </div>
          </div>

          <label className="mt-4 flex w-fit items-center gap-2 text-xs text-[#4B5563] dark:text-[#9AA6B6]">
            <input
              type="checkbox"
              checked={useHttps}
              onChange={(e) => setUseHttps(e.target.checked)}
              className="accent-amber-500"
            />
            <span>{t.devices.httpsLabel}</span>
          </label>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-amber-500 px-5 py-2 text-xs font-semibold text-[#0B0F14] transition-colors hover:bg-amber-400"
            >
              {t.devices.saveBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[40px] rounded-lg border border-[#D9DFE7] px-4 py-2 text-xs font-medium text-[#4B5563] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
            >
              {t.devices.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Saved Receivers */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] dark:border-[#232F40] dark:bg-[#121821]">
            <div className="border-b border-[#EAECEF] px-5 py-3.5 dark:border-[#202B3B]">
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                {t.devices.savedTitle}
              </h2>
            </div>

            <div className="divide-y divide-[#EAECEF] dark:divide-[#1D2736]">
              {receivers.map((rx) => {
                const isActive = rx.id === activeReceiverId;
                const currentTest = testState?.id === rx.id ? testState : null;
                return (
                  <div key={rx.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-[#111827] dark:text-[#E7ECF2]">{rx.name}</p>
                          {isActive && (
                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                              · {t.devices.activeLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-xs text-[#6B7280] tabular-nums dark:text-[#707E92]">
                          {t.devices.protocols[rx.protocol]} · {rx.host}:{rx.port}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTest(rx)}
                          className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                        >
                          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{currentTest?.loading ? t.devices.testingLabel : t.devices.testBtn}</span>
                        </button>

                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => onSelectReceiver(rx.id)}
                            className="min-h-[34px] rounded-lg bg-[#111827] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                          >
                            {t.devices.activateBtn}
                          </button>
                        )}

                        {!rx.isDemo && (
                          <button
                            type="button"
                            onClick={() => onDeleteReceiver(rx.id)}
                            aria-label={t.devices.deleteBtn}
                            className="flex h-8.5 w-8.5 items-center justify-center rounded-lg text-[#6B7280] transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {currentTest?.message && (
                      <p
                        className={`mt-2.5 text-xs ${
                          currentTest.ok
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {currentTest.message}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* OpenWebif Direct URLs */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.devices.openwebifRefTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280] dark:text-[#9AA6B6]">
              {t.devices.corsNotice}
            </p>
            <div className="mt-4 divide-y divide-[#EAECEF] dark:divide-[#1D2736]">
              {sampleEndpoints.map((ep) => (
                <div key={ep.label} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#111827] dark:text-[#E7ECF2]">{ep.label}</p>
                    <p dir="ltr" className="truncate font-mono text-[11px] text-[#6B7280] dark:text-[#707E92]">
                      {ep.url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(ep.url)}
                    className="flex shrink-0 items-center gap-1 text-xs font-medium text-[#4B5563] hover:text-amber-600 dark:text-[#9AA6B6] dark:hover:text-amber-400"
                  >
                    {copiedUrl === ep.url ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedUrl === ep.url ? t.devices.copied : t.devices.copy}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Settings, Power Actions & Recent Command Log */}
        <div className="space-y-6 lg:col-span-5">
          {/* App Preferences */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.devices.settingsTitle}
            </h2>

            <div className="mt-4 space-y-4">
              {/* Signed-In Account, Sign Out & Delete Account */}
              {userEmail && (
                <div className="space-y-3 rounded-lg border border-[#EAECEF] bg-[#F8F9FA] p-3 dark:border-[#202B3B] dark:bg-[#0D131B]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {sanitizeHttpsUrl(userPhotoUrl, 512) ? (
                        <img
                          src={sanitizeHttpsUrl(userPhotoUrl, 512)}
                          alt={userName || userEmail}
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          <User className="h-4 w-4" aria-hidden="true" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#111827] dark:text-[#E7ECF2]">
                          {userName || t.welcome.authAccountLabel}
                        </p>
                        <p dir="ltr" className="truncate font-mono text-[11px] text-[#6B7280] dark:text-[#707E92]">
                          {userEmail}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.welcome.authSignOutBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingDelete((prev) => !prev);
                          setDeleteError(null);
                        }}
                        className="flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-red-500/40 px-3 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.welcome.deleteAccountBtn}</span>
                      </button>
                    </div>
                  </div>

                  {confirmingDelete && (
                    <div className="space-y-2.5 rounded-lg border border-red-500/35 bg-red-500/8 p-3">
                      <p className="text-xs leading-relaxed text-red-700 dark:text-red-300">
                        {t.welcome.deleteAccountPrompt}
                      </p>
                      {deleteError && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">{deleteError}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={handleConfirmDeleteAccount}
                          className="flex min-h-[34px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.welcome.deleteAccountConfirmBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={() => {
                            setConfirmingDelete(false);
                            setDeleteError(null);
                          }}
                          className="min-h-[34px] rounded-lg border border-[#D9DFE7] px-3 py-1 text-xs font-medium text-[#4B5563] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                        >
                          {t.welcome.cancelBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Language Switch */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  <span>{t.devices.languageLabel}</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#EAECEF] p-0.5 dark:bg-[#1A2330]">
                  {(['ar', 'en', 'fr'] as Language[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLang(code)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        lang === code
                          ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-amber-500 dark:text-[#0B0F14]'
                          : 'text-[#4B5563] dark:text-[#9AA6B6]'
                      }`}
                    >
                      {code === 'ar' ? 'العربية' : code.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Switch */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                  {theme === 'dark' ? (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Sun className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{t.devices.themeLabel}</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#EAECEF] p-0.5 dark:bg-[#1A2330]">
                  <button
                    type="button"
                    onClick={() => onChangeTheme('dark')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      theme === 'dark'
                        ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-amber-500 dark:text-[#0B0F14]'
                        : 'text-[#4B5563] dark:text-[#9AA6B6]'
                    }`}
                  >
                    {t.devices.darkMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme('light')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      theme === 'light'
                        ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-amber-500 dark:text-[#0B0F14]'
                        : 'text-[#4B5563] dark:text-[#9AA6B6]'
                    }`}
                  >
                    {t.devices.lightMode}
                  </button>
                </div>
              </div>

              {/* Remote Click Sound */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{t.devices.soundFeedbackLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                    soundEnabled
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-[#D9DFE7] text-[#6B7280] dark:border-[#2A394D] dark:text-[#9AA6B6]'
                  }`}
                >
                  {soundEnabled ? t.devices.enabled : t.devices.disabled}
                </button>
              </div>

              {/* Champions Night Anthem Music */}
              <div className="border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                    <Music className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    <span>{t.welcome.anthemSettingsLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleAnthem}
                    className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                      isAnthemPlaying
                        ? 'border-amber-500 bg-amber-500 text-[#0B0F14]'
                        : 'border-amber-500/45 bg-amber-500/12 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {isAnthemPlaying ? (
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    ) : (
                      <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isAnthemPlaying ? t.welcome.anthemStopLabel : t.welcome.anthemPlayLabel}</span>
                  </button>
                </div>

                <div className="mt-3 flex items-center gap-1 rounded-lg bg-[#EAECEF] p-0.5 dark:bg-[#1A2330]">
                  {(['european_nights', 'mon_amour'] as BuiltInTrackId[]).map((trackId) => {
                    const selected = !customAnthemName && activeTrackId === trackId;
                    return (
                      <button
                        key={trackId}
                        type="button"
                        onClick={() => onSelectTrackId(trackId)}
                        className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-amber-500 dark:text-[#0B0F14]'
                            : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]'
                        }`}
                      >
                        {trackId === 'european_nights'
                          ? t.welcome.trackEuropeanLabel
                          : t.welcome.trackMonAmourLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#6B7280] dark:text-[#9AA6B6]" aria-hidden="true" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(anthemVolume * 100)}
                    onChange={(e) => onChangeAnthemVolume(Number(e.target.value) / 100)}
                    className="h-1.5 flex-1 accent-amber-500"
                  />
                  <span className="w-9 text-end font-mono text-xs text-[#4B5563] tabular-nums dark:text-[#9AA6B6]">
                    {Math.round(anthemVolume * 100)}%
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    ref={anthemInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleAnthemFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => anthemInputRef.current?.click()}
                    className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.welcome.anthemUploadBtn}</span>
                  </button>
                  {customAnthemName && (
                    <button
                      type="button"
                      onClick={() => {
                        onResetCustomAnthem();
                        setAnthemError(null);
                      }}
                      className="min-h-[34px] rounded-lg border border-[#D9DFE7] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                    >
                      {t.welcome.anthemResetBtn}
                    </button>
                  )}
                </div>
                <p className="mt-1.5 truncate text-[11px] text-[#6B7280] dark:text-[#707E92]">
                  {customAnthemName ||
                    (activeTrackId === 'mon_amour'
                      ? t.welcome.trackMonAmourLabel
                      : t.welcome.anthemDefaultName)}
                </p>
                {anthemError && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">{anthemError}</p>
                )}
              </div>

              {/* Custom App Brand Name */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveBrandName(draftBrandName.trim());
                }}
                className="border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]"
              >
                <label
                  htmlFor="settings-brand-name"
                  className="mb-2 block text-sm text-[#4B5563] dark:text-[#9AA6B6]"
                >
                  {t.welcome.brandNameLabel}
                </label>
                <div className="flex gap-2">
                  <input
                    id="settings-brand-name"
                    type="text"
                    maxLength={32}
                    value={draftBrandName}
                    onChange={(e) => setDraftBrandName(e.target.value)}
                    placeholder={t.welcome.brandNamePlaceholder}
                    className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
                  />
                  <button
                    type="submit"
                    className="min-h-[38px] shrink-0 rounded-lg bg-[#111827] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                  >
                    {t.welcome.saveBtn}
                  </button>
                  {customBrandName && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftBrandName('');
                        onSaveBrandName('');
                      }}
                      className="min-h-[38px] shrink-0 rounded-lg border border-[#D9DFE7] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                    >
                      {t.welcome.brandResetBtn}
                    </button>
                  )}
                </div>
              </form>

              {/* Custom Internal Logo Uploader */}
              <div className="border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]">
                <p className="mb-2.5 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                  {t.welcome.logoLabel}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-amber-500/40 bg-[#08132B]">
                    <img
                      src={sanitizeImageUrl(customLogoUrl) || BRAND_LOGO_URL}
                      alt={t.welcome.logoLabel}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleLogoFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.welcome.logoUploadBtn}</span>
                    </button>
                    {customLogoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          onSaveLogoUrl('');
                          setLogoError(null);
                        }}
                        className="min-h-[36px] rounded-lg border border-[#D9DFE7] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                      >
                        {t.welcome.logoResetBtn}
                      </button>
                    )}
                  </div>
                </div>
                {logoError && (
                  <p className="mt-2 text-xs text-red-600 dark:text-red-400">{logoError}</p>
                )}

                {/* Built-in Football & Cinema Logo Gallery */}
                <div className="mt-4">
                  <p className="mb-2 text-xs font-medium text-[#6B7280] dark:text-[#9AA6B6]">
                    {t.welcome.logoGalleryLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {LOGO_PRESETS.map((preset) => {
                      const activeUrl = customLogoUrl || BRAND_LOGO_URL;
                      const isSelected = activeUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            onSaveLogoUrl(preset.url === BRAND_LOGO_URL ? '' : preset.url);
                            setLogoError(null);
                          }}
                          className={`group overflow-hidden rounded-lg border text-start transition-colors ${
                            isSelected
                              ? 'border-amber-500 ring-1 ring-amber-500/40'
                              : 'border-[#D9DFE7] hover:border-amber-500/60 dark:border-[#2A394D]'
                          }`}
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-[#08132B]">
                            <img
                              src={preset.url}
                              alt={preset.label[lang]}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            {isSelected && (
                              <span className="absolute end-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-[#0B0F14]">
                                <Check className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{t.welcome.logoSelectedLabel}</span>
                              </span>
                            )}
                          </div>
                          <p className="truncate bg-[#F8F9FA] px-2 py-1.5 text-[11px] font-medium text-[#111827] dark:bg-[#0D131B] dark:text-[#E7ECF2]">
                            {preset.label[lang]}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Welcome Name */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveWelcomeName(draftWelcomeName.trim());
                }}
                className="border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]"
              >
                <label
                  htmlFor="settings-welcome-name"
                  className="mb-2 flex items-center gap-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  <span>{t.welcome.nameLabel}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="settings-welcome-name"
                    type="text"
                    maxLength={40}
                    value={draftWelcomeName}
                    onChange={(e) => setDraftWelcomeName(e.target.value)}
                    placeholder={t.welcome.namePlaceholder}
                    className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
                  />
                  <button
                    type="submit"
                    className="min-h-[38px] shrink-0 rounded-lg bg-[#111827] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                  >
                    {t.welcome.saveBtn}
                  </button>
                  {welcomeName && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftWelcomeName('');
                        onSaveWelcomeName('');
                      }}
                      className="min-h-[38px] shrink-0 rounded-lg border border-[#D9DFE7] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                    >
                      {t.welcome.clearBtn}
                    </button>
                  )}
                </div>
              </form>

              {/* Backup / Restore JSON */}
              <div className="border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]">
                <p className="mb-2 text-sm text-[#4B5563] dark:text-[#9AA6B6]">
                  {t.devices.backupTitle}
                </p>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleBackupFile}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onExportBackup}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.devices.exportBackup}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => backupInputRef.current?.click()}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.devices.importBackup}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReplayWelcome}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-500/10 dark:text-amber-300"
                  >
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.devices.replayWelcomeBtn}</span>
                  </button>
                  <PWAInstallButton t={t} />
                  <button
                    type="button"
                    onClick={onOpenPrivacyPolicy}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3 py-1.5 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#EAECEF] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:bg-[#1A2330] dark:hover:text-[#E7ECF2]"
                  >
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.welcome.privacyPolicyBtn}</span>
                  </button>
                </div>
                {backupNotice && (
                  <p
                    className={`mt-2 text-xs ${
                      backupNotice.ok
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {backupNotice.text}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Technical Support Card */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.devices.supportTitle}
            </h2>
            <p className="mt-1 text-xs text-[#6B7280] dark:text-[#9AA6B6]">
              {t.devices.supportSubtitle}
            </p>
            <p dir="ltr" className="mt-3 text-start font-mono text-2xl font-bold tracking-wide text-amber-600 tabular-nums dark:text-amber-400">
              {SUPPORT_PHONE}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.devices.callBtn}</span>
              </a>
              <a
                href={SUPPORT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/12 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.devices.whatsappBtn}</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy(SUPPORT_PHONE)}
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D9DFE7] px-3.5 py-2 text-xs font-medium text-[#4B5563] transition-colors hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
              >
                {copiedUrl === SUPPORT_PHONE ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedUrl === SUPPORT_PHONE ? t.devices.copied : t.devices.copy}</span>
              </button>
            </div>

            <div className="mt-5 border-t border-[#EAECEF] pt-4 dark:border-[#202B3B]">
              <h3 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                {t.devices.developerAccountTitle}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                {t.devices.developerAccountSubtitle}
              </p>
              <div className="mt-3 space-y-2">
                {DEVELOPER_EMAILS.map((email) => (
                  <div
                    key={email}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EAECEF] bg-[#F8F9FA] px-3 py-2 dark:border-[#202B3B] dark:bg-[#0D131B]"
                  >
                    <a
                      href={`mailto:${email}`}
                      dir="ltr"
                      className="flex min-w-0 items-center gap-2 font-mono text-xs font-medium text-[#111827] transition-colors hover:text-amber-600 dark:text-[#E7ECF2] dark:hover:text-amber-400"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                      <span className="truncate">{email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(email)}
                      className="flex shrink-0 items-center gap-1 rounded-md border border-[#D9DFE7] px-2.5 py-1 text-[11px] font-medium text-[#4B5563] transition-colors hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                    >
                      {copiedUrl === email ? (
                        <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      )}
                      <span>{copiedUrl === email ? t.devices.copied : t.devices.copy}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Receiver Power Actions */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
              {t.devices.powerActionsTitle}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onQuickPowerAction('standby')}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D9DFE7] px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
              >
                <Power className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
                <span>{t.devices.actionStandby}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickPowerAction('restart_gui')}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D9DFE7] px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{t.devices.actionRestartGui}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickPowerAction('reboot')}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D9DFE7] px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                <span>{t.devices.actionReboot}</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickPowerAction('screenshot')}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#D9DFE7] px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
              >
                <Camera className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                <span>{t.devices.actionScreenshot}</span>
              </button>
            </div>
          </div>

          {/* Command History */}
          <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-5 dark:border-[#232F40] dark:bg-[#121821]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#E7ECF2]">
                {t.devices.commandLogTitle}
              </h2>
              {commandLog.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLog}
                  className="text-xs text-[#6B7280] hover:text-[#111827] dark:text-[#707E92] dark:hover:text-[#E7ECF2]"
                >
                  {t.devices.clearLog}
                </button>
              )}
            </div>
            {commandLog.length === 0 ? (
              <p className="mt-3 text-xs text-[#6B7280] dark:text-[#707E92]">{t.remote.noCommandYet}</p>
            ) : (
              <div className="mt-3 max-h-48 divide-y divide-[#EAECEF] overflow-y-auto dark:divide-[#1D2736]">
                {commandLog.slice(0, 12).map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                    <span className="font-mono font-medium text-[#111827] dark:text-[#E7ECF2]">{item.key}</span>
                    <span className="font-mono text-[11px] text-[#6B7280] tabular-nums dark:text-[#707E92]">
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
