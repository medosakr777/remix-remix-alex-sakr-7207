import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { Check, Clock, MessageCircle, Music, Pencil, Phone, Play, Send, Square, Tv } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import { ChannelsView } from './components/ChannelsView';
import { ConnectModal } from './components/ConnectModal';
import { DevicesView } from './components/DevicesView';
import { EpgView } from './components/EpgView';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';
import { ReceiverScreen } from './components/ReceiverScreen';
import { RemotePad } from './components/RemotePad';
import { SignalAndToolsView } from './components/SignalAndToolsView';
import { TopBar } from './components/TopBar';
import { WelcomeSplash } from './components/WelcomeSplash';
import { auth, deleteUserAccount, syncUserProfile } from './firebase';
import {
  AUDIO_TRACKS,
  BRAND_LOGO_URL,
  DEFAULT_APP_NAME,
  DEFAULT_LANG,
  DEFAULT_RECEIVERS,
  DEFAULT_WELCOME_NAME,
  DEMO_CHANNELS,
  DEMO_EPG,
  ENABLE_DEMO_DATA,
  LATEST_CHANNEL_UPDATES,
  LOGO_PRESETS,
  SUPPORT_PHONE,
  SUPPORT_WHATSAPP_URL,
} from './data/demoData';
import { TRANSLATIONS } from './i18n';
import {
  Channel,
  CommandLogEntry,
  Language,
  ReceiverProfile,
  ReceiverRuntimeState,
  RemoteActionKey,
  TabId,
  ThemeMode,
} from './types';
import { BuiltInTrackId, playKeyClick, setAnthemVolume, startAnthem, stopAnthem } from './utils/audio';
import {
  buildCommandUrl,
  buildMessageUrl,
  buildPowerUrl,
  buildReceiverBaseUrl,
  buildZapUrl,
  dispatchReceiverRequest,
} from './utils/openwebif';
import {
  sanitizeBackupPayload,
  sanitizeImageUrl,
  sanitizeMediaUrl,
  stripReceiverSecrets,
} from './utils/security';

