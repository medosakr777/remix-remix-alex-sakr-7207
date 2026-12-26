import { CompareDiffResult, FirmwarePartition, FirmwareReport } from '../types';

// Standard IEEE 802.3 CRC32 lookup table
const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

export function computeCrc32(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

export async function computeSha256(bytes: Uint8Array): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const bufferCopy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const digest = await crypto.subtle.digest('SHA-256', bufferCopy);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return 'unavailable-in-context';
    }
  }
  return 'unavailable-in-context';
}

function computeEntropy(bytes: Uint8Array): number {
  if (bytes.length === 0) return 0;
  const counts = new Uint32Array(256);
  const step = bytes.length > 262144 ? Math.floor(bytes.length / 262144) : 1;
  let total = 0;
  for (let i = 0; i < bytes.length; i += step) {
    counts[bytes[i]]++;
    total++;
  }
  let entropy = 0;
  for (let i = 0; i < 256; i++) {
    if (counts[i] === 0) continue;
    const p = counts[i] / total;
    entropy -= p * Math.log2(p);
  }
  return Math.round(entropy * 100) / 100;
}

function findAsciiSignature(bytes: Uint8Array, keyword: string): number {
  const maxScan = Math.min(bytes.length, 512 * 1024);
  const kLen = keyword.length;
  for (let i = 0; i <= maxScan - kLen; i++) {
    let match = true;
    for (let j = 0; j < kLen; j++) {
      if (bytes[i + j] !== keyword.charCodeAt(j)) {
        match = false;
        break;
      }
    }
    if (match) return i;
  }
  return -1;
}

function detectPlatform(bytes: Uint8Array): {
  platform: string;
  architecture: string;
  signatureMatch: string;
} {
  // Check common magic headers
  if (bytes.length >= 4) {
    const h0 = bytes[0];
    const h1 = bytes[1];
    const h2 = bytes[2];
    const h3 = bytes[3];

    // uImage magic 0x27051956
    if (h0 === 0x27 && h1 === 0x05 && h2 === 0x19 && h3 === 0x56) {
      return {
        platform: 'Enigma2 / Embedded Linux uImage',
        architecture: 'MIPS / ARM',
        signatureMatch: 'Magic 0x27051956 (U-Boot Image)',
      };
    }
    // SquashFS 'hsqs' / 'sqsh'
    if (h0 === 0x68 && h1 === 0x73 && h2 === 0x71 && h3 === 0x73) {
      return {
        platform: 'Enigma2 / Linux RootFS',
        architecture: 'MIPS32 / ARMv7',
        signatureMatch: 'SquashFS Little-Endian (hsqs)',
      };
    }
    // ZIP/EPK package 'PK\x03\x04'
    if (h0 === 0x50 && h1 === 0x4b && h2 === 0x03 && h3 === 0x04) {
      return {
        platform: 'Packaged Update Archive (ZIP)',
        architecture: 'Multi-part image',
        signatureMatch: 'PK\\x03\\x04 Header',
      };
    }
  }

  // Signature scan inside first 512 KB
  const checks: Array<{ key: string; platform: string; arch: string }> = [
    { key: 'SPHE1506', platform: 'Sunplus 1506 Series', arch: 'MIPS32 / SPHE' },
    { key: 'SPHE1507', platform: 'Sunplus 1507 Series', arch: 'MIPS32 / SPHE' },
    { key: 'SPHE2507', platform: 'Sunplus 2507 Series', arch: 'MIPS32 / SPHE' },
    { key: 'SUNPLUS', platform: 'Sunplus DVB Firmware', arch: 'MIPS32' },
    { key: 'M3510', platform: 'ALi M3510 Family', arch: 'MIPS32 / ALi' },
    { key: 'M3516', platform: 'ALi M3516 Family', arch: 'MIPS32 / ALi' },
    { key: 'M3526', platform: 'ALi M3526 Family', arch: 'MIPS32 / ALi' },
    { key: 'GX6605', platform: 'NationalChip GX6605S', arch: 'C-SKY / GX' },
    { key: 'GX6621', platform: 'NationalChip GX6621', arch: 'C-SKY / GX' },
    { key: 'Enigma2', platform: 'Enigma2 STB Image', arch: 'MIPS / ARM' },
    { key: 'OpenATV', platform: 'Enigma2 OpenATV Image', arch: 'MIPS / ARM' },
    { key: 'UBI#', platform: 'UBI NAND Flash Image', arch: 'ARM / MIPS' },
  ];

  for (const item of checks) {
    const idx = findAsciiSignature(bytes, item.key);
    if (idx !== -1) {
      return {
        platform: item.platform,
        architecture: item.arch,
        signatureMatch: `"${item.key}" @ 0x${idx.toString(16).toUpperCase().padStart(6, '0')}`,
      };
    }
  }

  return {
    platform: 'Generic DVB Binary Image',
    architecture: 'Unknown / Compressed',
    signatureMatch: 'No known plain signature in first 512 KB',
  };
}

