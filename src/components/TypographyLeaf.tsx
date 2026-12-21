import React, { useMemo } from 'react';
import type { ApologyLanguage } from '../data/languages';
import { LEAF_PALETTES, type LeafConfig } from '../data/flowerConfig';
import { buildLeafGeometry } from '../utils/lilyGeometry';
import { buildApologyStream, renderCompactApologyRun } from '../utils/typographyText';

interface TypographyLeafProps {
  leaf: LeafConfig;
  languages: ApologyLanguage[];
}

/**
 * Elongated, curved tulip leaf formed purely from multilingual apology words.
 * Uses a fast <clipPath><rect> upward reveal + rotation unfolding around (0, 0).
 */
export const TypographyLeaf: React.FC<TypographyLeafProps> = React.memo(
  ({ leaf, languages }) => {
    const palette = LEAF_PALETTES[leaf.shade];
    const clipId = `${leaf.id}-clip`;
    const revealClipId = `${leaf.id}-reveal-clip`;

    const geometry = useMemo(
      () => buildLeafGeometry(leaf.length, leaf.width, leaf.curve, leaf.id),
      [leaf.length, leaf.width, leaf.curve, leaf.id]
    );

    const toneColors = useMemo(
      () => [palette.deep, palette.base, palette.mid, palette.light],
      [palette]
    );

    const strandStreams = useMemo(
      () =>
        geometry.rows.map((_, idx) =>
          buildApologyStream(languages, 14, leaf.seed * 53 + idx * 19, true)
        ),
      [geometry.rows, languages, leaf.seed]
    );

    const rimStream = useMemo(
      () => buildApologyStream(languages, 22, leaf.seed * 71 + 7, true),
      [languages, leaf.seed]
    );

    const padX = Math.abs(leaf.curve) + leaf.width + 20;
    const targetY = -leaf.length - 12;
    const targetH = leaf.length + 24;

    return (
      <g
        transform={`translate(${leaf.originX}, ${leaf.originY})`}
        className="leaf-anchor"
      >
        <g
          className="leaf-group"
          data-leaf-id={leaf.id}
          data-angle={leaf.angle}
          data-closed-offset={leaf.closedAngleOffset}
          data-delay={leaf.delay}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={geometry.clipPathD} />
            </clipPath>
            <clipPath id={revealClipId}>
              <rect
                className="leaf-clip-rect"
                x={-padX}
                y={12}
                width={padX * 2}
                height={0}
                data-target-y={targetY}
                data-target-height={targetH}
              />
            </clipPath>
            <path id={`${leaf.id}-rim`} d={geometry.rimContourD} />
            {geometry.rows.map((row) => (
              <path key={row.id} id={row.id} d={row.d} />
            ))}
          </defs>

          <g clipPath={`url(#${revealClipId})`} className="leaf-typography">
            <g clipPath={`url(#${clipId})`}>
              {geometry.rows.map((row, idx) => (
                <text
                  key={row.id}
                  fontSize={row.fontSize}
                  fill={toneColors[row.toneIndex]}
                  fillOpacity={0.68 + row.toneIndex * 0.1}
                  fontWeight={row.toneIndex >= 2 ? 500 : 400}
                >
                  <textPath href={`#${row.id}`} startOffset="0%">
                    {renderCompactApologyRun(strandStreams[idx], row.id)}
                  </textPath>
                </text>
              ))}
            </g>

            {/* Continuous outer leaf silhouette formed purely from words */}
            <text
              fontSize={4.0}
              fill={palette.edge}
              fillOpacity={0.82}
              fontWeight={500}
            >
              <textPath href={`#${leaf.id}-rim`} startOffset="0%">
                {renderCompactApologyRun(rimStream, `${leaf.id}-rim`)}
              </textPath>
            </text>
          </g>
        </g>
      </g>
    );
  }
);

TypographyLeaf.displayName = 'TypographyLeaf';
