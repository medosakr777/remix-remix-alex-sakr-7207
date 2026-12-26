let audioCtx: AudioContext | null = null;
let beepInterval: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(isPrimary = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isPrimary ? 520 : 380, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(isPrimary ? 190 : 140, ctx.currentTime + 0.035);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.045);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function startSignalBeep(getSnr: () => number): void {
  stopSignalBeep();
  const ctx = getAudioContext();
  if (!ctx) return;

  const emitPulse = () => {
    const snr = getSnr();
    if (snr < 18) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const freq = 340 + (snr / 100) * 980;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.045, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Ignore
    }
  };

  emitPulse();
  beepInterval = window.setInterval(() => {
    emitPulse();
  }, 240);
}

export function stopSignalBeep(): void {
  if (beepInterval !== null) {
    window.clearInterval(beepInterval);
    beepInterval = null;
  }
}

// ============================================================
// Built-in Grand Stadium Orchestral Anthem (European Nights)
// Synthesized via Web Audio API with generated hall reverb,
// choir formants, brass horns, violin octaves, timpani rolls,
// and mastering compressor — zero external dependencies.
// Also supports playback of a user-selected custom audio file.
// ============================================================

let anthemRunning = false;
let anthemLoopTimer: number | null = null;
let anthemMasterGain: GainNode | null = null;
let anthemCompressor: DynamicsCompressorNode | null = null;
let anthemReverb: ConvolverNode | null = null;
let anthemDryGain: GainNode | null = null;
let anthemWetGain: GainNode | null = null;
let anthemVolumeLevel = 0.72;
let customAudioEl: HTMLAudioElement | null = null;

function createStadiumReverbBuffer(ctx: AudioContext, seconds = 2.3, decay = 2.8): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Softly filtered noise tail for realistic stadium/concert hall acoustics
      const noise = Math.random() * 2 - 1;
      channelData[i] = noise * env * (0.6 + 0.4 * Math.sin(i * 0.002 + ch));
    }
  }
  return impulse;
}

function ensureAnthemBus(ctx: AudioContext): { dry: AudioNode; wet: AudioNode } {
  if (!anthemCompressor) {
    anthemCompressor = ctx.createDynamicsCompressor();
    anthemCompressor.threshold.setValueAtTime(-16, ctx.currentTime);
    anthemCompressor.knee.setValueAtTime(18, ctx.currentTime);
    anthemCompressor.ratio.setValueAtTime(4, ctx.currentTime);
    anthemCompressor.attack.setValueAtTime(0.015, ctx.currentTime);
    anthemCompressor.release.setValueAtTime(0.25, ctx.currentTime);
    anthemCompressor.connect(ctx.destination);
  }
  if (!anthemMasterGain) {
    anthemMasterGain = ctx.createGain();
    anthemMasterGain.gain.setValueAtTime(anthemVolumeLevel * 0.85, ctx.currentTime);
    anthemMasterGain.connect(anthemCompressor);
  }
  if (!anthemReverb) {
    anthemReverb = ctx.createConvolver();
    anthemReverb.buffer = createStadiumReverbBuffer(ctx);
  }
  if (!anthemDryGain) {
    anthemDryGain = ctx.createGain();
    anthemDryGain.gain.setValueAtTime(0.75, ctx.currentTime);
    anthemDryGain.connect(anthemMasterGain);
  }
  if (!anthemWetGain) {
    anthemWetGain = ctx.createGain();
    anthemWetGain.gain.setValueAtTime(0.42, ctx.currentTime);
    anthemReverb.connect(anthemWetGain);
    anthemWetGain.connect(anthemMasterGain);
  }
  return { dry: anthemDryGain, wet: anthemReverb };
}

interface AnthemBar {
  bass: number;
  chord: number[];
  brass: number[];
  melody: number[];
  timpani: boolean;
  cymbal?: boolean;
  dur: number;
}

