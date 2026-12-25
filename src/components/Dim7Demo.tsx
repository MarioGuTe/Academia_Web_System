import { useEffect, useRef, useState } from 'react';
import { Accidental, Formatter, Renderer, Stave, StaveNote, Voice } from 'vexflow';
import MusicalText from './MusicalText';
import { playArpeggio, playChord } from '../lib/audio';

interface ChordPreset {
  id: 'base' | 'g7' | 'bb7' | 'db7' | 'e7';
  buttonLabel: string;
  chordSymbol: string;
  movementLabel: string;
  description: string;
  rootOrderNotes: string;
  enharmonicHint?: string;
  /** Notas en orden ascendente para teclado y pentagrama. */
  midiNotes: number[];
  vexKeys: string[];
  vexAccidentals: Array<{ index: number; symbol: string }>;
  /** Índice y MIDI de la nota que bajó medio tono (resaltada en #fd591f). */
  pivotIndex: number | null;
  pivotMidi: number | null;
}

const CHORD_PRESETS: ChordPreset[] = [
  {
    id: 'base',
    buttonLabel: 'B°7 (Base)',
    chordSymbol: 'B°7',
    movementLabel: 'Acorde base simétrico',
    description:
      'B°7 reúne cuatro notas separadas por terceras menores. Desde esta misma sonoridad puedes bajar cualquiera de sus voces medio tono para abrir cuatro acordes dominantes distintos.',
    rootOrderNotes: 'B · D · F · A♭',
    midiNotes: [59, 62, 65, 68], // B3, D4, F4, Ab4
    vexKeys: ['b/3', 'd/4', 'f/4', 'ab/4'],
    vexAccidentals: [{ index: 3, symbol: 'b' }],
    pivotIndex: null,
    pivotMidi: null,
  },
  {
    id: 'g7',
    buttonLabel: 'Bajar A♭ → G = G7',
    chordSymbol: 'G7',
    movementLabel: 'A♭4 baja medio tono a G4',
    description:
      'Al bajar A♭ medio tono a G, el acorde se abre de inmediato como G7 (en primera inversión, con B en el bajo) listo para resolver hacia C mayor o C menor.',
    rootOrderNotes: 'G · B · D · F',
    midiNotes: [59, 62, 65, 67], // B3, D4, F4, G4
    vexKeys: ['b/3', 'd/4', 'f/4', 'g/4'],
    vexAccidentals: [],
    pivotIndex: 3,
    pivotMidi: 67,
  },
  {
    id: 'bb7',
    buttonLabel: 'Bajar B → B♭ = B♭7',
    chordSymbol: 'B♭7',
    movementLabel: 'B3 baja medio tono a B♭3',
    description:
      'Al bajar la nota más grave B medio tono a B♭, escuchas B♭7 en posición fundamental: la llave natural hacia E♭.',
    rootOrderNotes: 'B♭ · D · F · A♭',
    midiNotes: [58, 62, 65, 68], // Bb3, D4, F4, Ab4
    vexKeys: ['bb/3', 'd/4', 'f/4', 'ab/4'],
    vexAccidentals: [
      { index: 0, symbol: 'b' },
      { index: 3, symbol: 'b' },
    ],
    pivotIndex: 0,
    pivotMidi: 58,
  },
  {
    id: 'db7',
    buttonLabel: 'Bajar D → D♭ = D♭7',
    chordSymbol: 'D♭7',
    movementLabel: 'D4 baja medio tono a D♭4',
    description:
      'Al bajar D medio tono a D♭, nace D♭7 (la nota B suena como su séptima menor enarmónica C♭) con atracción directa hacia G♭.',
    rootOrderNotes: 'D♭ · F · A♭ · B',
    enharmonicHint: 'B suena como C♭ en D♭7',
    midiNotes: [59, 61, 65, 68], // B3, Db4, F4, Ab4
    vexKeys: ['b/3', 'db/4', 'f/4', 'ab/4'],
    vexAccidentals: [
      { index: 1, symbol: 'b' },
      { index: 3, symbol: 'b' },
    ],
    pivotIndex: 1,
    pivotMidi: 61,
  },
  {
    id: 'e7',
    buttonLabel: 'Bajar F → E = E7',
    chordSymbol: 'E7',
    movementLabel: 'F4 baja medio tono a E4',
    description:
      'Al bajar F medio tono a E, escuchas E7 (con A♭ escrito como G♯, su tercera mayor) listo para resolver hacia A menor o A mayor.',
    rootOrderNotes: 'E · G♯ · B · D',
    enharmonicHint: 'A♭ equivale a G♯ en E7',
    midiNotes: [59, 62, 64, 68], // B3, D4, E4, G#4
    vexKeys: ['b/3', 'd/4', 'e/4', 'g#/4'],
    vexAccidentals: [{ index: 3, symbol: '#' }],
    pivotIndex: 2,
    pivotMidi: 64,
  },
];

