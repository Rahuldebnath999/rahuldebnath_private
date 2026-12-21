import React, { useMemo } from 'react';
import type { ApologyLanguage } from '../data/languages';
import type { FlowerPalette } from '../data/flowerConfig';
import { buildLilyPetalGeometry, type LilyPetalSpec } from '../utils/lilyGeometry';
import { buildApologyStream, renderCompactApologyRun } from '../utils/typographyText';

interface LilyPetalProps {
  flowerId: string;
  spec: LilyPetalSpec;
  palette: FlowerPalette;
  languages: ApologyLanguage[];
}

/**
 * Museum-grade ruffled Oriental Lily petal constructed from 7 lengthwise
 * radiating silk calligraphy veins — lime-cream throat gradient blooming
 * into a vibrant rose heart stripe and crisp pearl-white ruffled rim!
 */
export const LilyPetal: React.FC<LilyPetalProps> = React.memo(
  ({ flowerId, spec, palette, languages }) => {
    const uid = `${flowerId}-${spec.id}`;
    const clipId = `${uid}-clip`;
    const gradId = `${uid}-silk-grad`;

    const geometry = useMemo(
      () => buildLilyPetalGeometry(spec, uid),
      [spec, uid]
    );

    const veinStreams = useMemo(
      () =>
        geometry.veins.map((_, idx) =>
          buildApologyStream(languages, 9, spec.seed + idx * 29, true)
        ),
      [geometry.veins, languages, spec.seed]
    );

    const rimStream = useMemo(
      () => buildApologyStream(languages, 18, spec.seed + 701, true),
      [languages, spec.seed]
    );

    const veinColor = (tone: 'stripe' | 'rose' | 'blush' | 'pearl') => {
      if (tone === 'stripe') return palette.deep;
      if (tone === 'rose') return palette.base;
      if (tone === 'blush') return palette.mid;
      return palette.light;
    };

    const veinOpacity = (tone: 'stripe' | 'rose' | 'blush' | 'pearl') => {
      const s = spec.opacityScale;
      if (tone === 'stripe') return 0.96 * s;
      if (tone === 'rose') return 0.90 * s;
      if (tone === 'blush') return 0.86 * s;
      return 0.92 * s;
    };

    return (
      <g
        className={`petal-group lily-petal-${spec.ring}`}
        data-petal-id={spec.id}
        data-open-angle={spec.openAngle}
        data-closed-angle={spec.closedAngle}
        data-open-scalex={spec.openScaleX}
        data-open-scaley={spec.openScaleY}
        data-closed-scalex={spec.closedScaleX}
        data-closed-scaley={spec.closedScaleY}
        data-bloom-offset={spec.bloomOffset}
        data-breathe-deg={spec.breatheDeg}
        data-breathe-scaley={spec.breatheScaleY}
        data-breathe-duration={spec.breatheDuration}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={geometry.clipPathD} />
          </clipPath>
          {/* Multi-stop translucent silk depth sheen: lime-cream throat -> rose heart -> pearl tip */}
          <linearGradient id={gradId} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={palette.throat} stopOpacity={spec.ring === 'inner' ? 0.34 : 0.24} />
            <stop offset="28%" stopColor={palette.deep} stopOpacity={spec.ring === 'inner' ? 0.22 : 0.14} />
            <stop offset="68%" stopColor={palette.base} stopOpacity={spec.ring === 'inner' ? 0.14 : 0.09} />
            <stop offset="100%" stopColor={palette.highlight} stopOpacity={spec.ring === 'inner' ? 0.16 : 0.1} />
          </linearGradient>
          <path id={`${uid}-rim`} d={geometry.rimContourD} />
          {geometry.veins.map((v) => (
            <path key={v.id} id={v.id} d={v.d} />
          ))}
        </defs>

        {/* Crisp separation shadow halo behind overlapping front petals */}
        {spec.ring === 'inner' ? (
          <path
            d={geometry.clipPathD}
            fill="none"
            stroke="#070810"
            strokeWidth={1.6}
            strokeOpacity={0.48}
          />
        ) : null}

        <g clipPath={`url(#${clipId})`} className="petal-typography-body">
          {/* Translucent botanical velvet sheen */}
          <path d={geometry.clipPathD} fill={`url(#${gradId})`} />

          {/* 7 lengthwise radiating silk calligraphy veins formed purely from sorry words */}
          {geometry.veins.map((vein, idx) => (
            <text
              key={vein.id}
              fontSize={vein.fontSize}
              fill={veinColor(vein.tone)}
              fillOpacity={veinOpacity(vein.tone)}
              fontWeight={vein.tone === 'stripe' ? 600 : 400}
              letterSpacing="0.015em"
            >
              <textPath href={`#${vein.id}`} startOffset="3%">
                {renderCompactApologyRun(veinStreams[idx], vein.id)}
              </textPath>
            </text>
          ))}

          {/* Fine burgundy nectar papillae freckles nestled along throat center */}
          {geometry.speckles.map((sp, i) => (
            <circle
              key={`${uid}-sp-${i}`}
              cx={sp.cx}
              cy={sp.cy}
              r={sp.r}
              fill={palette.deep}
              fillOpacity={sp.o}
            />
          ))}
        </g>

        {/* Crisp pearl-white ruffled petal rim calligraphy */}
        <text
          className="petal-typography-rim"
          fontSize={3.05}
          fill={palette.highlight}
          fillOpacity={spec.ring === 'outer' ? 0.88 : 0.99}
          fontWeight={500}
        >
          <textPath href={`#${uid}-rim`} startOffset="0.5%">
            {renderCompactApologyRun(rimStream, `${uid}-rim`)}
          </textPath>
        </text>
      </g>
    );
  }
);

LilyPetal.displayName = 'LilyPetal';