function estimateFlashLayout(bytes: Uint8Array): FirmwarePartition[] {
  const size = Math.max(bytes.length, 1);
  const blockCount = 6;
  const blockSize = Math.floor(size / blockCount);
  const kinds: Array<{ label: string; kind: FirmwarePartition['kind'] }> = [
    { label: 'Bootloader / Header', kind: 'bootloader' },
    { label: 'Kernel / Maincode', kind: 'kernel' },
    { label: 'System / RootFS', kind: 'rootfs' },
    { label: 'User Data / Channels', kind: 'data' },
    { label: 'Config / Logo / Keys', kind: 'config' },
    { label: 'Padding / Tail', kind: 'padding' },
  ];

  const partitions: FirmwarePartition[] = [];
  for (let i = 0; i < blockCount; i++) {
    const offset = i * blockSize;
    const partSize = i === blockCount - 1 ? size - offset : blockSize;
    // Detect empty 0xFF padding ratio in sample window
    const sampleLen = Math.min(partSize, 1024);
    let ffCount = 0;
    for (let j = 0; j < sampleLen; j++) {
      if (bytes[offset + j] === 0xff || bytes[offset + j] === 0x00) ffCount++;
    }
    const isEmpty = sampleLen > 0 && ffCount / sampleLen > 0.85;
    partitions.push({
      name: isEmpty ? `${kinds[i].label} (Sparse)` : kinds[i].label,
      offsetHex: `0x${offset.toString(16).toUpperCase().padStart(6, '0')}`,
      offset,
      size: partSize,
      ratio: (partSize / size) * 100,
      kind: isEmpty ? 'padding' : kinds[i].kind,
    });
  }
  return partitions;
}

function extractPrintableStrings(bytes: Uint8Array, limit = 16): string[] {
  const maxScan = Math.min(bytes.length, 256 * 1024);
  const found: string[] = [];
  const seen = new Set<string>();
  let current = '';

  for (let i = 0; i < maxScan; i++) {
    const b = bytes[i];
    if (b >= 32 && b <= 126) {
      current += String.fromCharCode(b);
    } else {
      if (current.length >= 6 && current.length <= 64 && !seen.has(current)) {
        seen.add(current);
        found.push(current);
        if (found.length >= limit) break;
      }
      current = '';
    }
  }
  if (current.length >= 6 && !seen.has(current) && found.length < limit) {
    found.push(current);
  }
  return found;
}

