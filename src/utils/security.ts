import { BouquetId, Channel, Language, ReceiverProfile, ReceiverProtocol, ThemeMode } from '../types';

export const MAX_FIRMWARE_BYTES = 64 * 1024 * 1024; // 64 MB
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_M3U_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_M3U_CHANNELS = 500;
export const MAX_IMPORTED_RECEIVERS = 50;
export const MAX_IMPORTED_CHANNELS = 1000;
export const MAX_IMPORTED_IDS = 1000;
export const MAX_URL_LENGTH = 1024;
export const MAX_LOGO_DATA_URL_LENGTH = 3 * 1024 * 1024;

const ALLOWED_MEDIA_PROTOCOLS = new Set(['http:', 'https:', 'rtsp:']);
const SAFE_RASTER_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);
const SAFE_RASTER_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_HOSTNAME_RE = /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const SAFE_IPV4_RE = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
const SAFE_IPV6_RE = /^\[[0-9a-fA-F:]+\]$/;
const VALID_BOUQUETS = new Set<BouquetId>([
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
]);
const VALID_PROTOCOLS = new Set<ReceiverProtocol>(['demo', 'openwebif', 'satip', 'custom']);

export function isSafeRasterImageMime(mime: string): boolean {
  return SAFE_RASTER_MIMES.has(mime.trim().toLowerCase());
}

/**
 * Validates user-supplied streaming URLs (allows only http, https, rtsp).
 */
export function sanitizeMediaUrl(raw: string | undefined | null): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) return '';
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_MEDIA_PROTOCOLS.has(parsed.protocol.toLowerCase())) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

/**
 * Validates HTTPS-only external URLs (e.g., for user avatar URLs stored in Firestore).
 */
export function sanitizeHttpsUrl(raw: string | undefined | null, maxLength = 512): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLength) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol.toLowerCase() !== 'https:') return undefined;
    return parsed.href;
  } catch {
    return undefined;
  }
}

/**
 * Validates logo/image URLs for rendering in <img> tags.
 * Allows local app asset paths (/...), https:// URLs, and safe raster base64 data URLs.
 * Explicitly blocks javascript:, vbscript:, data:text/html, and data:image/svg+xml.
 */
export function sanitizeImageUrl(raw: string | undefined | null): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow safe local root-relative asset paths (reject protocol-relative // and traversal ..)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('..') && !trimmed.includes('\\')) {
    return trimmed.length <= MAX_URL_LENGTH ? trimmed : '';
  }

  // Allow safe raster data URLs (PNG, JPEG, WebP, GIF only — never SVG)
  if (trimmed.toLowerCase().startsWith('data:')) {
    if (trimmed.length > MAX_LOGO_DATA_URL_LENGTH) return '';
    return SAFE_RASTER_DATA_URL_RE.test(trimmed) ? trimmed : '';
  }

  return sanitizeHttpsUrl(trimmed, MAX_URL_LENGTH) || '';
}

/**
 * Validates a receiver host (IPv4, bracketed IPv6, or clean hostname).
 * Rejects schemes, paths, credentials (@), query strings, or whitespace.
 */
export function sanitizeReceiverHost(raw: string | undefined | null): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 253) return null;
  if (SAFE_IPV4_RE.test(trimmed) || SAFE_IPV6_RE.test(trimmed) || SAFE_HOSTNAME_RE.test(trimmed)) {
    return trimmed;
  }
  return null;
}

/**
 * Clamps a receiver port into a valid TCP port number (1..65535).
 */
export function sanitizePort(raw: unknown, useHttps: boolean): number {
  const fallback = useHttps ? 443 : 80;
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n)) return fallback;
  const rounded = Math.round(n);
  if (rounded < 1 || rounded > 65535) return fallback;
  return rounded;
}

/**
 * Returns a copy of the receiver profile with plaintext password removed for safe persistence/export.
 */
export function stripReceiverSecrets(profile: ReceiverProfile): ReceiverProfile {
  if (!('password' in profile) || profile.password === undefined) {
    return profile;
  }
  const { password: _omitted, ...safe } = profile;
  return safe;
}

function clampString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

function sanitizeIdList(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0 && item.length <= 128)
    .slice(0, MAX_IMPORTED_IDS);
}

function sanitizeReceiverProfile(raw: unknown): ReceiverProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = clampString(obj.id, 128);
  const name = clampString(obj.name, 80);
  const protocol = obj.protocol as ReceiverProtocol;
  const useHttps = Boolean(obj.useHttps);
  const host = sanitizeReceiverHost(typeof obj.host === 'string' ? obj.host : '');
  if (!id || !name || !host || !VALID_PROTOCOLS.has(protocol)) return null;

  const username = clampString(obj.username, 80);
  const model = clampString(obj.model, 80);
  const firmware = clampString(obj.firmware, 80);

  return {
    id,
    name,
    protocol,
    host,
    port: sanitizePort(obj.port, useHttps),
    useHttps,
    ...(username ? { username } : {}),
    ...(model ? { model } : {}),
    ...(firmware ? { firmware } : {}),
    ...(obj.isDemo === true ? { isDemo: true } : {}),
  };
}