// Original baroque-inspired stadium anthem in D Major
const ANTHEM_SCORE: AnthemBar[] = [
  // Opening regal call
  {
    bass: 73.42,
    chord: [146.83, 220.0, 293.66, 369.99],
    brass: [293.66, 440.0],
    melody: [587.33, 587.33, 739.99, 880.0],
    timpani: true,
    cymbal: true,
    dur: 2.3,
  },
  // Majestic G/D swell
  {
    bass: 73.42,
    chord: [146.83, 246.94, 293.66, 392.0],
    brass: [392.0, 493.88],
    melody: [987.77, 880.0, 783.99, 739.99],
    timpani: false,
    dur: 2.3,
  },
  // Rising A/C# noble climb
  {
    bass: 69.3,
    chord: [164.81, 220.0, 277.18, 329.63],
    brass: [329.63, 440.0],
    melody: [659.25, 739.99, 880.0, 1108.73],
    timpani: true,
    dur: 2.3,
  },
  // Heroic B minor tension
  {
    bass: 61.74,
    chord: [123.47, 185.0, 246.94, 293.66],
    brass: [246.94, 369.99],
    melody: [987.77, 880.0, 739.99, 659.25],
    timpani: false,
    dur: 2.3,
  },
  // Broad stadium chorus G major
  {
    bass: 98.0,
    chord: [196.0, 246.94, 293.66, 392.0],
    brass: [293.66, 392.0, 493.88],
    melody: [783.99, 987.77, 1174.66, 987.77],
    timpani: true,
    cymbal: true,
    dur: 2.3,
  },
  // Radiant D/F# answer
  {
    bass: 92.5,
    chord: [146.83, 220.0, 293.66, 369.99],
    brass: [293.66, 440.0, 587.33],
    melody: [880.0, 739.99, 659.25, 739.99],
    timpani: false,
    dur: 2.3,
  },
  // Dramatic dominant suspension A7sus4 -> A7
  {
    bass: 55.0,
    chord: [110.0, 164.81, 220.0, 329.63],
    brass: [220.0, 329.63, 440.0],
    melody: [880.0, 987.77, 1108.73, 1318.51],
    timpani: true,
    dur: 2.5,
  },
  // Grand finale D major resolution
  {
    bass: 73.42,
    chord: [146.83, 220.0, 293.66, 369.99, 440.0],
    brass: [293.66, 440.0, 587.33],
    melody: [1174.66, 1174.66, 880.0, 1174.66],
    timpani: true,
    cymbal: true,
    dur: 3.6,
  },
];

function connectDryWet(node: AudioNode, bus: { dry: AudioNode; wet: AudioNode }): void {
  node.connect(bus.dry);
  node.connect(bus.wet);
}

function scheduleTimpaniHit(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  pitch = 92,
  intensity = 0.48
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch * 1.55, startTime);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.6, startTime + 0.12);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.5, startTime + 0.95);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(intensity, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.08);

  osc.connect(gain);
  connectDryWet(gain, bus);
  osc.start(startTime);
  osc.stop(startTime + 1.15);
}

function scheduleCymbalSwell(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number
): void {
  const len = Math.floor(ctx.sampleRate * 1.4);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.9);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(4200, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(0.055, startTime + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 1.35);

  src.connect(hp);
  hp.connect(gain);
  connectDryWet(gain, bus);
  src.start(startTime);
}

function scheduleChoirAndStrings(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  dur: number,
  bassFreq: number,
  chordNotes: number[]
): void {
  // Deep cello / double-bass foundation
  const bassOsc = ctx.createOscillator();
  const bassSub = ctx.createOscillator();
  const bassFilter = ctx.createBiquadFilter();
  const bassGain = ctx.createGain();
  bassOsc.type = 'sawtooth';
  bassOsc.frequency.setValueAtTime(bassFreq, startTime);
  bassSub.type = 'sine';
  bassSub.frequency.setValueAtTime(bassFreq * 0.5, startTime);

  bassFilter.type = 'lowpass';
  bassFilter.frequency.setValueAtTime(280, startTime);

  bassGain.gain.setValueAtTime(0.001, startTime);
  bassGain.gain.linearRampToValueAtTime(0.32, startTime + 0.22);
  bassGain.gain.setValueAtTime(0.28, startTime + dur - 0.35);
  bassGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.18);

  bassOsc.connect(bassFilter);
  bassSub.connect(bassFilter);
  bassFilter.connect(bassGain);
  connectDryWet(bassGain, bus);
  bassOsc.start(startTime);
  bassSub.start(startTime);
  bassOsc.stop(startTime + dur + 0.24);
  bassSub.stop(startTime + dur + 0.24);

  // Lush choir formant + detuned string ensemble
  chordNotes.forEach((freq) => {
    [-7, 0, 7].forEach((detune, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      // Dual formant bandpass for stadium choir "AAH" glow
      const formant = ctx.createBiquadFilter();
      formant.type = idx === 1 ? 'bandpass' : 'lowpass';
      if (idx === 1) {
        formant.frequency.setValueAtTime(780, startTime);
        formant.Q.setValueAtTime(1.4, startTime);
      } else {
        formant.frequency.setValueAtTime(950, startTime);
        formant.frequency.linearRampToValueAtTime(2100, startTime + dur * 0.45);
        formant.frequency.linearRampToValueAtTime(1050, startTime + dur);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(idx === 1 ? 0.08 : 0.055, startTime + 0.34);
      gain.gain.setValueAtTime(idx === 1 ? 0.07 : 0.048, startTime + dur - 0.36);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.25);

      osc.connect(formant);
      formant.connect(gain);
      connectDryWet(gain, bus);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.3);
    });
  });
}

