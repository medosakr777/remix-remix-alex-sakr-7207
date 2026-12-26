# Security Summary

**Reviewed Files**: 14  
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Plaintext Receiver Passwords | `src/App.tsx` | 284, 835 | Receiver login passwords were stored verbatim in `localStorage` and included in exported backup JSON files. | High | Fixed | Added `stripReceiverSecrets()` to omit passwords when loading, saving to `localStorage`, exporting backups, and importing backups (keeping passwords in memory only for the active session). |
| Unvalidated Dynamic URLs & Backup Payloads | `src/utils/security.ts`, `src/App.tsx`, `src/components/ChannelsView.tsx`, `src/components/ReceiverScreen.tsx` | 750, 855 | User-entered stream URLs, custom logo URLs, and imported backup JSON fields were accepted without strict scheme, type, or length checks. | High | Fixed | Added `sanitizeMediaUrl()` (`http:`/`https:`/`rtsp:` only), `sanitizeImageUrl()` (local paths, `https:`, and raster `data:image/*;base64` only), and `sanitizeBackupPayload()` with strict type checks, count caps, and length limits. |
| SVG Logo Upload Acceptance | `src/components/DevicesView.tsx` | 195 | Custom logo uploads accepted any `image/*` MIME type, allowing SVG files that can carry embedded scripts. | Medium | Fixed | Restricted uploads and the file picker to safe raster formats (`image/png`, `image/jpeg`, `image/webp`, `image/gif`) and verified the generated data URL with `sanitizeImageUrl()`. |
| Receiver Host/Port & Basic Auth Origin Scoping | `src/utils/openwebif.ts`, `src/App.tsx`, `src/components/DevicesView.tsx` | 51, 87, 797 | Receiver hostnames/ports were interpolated directly into request URLs (and screenshot requests bypassed `buildReceiverBaseUrl`), and Basic Auth headers were attached without checking the target origin. | Medium | Fixed | Added `sanitizeReceiverHost()` and `sanitizePort()`, unified screenshot URL generation on `buildReceiverBaseUrl()`, safely UTF-8 encoded Basic Auth credentials, and verified target origin matches the receiver before sending requests or auth headers. |
| Unbounded Local File Parsing | `src/components/SignalAndToolsView.tsx`, `src/components/DevicesView.tsx`, `src/components/ChannelsView.tsx`, `src/utils/openwebif.ts` | 109, 224, 188, 132 | Firmware dumps, backup JSON files, and M3U playlists were read into memory without size or entry-count limits. | Medium | Fixed | Enforced file size caps (64 MB firmware, 5 MB backup JSON, 5 MB / 500 channels for M3U playlists) with clear inline error feedback before reading into memory. |
| Firestore Profile Avatar URL Check | `firestore.rules`, `src/firebase.ts` | 55, 100 | Optional `photoURL` validated length (`<= 512`) without verifying the `https://` scheme. | Low | Fixed | Added `^https://.+` enforcement in `firestore.rules` and `sanitizeHttpsUrl()` in `syncUserProfile()`, re-linted, and redeployed rules. |

### Dependency Advisory Note
- A read-only `bun audit` check reported advisories exclusively in transitive build/CLI dev packages (`tar`, `glob`, and `minimatch` under `@capacitor/cli`, `vite-plugin-pwa`, `eslint`, and `@firebase/eslint-plugin-security-rules`). None of these packages are bundled into the browser runtime app; consider upgrading those build tools when compatible major versions are available. **Status**: Needs Follow-Up.

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Firestore Account Isolation | `firestore.rules`, `src/firebase.ts` | Private user records at `/users/{userId}` allow `get`, `create`, `update`, and `delete` only for the verified matching owner, block collection listing, enforce server timestamps, and verify a fresh Auth ID token before reading. |
| Safe Text Rendering | `src/**/*.tsx` | No raw HTML injection sinks (`innerHTML`, `dangerouslySetInnerHTML`, `eval`, or `new Function`) are used anywhere in the codebase. |
| External Links & Referrer Privacy | `src/components/DevicesView.tsx`, `src/App.tsx`, `src/components/ReceiverScreen.tsx` | All external `target="_blank"` links include `rel="noopener noreferrer"`, and all images use `referrerPolicy="no-referrer"`. |
| API Keys & Secrets | `.env.example`, `src/data/demoData.ts` | No private backend secrets or third-party API keys are hardcoded in client-side source code. |

