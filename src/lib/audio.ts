// Síntesis Web Audio API cálida (sin clics, activada solo tras interacción del usuario).

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Silencio seguro si el navegador bloquea autoplay
    });
  }
  return sharedCtx;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface PlayNoteOptions {
  startOffset?: number;
  duration?: number;
  gain?: number;
}

function scheduleWarmTone(
  ctx: AudioContext,
  master: GainNode,
  midi: number,
  options: PlayNoteOptions = {}
) {
  const { startOffset = 0, duration = 1.45, gain = 0.2 } = options;
  const now = ctx.currentTime + startOffset;
  const freq = midiToFrequency(midi);

  // Filtro paso bajo cálido tipo piano eléctrico / Rhodes suave
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2600, freq * 5.2), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.9), now + duration);
  filter.Q.value = 0.8;

  // Envolvente ADSR suave sin clics
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(gain, now + 0.018);
  env.gain.exponentialRampToValueAtTime(gain * 0.48, now + 0.22);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  // Oscilador fundamental (triángulo cálido) + armónico 2 sutil (senoidal)
  const oscMain = ctx.createOscillator();
  oscMain.type = 'triangle';
  oscMain.frequency.setValueAtTime(freq, now);

  const oscBody = ctx.createOscillator();
  oscBody.type = 'sine';
  oscBody.frequency.setValueAtTime(freq * 2, now);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.22, now);

  oscMain.connect(filter);
  oscBody.connect(bodyGain);
  bodyGain.connect(filter);
  filter.connect(env);
  env.connect(master);

  oscMain.start(now);
  oscBody.start(now);
  oscMain.stop(now + duration + 0.04);
  oscBody.stop(now + duration + 0.04);
}

/** Reproduce un acorde simultáneamente con ganancia normalizada para evitar saturación. */
export function playChord(midiNotes: number[], duration = 1.55): void {
  const ctx = getAudioContext();
  if (!ctx || midiNotes.length === 0) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.55, ctx.currentTime);
  master.connect(ctx.destination);

  const perNoteGain = Math.min(0.22, 0.72 / midiNotes.length);
  midiNotes.forEach((midi, idx) => {
    // Micro-desfase sutil de 10 ms para simular pulsación orgánica humana
    scheduleWarmTone(ctx, master, midi, {
      startOffset: idx * 0.01,
      duration,
      gain: perNoteGain,
    });
  });
}

/** Reproduce las notas de un acorde en arpegio ascendente. */
export function playArpeggio(
  midiNotes: number[],
  stepSeconds = 0.2,
  noteDuration = 1.05
): void {
  const ctx = getAudioContext();
  if (!ctx || midiNotes.length === 0) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.55, ctx.currentTime);
  master.connect(ctx.destination);

  const sorted = [...midiNotes].sort((a, b) => a - b);
  sorted.forEach((midi, idx) => {
    scheduleWarmTone(ctx, master, midi, {
      startOffset: idx * stepSeconds,
      duration: noteDuration,
      gain: 0.22,
    });
  });
}

/** Reproduce una secuencia de acordes en orden (para ScoreCard). */
export function playChordSequence(
  chordsMidi: number[][],
  chordSpacing = 0.85,
  chordDuration = 0.95
): void {
  const ctx = getAudioContext();
  if (!ctx || chordsMidi.length === 0) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.55, ctx.currentTime);
  master.connect(ctx.destination);

  chordsMidi.forEach((midiNotes, chordIdx) => {
    if (midiNotes.length === 0) return;
    const perNoteGain = Math.min(0.2, 0.65 / midiNotes.length);
    const offset = chordIdx * chordSpacing;
    midiNotes.forEach((midi, noteIdx) => {
      scheduleWarmTone(ctx, master, midi, {
        startOffset: offset + noteIdx * 0.008,
        duration: chordDuration,
        gain: perNoteGain,
      });
    });
  });
}