function scheduleBrassFanfare(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  dur: number,
  brassNotes: number[],
  melodyNotes: number[]
): void {
  // Sustained heroic brass horn swell
  brassNotes.forEach((freq) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, startTime);
    filter.frequency.exponentialRampToValueAtTime(2600, startTime + 0.32);
    filter.frequency.exponentialRampToValueAtTime(1100, startTime + dur);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(0.085, startTime + 0.14);
    gain.gain.setValueAtTime(0.068, startTime + dur - 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    connectDryWet(gain, bus);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.22);
  });

  // High soaring violin / trumpet octave theme
  const step = dur / melodyNotes.length;
  melodyNotes.forEach((freq, idx) => {
    const t0 = startTime + idx * step;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3400, freq * 2.2), t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.065, t0 + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + step * 1.15);

    osc.connect(filter);
    filter.connect(gain);
    connectDryWet(gain, bus);
    osc.start(t0);
    osc.stop(t0 + step * 1.2);
  });
}

export type BuiltInTrackId = 'european_nights' | 'mon_amour';

// Original romantic French-ballad piano & strings progression in A minor (mood: Parisian night)
interface BalladBar {
  bass: number;
  arpeggio: number[];
  pad: number[];
  melody: Array<{ freq: number; offset: number; dur: number }>;
  dur: number;
}

const ROMANTIC_BALLAD_SCORE: BalladBar[] = [
  // Am9
  {
    bass: 110.0,
    arpeggio: [220.0, 261.63, 329.63, 493.88, 329.63, 261.63],
    pad: [220.0, 261.63, 329.63],
    melody: [
      { freq: 659.25, offset: 0.0, dur: 1.5 },
      { freq: 587.33, offset: 1.5, dur: 0.75 },
      { freq: 523.25, offset: 2.25, dur: 1.3 },
    ],
    dur: 3.6,
  },
  // Fmaj7
  {
    bass: 87.31,
    arpeggio: [174.61, 220.0, 261.63, 329.63, 261.63, 220.0],
    pad: [174.61, 220.0, 329.63],
    melody: [
      { freq: 523.25, offset: 0.0, dur: 1.2 },
      { freq: 493.88, offset: 1.2, dur: 0.6 },
      { freq: 440.0, offset: 1.8, dur: 1.7 },
    ],
    dur: 3.6,
  },
  // Cmaj7
  {
    bass: 130.81,
    arpeggio: [196.0, 246.94, 261.63, 329.63, 261.63, 196.0],
    pad: [196.0, 246.94, 329.63],
    melody: [
      { freq: 587.33, offset: 0.0, dur: 1.0 },
      { freq: 659.25, offset: 1.0, dur: 1.2 },
      { freq: 783.99, offset: 2.2, dur: 1.3 },
    ],
    dur: 3.6,
  },
  // E7sus4 -> E7 (tender resolution)
  {
    bass: 82.41,
    arpeggio: [164.81, 220.0, 246.94, 329.63, 246.94, 207.65],
    pad: [164.81, 207.65, 293.66],
    melody: [
      { freq: 659.25, offset: 0.0, dur: 1.2 },
      { freq: 587.33, offset: 1.2, dur: 0.9 },
      { freq: 523.25, offset: 2.1, dur: 0.7 },
      { freq: 493.88, offset: 2.8, dur: 0.9 },
    ],
    dur: 3.8,
  },
  // Dm9
  {
    bass: 73.42,
    arpeggio: [146.83, 220.0, 261.63, 329.63, 261.63, 220.0],
    pad: [146.83, 220.0, 261.63],
    melody: [
      { freq: 698.46, offset: 0.0, dur: 1.3 },
      { freq: 659.25, offset: 1.3, dur: 0.8 },
      { freq: 587.33, offset: 2.1, dur: 1.4 },
    ],
    dur: 3.6,
  },
  // Am/C
  {
    bass: 130.81,
    arpeggio: [164.81, 220.0, 261.63, 329.63, 261.63, 220.0],
    pad: [164.81, 220.0, 261.63],
    melody: [
      { freq: 523.25, offset: 0.0, dur: 1.1 },
      { freq: 659.25, offset: 1.1, dur: 1.1 },
      { freq: 440.0, offset: 2.2, dur: 1.3 },
    ],
    dur: 3.6,
  },
  // Fmaj7
  {
    bass: 87.31,
    arpeggio: [174.61, 220.0, 261.63, 329.63, 261.63, 174.61],
    pad: [174.61, 220.0, 329.63],
    melody: [
      { freq: 493.88, offset: 0.0, dur: 0.9 },
      { freq: 523.25, offset: 0.9, dur: 1.1 },
      { freq: 587.33, offset: 2.0, dur: 1.5 },
    ],
    dur: 3.6,
  },
  // E7 -> Am close
  {
    bass: 82.41,
    arpeggio: [164.81, 207.65, 246.94, 329.63, 220.0, 329.63],
    pad: [164.81, 220.0, 293.66],
    melody: [
      { freq: 523.25, offset: 0.0, dur: 0.9 },
      { freq: 493.88, offset: 0.9, dur: 1.0 },
      { freq: 440.0, offset: 1.9, dur: 2.3 },
    ],
    dur: 4.3,
  },
];