// Teclado SVG de 2 octavas completas: C3 (MIDI 48) hasta B4 (MIDI 71)
const WHITE_KEYS: Array<{ midi: number; label: string }> = [
  { midi: 48, label: 'C3' },
  { midi: 50, label: 'D' },
  { midi: 52, label: 'E' },
  { midi: 53, label: 'F' },
  { midi: 55, label: 'G' },
  { midi: 57, label: 'A' },
  { midi: 59, label: 'B' },
  { midi: 60, label: 'C4' },
  { midi: 62, label: 'D' },
  { midi: 64, label: 'E' },
  { midi: 65, label: 'F' },
  { midi: 67, label: 'G' },
  { midi: 69, label: 'A' },
  { midi: 71, label: 'B' },
];

const BLACK_KEYS: Array<{ midi: number; whiteIndexLeft: number; label: string }> = [
  { midi: 49, whiteIndexLeft: 0, label: 'C♯' },
  { midi: 51, whiteIndexLeft: 1, label: 'E♭' },
  { midi: 54, whiteIndexLeft: 3, label: 'F♯' },
  { midi: 56, whiteIndexLeft: 4, label: 'A♭' },
  { midi: 58, whiteIndexLeft: 5, label: 'B♭' },
  { midi: 61, whiteIndexLeft: 7, label: 'D♭' },
  { midi: 63, whiteIndexLeft: 8, label: 'E♭' },
  { midi: 66, whiteIndexLeft: 10, label: 'F♯' },
  { midi: 68, whiteIndexLeft: 11, label: 'A♭' },
  { midi: 70, whiteIndexLeft: 12, label: 'B♭' },
];

