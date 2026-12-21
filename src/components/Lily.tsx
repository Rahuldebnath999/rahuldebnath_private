import React, { useMemo } from 'react';
import { getLanguagesForFlower, type ApologyLanguage } from '../data/languages';
import type { FlowerConfig } from '../data/flowerConfig';
import { LILY_POSES, LILY_STAMENS } from '../utils/lilyGeometry';
import { LilyPetal } from './LilyPetal';

interface LilyProps {
  flower: FlowerConfig;
  isHovered: boolean;
  onHoverStart: (flower: FlowerConfig, languages: ApologyLanguage[], e: React.MouseEvent) => void;
  onHoverMove: (e: React.MouseEvent) => void;
  onHoverEnd: () => void;
}

/**
 * Refined oriental pink lily with 6 ruffled lengthwise-vein calligraphy petals,
 * curved tapered filaments, bean-shaped golden-cinnamon double-lobed anthers,
 * pale lime-cream glowing throat, and subtle atmospheric halo.
 */
export const Lily: React.FC<LilyProps> = React.memo(
  ({ flower, isHovered, onHoverStart, onHoverMove, onHoverEnd }) => {
    const languages = useMemo(
      () => getLanguagesForFlower(flower.languageIds),
      [flower.languageIds]
    );

    const petalSpecs = LILY_POSES[flower.pose];
    const glowId = `${flower.id}-ambient-glow`;
    const antherGradId = `${flower.id}-anther-grad`;

    return (
      <g
        transform={`translate(${flower.headX}, ${flower.headY})`}
        className={`tulip-anchor ${isHovered ? 'is-hovered' : ''}`}
      >
        <g
          className="flower-head"
          data-flower-id={flower.id}
          data-bloom-delay={flower.bloomDelay}
          data-tilt={flower.tilt}
          data-scale={flower.scale}
          data-face-scaley={flower.faceScaleY}
          data-sway-amp={flower.swayAmp}
          data-sway-duration={flower.swayDuration}
          data-sway-phase={flower.swayPhase}
          onMouseEnter={(e) => onHoverStart(flower, languages, e)}
          onMouseMove={onHoverMove}
          onMouseLeave={onHoverEnd}
          onFocus={() =>
            onHoverStart(flower, languages, {
              clientX: window.innerWidth / 2,
              clientY: window.innerHeight * 0.35,
            } as React.MouseEvent)
          }
          onBlur={onHoverEnd}
          tabIndex={0}
          role="img"
          aria-label={`${flower.colorLabel} formed from apology words including ${languages
            .slice(0, 4)
            .map((l) => `${l.name}: ${l.text}`)
            .join(', ')}`}
          style={{ cursor: 'pointer', outline: 'none' }}
        >
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor={flower.palette.throat} stopOpacity="0.28" />
              <stop offset="28%" stopColor={flower.palette.light} stopOpacity="0.20" />
              <stop offset="66%" stopColor={flower.palette.base} stopOpacity="0.06" />
              <stop offset="100%" stopColor={flower.palette.deep} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={antherGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8cf6e" />
              <stop offset="55%" stopColor="#d48e32" />
              <stop offset="100%" stopColor="#8c4c1b" />
            </linearGradient>
          </defs>

          <circle
            className="flower-glow"
            cx={0}
            cy={0}
            r={78}
            fill={`url(#${glowId})`}
            style={{ pointerEvents: 'none' }}
          />

          {/* 6 ruffled lengthwise-vein typography petals */}
          <g className="flower-petals-stack">
            {petalSpecs.map((spec) => (
              <LilyPetal
                key={`${flower.id}-${spec.id}`}
                flowerId={flower.id}
                spec={spec}
                palette={flower.palette}
                languages={languages}
              />
            ))}
          </g>

          {/* Realistic curving tapered lily stamens + bean-shaped double-lobed anthers */}
          <g className="lily-stamens" style={{ pointerEvents: 'none' }}>
            {LILY_STAMENS.map((stamen, idx) => {
              const rad = (stamen.angle * Math.PI) / 180;
              const endX = Math.sin(rad) * stamen.length;
              const endY = -Math.cos(rad) * stamen.length;
              const ctrlX = endX * 0.42 + stamen.curve * 0.55;
              const ctrlY = endY * 0.62;
              return (
                <g
                  key={`${flower.id}-${stamen.id}`}
                  className="stamen-arm"
                  data-idx={idx}
                >
                  <path
                    d={`M 0 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`}
                    fill="none"
                    stroke={flower.palette.throat}
                    strokeOpacity={0.9}
                    strokeWidth={0.9}
                    strokeLinecap="round"
                  />
                  {/* Bean-shaped double-lobed golden-cinnamon lily anther */}
                  <g transform={`translate(${endX.toFixed(1)}, ${endY.toFixed(1)}) rotate(${stamen.angle + 28})`}>
                    <path
                      d="M -3.4 -0.9 C -2.0 -1.8, 2.0 -1.8, 3.4 -0.9 C 3.8 0, 3.5 0.9, 2.8 1.2 C 1.2 1.6, -1.2 1.6, -2.8 1.2 C -3.5 0.9, -3.8 0, -3.4 -0.9 Z"
                      fill={`url(#${antherGradId})`}
                      fillOpacity={0.96}
                    />
                  </g>
                </g>
              );
            })}

            {/* Pale lime-cream central pistil & luminous stigma */}
            <circle cx={0} cy={0} r={5.4} fill={flower.palette.throat} fillOpacity={0.32} />
            <circle cx={0} cy={0} r={2.6} fill={flower.palette.throat} fillOpacity={0.95} />
            <circle cx={0} cy={0} r={1.1} fill="#8ea35a" fillOpacity={0.85} />
          </g>

          <circle cx={0} cy={0} r={54} fill="transparent" className="flower-hit-area" />
        </g>
      </g>
    );
  }
);

Lily.displayName = 'Lily';
