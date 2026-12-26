import { Channel, ReceiverProfile, RemoteActionKey } from '../types';
import {
  MAX_M3U_BYTES,
  MAX_M3U_CHANNELS,
  sanitizeMediaUrl,
  sanitizePort,
  sanitizeReceiverHost,
} from './security';

/**
 * Standard Enigma2 / OpenWebif RCU key codes
 * Reference: Linux input event codes used by /web/remotecontrol?command={code}
 */
export const OPENWEBIF_KEY_CODES: Record<RemoteActionKey, number> = {
  power: 116,
  mute: 113,
  vol_up: 115,
  vol_down: 114,
  ch_up: 402,
  ch_down: 403,
  up: 103,
  down: 108,
  left: 105,
  right: 106,
  ok: 352,
  menu: 139,
  exit: 174,
  back: 158,
  info: 358,
  epg: 365,
  fav: 364,
  recall: 412,
  red: 398,
  green: 399,
  yellow: 400,
  blue: 401,
  play: 207,
  pause: 119,
  stop: 128,
  record: 167,
  rewind: 168,
  forward: 208,
  audio: 392,
  subtitle: 370,
  aspect: 372,
  digit_0: 11,
  digit_1: 2,
  digit_2: 3,
  digit_3: 4,
  digit_4: 5,
  digit_5: 6,
  digit_6: 7,
  digit_7: 8,
  digit_8: 9,
  digit_9: 10,
};

export function buildReceiverBaseUrl(profile: ReceiverProfile): string {
  const scheme = profile.useHttps ? 'https' : 'http';
  const defaultPort = profile.useHttps ? 443 : 80;
  const safeHost = sanitizeReceiverHost(profile.host) || '127.0.0.1';
  const safePort = sanitizePort(profile.port, profile.useHttps);
  const portSuffix = safePort !== defaultPort ? `:${safePort}` : '';
  return `${scheme}://${safeHost}${portSuffix}`;
}

export function buildCommandUrl(profile: ReceiverProfile, key: RemoteActionKey): string {
  if (profile.isDemo || profile.protocol === 'demo') {
    return `demo://rcu/${key} (code=${OPENWEBIF_KEY_CODES[key]})`;
  }
  const base = buildReceiverBaseUrl(profile);
  const code = OPENWEBIF_KEY_CODES[key];
  if (profile.protocol === 'satip') {
    return `${base}/rtsp/control?key=${key}`;
  }
  return `${base}/web/remotecontrol?command=${code}`;
}

export function buildMessageUrl(profile: ReceiverProfile, text: string): string {
  const base = buildReceiverBaseUrl(profile);
  const encoded = encodeURIComponent(text);
  return `${base}/api/message?text=${encoded}&type=1&timeout=5`;
}

export function buildZapUrl(profile: ReceiverProfile, serviceRef: string): string {
  const base = buildReceiverBaseUrl(profile);
  return `${base}/web/zap?sRef=${encodeURIComponent(serviceRef)}`;
}

export function buildPowerUrl(profile: ReceiverProfile, newState: 0 | 2 | 3): string {
  // 0: Toggle Standby, 2: Reboot, 3: Restart Enigma2 GUI
  const base = buildReceiverBaseUrl(profile);
  return `${base}/web/powerstate?newstate=${newState}`;
}

function encodeBasicAuth(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function isMatchingReceiverOrigin(profile: ReceiverProfile, targetUrl: string): boolean {
  try {
    const baseOrigin = new URL(buildReceiverBaseUrl(profile)).origin;
    const parsedTarget = new URL(targetUrl);
    if (parsedTarget.protocol !== 'http:' && parsedTarget.protocol !== 'https:') return false;
    return parsedTarget.origin === baseOrigin;
  } catch {
    return false;
  }
}

function buildAuthHeaders(profile: ReceiverProfile, targetUrl: string): HeadersInit {
  if (profile.username && isMatchingReceiverOrigin(profile, targetUrl)) {
    try {
      const token = encodeBasicAuth(profile.username, profile.password || '');
      return { Authorization: `Basic ${token}` };
    } catch {
      return {};
    }
  }
  return {};
}

function parseTimeoutMs(raw?: string): number {
  const num = Number(raw);
  return Number.isFinite(num) && num >= 500 ? Math.round(num) : 5000;
}

export const DEFAULT_OPENWEBIF_TIMEOUT_MS = parseTimeoutMs(
  import.meta.env.VITE_OPENWEBIF_TIMEOUT_MS
);

export async function dispatchReceiverRequest(
  profile: ReceiverProfile,
  url: string,
  timeoutMs = DEFAULT_OPENWEBIF_TIMEOUT_MS
): Promise<{ ok: boolean; status?: number; text?: string }> {
  if (profile.isDemo || profile.protocol === 'demo') {
    return { ok: true, status: 200, text: 'DEMO_OK' };
  }
  if (!sanitizeReceiverHost(profile.host) || !isMatchingReceiverOrigin(profile, url)) {
    return { ok: false };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: buildAuthHeaders(profile, url),
      signal: controller.signal,
    });
    const text = await res.text().catch(() => '');
    return { ok: res.ok, status: res.status, text };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Parses standard .m3u / .m3u8 playlist text into Channel objects.
 */
export function parseM3uPlaylist(content: string, startNumber = 100): Channel[] {
  if (!content || content.length > MAX_M3U_BYTES) return [];
  const lines = content.split(/\r?\n/);
  const result: Channel[] = [];
  let pendingName = '';
  let pendingGroup = '';

  for (let i = 0; i < lines.length; i++) {
    if (result.length >= MAX_M3U_CHANNELS) break;
    const raw = lines[i].trim();
    if (!raw) continue;

    if (raw.startsWith('#EXTINF')) {
      const commaIdx = raw.lastIndexOf(',');
      pendingName = (commaIdx >= 0 ? raw.slice(commaIdx + 1).trim() : '').slice(0, 100);
      const groupMatch = raw.match(/group-title="([^"]{1,80})"/i);
      pendingGroup = groupMatch ? groupMatch[1].trim().slice(0, 80) : '';
      continue;
    }

    if (raw.startsWith('#')) continue;

    const safeStreamUrl = sanitizeMediaUrl(raw);
    if (safeStreamUrl) {
      const num = startNumber + result.length;
      const fallbackName = pendingName || `IP Stream ${result.length + 1}`;
      result.push({
        id: `m3u-${Date.now()}-${result.length}`,
        number: num,
        name: fallbackName,
        bouquet: 'custom',
        satellite: pendingGroup || 'M3U Stream',
        frequency: 0,
        polarization: 'H',
        symbolRate: 0,
        fec: '-',
        resolution: safeStreamUrl.toLowerCase().includes('4k') ? '4K' : 'HD',
        audioLang: 'IP',
        fta: true,
        snrBase: 100,
        agcBase: 100,
        berBase: 0,
        serviceRef: `4097:0:1:0:0:0:0:0:0:0:${encodeURIComponent(safeStreamUrl)}`,
        backdropAccent: '#F59E0B',
        streamUrl: safeStreamUrl,
        isCustom: true,
      });
      pendingName = '';
      pendingGroup = '';
    }
  }

  return result;
}