function scheduleFeltPianoNote(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  freq: number,
  dur: number,
  volume: number
): void {
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc2.type = 'sine';
  osc1.frequency.setValueAtTime(freq, startTime);
  osc2.frequency.setValueAtTime(freq * 2, startTime);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2400, freq * 3.8), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.1), startTime + dur);

  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.18, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

  osc1.connect(filter);
  osc2.connect(overtoneGain);
  overtoneGain.connect(filter);
  filter.connect(gain);
  connectDryWet(gain, bus);

  osc1.start(startTime);
  osc2.start(startTime);
  osc1.stop(startTime + dur + 0.08);
  osc2.stop(startTime + dur + 0.08);
}

function scheduleWarmBalladPad(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  dur: number,
  bassFreq: number,
  notes: number[]
): void {
  // Soft cello bass
  const bass = ctx.createOscillator();
  const bassGain = ctx.createGain();
  bass.type = 'sine';
  bass.frequency.setValueAtTime(bassFreq, startTime);
  bassGain.gain.setValueAtTime(0.001, startTime);
  bassGain.gain.linearRampToValueAtTime(0.24, startTime + 0.55);
  bassGain.gain.setValueAtTime(0.2, startTime + dur - 0.55);
  bassGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.35);
  bass.connect(bassGain);
  connectDryWet(bassGain, bus);
  bass.start(startTime);
  bass.stop(startTime + dur + 0.4);

  // Silky warm string pad
  notes.forEach((freq) => {
    [-4, 4].forEach((detune) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(detune, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, startTime);
      filter.frequency.linearRampToValueAtTime(1180, startTime + dur * 0.5);
      filter.frequency.linearRampToValueAtTime(640, startTime + dur);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(0.036, startTime + 0.65);
      gain.gain.setValueAtTime(0.03, startTime + dur - 0.6);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.4);

      osc.connect(filter);
      filter.connect(gain);
      connectDryWet(gain, bus);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.45);
    });
  });
}

function scheduleBalladViolinLead(
  ctx: AudioContext,
  bus: { dry: AudioNode; wet: AudioNode },
  startTime: number,
  freq: number,
  dur: number
): void {
  const osc = ctx.createOscillator();
  const vibrato = ctx.createOscillator();
  const vibratoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  vibrato.type = 'sine';
  vibrato.frequency.setValueAtTime(5.1, startTime);
  vibratoGain.gain.setValueAtTime(3.2, startTime);
  vibrato.connect(vibratoGain);
  vibratoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2200, freq * 2.6), startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(0.11, startTime + Math.min(0.22, dur * 0.25));
  gain.gain.setValueAtTime(0.09, startTime + Math.max(0.25, dur - 0.25));
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.22);

  osc.connect(filter);
  filter.connect(gain);
  connectDryWet(gain, bus);

  osc.start(startTime);
  vibrato.start(startTime);
  osc.stop(startTime + dur + 0.26);
  vibrato.stop(startTime + dur + 0.26);
}

let activeTrackId: BuiltInTrackId = 'european_nights';