export async function analyzeFirmwareBytes(fileName: string, rawBytes: Uint8Array): Promise<FirmwareReport> {
  const crc32 = computeCrc32(rawBytes);
  const sha256 = await computeSha256(rawBytes);
  const entropy = computeEntropy(rawBytes);
  const detected = detectPlatform(rawBytes);

  const headerSlice = rawBytes.slice(0, 128);
  const headerHex = Array.from(headerSlice).map((b) => b.toString(16).toUpperCase().padStart(2, '0'));
  const cidSlice = rawBytes.slice(8, 16);
  const customerIdHex =
    cidSlice.length > 0
      ? Array.from(cidSlice)
          .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
          .join(' ')
      : '—';

  return {
    fileName,
    fileSize: rawBytes.length,
    crc32,
    sha256,
    entropy,
    detectedPlatform: detected.platform,
    architecture: detected.architecture,
    signatureMatch: detected.signatureMatch,
    customerIdHex,
    headerHex,
    asciiPreview: extractPrintableStrings(rawBytes, 14),
    partitions: estimateFlashLayout(rawBytes),
    analyzedAt: Date.now(),
    rawBytes,
  };
}

export function compareFirmwareReports(reportA: FirmwareReport, reportB: FirmwareReport): CompareDiffResult {
  const a = reportA.rawBytes;
  const b = reportB.rawBytes;
  const maxLen = Math.max(a.length, b.length);
  const minLen = Math.min(a.length, b.length);
  let diffCount = Math.abs(a.length - b.length);
  const firstDiffs: CompareDiffResult['firstDiffs'] = [];

  for (let i = 0; i < minLen; i++) {
    if (a[i] !== b[i]) {
      diffCount++;
      if (firstDiffs.length < 18) {
        firstDiffs.push({
          offsetHex: `0x${i.toString(16).toUpperCase().padStart(6, '0')}`,
          byteA: a[i].toString(16).toUpperCase().padStart(2, '0'),
          byteB: b[i].toString(16).toUpperCase().padStart(2, '0'),
        });
      }
    }
  }

  const similarityPercent = maxLen === 0 ? 100 : Math.max(0, Math.round(((maxLen - diffCount) / maxLen) * 10000) / 100);

  return {
    fileAName: reportA.fileName,
    fileBName: reportB.fileName,
    sizeA: a.length,
    sizeB: b.length,
    differentBytesCount: diffCount,
    similarityPercent,
    firstDiffs,
    crcMatch: reportA.crc32 === reportB.crc32,
  };
}

/**
 * Generates a realistic synthetic Sunplus 1506 firmware sample buffer for instant read-only testing.
 */
export function generateSampleFirmwareBytes(variant: 'A' | 'B' = 'A'): Uint8Array {
  const size = 24 * 1024;
  const buf = new Uint8Array(size);
  const encoder = new TextEncoder();

  // Fill with pseudo-random deterministic data for realistic entropy
  let seed = 0x51a7c4ef;
  for (let i = 0; i < size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    buf[i] = (seed >>> 24) & 0xff;
  }

  // Write header metadata & realistic signature strings
  const headerStr =
    variant === 'A'
      ? 'SPHE1506T_ROM  v3.4.2-20261201  CID=4A12F09C  ALEX-SAT-SAMPLE\0'
      : 'SPHE1506T_ROM  v3.4.3-20261224  CID=4A12F09C  ALEX-SAT-SAMPLE\0';
  buf.set(encoder.encode(headerStr), 0);

  // Customer ID bytes at offset 8..16
  const cid = [0x4a, 0x12, 0xf0, 0x9c, 0x01, 0x05, 0x20, 0x26];
  buf.set(cid, 8);

  // Embedded metadata strings
  buf.set(encoder.encode('BOOTLOADER_MIPS32_LE_OK'), 0x100);
  buf.set(encoder.encode('SUNPLUS DVB-S2 / SAT>IP STACK'), 0x1200);
  buf.set(encoder.encode('NILESAT_7W_BADR_26E_DB_V2'), 0x3400);
  buf.set(encoder.encode(variant === 'A' ? 'BUILD_STAMP_2026_12_01' : 'BUILD_STAMP_2026_12_24'), 0x4200);
  buf.set(encoder.encode('FLASH_MAP: 8MB SPI NOR'), 0x4800);

  // Trailing sparse 0xFF region simulating empty flash sector
  buf.fill(0xff, size - 3800);

  return buf;
}
