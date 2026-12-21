import React, { useMemo } from 'react';
import type { ApologyLanguage } from '../data/languages';
import { STEM_PALETTE, type FlowerConfig } from '../data/flowerConfig';
import { buildApologyStream, renderCompactApologyRun } from '../utils/typographyText';

interface StemProps {
  tulip: FlowerConfig;
  languages: ApologyLanguage[];
}

/**
 * Slender, curved tulip stem constructed purely from apology words.
 * Uses a fast geometric <clipPath><rect> reveal (bottom → top) for smooth 60fps growth.
 */
export const Stem: React.FC<StemProps> = React.memo(({ tulip, languages }) => {
  const pathId = `${tulip.id}-stem-path`;
  const clipId = `${tulip.id}-stem-clip`;

  const d = `M ${tulip.stemBaseX} ${tulip.stemBaseY} C ${tulip.stemC1X} ${tulip.stemC1Y}, ${tulip.stemC2X} ${tulip.stemC2Y}, ${tulip.headX} ${tulip.headY + 4}`;

  const minX = Math.min(tulip.stemBaseX, tulip.headX, tulip.stemC1X, tulip.stemC2X) - 24;
  const maxX = Math.max(tulip.stemBaseX, tulip.headX, tulip.stemC1X, tulip.stemC2X) + 24;
  const width = maxX - minX;
  const topY = tulip.headY - 8;
  const bottomY = tulip.stemBaseY + 12;
  const fullHeight = bottomY - topY;

  const primaryStream = useMemo(
    () => buildApologyStream(languages, 22, tulip.zOrder * 97 + 13, true),
    [languages, tulip.zOrder]
  );

  return (
    <g
      className="stem-group"
      data-tulip-id={tulip.id}
      data-stem-delay={tulip.stemDelay}
    >
      <defs>
        <path id={pathId} d={d} />
        <clipPath id={clipId}>
          <rect
            className="stem-clip-rect"
            x={minX}
            y={bottomY}
            width={width}
            height={0}
            data-target-y={topY}
            data-target-height={fullHeight}
          />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`} className="stem-typography">
        <text
          fontSize={3.45}
          fill={STEM_PALETTE.light}
          fillOpacity={0.82}
          fontWeight={500}
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {renderCompactApologyRun(primaryStream, `${tulip.id}-st`)}
          </textPath>
        </text>
      </g>
    </g>
  );
});

Stem.displayName = 'Stem';
