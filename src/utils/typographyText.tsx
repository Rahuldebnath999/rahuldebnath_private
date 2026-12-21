import React from 'react';
import { APOLOGY_LANGUAGES, type ApologyLanguage } from '../data/languages';

/**
 * Generates a deterministic, well-mixed stream of apology words for a given
 * path/row without clumping identical words back-to-back.
 */
export function buildApologyStream(
  featured: ApologyLanguage[],
  count: number,
  seed: number,
  preferShort = false
): ApologyLanguage[] {
  const pool = featured.length > 0 ? featured : APOLOGY_LANGUAGES.slice(0, 12);
  const candidates = preferShort ? pool.filter((l) => l.text.length <= 11) : pool;
  const activePool = candidates.length >= 4 ? candidates : pool;

  const result: ApologyLanguage[] = [];
  let state = Math.abs(seed * 9301 + 49297) % 233280;

  for (let i = 0; i < count; i++) {
    const useGlobal = i % 5 === 4;
    const source = useGlobal ? APOLOGY_LANGUAGES : activePool;
    state = (state * 9301 + 49297) % 233280;
    const idx = Math.floor((state / 233280) * source.length);
    let pick = source[idx];

    if (result.length > 0 && pick.id === result[result.length - 1].id && source.length > 1) {
      pick = source[(idx + 1) % source.length];
    }
    result.push(pick);
  }
  return result;
}

/**
 * Compactly renders an apology stream as minimal SVG text nodes:
 * merges adjacent LTR words into single plain text runs, and only emits
 * <tspan direction="rtl" unicodeBidi="isolate"> for RTL scripts.
 * Cuts SVG DOM node count by ~10× while keeping native scripts & RTL intact!
 */
export function renderCompactApologyRun(
  stream: ApologyLanguage[],
  keyPrefix: string
): React.ReactNode {
  const segments: ({ kind: 'ltr'; value: string } | { kind: 'rtl'; value: string })[] = [];
  let ltrBuffer = '';

  const flushLtr = () => {
    if (ltrBuffer) {
      segments.push({ kind: 'ltr', value: ltrBuffer });
      ltrBuffer = '';
    }
  };

  stream.forEach((lang, idx) => {
    const sep = idx < stream.length - 1 ? ' · ' : '';
    if (lang.direction === 'rtl') {
      flushLtr();
      segments.push({ kind: 'rtl', value: lang.text });
      if (sep) ltrBuffer += sep;
    } else {
      ltrBuffer += lang.text + sep;
    }
  });
  flushLtr();

  if (segments.length === 1 && segments[0].kind === 'ltr') {
    return segments[0].value;
  }

  return segments.map((seg, i) =>
    seg.kind === 'rtl' ? (
      <tspan
        key={`${keyPrefix}-r-${i}`}
        direction="rtl"
        unicodeBidi="isolate"
      >
        {seg.value}
      </tspan>
    ) : (
      <React.Fragment key={`${keyPrefix}-l-${i}`}>{seg.value}</React.Fragment>
    )
  );
}

/**
 * Estimate how many apology words comfortably fill a given SVG path length.
 */
export function estimateWordCount(pathLength: number, fontSize: number): number {
  const avgWordWidth = fontSize * 3.85;
  return Math.max(3, Math.min(18, Math.ceil(pathLength / avgWordWidth) + 1));
}