export default function Dim7Demo() {
  const [selectedId, setSelectedId] = useState<ChordPreset['id']>('base');
  const staveRef = useRef<HTMLDivElement | null>(null);

  const activePreset =
    CHORD_PRESETS.find((preset) => preset.id === selectedId) ?? CHORD_PRESETS[0]!;

  useEffect(() => {
    const container = staveRef.current;
    if (!container) return;

    container.innerHTML = '';

    const width = 280;
    const height = 148;
    const renderer = new Renderer(container, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();
    context.setFillStyle('#1A1917');
    context.setStrokeStyle('#1A1917');

    const stave = new Stave(12, 22, width - 24);
    stave.addClef('treble');
    stave.setStyle({ strokeStyle: '#1A1917', fillStyle: '#1A1917' });
    stave.setContext(context).draw();

    const chordNote = new StaveNote({
      clef: 'treble',
      keys: activePreset.vexKeys,
      duration: 'w',
    });

    activePreset.vexAccidentals.forEach(({ index, symbol }) => {
      chordNote.addModifier(new Accidental(symbol), index);
    });

    chordNote.setStyle({ fillStyle: '#1A1917', strokeStyle: '#1A1917' });

    if (activePreset.pivotIndex !== null) {
      chordNote.setKeyStyle(activePreset.pivotIndex, {
        fillStyle: '#fd591f',
        strokeStyle: '#fd591f',
      });
    }

    const voice = new Voice({ numBeats: 4, beatValue: 4 });
    voice.addTickables([chordNote]);

    new Formatter().joinVoices([voice]).format([voice], width - 108);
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
  }, [activePreset]);

  const handleSelectChord = (preset: ChordPreset) => {
    setSelectedId(preset.id);
    playChord(preset.midiNotes);
  };

  const handlePlayChord = () => {
    playChord(activePreset.midiNotes);
  };

  const handleArpeggiate = () => {
    playArpeggio(activePreset.midiNotes);
  };

  const whiteKeyW = 36;
  const whiteKeyH = 132;
  const blackKeyW = 22;
  const blackKeyH = 82;
  const totalWidth = WHITE_KEYS.length * whiteKeyW;

  return (
    <div
      className="bg-card border-2 border-ink p-5 sm:p-7 space-y-6"
      data-dim7-demo
    >
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-ink/15 pb-4">
        <div className="space-y-1">
          <p className="font-editorial-label text-[0.7rem] uppercase text-accent">
            Laboratorio auditivo · Método de Barry Harris
          </p>
          <h3 className="font-editorial-display text-3xl sm:text-4xl text-ink leading-none">
            Del acorde <MusicalText text="B°7" /> a cuatro dominantes
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePlayChord}
            className="bg-ink text-paper font-editorial-label text-xs uppercase px-4 py-2 hover:bg-accent transition-colors cursor-pointer"
          >
            Escuchar
          </button>
          <button
            type="button"
            onClick={handleArpeggiate}
            className="border border-ink bg-paper text-ink font-editorial-label text-xs uppercase px-4 py-2 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
          >
            Arpegiar
          </button>
        </div>
      </div>

      {/* 5 botones interactivos */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
        role="group"
        aria-label="Transformaciones desde B°7"
      >
        {CHORD_PRESETS.map((preset) => {
          const isActive = preset.id === activePreset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleSelectChord(preset)}
              className={`px-3 py-2.5 text-left border-2 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-accent border-accent text-card'
                  : 'bg-paper border-ink/25 text-ink hover:border-ink'
              }`}
            >
              <span className="block font-editorial-label text-[0.7rem] uppercase leading-snug">
                <MusicalText text={preset.buttonLabel} parseInline={true} />
              </span>
            </button>
          );
        })}
      </div>

      {/* Teclado + Pentagrama */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Teclado SVG 2 octavas */}
        <div className="lg:col-span-7 bg-paper border border-ink/25 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-ink/70">
            <span>Teclado (C3–B4)</span>
            <span className="inline-flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-ink" aria-hidden="true" />
                Acorde
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-accent" aria-hidden="true" />
                Nota que bajó
              </span>
            </span>
          </div>

          <div className="overflow-x-auto pb-1">
            <svg
              viewBox={`0 0 ${totalWidth} ${whiteKeyH}`}
              className="w-full min-w-[420px] h-auto block select-none"
              role="img"
              aria-label={`Teclado mostrando el acorde ${activePreset.chordSymbol}: ${activePreset.rootOrderNotes}`}
            >
              {/* Teclas blancas */}
              {WHITE_KEYS.map((key, idx) => {
                const isPressed = activePreset.midiNotes.includes(key.midi);
                const isPivot = activePreset.pivotMidi === key.midi;
                const fill = isPivot ? '#fd591f' : isPressed ? '#1A1917' : '#F4F1EA';
                const textFill = isPivot || isPressed ? '#F4F1EA' : '#1A1917';

                return (
                  <g
                    key={key.midi}
                    onClick={() => playChord([key.midi], 1.1)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={idx * whiteKeyW}
                      y={0}
                      width={whiteKeyW}
                      height={whiteKeyH}
                      fill={fill}
                      stroke="#1A1917"
                      strokeWidth={1.5}
                    />
                    {(isPressed || key.label === 'C3' || key.label === 'C4') && (
                      <text
                        x={idx * whiteKeyW + whiteKeyW / 2}
                        y={whiteKeyH - 12}
                        textAnchor="middle"
                        fill={textFill}
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight={isPressed ? '700' : '400'}
                      >
                        {key.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Teclas negras */}
              {BLACK_KEYS.map((key) => {
                const x = (key.whiteIndexLeft + 1) * whiteKeyW - blackKeyW / 2;
                const isPressed = activePreset.midiNotes.includes(key.midi);
                const isPivot = activePreset.pivotMidi === key.midi;
                const fill = isPivot ? '#fd591f' : isPressed ? '#4A463F' : '#1A1917';

                return (
                  <g
                    key={key.midi}
                    onClick={() => playChord([key.midi], 1.1)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={0}
                      width={blackKeyW}
                      height={blackKeyH}
                      rx={1.5}
                      fill={fill}
                      stroke={isPivot ? '#1A1917' : '#1A1917'}
                      strokeWidth={1.2}
                    />
                    {isPressed && (
                      <circle
                        cx={x + blackKeyW / 2}
                        cy={blackKeyH - 12}
                        r={3.5}
                        fill="#F4F1EA"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Pentagrama VexFlow */}
        <div className="lg:col-span-5 bg-paper border border-ink/25 p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-ink/70">Pentagrama (clave de sol)</span>
            <span
              className={`font-editorial-label text-xs uppercase px-2 py-0.5 ${
                activePreset.pivotIndex !== null
                  ? 'bg-accent text-card'
                  : 'bg-ink text-paper'
              }`}
            >
              <MusicalText text={activePreset.chordSymbol} />
            </span>
          </div>

          <div
            ref={staveRef}
            className="flex items-center justify-center min-h-[148px]"
            role="img"
            aria-label={`Pentagrama del acorde ${activePreset.chordSymbol}`}
          />

          <p className="text-xs font-mono text-ink/75 text-center">
            Notas del acorde:{' '}
            <strong className="text-ink">
              <MusicalText text={activePreset.rootOrderNotes} />
            </strong>
          </p>
        </div>
      </div>

      {/* Explicación auditiva del movimiento */}
      <div className="border-t border-ink/15 pt-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="font-editorial-label text-xs uppercase text-accent">
            <MusicalText text={activePreset.movementLabel} parseInline={true} />
          </p>
          <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
            <MusicalText text={activePreset.description} parseInline={true} />
          </p>
        </div>
        {activePreset.enharmonicHint && (
          <span className="shrink-0 self-start bg-paper border border-ink/25 px-3 py-1.5 text-xs font-mono text-ink/80">
            <MusicalText text={activePreset.enharmonicHint} parseInline={true} />
          </span>
        )}
      </div>
    </div>
  );
}
