import React, { useEffect, useRef, useState } from 'react';

interface MidnightFlipCountdownProps {
  onBack: () => void;
  onUnlock: () => void;
}

/** Target unlock timestamp: 12:00:00 AM on January 1, 2027 (local time) */
export const NEW_YEAR_UNLOCK_MS = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

function splitRemaining(nowMs: number) {
  const totalSec = Math.max(0, Math.floor((NEW_YEAR_UNLOCK_MS - nowMs) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    totalSec,
    hh: String(hours).padStart(2, '0'),
    mm: String(minutes).padStart(2, '0'),
    ss: String(seconds).padStart(2, '0'),
  };
}

interface FlipCardProps {
  value: string;
  label: string;
}

/** Single Fliqlo-inspired matte-charcoal split-flap card with crisp 3D flip animation */
const FlipCard: React.FC<FlipCardProps> = ({ value, label }) => {
  const [prev, setPrev] = useState(value);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (value === prev) return;
    setFlipping(true);
    const id = window.setTimeout(() => {
      setPrev(value);
      setFlipping(false);
    }, 520);
    return () => window.clearTimeout(id);
  }, [value, prev]);

  return (
    <div className="ny-flip-unit" aria-label={`${value} ${label}`}>
      <div className={`ny-flip-card${flipping ? ' is-flipping' : ''}`}>
        {/* Static top half shows new value */}
        <div className="ny-flip-half ny-flip-top">
          <span>{value}</span>
        </div>
        {/* Static bottom half shows previous value until flip completes */}
        <div className="ny-flip-half ny-flip-bottom">
          <span>{prev}</span>
        </div>

        {/* Animated top flap folds down from prev */}
        {flipping && (
          <div className="ny-flip-flap ny-flip-flap-top" key={`t-${prev}-${value}`}>
            <span>{prev}</span>
          </div>
        )}
        {/* Animated bottom flap unfolds to reveal new value */}
        {flipping && (
          <div className="ny-flip-flap ny-flip-flap-bottom" key={`b-${prev}-${value}`}>
            <span>{value}</span>
          </div>
        )}

        {/* Razor-thin Fliqlo center hinge line */}
        <div className="ny-flip-hinge" aria-hidden="true" />
      </div>
    </div>
  );
};

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  warm: boolean;
  phase: number;
}

/**
 * Fliqlo-inspired minimalist split-flap countdown clock (HH · MM · SS only)
 * counting down to 12:00:00 AM on January 1, 2027 over gentle stardust particles.
 * At 00:00:00, the clock dissolves into a burst of shimmering particles and unlocks Chapter 2!
 */
export const MidnightFlipCountdown: React.FC<MidnightFlipCountdownProps> = ({
  onBack,
  onUnlock,
}) => {
  const [time, setTime] = useState(() => splitRemaining(Date.now()));
  const [unlocking, setUnlocking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef(false);

  // Subtle ambient stardust + midnight vanish burst particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ambient: DustParticle[] = [];
    for (let i = 0; i < 95; i++) {
      ambient.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 10,
        vy: -(8 + Math.random() * 14),
        size: 0.55 + Math.random() * 0.95,
        alpha: 0.2 + Math.random() * 0.45,
        warm: Math.random() < 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const burst: DustParticle[] = [];
    const spawnBurst = () => {
      const cx = width * 0.5;
      const cy = height * 0.5;
      for (let i = 0; i < 420; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 280;
        burst.push({
          x: cx + (Math.random() - 0.5) * Math.min(width * 0.72, 340),
          y: cy + (Math.random() - 0.5) * 110,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 35,
          size: 0.8 + Math.random() * 1.8,
          alpha: 0.75 + Math.random() * 0.25,
          warm: Math.random() < 0.48,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let didSpawnBurst = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      elapsed += dt;

      if (burstRef.current && !didSpawnBurst) {
        didSpawnBurst = true;
        spawnBurst();
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -8) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        const tw = 0.55 + 0.45 * Math.sin(elapsed * 1.8 + p.phase);
        const a = p.alpha * tw;
        ctx.fillStyle = p.warm
          ? `rgba(248, 222, 162, ${a.toFixed(3)})`
          : `rgba(244, 240, 232, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = burst.length - 1; i >= 0; i--) {
        const b = burst[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.95, dt * 60);
        b.vy *= Math.pow(0.95, dt * 60);
        b.alpha -= dt * 0.9;
        if (b.alpha <= 0.02) {
          burst.splice(i, 1);
          continue;
        }
        ctx.fillStyle = b.warm
          ? `rgba(250, 224, 158, ${b.alpha.toFixed(3)})`
          : `rgba(255, 250, 242, ${b.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = splitRemaining(Date.now());
      setTime((prev) => (prev.totalSec === next.totalSec ? prev : next));
      if (next.totalSec <= 0 && !burstRef.current) {
        burstRef.current = true;
        setUnlocking(true);
        window.clearInterval(id);
        window.setTimeout(() => {
          onUnlock();
        }, 1150);
      }
    }, 250);

    return () => window.clearInterval(id);
  }, [onUnlock]);

  return (
    <main
      className={`ny-countdown-page${unlocking ? ' is-unlocking' : ''}`}
      aria-label="Countdown to 2027"
    >
      <canvas ref={canvasRef} className="ny-countdown-canvas" aria-hidden="true" />

      <button
        type="button"
        className="project-back-btn"
        onClick={onBack}
        aria-label="Back to chapters"
      >
        ← Chapters
      </button>

      <div className="ny-flip-clock" role="timer" aria-live="polite">
        <FlipCard value={time.hh} label="hours" />
        <FlipCard value={time.mm} label="minutes" />
        <FlipCard value={time.ss} label="seconds" />
      </div>
    </main>
  );
};