## PoC Verification

### 1. Plaintext Receiver Password Persistence & Backup Leakage
#### Summary
| Field | Value |
|---|---|
| Issue Type | Sensitive Data in Local Storage & Exported Backups |
| Impact | High |
| Affected File | `src/App.tsx:284, 835` |
| Test Scenario | Add a receiver with `password: "my-secret-pw"`, trigger persistence and export `alex-sakr-backup.json`, then re-import a crafted backup containing a `password` field. |

#### How It Was Fixed
`stripReceiverSecrets()` removes the `password` property on initial load, before every `localStorage.setItem` write, during backup export, and inside `sanitizeReceiverProfile()` on backup import.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | User adds receiver profile with `password: "my-secret-pw"` | Kept only in React state for the current session |
| 2 | `useEffect` persists receivers (`src/App.tsx:284`) | Calls `receivers.map(stripReceiverSecrets)` before `JSON.stringify` |
| 3 | User clicks Export Backup (`src/App.tsx:835`) | Calls `receivers.map(stripReceiverSecrets)` so backup JSON contains no `password` |
| 4 | Backup JSON with `password` is imported (`src/utils/security.ts:138`) | `sanitizeReceiverProfile()` constructs a new allowlisted object without `password` |

#### Conclusion
**Fix Verified** - Receiver passwords are no longer written to browser storage or backup files, and imported backups cannot inject stored credentials.

---

### 2. Unsafe URL & SVG Logo Injection via Streams, Uploads, or Backups
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Dynamic URL / SVG Upload |
| Impact | High |
| Affected File | `src/utils/security.ts`, `src/App.tsx:750`, `src/components/DevicesView.tsx:195`, `src/components/ReceiverScreen.tsx:94` |
| Test Scenario | Submit `javascript:alert(1)` as a stream URL, upload an `image/svg+xml` logo file, or import a backup with `customLogoUrl: "data:image/svg+xml;base64,..."`. |

#### How It Was Fixed
Added strict allowlist URL validators (`sanitizeMediaUrl`, `sanitizeImageUrl`, `sanitizeHttpsUrl`) and restricted logo uploads to raster MIME types (`png`, `jpeg`, `webp`, `gif`).

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `javascript:alert(1)` submitted to `handlePlayStreamSubmit` | `sanitizeMediaUrl()` parses URL, rejects non-`http:`/`https:`/`rtsp:` scheme, returns `""` |
| 2 | `image/svg+xml` selected in `handleLogoFileChange` | `isSafeRasterImageMime()` returns `false`, upload rejected with error message |
| 3 | Backup with `data:image/svg+xml;base64,...` imported | `sanitizeImageUrl()` fails `SAFE_RASTER_DATA_URL_RE`, returns `""` |
| 4 | Firestore profile write with `photoURL: "javascript:alert(1)"` | Blocked by both `sanitizeHttpsUrl()` in client and `^https://.+` rule in `firestore.rules:55` |

#### Conclusion
**Fix Verified** - Unsafe URL schemes and script-capable SVG uploads are rejected before storage, rendering, or database writes.

---

### 3. Receiver Host Injection & Cross-Origin Credential Dispatch
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Host Interpolation & Auth Header Scoping |
| Impact | Medium |
| Affected File | `src/utils/openwebif.ts:51, 95, 118` |
| Test Scenario | Provide host `"192.168.1.10@evil.com/steal?"` or pass a cross-origin URL to `dispatchReceiverRequest()`. |

#### How It Was Fixed
`sanitizeReceiverHost()` accepts only valid IPv4, bracketed IPv6, or clean hostnames; `sanitizePort()` clamps ports to `1..65535`; `isMatchingReceiverOrigin()` verifies the target request origin equals the receiver origin before dispatching or attaching `Authorization: Basic`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `"192.168.1.10@evil.com/steal?"` submitted in `handleAddSubmit` | `sanitizeReceiverHost()` rejects `@`, `/`, and `?`, returns `null`, form does not save |
| 2 | Cross-origin URL passed to `dispatchReceiverRequest()` | `isMatchingReceiverOrigin()` returns `false`, request is aborted without sending headers |

#### Conclusion
**Fix Verified** - Crafted hosts are rejected and receiver credentials can only ever be sent to the matching receiver origin.
