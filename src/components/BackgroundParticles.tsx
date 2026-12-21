import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  hue: string;
}

interface BackgroundParticlesProps {
  reducedMotion: boolean;
}

const PARTICLE_COLORS = [
  '255, 240, 224', // warm champagne
  '226, 208, 255', // soft violet
  '255, 206, 224', // whisper rose
  '210, 226, 255', // moonlit silver
  '248, 222, 168', // faint gold
];

/**
 * Lightweight atmospheric starfield and gently drifting luminous dust particles.
 * Uses a single Retina-scaled <canvas> and honors prefers-reduced-motion.
 */
export const BackgroundParticles: React.FC<BackgroundParticlesProps> = ({
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = Math.min(72, Math.max(32, Math.floor((width * height) / 22000)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const isGlowMote = i % 5 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isGlowMote ? 1.1 + Math.random() * 1.4 : 0.45 + Math.random() * 0.9,
        vx: (Math.random() - 0.5) * (isGlowMote ? 0.14 : 0.05),
        vy: isGlowMote ? -(0.06 + Math.random() * 0.16) : -(0.015 + Math.random() * 0.04),
        baseAlpha: isGlowMote ? 0.24 + Math.random() * 0.34 : 0.12 + Math.random() * 0.28,
        twinkleSpeed: 0.4 + Math.random() * 0.9,
        twinklePhase: Math.random() * Math.PI * 2,
        hue: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      };
    });

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.baseAlpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    if (reducedMotion) {
      drawStatic();
      window.addEventListener('resize', () => {
        resize();
        drawStatic();
      });
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.35 + p.twinklePhase) * 0.04;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.55 + 0.45 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.baseAlpha * twinkle;

        if (p.r > 1.25) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
          g.addColorStop(0, `rgba(${p.hue}, ${(alpha * 0.95).toFixed(3)})`);
          g.addColorStop(0.45, `rgba(${p.hue}, ${(alpha * 0.25).toFixed(3)})`);
          g.addColorStop(1, `rgba(${p.hue}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="particles-canvas"
      aria-hidden="true"
    />
  );
};