function playRomanticBalladPhrase(): void {
  if (!anthemRunning) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bus = ensureAnthemBus(ctx);
  if (anthemMasterGain) {
    anthemMasterGain.gain.cancelScheduledValues(ctx.currentTime);
    anthemMasterGain.gain.setTargetAtTime(anthemVolumeLevel * 0.9, ctx.currentTime, 0.12);
  }

  let cursor = ctx.currentTime + 0.06;
  let totalDur = 0;

  ROMANTIC_BALLAD_SCORE.forEach((bar) => {
    scheduleWarmBalladPad(ctx, bus, cursor, bar.dur, bar.bass, bar.pad);
    const arpStep = bar.dur / bar.arpeggio.length;
    bar.arpeggio.forEach((freq, idx) => {
      scheduleFeltPianoNote(ctx, bus, cursor + idx * arpStep, freq, arpStep * 2.1, 0.11);
    });
    bar.melody.forEach((note) => {
      scheduleBalladViolinLead(ctx, bus, cursor + note.offset, note.freq, note.dur);
    });
    cursor += bar.dur;
    totalDur += bar.dur;
  });

  anthemLoopTimer = window.setTimeout(() => {
    if (anthemRunning && activeTrackId === 'mon_amour') playRomanticBalladPhrase();
  }, Math.round(totalDur * 1000) + 180);
}

function playAnthemPhrase(): void {
  if (!anthemRunning) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const bus = ensureAnthemBus(ctx);
  if (anthemMasterGain) {
    anthemMasterGain.gain.cancelScheduledValues(ctx.currentTime);
    anthemMasterGain.gain.setTargetAtTime(anthemVolumeLevel * 0.85, ctx.currentTime, 0.08);
  }

  let cursor = ctx.currentTime + 0.06;
  let totalDur = 0;

  ANTHEM_SCORE.forEach((bar) => {
    scheduleChoirAndStrings(ctx, bus, cursor, bar.dur, bar.bass, bar.chord);
    scheduleBrassFanfare(ctx, bus, cursor, bar.dur, bar.brass, bar.melody);
    if (bar.timpani) {
      scheduleTimpaniHit(ctx, bus, cursor, bar.bass, 0.42);
      // Subtle heroic double-hit leading into grand chord
      scheduleTimpaniHit(ctx, bus, cursor + bar.dur - 0.34, bar.bass * 1.05, 0.22);
    }
    if (bar.cymbal) {
      scheduleCymbalSwell(ctx, bus, cursor);
    }
    cursor += bar.dur;
    totalDur += bar.dur;
  });

  anthemLoopTimer = window.setTimeout(() => {
    if (anthemRunning && activeTrackId === 'european_nights') playAnthemPhrase();
  }, Math.round(totalDur * 1000) + 120);
}

export function startAnthem(
  customUrl?: string,
  volume = anthemVolumeLevel,
  trackId: BuiltInTrackId = activeTrackId
): boolean {
  stopAnthem();
  anthemVolumeLevel = Math.max(0, Math.min(1, volume));
  activeTrackId = trackId;
  anthemRunning = true;

  if (customUrl) {
    try {
      const audio = new Audio(customUrl);
      audio.loop = true;
      audio.volume = anthemVolumeLevel;
      customAudioEl = audio;
      audio.play().catch(() => {
        // Silently ignore browser gesture block
      });
      return true;
    } catch {
      customAudioEl = null;
    }
  }

  if (trackId === 'mon_amour') {
    playRomanticBalladPhrase();
  } else {
    playAnthemPhrase();
  }
  return true;
}

export function stopAnthem(): void {
  anthemRunning = false;
  if (anthemLoopTimer !== null) {
    window.clearTimeout(anthemLoopTimer);
    anthemLoopTimer = null;
  }
  if (customAudioEl) {
    try {
      customAudioEl.pause();
      customAudioEl.currentTime = 0;
    } catch {
      // Ignore
    }
    customAudioEl = null;
  }
  if (anthemMasterGain && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      anthemMasterGain.gain.cancelScheduledValues(now);
      anthemMasterGain.gain.setTargetAtTime(0.0001, now, 0.08);
    } catch {
      // Ignore
    }
  }
}

export function setAnthemVolume(volume: number): void {
  anthemVolumeLevel = Math.max(0, Math.min(1, volume));
  if (customAudioEl) {
    customAudioEl.volume = anthemVolumeLevel;
  }
  if (anthemMasterGain && audioCtx && anthemRunning) {
    anthemMasterGain.gain.setTargetAtTime(anthemVolumeLevel * 0.85, audioCtx.currentTime, 0.05);
  }
}

export function isAnthemActive(): boolean {
  return anthemRunning;
}
