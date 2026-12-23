import type { CSSProperties, ReactNode } from 'react';

export interface MusicalTextProps {
  /** Contenido musical directo (ej: "B°7", "G7", "B♭7", "ii–V–I", "vii°"). */
  children?: ReactNode;
  /** Alternativa por prop cuando se pasa texto plano desde Astro/JSON. */
  text?: string;
  /** Clases adicionales de Tailwind (no sobrescriben text-transform: none). */
  className?: string;
  /** Si es true, analiza una frase y protege solo los tokens musicales encontrados. */
  parseInline?: boolean;
  /** Elemento HTML semántico. Por defecto <span>. */
  as?: 'span' | 'code';
}

const PROTECTED_STYLE: CSSProperties = {
  textTransform: 'none',
  fontVariantCaps: 'normal',
  fontSynthesis: 'none',
};

/**
 * Coincide con:
 * - Cifrados con glifos musicales: B°7, B♭7, D♭7, F♯m7♭5, CΔ7, Eø7, A♭6, etc.
 * - Glifos aislados: ♭, ♯, °, Δ
 * - Grados romanos menores protegidos: ii, iii, vi, vii°, viiø (con o sin extensión)
 */
export const MUSICAL_TOKEN_REGEX =
  /(\b(?:vii[°ø]7?|iii(?:m|7)?|ii(?:m|7)?|vi(?:m|7)?)\b|[A-G][♭♯#b]?[°øΔ]?(?:maj|min|m|dim|aug|sus|add)?(?:[0-9]|♭|♯)*|[♭♯°Δ]+)/g;

function renderProtectedToken(token: string, key: number) {
  return (
    <span
      key={key}
      className="musical-text inline-block"
      style={PROTECTED_STYLE}
      translate="no"
    >
      {token}
    </span>
  );
}

/**
 * MusicalText — Protege glifos (♭, ♯, °, Δ) y grados romanos menores (ii, iii, vi, vii°)
 * frente a transformaciones `text-transform: uppercase` o síntesis tipográfica.
 */
export default function MusicalText({
  children,
  text,
  className = '',
  parseInline = false,
  as = 'span',
}: MusicalTextProps) {
  const Tag = as;
  const content = text ?? children;

  if (parseInline && typeof content === 'string') {
    const parts = content.split(MUSICAL_TOKEN_REGEX);
    return (
      <Tag className={className}>
        {parts.map((part, idx) =>
          idx % 2 === 1 ? renderProtectedToken(part, idx) : part
        )}
      </Tag>
    );
  }

  return (
    <Tag
      className={`musical-text ${className}`.trim()}
      style={PROTECTED_STYLE}
      translate="no"
    >
      {content}
    </Tag>
  );
}
