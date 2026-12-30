import React, { useEffect, useRef, useState } from 'react';
import {
  ALL_CONSTELLATIONS,
  type ConstellationDef,
} from './constellationData';
import { ParticleModalText } from './ParticleModalText';

interface ConstellationSkyProps {
  /** Whether the constellation stage is active (true once scrolled past Note 3) */
  active: boolean;
  /** Notify parent when a wish/promise particle box is open so page particles clear out */
  onModalChange?: (isOpen: boolean) => void;
}

interface SelectedRef {
  constellationId: ConstellationDef['id'];
  starIndex: number;
}

/**
 * Interactive Libra (Notes) & Capricorn (Promises) constellations.
 * Positioned over the existing twinkling/falling starfield with refined
 * champagne-gold hairlines, multi-layered star glints, and a sleek dark-glass
 * reading card for each tapped star.
 */
export const ConstellationSky: React.FC<ConstellationSkyProps> = ({
  active,
  onModalChange,
}) => {
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [selected, setSelected] = useState<SelectedRef | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const wheelLockRef = useRef(0);

  useEffect(() => {
    onModalChange?.(Boolean(selected));
  }, [selected, onModalChange]);

  // Close modal if user scrolls back up out of the constellation sky
  useEffect(() => {
    if (!active && selected) setSelected(null);
  }, [active, selected]);

  // Keyboard Escape support on desktop
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const openStar = (constellation: ConstellationDef, starIndex: number) => {
    const star = constellation.stars[starIndex];
    if (!star) return;
    setSelected({ constellationId: constellation.id, starIndex });
    setOpened((prev) => {
      if (prev.has(star.id)) return prev;
      const next = new Set(prev);
      next.add(star.id);
      return next;
    });
  };

  const activeConstellation = selected
    ? ALL_CONSTELLATIONS.find((c) => c.id === selected.constellationId) ?? null
    : null;
  const activeStar =
    activeConstellation && selected
      ? activeConstellation.stars[selected.starIndex] ?? null
      : null;

  const stepStar = (delta: number) => {
    if (!activeConstellation || !selected) return;
    const count = activeConstellation.stars.length;
    const nextIdx = (selected.starIndex + delta + count) % count;
    openStar(activeConstellation, nextIdx);
  };

  return (
    <div
      className={`ny-constellation-stage${active ? ' is-active' : ''}`}
      aria-hidden={!active}
    >
      <div className="ny-constellation-grid">
        {ALL_CONSTELLATIONS.map((c) => (
          <div key={c.id} className={`ny-const-open ny-const-${c.id}`}>
            <svg
              className="ny-const-svg"
              viewBox="0 0 360 220"
              role="group"
              aria-label={`${c.name} constellation containing ${c.subtitle.toLowerCase()}`}
            >
              <defs>
                <radialGradient id={`star-glow-${c.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(255, 250, 232, 0.98)" />
                  <stop offset="28%" stopColor="rgba(244, 214, 148, 0.45)" />
                  <stop offset="100%" stopColor="rgba(244, 214, 148, 0)" />
                </radialGradient>
              </defs>

              {/* Delicate direct-on-sky astronomical wireframe */}
              {c.edges.map(([aIdx, bIdx]) => {
                const a = c.stars[aIdx];
                const b = c.stars[bIdx];
                const lit = opened.has(a.id) && opened.has(b.id);
                return (
                  <line
                    key={`${c.id}-${aIdx}-${bIdx}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    className={`ny-const-edge${lit ? ' is-lit' : ''}`}
                  />
                );
              })}

              {/* Interactive star nodes floating directly in the sky */}
              {c.stars.map((star, idx) => {
                const isOpen = opened.has(star.id);
                const isCurrent =
                  selected?.constellationId === c.id && selected.starIndex === idx;
                const coreR = 1.15 + star.mag * 0.95;
                const glowR = 5.5 + star.mag * 4.5;
                const arm = 3.2 + star.mag * 2.5;
                return (
                  <g
                    key={star.id}
                    className={`ny-star-node${isOpen ? ' is-opened' : ''}${
                      isCurrent ? ' is-current' : ''
                    }`}
                    style={{ animationDelay: `${(idx * 0.42).toFixed(2)}s` }}
                    role="button"
                    tabIndex={active ? 0 : -1}
                    aria-label={`${c.name} star ${star.roman} (${star.starName})`}
                    onClick={() => openStar(c, idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openStar(c, idx);
                      }
                    }}
                  >
                    {/* Generous invisible touch target for effortless mobile tapping */}
                    <circle cx={star.x} cy={star.y} r="22" fill="transparent" />

                    {/* Soft real-star glow */}
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={glowR}
                      fill={`url(#star-glow-${c.id})`}
                      className="ny-star-aura"
                    />

                    {/* Subtle ring marking opened stars */}
                    {isOpen && (
                      <circle
                        cx={star.x}
                        cy={star.y}
                        r={coreR + 5.2}
                        className="ny-star-ring"
                      />
                    )}

                    {/* Delicate 4-point diffraction cross */}
                    <path
                      d={`M ${star.x - arm} ${star.y} L ${star.x + arm} ${star.y} M ${star.x} ${
                        star.y - arm
                      } L ${star.x} ${star.y + arm}`}
                      className="ny-star-cross"
                    />

                    {/* Crisp star core */}
                    <circle cx={star.x} cy={star.y} r={coreR} className="ny-star-core" />
                  </g>
                );
              })}
            </svg>
          </div>
        ))}
      </div>

      {/* Pure floating particle text over open night sky — swipe/scroll up for next, no box, no button */}
      {activeConstellation && activeStar && (
        <div
          className="ny-star-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Wish note"
          onTouchStart={(e) => {
            touchStartYRef.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            const startY = touchStartYRef.current;
            touchStartYRef.current = null;
            if (startY == null) return;
            const endY = e.changedTouches[0]?.clientY ?? startY;
            const deltaY = startY - endY;
            if (deltaY > 42) {
              stepStar(1);
            } else if (deltaY < -42) {
              stepStar(-1);
            }
          }}
          onWheel={(e) => {
            const now = performance.now();
            if (now - wheelLockRef.current < 550) return;
            if (Math.abs(e.deltaY) < 18) return;
            wheelLockRef.current = now;
            stepStar(e.deltaY > 0 ? 1 : -1);
          }}
        >
          <button
            type="button"
            className="ny-star-modal-close"
            aria-label="Close"
            onClick={() => setSelected(null)}
          >
            ×
          </button>

          <div className="ny-star-modal-frameless">
            <div className="ny-particle-modal-stage">
              <ParticleModalText
                text={activeStar.text}
                textKey={`${activeConstellation.id}-${activeStar.id}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
