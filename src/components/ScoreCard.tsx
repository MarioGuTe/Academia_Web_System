import { useEffect, useRef } from 'react';
import { Accidental, Formatter, Renderer, Stave, StaveNote, Voice } from 'vexflow';
import MusicalText from './MusicalText';
import { playChordSequence } from '../lib/audio';

export interface ScoreCardProps {
  title: string;
  subtitle?: string;
  chords: string[];
  note?: string;
}

interface VoicingDef {
  label: string;
  vexKeys: string[];
  accidentals: Array<{ index: number; symbol: string }>;
  midi: number[];
}

const VOICING_LIBRARY: Record<string, VoicingDef> = {
  c6: {
    label: 'C6',
    vexKeys: ['c/4', 'e/4', 'g/4', 'a/4'],
    accidentals: [],
    midi: [60, 64, 67, 69],
  },
  i6: {
    label: 'I6',
    vexKeys: ['c/4', 'e/4', 'g/4', 'a/4'],
    accidentals: [],
    midi: [60, 64, 67, 69],
  },
  cm6: {
    label: 'Cm6',
    vexKeys: ['c/4', 'eb/4', 'g/4', 'a/4'],
    accidentals: [{ index: 1, symbol: 'b' }],
    midi: [60, 63, 67, 69],
  },
  fm6: {
    label: 'Fm6',
    vexKeys: ['f/4', 'ab/4', 'c/5', 'd/5'],
    accidentals: [{ index: 1, symbol: 'b' }],
    midi: [65, 68, 72, 74],
  },
  'b°7': {
    label: 'B°7',
    vexKeys: ['b/3', 'd/4', 'f/4', 'ab/4'],
    accidentals: [{ index: 3, symbol: 'b' }],
    midi: [59, 62, 65, 68],
  },
  g7: {
    label: 'G7',
    vexKeys: ['b/3', 'd/4', 'f/4', 'g/4'],
    accidentals: [],
    midi: [59, 62, 65, 67],
  },
  v7: {
    label: 'V7',
    vexKeys: ['b/3', 'd/4', 'f/4', 'g/4'],
    accidentals: [],
    midi: [59, 62, 65, 67],
  },
  'g7♭9': {
    label: 'G7♭9',
    vexKeys: ['b/3', 'd/4', 'f/4', 'ab/4'],
    accidentals: [{ index: 3, symbol: 'b' }],
    midi: [59, 62, 65, 68],
  },
  'b♭7': {
    label: 'B♭7',
    vexKeys: ['bb/3', 'd/4', 'f/4', 'ab/4'],
    accidentals: [
      { index: 0, symbol: 'b' },
      { index: 3, symbol: 'b' },
    ],
    midi: [58, 62, 65, 68],
  },
  'd♭7': {
    label: 'D♭7',
    vexKeys: ['b/3', 'db/4', 'f/4', 'ab/4'],
    accidentals: [
      { index: 1, symbol: 'b' },
      { index: 3, symbol: 'b' },
    ],
    midi: [59, 61, 65, 68],
  },
  e7: {
    label: 'E7',
    vexKeys: ['b/3', 'd/4', 'e/4', 'g#/4'],
    accidentals: [{ index: 3, symbol: '#' }],
    midi: [59, 62, 64, 68],
  },
  a7: {
    label: 'A7',
    vexKeys: ['a/3', 'c#/4', 'e/4', 'g/4'],
    accidentals: [{ index: 1, symbol: '#' }],
    midi: [57, 61, 64, 67],
  },
  vi7: {
    label: 'VI7',
    vexKeys: ['a/3', 'c#/4', 'e/4', 'g/4'],
    accidentals: [{ index: 1, symbol: '#' }],
    midi: [57, 61, 64, 67],
  },
  dm7: {
    label: 'Dm7',
    vexKeys: ['d/4', 'f/4', 'a/4', 'c/5'],
    accidentals: [],
    midi: [62, 65, 69, 72],
  },
  ii7: {
    label: 'ii7',
    vexKeys: ['d/4', 'f/4', 'a/4', 'c/5'],
    accidentals: [],
    midi: [62, 65, 69, 72],
  },
  'dm7♭5': {
    label: 'Dm7♭5',
    vexKeys: ['d/4', 'f/4', 'ab/4', 'c/5'],
    accidentals: [{ index: 2, symbol: 'b' }],
    midi: [62, 65, 68, 72],
  },
  'iiø7': {
    label: 'iiø7',
    vexKeys: ['d/4', 'f/4', 'ab/4', 'c/5'],
    accidentals: [{ index: 2, symbol: 'b' }],
    midi: [62, 65, 68, 72],
  },
  'cΔ7': {
    label: 'CΔ7',
    vexKeys: ['c/4', 'e/4', 'g/4', 'b/4'],
    accidentals: [],
    midi: [60, 64, 67, 71],
  },
  'iΔ7': {
    label: 'IΔ7',
    vexKeys: ['c/4', 'e/4', 'g/4', 'b/4'],
    accidentals: [],
    midi: [60, 64, 67, 71],
  },
  'f7': {
    label: 'F7',
    vexKeys: ['f/4', 'a/4', 'c/5', 'eb/5'],
    accidentals: [{ index: 3, symbol: 'b' }],
    midi: [65, 69, 72, 75],
  },
  'g7 (1–3–5–♭7)': {
    label: 'G7',
    vexKeys: ['g/3', 'b/3', 'd/4', 'f/4'],
    accidentals: [],
    midi: [55, 59, 62, 65],
  },
};