const STORAGE_KEYS = {
  lang: 'alexsakr_lang_v1',
  theme: 'alexsakr_theme_v1',
  sound: 'alexsakr_sound_v1',
  favorites: 'alexsakr_favs_v1',
  reminders: 'alexsakr_reminders_v1',
  receivers: 'alexsakr_receivers_v1',
  activeRx: 'alexsakr_active_rx_v1',
  channels: 'alexsakr_channels_v2',
  autoUpdate: 'alexsakr_auto_update_v1',
  lastUpdate: 'alexsakr_last_update_v1',
  welcomeName: 'alexsakr_welcome_name_v1',
  brandName: 'alexsakr_brand_name_v1',
  logoUrl: 'alexsakr_logo_url_v1',
  anthemVolume: 'alexsakr_anthem_vol_v1',
  activeTrack: 'alexsakr_track_id_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => readStorage<Language>(STORAGE_KEYS.lang, DEFAULT_LANG));
  const [theme, setTheme] = useState<ThemeMode>(() => readStorage<ThemeMode>(STORAGE_KEYS.theme, 'dark'));
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStorage<boolean>(STORAGE_KEYS.sound, true));
  const [welcomeName, setWelcomeName] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.welcomeName, DEFAULT_WELCOME_NAME)
  );
  const [customBrandName, setCustomBrandName] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.brandName, DEFAULT_APP_NAME)
  );
  const [customLogoUrl, setCustomLogoUrl] = useState<string>(() =>
    sanitizeImageUrl(readStorage<string>(STORAGE_KEYS.logoUrl, ''))
  );
  const [isAnthemPlaying, setIsAnthemPlaying] = useState(false);
  const [anthemVolume, setAnthemVolumeState] = useState<number>(() =>
    readStorage<number>(STORAGE_KEYS.anthemVolume, 0.72)
  );
  const [activeTrackId, setActiveTrackId] = useState<BuiltInTrackId>(() =>
    readStorage<BuiltInTrackId>(STORAGE_KEYS.activeTrack, 'european_nights')
  );
  const [customAnthemUrl, setCustomAnthemUrl] = useState<string>('');
  const [customAnthemName, setCustomAnthemName] = useState<string>('');
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const syncedUidRef = useRef<string | null>(null);
  const [showWelcomeSplash, setShowWelcomeSplash] = useState(true);
  const [editingWelcome, setEditingWelcome] = useState(false);
  const [welcomeDraft, setWelcomeDraft] = useState('');
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<TabId>('remote');
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [autoUpdateEnabled, setAutoUpdateEnabled] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.autoUpdate, true)
  );
  const [lastUpdateLabel, setLastUpdateLabel] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.lastUpdate, '')
  );

  const [channels, setChannels] = useState<Channel[]>(() => {
    const saved = readStorage<Channel[]>(STORAGE_KEYS.channels, []);
    if (saved.length === 0) return ENABLE_DEMO_DATA ? DEMO_CHANNELS : [DEMO_CHANNELS[0]];
    const defaultById = new Map(DEMO_CHANNELS.map((c) => [c.id, c]));
    const oldBackdrops = new Set([
      '/src/assets/images/tv_sports_stadium_1798178606370.jpg',
      '/src/assets/images/tv_cinema_dramatic_1798178606183.jpg',
    ]);
    return saved.map((ch) => {
      const fresh = defaultById.get(ch.id);
      if (fresh && (!ch.backdropUrl || oldBackdrops.has(ch.backdropUrl)) && fresh.backdropUrl) {
        return { ...ch, backdropUrl: fresh.backdropUrl };
      }
      return ch;
    });
  });

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, ['ch-1', 'air-1', 'ch-2', 'ch-4'])
  );
  const [reminderIds, setReminderIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.reminders, [])
  );
  const [receivers, setReceivers] = useState<ReceiverProfile[]>(() => {
    const saved = readStorage<ReceiverProfile[]>(STORAGE_KEYS.receivers, []);
    const list = saved.length > 0 ? saved : DEFAULT_RECEIVERS;
    return list.map(stripReceiverSecrets);
  });
  const [activeReceiverId, setActiveReceiverId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.activeRx, DEFAULT_RECEIVERS[0].id)
  );

  const [commandLog, setCommandLog] = useState<CommandLogEntry[]>([]);
  const [streamInput, setStreamInput] = useState('');
  const [activeCustomStreamUrl, setActiveCustomStreamUrl] = useState('');
  const [tvMessageInput, setTvMessageInput] = useState('');

  const [rxState, setRxState] = useState<ReceiverRuntimeState>({
    isPoweredOn: true,
    isMuted: false,
    volume: 68,
    currentChannelId: DEMO_CHANNELS[0].id,
    previousChannelId: DEMO_CHANNELS[1].id,
    isPaused: false,
    isRecording: false,
    recordSeconds: 0,
    audioTrackIndex: 0,
    subtitleEnabled: false,
    aspectMode: '16:9',
    showInfoBanner: true,
    showVolumeBar: false,
    showMiniEpg: false,
    showMenu: false,
    menuIndex: 0,
    osdMessage: null,
    numericBuffer: '',
    isZapping: false,
  });

  const t = TRANSLATIONS[lang];
  const displayBrandName = customBrandName.trim() || DEFAULT_APP_NAME;
  const activeReceiver = useMemo(
    () => receivers.find((r) => r.id === activeReceiverId) || receivers[0],
    [receivers, activeReceiverId]
  );
  const currentChannel = useMemo(
    () => channels.find((c) => c.id === rxState.currentChannelId) || channels[0] || DEMO_CHANNELS[0],
    [channels, rxState.currentChannelId]
  );

  const currentChannelEpg = useMemo(
    () =>
      DEMO_EPG.filter((p) => p.channelId === currentChannel.id).sort(
        (a, b) => a.startOffsetMin - b.startOffsetMin
      ),
    [currentChannel.id]
  );

  const volumeTimerRef = useRef<number | null>(null);
  const osdTimerRef = useRef<number | null>(null);
  const numTimerRef = useRef<number | null>(null);
  const zapTimerRef = useRef<number | null>(null);
  const autoUpdatedOnceRef = useRef(false);

  // Merge latest channels update pack without overwriting user edits or favorites
  const runChannelUpdate = useCallback((): number => {
    if (!ENABLE_DEMO_DATA) return 0;
    let addedCount = 0;
    setChannels((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const newOnes = LATEST_CHANNEL_UPDATES.filter((u) => !existingIds.has(u.id));
      addedCount = newOnes.length;
      if (newOnes.length === 0) return prev;
      return [...prev, ...newOnes];
    });
    const stamp = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setLastUpdateLabel(`${new Date().toLocaleDateString('en-CA')} ${stamp}`);
    return addedCount;
  }, []);

  // Track Firebase authentication state and sync verified profile once per sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setAuthUser(currentUser);
      setAuthReady(true);
      if (currentUser && syncedUidRef.current !== currentUser.uid) {
        syncedUidRef.current = currentUser.uid;
        void syncUserProfile(currentUser).catch((err) => {
          console.error('Failed to sync profile:', err);
        });
      }
      if (!currentUser) {
        syncedUidRef.current = null;
      }
    });
    return unsubscribe;
  }, []);

  const handleSignOut = useCallback(() => {
    stopAnthem();
    setIsAnthemPlaying(false);
    setShowWelcomeSplash(true);
    void signOut(auth);
  }, []);

  const handleDeleteAccount = useCallback(async () => {
    if (!authUser) return;
    await deleteUserAccount(authUser);
    stopAnthem();
    setIsAnthemPlaying(false);
    setShowWelcomeSplash(true);
  }, [authUser]);

  // Automatically check/merge latest channels on startup if enabled
  useEffect(() => {
    if (!autoUpdateEnabled || autoUpdatedOnceRef.current) return;
    autoUpdatedOnceRef.current = true;
    runChannelUpdate();
  }, [autoUpdateEnabled, runChannelUpdate]);

  // Persist settings in localStorage
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.sound, JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminderIds));
  }, [reminderIds]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.receivers,
      JSON.stringify(receivers.map(stripReceiverSecrets))
    );
  }, [receivers]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.activeRx, JSON.stringify(activeReceiverId));
  }, [activeReceiverId]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.channels, JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.autoUpdate, JSON.stringify(autoUpdateEnabled));
  }, [autoUpdateEnabled]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.lastUpdate, JSON.stringify(lastUpdateLabel));
  }, [lastUpdateLabel]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.welcomeName, JSON.stringify(welcomeName));
  }, [welcomeName]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.brandName, JSON.stringify(customBrandName));
    document.title = `${displayBrandName} — تحكم الرسيفر والشبكات الهوائية`;
  }, [customBrandName, displayBrandName]);

  useEffect(() => {
    const safeLogo = sanitizeImageUrl(customLogoUrl);
    try {
      window.localStorage.setItem(STORAGE_KEYS.logoUrl, JSON.stringify(safeLogo));
    } catch {
      // Ignore quota errors on large data URLs
    }
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (link) {
      link.href = safeLogo || BRAND_LOGO_URL;
    }
  }, [customLogoUrl]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.anthemVolume, JSON.stringify(anthemVolume));
    setAnthemVolume(anthemVolume);
  }, [anthemVolume]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.activeTrack, JSON.stringify(activeTrackId));
  }, [activeTrackId]);

  const customAnthemUrlRef = useRef<string>('');
  useEffect(() => {
    customAnthemUrlRef.current = customAnthemUrl;
  }, [customAnthemUrl]);

  useEffect(() => {
    return () => {
      stopAnthem();
      if (customAnthemUrlRef.current) URL.revokeObjectURL(customAnthemUrlRef.current);
    };
  }, []);

  const handleToggleAnthem = useCallback(() => {
    if (isAnthemPlaying) {
      stopAnthem();
      setIsAnthemPlaying(false);
    } else {
      startAnthem(customAnthemUrl || undefined, anthemVolume, activeTrackId);
      setIsAnthemPlaying(true);
    }
  }, [activeTrackId, anthemVolume, customAnthemUrl, isAnthemPlaying]);

  const handleSelectTrackId = useCallback(
    (trackId: BuiltInTrackId) => {
      if (customAnthemUrl) URL.revokeObjectURL(customAnthemUrl);
      setCustomAnthemUrl('');
      setCustomAnthemName('');
      setActiveTrackId(trackId);
      startAnthem(undefined, anthemVolume, trackId);
      setIsAnthemPlaying(true);
    },
    [anthemVolume, customAnthemUrl]
  );

  const handleUploadCustomAnthem = useCallback(
    (file: File) => {
      if (customAnthemUrl) URL.revokeObjectURL(customAnthemUrl);
      const nextUrl = URL.createObjectURL(file);
      setCustomAnthemUrl(nextUrl);
      setCustomAnthemName(file.name);
      startAnthem(nextUrl, anthemVolume, activeTrackId);
      setIsAnthemPlaying(true);
    },
    [activeTrackId, anthemVolume, customAnthemUrl]
  );

  const handleResetCustomAnthem = useCallback(() => {
    if (customAnthemUrl) URL.revokeObjectURL(customAnthemUrl);
    setCustomAnthemUrl('');
    setCustomAnthemName('');
    if (isAnthemPlaying) {
      startAnthem(undefined, anthemVolume, activeTrackId);
    }
  }, [activeTrackId, anthemVolume, customAnthemUrl, isAnthemPlaying]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepSecondsLeft <= 0) return undefined;
    const id = window.setInterval(() => {
      setSleepSecondsLeft((prev) => {
        if (prev <= 1) {
          setRxState((rx) => ({ ...rx, isPoweredOn: false, showMenu: false, osdMessage: t.remote.sleepDoneMsg }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepSecondsLeft, t.remote.sleepDoneMsg]);

  // Recording elapsed timer
  useEffect(() => {
    if (!rxState.isRecording) return undefined;
    const id = window.setInterval(() => {
      setRxState((prev) => ({ ...prev, recordSeconds: prev.recordSeconds + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [rxState.isRecording]);

  const showToast = useCallback((message: string, durationMs = 2600) => {
    if (osdTimerRef.current) window.clearTimeout(osdTimerRef.current);
    setRxState((prev) => ({ ...prev, osdMessage: message }));
    osdTimerRef.current = window.setTimeout(() => {
      setRxState((prev) => ({ ...prev, osdMessage: null }));
    }, durationMs);
  }, []);

  const revealVolumeBar = useCallback(() => {
    if (volumeTimerRef.current) window.clearTimeout(volumeTimerRef.current);
    setRxState((prev) => ({ ...prev, showVolumeBar: true }));
    volumeTimerRef.current = window.setTimeout(() => {
      setRxState((prev) => ({ ...prev, showVolumeBar: false }));
    }, 2200);
  }, []);

  const logCommand = useCallback((key: string, url: string, status: CommandLogEntry['status']) => {
    const timestamp = new Date().toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setCommandLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timestamp, key, url, status },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const tuneToChannel = useCallback(
    (channel: Channel, switchToRemote = false) => {
      if (soundEnabled) playKeyClick(true);
      if (zapTimerRef.current) window.clearTimeout(zapTimerRef.current);
      setActiveCustomStreamUrl('');
      setRxState((prev) => ({
        ...prev,
        isPoweredOn: true,
        previousChannelId: prev.currentChannelId === channel.id ? prev.previousChannelId : prev.currentChannelId,
        currentChannelId: channel.id,
        isPaused: false,
        showMenu: false,
        showMiniEpg: false,
        showInfoBanner: true,
        isZapping: true,
        numericBuffer: '',
      }));
      zapTimerRef.current = window.setTimeout(() => {
        setRxState((prev) => ({ ...prev, isZapping: false }));
      }, 260);

      if (!activeReceiver.isDemo && activeReceiver.protocol === 'openwebif') {
        const url = buildZapUrl(activeReceiver, channel.serviceRef);
        dispatchReceiverRequest(activeReceiver, url).then((res) => {
          logCommand(`ZAP ${channel.number}`, url, res.ok ? 'sent' : 'cors_or_offline');
        });
      } else {
        logCommand(`ZAP ${channel.number} — ${channel.name}`, `demo://zap/${channel.id}`, 'demo');
      }

      if (switchToRemote) setActiveTab('remote');
    },
    [activeReceiver, logCommand, soundEnabled]
  );

  const toggleFavorite = useCallback((channelId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(channelId) ? prev.filter((id) => id !== channelId) : [...prev, channelId]
    );
  }, []);

  const handleSaveChannel = useCallback((channel: Channel, isNew: boolean) => {
    setChannels((prev) => {
      if (isNew) return [...prev, channel];
      return prev.map((c) => (c.id === channel.id ? channel : c));
    });
  }, []);

  const handleDeleteChannel = useCallback((channelId: string) => {
    setChannels((prev) => {
      const next = prev.filter((c) => c.id !== channelId);
      return next.length > 0 ? next : DEMO_CHANNELS;
    });
    setFavoriteIds((prev) => prev.filter((id) => id !== channelId));
  }, []);

  const openTabFromMenu = useCallback(
    (idx: number) => {
      setRxState((prev) => ({ ...prev, showMenu: false }));
      if (idx === 0) setActiveTab('channels');
      else if (idx === 1) setActiveTab('epg');
      else if (idx === 2) setActiveTab('tools');
      else if (idx === 3 || idx === 4) setActiveTab('devices');
      else showToast(t.remote.osdMenuItems[idx]);
    },
    [showToast, t.remote.osdMenuItems]
  );

  const handleRemoteAction = useCallback(
    (key: RemoteActionKey) => {
      if (soundEnabled) {
        playKeyClick(key === 'ok' || key === 'power' || key === 'ch_up' || key === 'ch_down');
      }

      const cmdUrl = buildCommandUrl(activeReceiver, key);
      if (!activeReceiver.isDemo && activeReceiver.protocol !== 'demo') {
        dispatchReceiverRequest(activeReceiver, cmdUrl).then((res) => {
          logCommand(key.toUpperCase(), cmdUrl, res.ok ? 'sent' : 'cors_or_offline');
        });
      } else {
        logCommand(key.toUpperCase(), cmdUrl, 'demo');
      }

      if (key === 'power') {
        const turningOn = !rxState.isPoweredOn;
        setRxState((prev) => ({ ...prev, isPoweredOn: !prev.isPoweredOn, showMenu: false }));
        if (turningOn && welcomeName) {
          showToast(`${t.welcome.osdWelcome} ${welcomeName}`);
        }
        if (!turningOn) {
          setSleepSecondsLeft(0);
        }
        return;
      }

      if (!rxState.isPoweredOn) return;

      if (key.startsWith('digit_')) {
        const digit = key.replace('digit_', '');
        setRxState((prev) => {
          const nextBuf = `${prev.numericBuffer}${digit}`.slice(-3);
          if (numTimerRef.current) window.clearTimeout(numTimerRef.current);
          numTimerRef.current = window.setTimeout(() => {
            const targetNum = parseInt(nextBuf, 10);
            const match = channels.find((c) => c.number === targetNum);
            if (match) {
              tuneToChannel(match);
            } else {
              setRxState((p) => ({ ...p, numericBuffer: '' }));
              showToast(`#${targetNum} — ${t.channels.emptyTitle}`);
            }
          }, 950);
          return { ...prev, numericBuffer: nextBuf };
        });
        return;
      }

      switch (key) {
        case 'mute':
          setRxState((prev) => ({ ...prev, isMuted: !prev.isMuted }));
          revealVolumeBar();
          break;
        case 'vol_up':
          setRxState((prev) => ({ ...prev, volume: Math.min(100, prev.volume + 5), isMuted: false }));
          revealVolumeBar();
          break;
        case 'vol_down':
          setRxState((prev) => ({ ...prev, volume: Math.max(0, prev.volume - 5), isMuted: false }));
          revealVolumeBar();
          break;
        case 'ch_up':
        case 'right': {
          if (rxState.showMenu && key === 'right') return;
          const idx = channels.findIndex((c) => c.id === rxState.currentChannelId);
          tuneToChannel(channels[(idx + 1) % channels.length]);
          break;
        }
        case 'ch_down':
        case 'left': {
          if (rxState.showMenu && key === 'left') return;
          const idx = channels.findIndex((c) => c.id === rxState.currentChannelId);
          tuneToChannel(channels[(idx - 1 + channels.length) % channels.length]);
          break;
        }
        case 'up':
          if (rxState.showMenu) {
            setRxState((prev) => ({
              ...prev,
              menuIndex: (prev.menuIndex - 1 + t.remote.osdMenuItems.length) % t.remote.osdMenuItems.length,
            }));
          } else {
            const idx = channels.findIndex((c) => c.id === rxState.currentChannelId);
            tuneToChannel(channels[(idx + 1) % channels.length]);
          }
          break;
        case 'down':
          if (rxState.showMenu) {
            setRxState((prev) => ({
              ...prev,
              menuIndex: (prev.menuIndex + 1) % t.remote.osdMenuItems.length,
            }));
          } else {
            const idx = channels.findIndex((c) => c.id === rxState.currentChannelId);
            tuneToChannel(channels[(idx - 1 + channels.length) % channels.length]);
          }
          break;
        case 'ok':
          if (rxState.showMenu) {
            openTabFromMenu(rxState.menuIndex);
          } else {
            setRxState((prev) => ({ ...prev, showInfoBanner: !prev.showInfoBanner, showMiniEpg: false }));
          }
          break;
        case 'menu':
          setRxState((prev) => ({ ...prev, showMenu: !prev.showMenu, showMiniEpg: false }));
          break;
        case 'exit':
        case 'back':
          setRxState((prev) => ({ ...prev, showMenu: false, showMiniEpg: false, numericBuffer: '' }));
          break;
        case 'info':
          setRxState((prev) => ({ ...prev, showInfoBanner: !prev.showInfoBanner, showMiniEpg: false }));
          break;
        case 'epg':
          setRxState((prev) => ({ ...prev, showMiniEpg: !prev.showMiniEpg, showMenu: false }));
          break;
        case 'fav':
        case 'blue':
          toggleFavorite(currentChannel.id);
          showToast(
            favoriteIds.includes(currentChannel.id)
              ? t.channels.removeFavorite
              : t.channels.addFavorite
          );
          break;
        case 'recall': {
          const prevCh = channels.find((c) => c.id === rxState.previousChannelId);
          if (prevCh) tuneToChannel(prevCh);
          break;
        }
        case 'red':
        case 'record':
          setRxState((prev) => ({
            ...prev,
            isRecording: !prev.isRecording,
            recordSeconds: !prev.isRecording ? 0 : prev.recordSeconds,
          }));
          showToast(!rxState.isRecording ? t.status.recording : t.remote.redLabel);
          break;
        case 'green':
        case 'audio': {
          const nextIdx = (rxState.audioTrackIndex + 1) % AUDIO_TRACKS.length;
          setRxState((prev) => ({ ...prev, audioTrackIndex: nextIdx }));
          showToast(AUDIO_TRACKS[nextIdx]);
          break;
        }
        case 'yellow':
        case 'subtitle':
          setRxState((prev) => ({ ...prev, subtitleEnabled: !prev.subtitleEnabled }));
          showToast(`${t.remote.subtitle}: ${!rxState.subtitleEnabled ? t.devices.enabled : t.devices.disabled}`);
          break;
        case 'aspect': {
          const order: Array<'16:9' | '4:3' | 'Auto'> = ['16:9', '4:3', 'Auto'];
          const nextMode = order[(order.indexOf(rxState.aspectMode) + 1) % order.length];
          setRxState((prev) => ({ ...prev, aspectMode: nextMode }));
          showToast(`${t.remote.aspect}: ${nextMode}`);
          break;
        }
        case 'play':
          setRxState((prev) => ({ ...prev, isPaused: false }));
          break;
        case 'pause':
          setRxState((prev) => ({ ...prev, isPaused: !prev.isPaused }));
          break;
        case 'stop':
          setRxState((prev) => ({ ...prev, isPaused: false, isRecording: false, recordSeconds: 0 }));
          break;
        case 'rewind':
          showToast('« 2x');
          break;
        case 'forward':
          showToast('2x »');
          break;
        default:
          break;
      }
    },
    [
      activeReceiver,
      channels,
      currentChannel.id,
      favoriteIds,
      logCommand,
      openTabFromMenu,
      revealVolumeBar,
      rxState,
      showToast,
      soundEnabled,
      t,
      toggleFavorite,
      tuneToChannel,
      welcomeName,
    ]
  );

  // Physical keyboard shortcuts on Remote tab
  useEffect(() => {
    if (activeTab !== 'remote' || showWelcomeSplash) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleRemoteAction('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleRemoteAction('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleRemoteAction('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleRemoteAction('right');
      } else if (e.key === 'Enter') {
        handleRemoteAction('ok');
      } else if (e.key === 'Escape') {
        handleRemoteAction('exit');
      } else if (e.key === '+' || e.key === '=') {
        handleRemoteAction('vol_up');
      } else if (e.key === '-') {
        handleRemoteAction('vol_down');
      } else if (e.key.toLowerCase() === 'm') {
        handleRemoteAction('mute');
      } else if (e.key.toLowerCase() === 'i') {
        handleRemoteAction('info');
      } else if (e.key.toLowerCase() === 'g' || e.key.toLowerCase() === 'e') {
        handleRemoteAction('epg');
      } else if (/^[0-9]$/.test(e.key)) {
        handleRemoteAction(`digit_${e.key}` as RemoteActionKey);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleRemoteAction, showWelcomeSplash]);

  const handlePlayStreamSubmit = (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeMediaUrl(streamInput);
    if (!safeUrl) {
      showToast(t.remote.videoErrorMsg);
      return;
    }
    setActiveCustomStreamUrl(safeUrl);
    setRxState((prev) => ({ ...prev, isPoweredOn: true }));
    showToast(t.remote.livePlaybackActive);
  };

  const handleSendMessageSubmit = (e: FormEvent) => {
    e.preventDefault();
    const msg = tvMessageInput.trim().slice(0, 160);
    if (!msg) return;
    showToast(msg, 4000);
    if (!activeReceiver.isDemo && activeReceiver.protocol === 'openwebif') {
      const url = buildMessageUrl(activeReceiver, msg);
      dispatchReceiverRequest(activeReceiver, url).then((res) => {
        logCommand('OSD_MSG', url, res.ok ? 'sent' : 'cors_or_offline');
      });
    } else {
      logCommand('OSD_MSG', `demo://message?text=${encodeURIComponent(msg)}`, 'demo');
    }
    setTvMessageInput('');
  };

  const handleQuickPowerAction = (action: 'standby' | 'restart_gui' | 'reboot' | 'screenshot') => {
    if (action === 'standby') {
      setRxState((prev) => ({ ...prev, isPoweredOn: !prev.isPoweredOn }));
    } else if (action === 'restart_gui') {
      showToast(t.devices.actionRestartGui);
      setActiveTab('remote');
    } else if (action === 'reboot') {
      showToast(t.devices.actionReboot);
      setActiveTab('remote');
    } else {
      showToast(t.devices.actionScreenshot);
      setActiveTab('remote');
    }

    if (!activeReceiver.isDemo && activeReceiver.protocol === 'openwebif') {
      const url =
        action === 'standby'
          ? buildPowerUrl(activeReceiver, 0)
          : action === 'reboot'
            ? buildPowerUrl(activeReceiver, 2)
            : action === 'restart_gui'
              ? buildPowerUrl(activeReceiver, 3)
              : `${buildReceiverBaseUrl(activeReceiver)}/grab?format=jpg`;
      dispatchReceiverRequest(activeReceiver, url).then((res) => {
        logCommand(action.toUpperCase(), url, res.ok ? 'sent' : 'cors_or_offline');
      });
    } else {
      logCommand(action.toUpperCase(), `demo://action/${action}`, 'demo');
    }
  };

  const quickChannels = useMemo(() => {
    const favs = channels.filter((c) => favoriteIds.includes(c.id));
    return (favs.length >= 4 ? favs : channels).slice(0, 6);
  }, [channels, favoriteIds]);

  const greetingPrefix = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t.welcome.morning;
    if (hour < 18) return t.welcome.afternoon;
    return t.welcome.evening;
  }, [t.welcome.afternoon, t.welcome.evening, t.welcome.morning]);

  const handleSaveWelcomeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = welcomeDraft.trim();
    setWelcomeName(cleaned);
    setEditingWelcome(false);
    if (cleaned) {
      showToast(`${t.welcome.osdWelcome} ${cleaned}`);
    }
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'alex-sakr',
      version: 2,
      exportedAt: new Date().toISOString(),
      lang,
      theme,
      soundEnabled,
      welcomeName,
      customBrandName,
      customLogoUrl: sanitizeImageUrl(customLogoUrl),
      autoUpdateEnabled,
      favoriteIds,
      reminderIds,
      receivers: receivers.map(stripReceiverSecrets),
      activeReceiverId,
      channels,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alex-sakr-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string): boolean => {
    try {
      const parsed = sanitizeBackupPayload(JSON.parse(jsonText));
      if (!parsed) return false;
      if (parsed.lang) setLang(parsed.lang);
      if (parsed.theme) setTheme(parsed.theme);
      if (typeof parsed.soundEnabled === 'boolean') setSoundEnabled(parsed.soundEnabled);
      if (typeof parsed.welcomeName === 'string') setWelcomeName(parsed.welcomeName);
      if (typeof parsed.customBrandName === 'string') setCustomBrandName(parsed.customBrandName);
      if (typeof parsed.customLogoUrl === 'string') setCustomLogoUrl(parsed.customLogoUrl);
      if (typeof parsed.autoUpdateEnabled === 'boolean') setAutoUpdateEnabled(parsed.autoUpdateEnabled);
      if (parsed.favoriteIds) setFavoriteIds(parsed.favoriteIds);
      if (parsed.reminderIds) setReminderIds(parsed.reminderIds);
      if (parsed.receivers) setReceivers(parsed.receivers);
      if (parsed.activeReceiverId) setActiveReceiverId(parsed.activeReceiverId);
      if (parsed.channels) setChannels(parsed.channels);
      return true;
    } catch {
      return false;
    }
  };

  const lastLog = commandLog[0];

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#060B16] text-amber-400">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
      </div>
    );
  }

  if (!authUser) {
    return (
      <AuthGate
        brandName={displayBrandName}
        logoUrl={customLogoUrl}
        lang={lang}
        onChangeLang={setLang}
        onRegisteredName={(name) => {
          setWelcomeName(name);
          window.localStorage.setItem(STORAGE_KEYS.welcomeName, JSON.stringify(name));
        }}
        t={t}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-[#F4F5F7] text-[#111827] transition-colors dark:bg-[#0B0F14] dark:text-[#E7ECF2]">
      {showWelcomeSplash && (
        <WelcomeSplash
          brandName={displayBrandName}
          welcomeName={welcomeName || DEFAULT_WELCOME_NAME}
          logoUrl={customLogoUrl}
          isAnthemPlaying={isAnthemPlaying}
          onToggleAnthem={handleToggleAnthem}
          onDismiss={() => {
            setShowWelcomeSplash(false);
            if (!isAnthemPlaying) {
              startAnthem(customAnthemUrl || undefined, anthemVolume, activeTrackId);
              setIsAnthemPlaying(true);
            }
          }}
          t={t}
        />
      )}

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeReceiver={activeReceiver}
        onOpenConnect={() => setIsConnectOpen(true)}
        brandName={displayBrandName}
        logoUrl={customLogoUrl}
        t={t}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-12">
        {/* ================= REMOTE VIEW ================= */}
        {activeTab === 'remote' && (
          <div className="space-y-5">
            {/* Editorial Greeting & Sleep Timer Bar */}
            <div className="flex flex-col gap-3 border-b border-[#D9DFE7] pb-4 dark:border-[#202B3B] sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                {editingWelcome ? (
                  <form onSubmit={handleSaveWelcomeSubmit} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      autoFocus
                      maxLength={40}
                      value={welcomeDraft}
                      onChange={(e) => setWelcomeDraft(e.target.value)}
                      placeholder={t.welcome.namePlaceholder}
                      className="min-h-[38px] w-56 rounded-lg border border-amber-500/60 bg-[#FFFFFF] px-3 text-sm text-[#111827] focus:border-amber-500 focus:outline-none dark:bg-[#121821] dark:text-[#E7ECF2]"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] rounded-lg bg-amber-500 px-3.5 text-xs font-semibold text-[#0B0F14] transition-colors hover:bg-amber-400"
                    >
                      {t.welcome.saveBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingWelcome(false)}
                      className="min-h-[38px] rounded-lg border border-[#D9DFE7] px-3 text-xs font-medium text-[#6B7280] hover:text-[#111827] dark:border-[#2A394D] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]"
                    >
                      {t.welcome.cancelBtn}
                    </button>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h1 className="text-xl font-bold tracking-tight text-[#111827] dark:text-[#E7ECF2] sm:text-2xl">
                      {welcomeName
                        ? `${greetingPrefix}${lang === 'ar' ? '، ' : ', '}${welcomeName}`
                        : `${t.welcome.osdWelcome} ${displayBrandName}`}
                    </h1>
                    <button
                      type="button"
                      onClick={() => {
                        setWelcomeDraft(welcomeName);
                        setEditingWelcome(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 transition-colors hover:text-amber-500 dark:text-amber-400"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      <span>{welcomeName ? t.welcome.editNameBtn : t.welcome.addNameBtn}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Compact Anthem Toggle & Sleep Timer Control */}
              <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleAnthem}
                    className={`flex min-h-[32px] items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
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
                    <span>
                      {isAnthemPlaying
                        ? t.welcome.anthemStopLabel
                        : activeTrackId === 'mon_amour'
                          ? t.welcome.trackMonAmourLabel
                          : t.welcome.anthemPlayLabel}
                    </span>
                  </button>

                  <div className="flex items-center gap-0.5 rounded-lg bg-[#EAECEF] p-0.5 dark:bg-[#121821]">
                    {(['european_nights', 'mon_amour'] as BuiltInTrackId[]).map((trackId) => {
                      const selected = !customAnthemName && activeTrackId === trackId;
                      return (
                        <button
                          key={trackId}
                          type="button"
                          onClick={() => handleSelectTrackId(trackId)}
                          className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                            selected
                              ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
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
                </div>

                <PWAInstallButton t={t} compact />

                <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs text-[#6B7280] dark:text-[#9AA6B6]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.remote.sleepTimerLabel}</span>
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-[#EAECEF] p-0.5 dark:bg-[#121821]">
                  {[0, 15, 30, 60].map((min) => {
                    const isSelected =
                      min === 0
                        ? sleepSecondsLeft === 0
                        : Math.ceil(sleepSecondsLeft / 60) > (min === 15 ? 0 : min === 30 ? 15 : 30) &&
                          Math.ceil(sleepSecondsLeft / 60) <= min;
                    return (
                      <button
                        key={min}
                        type="button"
                        onClick={() => setSleepSecondsLeft(min * 60)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors ${
                          isSelected
                            ? 'bg-[#FFFFFF] text-[#111827] shadow-xs dark:bg-[#1E293B] dark:text-amber-400'
                            : 'text-[#4B5563] hover:text-[#111827] dark:text-[#9AA6B6] dark:hover:text-[#E7ECF2]'
                        }`}
                      >
                        {min === 0 ? t.remote.sleepOff : `${min}${t.remote.sleepMinSuffix}`}
                      </button>
                    );
                  })}
                </div>
                {sleepSecondsLeft > 0 && (
                  <span className="font-mono text-xs font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                    {String(Math.floor(sleepSecondsLeft / 60)).padStart(2, '0')}:
                    {String(sleepSecondsLeft % 60).padStart(2, '0')}
                  </span>
                )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Primary Screen & Channel Strip Column */}
              <div className="space-y-5 lg:col-span-8">
                <ReceiverScreen
                  channel={currentChannel}
                  currentProgram={currentChannelEpg[0]}
                  nextProgram={currentChannelEpg[1]}
                  state={rxState}
                  activeReceiver={activeReceiver}
                  customStreamUrl={activeCustomStreamUrl}
                  onExitCustomStream={() => setActiveCustomStreamUrl('')}
                  onSelectMenuIndex={(idx) => setRxState((prev) => ({ ...prev, menuIndex: idx }))}
                  onCloseMenu={() => setRxState((prev) => ({ ...prev, showMenu: false }))}
                  onOpenTabFromMenu={openTabFromMenu}
                  lang={lang}
                  t={t}
                />

                {/* Quick Channels Strip */}
                <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-4 dark:border-[#232F40] dark:bg-[#121821]">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold text-[#4B5563] dark:text-[#9AA6B6]">
                      {t.remote.quickStripTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('channels')}
                      className="text-xs font-medium text-amber-600 transition-colors hover:text-amber-500 dark:text-amber-400"
                    >
                      {t.nav.channels}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {quickChannels.map((ch) => {
                      const active = ch.id === currentChannel.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => tuneToChannel(ch)}
                          className={`flex min-h-[48px] items-center gap-2.5 rounded-lg border px-3 py-2 text-start transition-colors ${
                            active
                              ? 'border-amber-500 bg-amber-500/12 text-[#111827] dark:text-amber-300'
                              : 'border-[#EAECEF] bg-[#F8F9FA] text-[#111827] hover:border-[#C5CDD8] dark:border-[#1E293B] dark:bg-[#17202C] dark:text-[#E7ECF2] dark:hover:border-[#2F4057]'
                          }`}
                        >
                          <span className="font-mono text-xs font-bold text-amber-600 tabular-nums dark:text-amber-400">
                            {String(ch.number).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-xs font-semibold">{ch.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Football & Cinema Image & Logo Gallery (visible directly on home screen) */}
                <div className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-4 dark:border-[#232F40] dark:bg-[#121821]">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold text-[#4B5563] dark:text-[#9AA6B6]">
                      {t.welcome.logoGalleryLabel}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('devices')}
                      className="text-xs font-medium text-amber-600 transition-colors hover:text-amber-500 dark:text-amber-400"
                    >
                      {t.welcome.logoUploadBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {LOGO_PRESETS.slice(0, 4).map((preset) => {
                      const activeUrl = customLogoUrl || BRAND_LOGO_URL;
                      const isSelected = activeUrl === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setCustomLogoUrl(preset.url === BRAND_LOGO_URL ? '' : preset.url);
                            showToast(preset.label[lang]);
                          }}
                          className={`group overflow-hidden rounded-lg border text-start transition-colors ${
                            isSelected
                              ? 'border-amber-500 ring-1 ring-amber-500/40'
                              : 'border-[#D9DFE7] hover:border-amber-500/60 dark:border-[#232F40]'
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

                {/* Stream URL & On-Screen TV Message */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <form
                    onSubmit={handlePlayStreamSubmit}
                    className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-4 dark:border-[#232F40] dark:bg-[#121821]"
                  >
                    <label
                      htmlFor="stream-url-input"
                      className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] dark:text-[#9AA6B6]"
                    >
                      <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.remote.streamUrlLabel}</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="stream-url-input"
                        type="url"
                        dir="ltr"
                        value={streamInput}
                        onChange={(e) => setStreamInput(e.target.value)}
                        placeholder={t.remote.streamUrlPlaceholder}
                        className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 font-mono text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
                      />
                      <button
                        type="submit"
                        className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg bg-[#111827] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937] dark:bg-amber-500 dark:text-[#0B0F14] dark:hover:bg-amber-400"
                      >
                        <Play className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                        <span>{t.remote.playStream}</span>
                      </button>
                    </div>
                  </form>

                  <form
                    onSubmit={handleSendMessageSubmit}
                    className="rounded-xl border border-[#D9DFE7] bg-[#FFFFFF] p-4 dark:border-[#232F40] dark:bg-[#121821]"
                  >
                    <label
                      htmlFor="osd-msg-input"
                      className="mb-2 block text-xs font-semibold text-[#4B5563] dark:text-[#9AA6B6]"
                    >
                      {t.remote.sendMessage}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="osd-msg-input"
                        type="text"
                        value={tvMessageInput}
                        onChange={(e) => setTvMessageInput(e.target.value)}
                        placeholder={t.remote.messagePlaceholder}
                        className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-[#D9DFE7] bg-[#F8F9FA] px-3 text-xs text-[#111827] placeholder:text-[#6B7280] focus:border-amber-500 focus:outline-none dark:border-[#2A394D] dark:bg-[#0D131B] dark:text-[#E7ECF2]"
                      />
                      <button
                        type="submit"
                        className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[#D9DFE7] px-3.5 text-xs font-semibold text-[#111827] transition-colors hover:bg-[#EAECEF] dark:border-[#2A394D] dark:text-[#E7ECF2] dark:hover:bg-[#1A2330]"
                      >
                        <Send className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </div>

                {/* Quiet keyboard hint & last command line */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6B7280] dark:text-[#707E92]">
                  <span>{t.remote.keyboardHint}</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {t.remote.lastCommand}: {lastLog ? `${lastLog.key} (${lastLog.timestamp})` : t.remote.noCommandYet}
                  </span>
                </div>
              </div>

              {/* Tactile Remote Control Column */}
              <div className="lg:sticky lg:top-20 lg:col-span-4">
                <RemotePad
                  isPoweredOn={rxState.isPoweredOn}
                  isMuted={rxState.isMuted}
                  isRecording={rxState.isRecording}
                  isPaused={rxState.isPaused}
                  isFavorite={favoriteIds.includes(currentChannel.id)}
                  onAction={handleRemoteAction}
                  t={t}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= CHANNELS VIEW ================= */}
        {activeTab === 'channels' && (
          <ChannelsView
            channels={channels}
            currentChannelId={currentChannel.id}
            favoriteIds={favoriteIds}
            autoUpdateEnabled={autoUpdateEnabled}
            onToggleAutoUpdate={() => setAutoUpdateEnabled((prev) => !prev)}
            onRunChannelUpdate={runChannelUpdate}
            lastUpdateLabel={lastUpdateLabel}
            onToggleFavorite={toggleFavorite}
            onTuneChannel={(ch) => tuneToChannel(ch, true)}
            onSaveChannel={handleSaveChannel}
            onDeleteChannel={handleDeleteChannel}
            onImportChannels={(imported) => setChannels((prev) => [...prev, ...imported])}
            onClearCustomChannels={() => setChannels((prev) => prev.filter((c) => !c.isCustom))}
            t={t}
          />
        )}

        {/* ================= EPG VIEW ================= */}
        {activeTab === 'epg' && (
          <EpgView
            channels={channels}
            epgPrograms={DEMO_EPG}
            favoriteIds={favoriteIds}
            reminderIds={reminderIds}
            onToggleReminder={(id) =>
              setReminderIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onTuneChannel={(ch) => tuneToChannel(ch, true)}
            lang={lang}
            t={t}
          />
        )}

        {/* ================= SIGNAL & FIRMWARE TOOLS VIEW ================= */}
        {activeTab === 'tools' && <SignalAndToolsView t={t} />}

        {/* ================= DEVICES & SETTINGS VIEW ================= */}
        {activeTab === 'devices' && (
          <DevicesView
            receivers={receivers}
            activeReceiverId={activeReceiverId}
            onSelectReceiver={setActiveReceiverId}
            onAddReceiver={(rx) => {
              setReceivers((prev) => [...prev, rx]);
              setActiveReceiverId(rx.id);
            }}
            onDeleteReceiver={(id) => {
              setReceivers((prev) => prev.filter((r) => r.id !== id));
              if (activeReceiverId === id) setActiveReceiverId(DEFAULT_RECEIVERS[0].id);
            }}
            commandLog={commandLog}
            onClearLog={() => setCommandLog([])}
            onQuickPowerAction={handleQuickPowerAction}
            lang={lang}
            onChangeLang={setLang}
            theme={theme}
            onChangeTheme={setTheme}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            welcomeName={welcomeName}
            onSaveWelcomeName={(name) => {
              setWelcomeName(name);
              if (name) showToast(`${t.welcome.osdWelcome} ${name}`);
            }}
            customBrandName={customBrandName}
            onSaveBrandName={(name) => setCustomBrandName(name)}
            customLogoUrl={customLogoUrl}
            onSaveLogoUrl={(url) => setCustomLogoUrl(sanitizeImageUrl(url))}
            isAnthemPlaying={isAnthemPlaying}
            onToggleAnthem={handleToggleAnthem}
            activeTrackId={activeTrackId}
            onSelectTrackId={handleSelectTrackId}
            anthemVolume={anthemVolume}
            onChangeAnthemVolume={setAnthemVolumeState}
            customAnthemName={customAnthemName}
            onUploadCustomAnthem={handleUploadCustomAnthem}
            onResetCustomAnthem={handleResetCustomAnthem}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onReplayWelcome={() => setShowWelcomeSplash(true)}
            userEmail={authUser.email}
            userName={authUser.displayName}
            userPhotoUrl={authUser.photoURL}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
            onOpenPrivacyPolicy={() => setShowPrivacyModal(true)}
            t={t}
          />
        )}
      </main>

      <footer className="hidden border-t border-[#D9DFE7] py-5 text-xs text-[#6B7280] dark:border-[#1E293B] dark:text-[#707E92] md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
          <span>
            {displayBrandName} — {welcomeName || DEFAULT_WELCOME_NAME} · DVB-S2 / DVB-T2
          </span>
          <div className="flex items-center gap-4">
            <a
              href={`tel:${SUPPORT_PHONE}`}
              dir="ltr"
              className="inline-flex items-center gap-1.5 font-mono font-medium text-[#111827] transition-colors hover:text-amber-600 dark:text-[#E7ECF2] dark:hover:text-amber-400"
            >
              <Phone className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>{SUPPORT_PHONE}</span>
            </a>
            <a
              href={SUPPORT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-600 transition-colors hover:underline dark:text-emerald-400"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.devices.whatsappBtn}</span>
            </a>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              className="transition-colors hover:text-amber-600 dark:hover:text-amber-400"
            >
              {t.welcome.privacyPolicyBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowWelcomeSplash(true)}
              className="transition-colors hover:text-amber-600 dark:hover:text-amber-400"
            >
              {t.devices.replayWelcomeBtn}
            </button>
          </div>
        </div>
      </footer>

      <OfflineIndicator t={t} />

      <ConnectModal
        isOpen={isConnectOpen}
        onClose={() => setIsConnectOpen(false)}
        receivers={receivers}
        activeReceiverId={activeReceiverId}
        onSelectReceiver={setActiveReceiverId}
        onGoToDevices={() => setActiveTab('devices')}
        t={t}
      />

      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        brandName={displayBrandName}
        lang={lang}
      />
    </div>
  );
}