function sanitizeChannel(raw: unknown): Channel | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id = clampString(obj.id, 128);
  const name = clampString(obj.name, 100);
  if (!id || !name) return null;

  const rawBouquet = obj.bouquet as BouquetId;
  const bouquet: Exclude<BouquetId, 'all' | 'favorites'> =
    VALID_BOUQUETS.has(rawBouquet) && rawBouquet !== 'all' && rawBouquet !== 'favorites'
      ? rawBouquet
      : 'custom';
  const polarization: 'H' | 'V' | 'T' =
    obj.polarization === 'H' || obj.polarization === 'V' || obj.polarization === 'T'
      ? obj.polarization
      : 'H';
  const resolution: '4K' | 'HD' | 'SD' =
    obj.resolution === '4K' || obj.resolution === 'HD' || obj.resolution === 'SD'
      ? obj.resolution
      : 'HD';
  const num = Number(obj.number);
  const freq = Number(obj.frequency);
  const sr = Number(obj.symbolRate);
  const snr = Number(obj.snrBase);
  const agc = Number(obj.agcBase);
  const ber = Number(obj.berBase);
  const rawBackdrop = typeof obj.backdropUrl === 'string' ? sanitizeImageUrl(obj.backdropUrl) : '';
  const rawStream = typeof obj.streamUrl === 'string' ? sanitizeMediaUrl(obj.streamUrl) : '';
  const accent = clampString(obj.backdropAccent, 24, '#F59E0B');

  return {
    id,
    number: Number.isFinite(num) && num >= 1 ? Math.min(99999, Math.round(num)) : 1,
    name,
    bouquet,
    satellite: clampString(obj.satellite, 80, 'Nilesat 7.0°W'),
    frequency: Number.isFinite(freq) && freq >= 0 ? Math.min(100000, freq) : 0,
    polarization,
    symbolRate: Number.isFinite(sr) && sr >= 0 ? Math.min(100000, Math.round(sr)) : 0,
    fec: clampString(obj.fec, 16, '-'),
    resolution,
    audioLang: clampString(obj.audioLang, 16, 'AR'),
    fta: obj.fta !== false,
    snrBase: Number.isFinite(snr) ? Math.max(0, Math.min(100, Math.round(snr))) : 80,
    agcBase: Number.isFinite(agc) ? Math.max(0, Math.min(100, Math.round(agc))) : 80,
    berBase: Number.isFinite(ber) ? Math.max(0, Math.min(10000, Math.round(ber))) : 0,
    serviceRef: clampString(obj.serviceRef, 512, `1:0:19:1:0:0:0:0:0:0:`),
    ...(rawBackdrop ? { backdropUrl: rawBackdrop } : {}),
    backdropAccent: /^#[0-9a-fA-F]{3,8}$/.test(accent) ? accent : '#F59E0B',
    ...(rawStream ? { streamUrl: rawStream } : {}),
    ...(obj.isRadio === true ? { isRadio: true } : {}),
    ...(obj.isCustom === true ? { isCustom: true } : {}),
    ...(obj.isAerial === true ? { isAerial: true } : {}),
    ...(typeof obj.uhfChannel === 'string' ? { uhfChannel: clampString(obj.uhfChannel, 24) } : {}),
  };
}

export interface SanitizedBackup {
  lang?: Language;
  theme?: ThemeMode;
  soundEnabled?: boolean;
  welcomeName?: string;
  customBrandName?: string;
  customLogoUrl?: string;
  autoUpdateEnabled?: boolean;
  favoriteIds?: string[];
  reminderIds?: string[];
  receivers?: ReceiverProfile[];
  activeReceiverId?: string;
  channels?: Channel[];
}

export function sanitizeBackupPayload(raw: unknown): SanitizedBackup | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (data.app !== 'alex-sakr') return null;

  const result: SanitizedBackup = {};
  if (data.lang === 'ar' || data.lang === 'en' || data.lang === 'fr') result.lang = data.lang;
  if (data.theme === 'dark' || data.theme === 'light') result.theme = data.theme;
  if (typeof data.soundEnabled === 'boolean') result.soundEnabled = data.soundEnabled;
  if (typeof data.welcomeName === 'string') result.welcomeName = clampString(data.welcomeName, 40);
  if (typeof data.customBrandName === 'string') result.customBrandName = clampString(data.customBrandName, 32);
  if (typeof data.customLogoUrl === 'string') {
    const safeLogo = sanitizeImageUrl(data.customLogoUrl);
    result.customLogoUrl = safeLogo;
  }
  if (typeof data.autoUpdateEnabled === 'boolean') result.autoUpdateEnabled = data.autoUpdateEnabled;

  const favs = sanitizeIdList(data.favoriteIds);
  if (favs) result.favoriteIds = favs;
  const rems = sanitizeIdList(data.reminderIds);
  if (rems) result.reminderIds = rems;

  if (Array.isArray(data.receivers)) {
    const validReceivers = data.receivers
      .slice(0, MAX_IMPORTED_RECEIVERS)
      .map(sanitizeReceiverProfile)
      .filter((r): r is ReceiverProfile => r !== null);
    if (validReceivers.length > 0) result.receivers = validReceivers;
  }

  if (typeof data.activeReceiverId === 'string') {
    result.activeReceiverId = clampString(data.activeReceiverId, 128);
  }

  if (Array.isArray(data.channels)) {
    const validChannels = data.channels
      .slice(0, MAX_IMPORTED_CHANNELS)
      .map(sanitizeChannel)
      .filter((c): c is Channel => c !== null);
    if (validChannels.length > 0) result.channels = validChannels;
  }

  return result;
}
