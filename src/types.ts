export type Language = 'ar' | 'en' | 'fr';

export type ThemeMode = 'dark' | 'light';

export type TabId = 'remote' | 'channels' | 'epg' | 'tools' | 'devices';

export type BouquetId =
  | 'all'
  | 'favorites'
  | 'aerial'
  | 'sports'
  | 'news'
  | 'movies'
  | 'drama'
  | 'documentary'
  | 'family'
  | 'custom';

export type ReceiverProtocol = 'demo' | 'openwebif' | 'satip' | 'custom';

export interface ReceiverProfile {
  id: string;
  name: string;
  protocol: ReceiverProtocol;
  host: string;
  port: number;
  useHttps: boolean;
  username?: string;
  password?: string;
  model?: string;
  firmware?: string;
  isDemo?: boolean;
}

export interface Channel {
  id: string;
  number: number;
  name: string;
  bouquet: Exclude<BouquetId, 'all' | 'favorites'>;
  satellite: string;
  frequency: number;
  polarization: 'H' | 'V' | 'T';
  symbolRate: number;
  fec: string;
  resolution: '4K' | 'HD' | 'SD' | 'RADIO';
  audioLang: string;
  fta: boolean;
  snrBase: number;
  agcBase: number;
  berBase: number;
  serviceRef: string;
  backdropUrl?: string;
  backdropAccent: string;
  streamUrl?: string;
  isRadio?: boolean;
  isCustom?: boolean;
  isAerial?: boolean;
  uhfChannel?: string;
}

export interface EpgProgram {
  id: string;
  channelId: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  category: string;
  startOffsetMin: number; // relative to start of current hour
  durationMin: number;
}

export interface Transponder {
  id: string;
  satellite: string;
  orbitalPos: string;
  frequency: number;
  polarization: 'H' | 'V' | 'T';
  symbolRate: number;
  fec: string;
  system: 'DVB-S2' | 'DVB-S' | 'DVB-T2';
  modulation: '8PSK' | 'QPSK' | '256QAM';
  targetAzimuth: number;
  targetElevation: number;
  targetSkew: number;
  channelsHint: string;
  isAerial?: boolean;
}

export interface FirmwarePartition {
  name: string;
  offsetHex: string;
  offset: number;
  size: number;
  ratio: number;
  kind: 'bootloader' | 'kernel' | 'rootfs' | 'config' | 'data' | 'padding';
}

export interface FirmwareReport {
  fileName: string;
  fileSize: number;
  crc32: string;
  sha256: string;
  entropy: number; // 0..8 bits/byte
  detectedPlatform: string;
  architecture: string;
  signatureMatch: string;
  customerIdHex: string;
  headerHex: string[];
  asciiPreview: string[];
  partitions: FirmwarePartition[];
  analyzedAt: number;
  rawBytes: Uint8Array;
}

export interface CompareDiffResult {
  fileAName: string;
  fileBName: string;
  sizeA: number;
  sizeB: number;
  differentBytesCount: number;
  similarityPercent: number;
  firstDiffs: Array<{
    offsetHex: string;
    byteA: string;
    byteB: string;
  }>;
  crcMatch: boolean;
}

export type RemoteActionKey =
  | 'power'
  | 'mute'
  | 'vol_up'
  | 'vol_down'
  | 'ch_up'
  | 'ch_down'
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'ok'
  | 'menu'
  | 'exit'
  | 'back'
  | 'info'
  | 'epg'
  | 'fav'
  | 'recall'
  | 'red'
  | 'green'
  | 'yellow'
  | 'blue'
  | 'play'
  | 'pause'
  | 'stop'
  | 'record'
  | 'rewind'
  | 'forward'
  | 'audio'
  | 'subtitle'
  | 'aspect'
  | 'digit_0'
  | 'digit_1'
  | 'digit_2'
  | 'digit_3'
  | 'digit_4'
  | 'digit_5'
  | 'digit_6'
  | 'digit_7'
  | 'digit_8'
  | 'digit_9';

export interface CommandLogEntry {
  id: string;
  timestamp: string;
  key: string;
  url: string;
  status: 'demo' | 'sent' | 'cors_or_offline';
}

export interface ReceiverRuntimeState {
  isPoweredOn: boolean;
  isMuted: boolean;
  volume: number; // 0..100
  currentChannelId: string;
  previousChannelId: string;
  isPaused: boolean;
  isRecording: boolean;
  recordSeconds: number;
  audioTrackIndex: number;
  subtitleEnabled: boolean;
  aspectMode: '16:9' | '4:3' | 'Auto';
  showInfoBanner: boolean;
  showVolumeBar: boolean;
  showMiniEpg: boolean;
  showMenu: boolean;
  menuIndex: number;
  osdMessage: string | null;
  numericBuffer: string;
  isZapping: boolean;
}
