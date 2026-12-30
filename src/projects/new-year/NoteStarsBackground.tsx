import React, { useEffect, useRef } from 'react';

interface NoteStarsBackgroundProps {
  /** Shared continuous stage ref (0: 2026, 1..5: scenes, 6..8: particle notes) */
  stageRef: React.MutableRefObject<number>;
}

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  baseAlpha: number;
  tint: 'white' | 'gold' | 'blue';
}

interface FallingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
  width: number;
}

/**
 * Lightweight 2D starfield strictly for the New Year particle note scenes (6–8).
 * Fades in smoothly right as the camera emerges from the boy's head so
 * twinkling stars and soft shooting stars glow delicately behind the text!
 */
export const NoteStarsBackground: React.FC<NoteStarsBackgroundProps> = ({ stageRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const stars: TwinkleStar[] = [];
    const falling: FallingStar[] = [];

    const seedStars = () => {
      stars.length = 0;
      const count = Math.min(340, Math.max(190, Math.floor((width * height) / 1950)));
      for (let i = 0; i < count; i++) {
        const roll = Math.random();
        const isBright = roll < 0.14;
        const isDust = roll > 0.55;
        const tintRoll = Math.random();
        const tint: TwinkleStar['tint'] =
          tintRoll < 0.28 ? 'gold' : tintRoll < 0.52 ? 'blue' : 'white';
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBright
            ? 1.5 + Math.random() * 1.15
            : isDust
            ? 0.45 + Math.random() * 0.55
            : 0.75 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 2.4,
          baseAlpha: isBright
            ? 0.7 + Math.random() * 0.3
            : isDust
            ? 0.18 + Math.random() * 0.36
            : 0.38 + Math.random() * 0.44,
          tint,
        });
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    };
    resize();

    const spawnFallingStar = () => {
      const angle = (22 + Math.random() * 18) * (Math.PI / 180);
      const speed = 280 + Math.random() * 220;
      const fromTop = Math.random() < 0.72;
      falling.push({
        x: fromTop ? Math.random() * width * 0.88 : -30,
        y: fromTop ? -20 : Math.random() * height * 0.55,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 95 + Math.random() * 100,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.6,
        width: 1.35 + Math.random() * 0.9,
      });
    };

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let smoothOpacity = 0;
    let smoothMask = 0;
    let spawnTimer = 0.25;
    let didBurst = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      elapsed += dt;

      // Fade in earlier & hit full 1.0 brightness cleanly on Note 1 (stage 5.2 -> 5.75)
      const targetOp = Math.max(0, Math.min(1, (stageRef.current - 5.2) / 0.55));
      smoothOpacity += (targetOp - smoothOpacity) * Math.min(1, dt * 4.5);

      // Smoothly clear blinking stars under top-right Libra & bottom-left Capricorn on final page (stage 8.35 -> 9.0)
      const targetMask = Math.max(0, Math.min(1, (stageRef.current - 8.35) / 0.55));
      smoothMask += (targetMask - smoothMask) * Math.min(1, dt * 4.5);

      ctx.clearRect(0, 0, width, height);

      if (smoothOpacity > 0.008) {
        // Real deep midnight-sky atmospheric gradient fading gently in (pure black remains on 2026 & Scenes 1–5)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
        skyGrad.addColorStop(0, `rgba(4, 7, 18, ${(smoothOpacity * 0.92).toFixed(3)})`);
        skyGrad.addColorStop(0.52, `rgba(7, 10, 24, ${(smoothOpacity * 0.85).toFixed(3)})`);
        skyGrad.addColorStop(1, `rgba(3, 4, 10, ${(smoothOpacity * 0.94).toFixed(3)})`);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        // Soft diagonal Milky Way stardust band across the sky
        ctx.save();
        ctx.translate(width * 0.5, height * 0.5);
        ctx.rotate(-0.42);
        const mwGrad = ctx.createLinearGradient(0, -height * 0.28, 0, height * 0.28);
        mwGrad.addColorStop(0, 'rgba(110, 128, 186, 0)');
        mwGrad.addColorStop(0.42, `rgba(128, 146, 206, ${(smoothOpacity * 0.058).toFixed(3)})`);
        mwGrad.addColorStop(0.55, `rgba(210, 190, 165, ${(smoothOpacity * 0.045).toFixed(3)})`);
        mwGrad.addColorStop(1, 'rgba(110, 128, 186, 0)');
        ctx.fillStyle = mwGrad;
        ctx.fillRect(-width, -height * 0.28, width * 2, height * 0.56);
        ctx.restore();

        if (!didBurst && smoothOpacity > 0.25) {
          spawnFallingStar();
          spawnFallingStar();
          didBurst = true;
        }
        // Realistic varied-temperature twinkling stars (cleared cleanly behind Libra & Capricorn corners)
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          let zoneFade = 1;
          if (smoothMask > 0.005) {
            // Top-right Libra exclusion ellipse
            const lx = (s.x - width * 0.78) / (width * 0.30);
            const ly = (s.y - height * 0.14) / (height * 0.20);
            const dLibra = lx * lx + ly * ly;

            // Bottom-left Capricorn exclusion ellipse
            const cx = (s.x - width * 0.22) / (width * 0.32);
            const cy = (s.y - height * 0.86) / (height * 0.20);
            const dCap = cx * cx + cy * cy;

            const minDist = Math.min(dLibra, dCap);
            if (minDist < 1.25) {
              const keep = Math.max(0, (minDist - 0.55) / 0.7);
              zoneFade = 1 - smoothMask * (1 - keep);
            }
          }

          const tw = 0.42 + 0.58 * Math.sin(elapsed * s.speed + s.phase);
          const alpha = s.baseAlpha * tw * smoothOpacity * zoneFade;
          if (alpha < 0.02) continue;

          ctx.fillStyle =
            s.tint === 'gold'
              ? `rgba(255, 224, 162, ${alpha.toFixed(3)})`
              : s.tint === 'blue'
              ? `rgba(206, 224, 255, ${alpha.toFixed(3)})`
              : `rgba(255, 252, 246, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();

          // Soft sparkle cross on brightest stars
          if (s.r > 1.7 && tw > 0.72) {
            const g = alpha * 0.62;
            const arm = s.r * 3.1;
            ctx.strokeStyle =
              s.tint === 'gold'
                ? `rgba(255, 232, 178, ${g.toFixed(3)})`
                : s.tint === 'blue'
                ? `rgba(218, 234, 255, ${g.toFixed(3)})`
                : `rgba(255, 252, 246, ${g.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(s.x - arm, s.y);
            ctx.lineTo(s.x + arm, s.y);
            ctx.moveTo(s.x, s.y - arm);
            ctx.lineTo(s.x, s.y + arm);
            ctx.stroke();
          }
        }

        // Frequent falling / shooting stars
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnFallingStar();
          spawnTimer = 0.9 + Math.random() * 1.1;
        }

        for (let i = falling.length - 1; i >= 0; i--) {
          const f = falling[i];
          f.life += dt;
          if (f.life >= f.maxLife) {
            falling.splice(i, 1);
            continue;
          }
          f.x += f.vx * dt;
          f.y += f.vy * dt;

          const progress = f.life / f.maxLife;
          const fade = Math.sin(progress * Math.PI) * smoothOpacity;
          const spd = Math.hypot(f.vx, f.vy) || 1;
          const tx = f.x - (f.vx / spd) * f.len;
          const ty = f.y - (f.vy / spd) * f.len;

          const grad = ctx.createLinearGradient(tx, ty, f.x, f.y);
          grad.addColorStop(0, 'rgba(255, 224, 158, 0)');
          grad.addColorStop(0.65, `rgba(255, 228, 170, ${(fade * 0.58).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255, 252, 242, ${(fade * 1.0).toFixed(3)})`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = f.width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(f.x, f.y);
          ctx.stroke();

          // Bright head glint
          ctx.fillStyle = `rgba(255, 253, 245, ${(fade * 0.95).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.width * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (didBurst && stageRef.current < 5.0) {
        didBurst = false;
      }

      rafId = requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [stageRef]);

  return (
    <canvas
      ref={canvasRef}
      className="ny-note-stars"
      aria-hidden="true"
    />
  );
};