const DEFAULT_VOICINGS: VoicingDef[] = [
  VOICING_LIBRARY['c6']!,
  VOICING_LIBRARY['b°7']!,
  VOICING_LIBRARY['g7']!,
  VOICING_LIBRARY['c6']!,
];

function resolveVoicings(rawChords: string[]): VoicingDef[] {
  const matched: VoicingDef[] = [];

  for (const raw of rawChords) {
    const normalized = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    const exact = VOICING_LIBRARY[normalized];
    if (exact) {
      matched.push({ ...exact, label: raw });
      continue;
    }

    // Buscar coincidencia parcial (ej: "G7 (1–3–5–♭7)" o "Drop 2" después de un acorde)
    const token = normalized.split(/[\s(]/)[0] ?? '';
    const byToken = VOICING_LIBRARY[token];
    if (byToken) {
      matched.push({ ...byToken, label: raw });
    }
  }

  if (matched.length === 0) {
    return DEFAULT_VOICINGS;
  }

  return matched.slice(0, 5);
}

export default function ScoreCard({ title, subtitle, chords, note }: ScoreCardProps) {
  const staveRef = useRef<HTMLDivElement | null>(null);
  const voicings = resolveVoicings(chords);

  useEffect(() => {
    const container = staveRef.current;
    if (!container) return;

    container.innerHTML = '';

    const count = voicings.length;
    const width = Math.max(320, Math.min(620, 120 + count * 105));
    const height = 132;
    const renderer = new Renderer(container, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();
    context.setFillStyle('#1A1917');
    context.setStrokeStyle('#1A1917');

    const stave = new Stave(10, 16, width - 20);
    stave.addClef('treble');
    stave.setStyle({ strokeStyle: '#1A1917', fillStyle: '#1A1917' });
    stave.setContext(context).draw();

    const notes = voicings.map((v, idx) => {
      const n = new StaveNote({
        clef: 'treble',
        keys: v.vexKeys,
        duration: 'q',
      });
      v.accidentals.forEach(({ index, symbol }) => {
        n.addModifier(new Accidental(symbol), index);
      });
      // Destacar el acorde pivote o segundo acorde en acento editorial
      if (idx === 1 && count > 1) {
        n.setStyle({ fillStyle: '#fd591f', strokeStyle: '#fd591f' });
      } else {
        n.setStyle({ fillStyle: '#1A1917', strokeStyle: '#1A1917' });
      }
      return n;
    });

    const voice = new Voice({ numBeats: count, beatValue: 4 });
    voice.addTickables(notes);

    new Formatter().joinVoices([voice]).format([voice], width - 88);
    voice.draw(context, stave);

    const svg = container.querySelector('svg');
    if (svg) {
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.style.width = '100%';
      svg.style.maxWidth = `${width}px`;
      svg.style.height = 'auto';
      svg.style.display = 'block';
      svg.setAttribute('aria-hidden', 'true');
    }
  }, [chords.join('|')]);

  const handleListen = () => {
    playChordSequence(
      voicings.map((v) => v.midi),
      0.8,
      0.92
    );
  };

  return (
    <div
      className="bg-card border-2 border-ink/80 p-5 sm:p-6 space-y-4"
      data-scorecard
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ink/15 pb-3">
        <div className="space-y-0.5">
          {subtitle && (
            <p className="font-editorial-label text-[0.6875rem] uppercase text-accent">
              {subtitle}
            </p>
          )}
          <h3 className="font-editorial-display text-2xl sm:text-3xl text-ink leading-tight">
            <MusicalText text={title} parseInline={true} />
          </h3>
        </div>

        <button
          type="button"
          onClick={handleListen}
          className="self-start sm:self-center bg-accent text-card font-editorial-label text-xs uppercase px-4 py-2 hover:bg-ink transition-colors cursor-pointer shrink-0"
        >
          Escuchar
        </button>
      </div>

      {/* Pentagrama VexFlow */}
      <div className="bg-paper border border-ink/20 px-3 py-2 overflow-x-auto">
        <div
          ref={staveRef}
          className="min-h-[124px] flex items-center justify-center"
          aria-label={`Pentagrama de referencia: ${title}`}
        />
      </div>

      {/* Cifrados protegidos por MusicalText */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Cifrados">
        {chords.map((chord) => (
          <span
            key={chord}
            className="inline-flex items-center bg-paper border border-ink/25 px-2.5 py-1 text-xs sm:text-sm font-semibold text-ink"
          >
            <MusicalText text={chord} />
          </span>
        ))}
      </div>

      {note && (
        <p className="text-xs sm:text-sm text-ink/80 leading-relaxed">
          <MusicalText text={note} parseInline={true} />
        </p>
      )}
    </div>
  );
}
