import React, { useMemo } from 'react';
import { APOLOGY_LANGUAGES } from '../data/languages';
import type { LilyBudConfig } from '../data/flowerConfig';
import { buildLilyBudGeometry } from '../utils/lilyGeometry';
import { buildApologyStream, renderCompactApologyRun } from '../utils/typographyText';

interface LilyBudProps {
  bud: LilyBudConfig;
  seedOffset: number;
}

/**
 * Refined tall unopened oriental lily bud — translucent pale-green tip
 * blending seamlessly into soft blush pink with lengthwise sorry veins!
 */
export const LilyBud: React.FC<LilyBudProps> = React.memo(({ bud, seedOffset }) => {
  const geom = useMemo(
    () => buildLilyBudGeometry(bud.length, bud.halfWidth, bud.id),
    [bud.length, bud.halfWidth, bud.id]
  );

  const gradId = `${bud.id}-grad`;

  const streams = useMemo(
    () =>
      geom.strands.map((_, idx) =>
        buildApologyStream(APOLOGY_LANGUAGES.slice(0, 30), 10, seedOffset + idx * 31, true)
      ),
    [geom.strands, seedOffset]
  );

  const rimStream = useMemo(
    () => buildApologyStream(APOLOGY_LANGUAGES.slice(15, 50), 14, seedOffset + 199, true),
    [seedOffset]
  );

  return (
    <g transform={`translate(${bud.x}, ${bud.y})`} aria-hidden="true">
      <g
        className="lily-bud-group"
        data-delay={bud.delay}
        data-angle={bud.angle}
        data-sway-amp={bud.swayAmp}
        data-sway-duration={bud.swayDuration}
      >
        <defs>
          <clipPath id={`${bud.id}-clip`}>
            <path d={geom.clipPathD} />
          </clipPath>
          <linearGradient id={gradId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#cfdfa6" stopOpacity={0.32} />
            <stop offset="38%" stopColor="#eba8bf" stopOpacity={0.22} />
            <stop offset="82%" stopColor="#f8d2df" stopOpacity={0.18} />
            <stop offset="100%" stopColor="#dbe7b2" stopOpacity={0.32} />
          </linearGradient>
          <path id={`${bud.id}-rim`} d={geom.rimD} />
          {geom.strands.map((s) => (
            <path key={s.id} id={s.id} d={s.d} />
          ))}
        </defs>

        <g clipPath={`url(#${bud.id}-clip)`}>
          <path d={geom.clipPathD} fill={`url(#${gradId})`} />
          {geom.strands.map((s, idx) => (
            <text
              key={s.id}
              fontSize={2.85}
              fill={s.tone === 'mid' ? '#efaec5' : '#e0e9bd'}
              fillOpacity={0.9}
              fontWeight={500}
            >
              <textPath href={`#${s.id}`} startOffset="2%">
                {renderCompactApologyRun(streams[idx], s.id)}
              </textPath>
            </text>
          ))}
        </g>

        <text fontSize={2.8} fill="#fff6f9" fillOpacity={0.86} fontWeight={500}>
          <textPath href={`#${bud.id}-rim`} startOffset="1%">
            {renderCompactApologyRun(rimStream, `${bud.id}-rim`)}
          </textPath>
        </text>
      </g>
    </g>
  );
});

LilyBud.displayName = 'LilyBud';
