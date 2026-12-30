import React, { useEffect, useRef } from 'react';

interface NewYearFireworksProps {
  /** Shared continuous stage ref; finale ignites on stage 11 ("2027") */
  stageRef: React.MutableRefObject<number>;
}

type BurstStyle = 'kamuroWillow' | 'senrinBouquet' | 'pistilChrysanthemum' | 'multicolorPeony';

interface Point {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  style: BurstStyle;
  trail: Point[];
}

interface StreakSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
  tipColor: string;
  drag: number;
  gravity: number;
  trail: Point[];
  maxTrail: number;
  glitter?: boolean;
}

interface BurstFlash {
  x: number;
  y: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

/** Curated palettes taken directly from the 3 reference firework styles */
const PISTIL_SETS: Array<{ outer: string; inner: string; tip: string }> = [
  { outer: '#ff4b5c', inner: '#3b82f6', tip: '#fff4e6' }, // Red-coral outer + electric blue pistil
  { outer: '#ff70a6', inner: '#ffd166', tip: '#fff8ee' }, // Coral-pink outer + warm gold pistil
  { outer: '#a3e635', inner: '#ef233c', tip: '#f7fee7' }, // Lime-chartreuse outer + crimson inner
  { outer: '#ffbe0b', inner: '#fb5607', tip: '#fff9e6' }, // Gold outer + orange-amber inner
  { outer: '#a855f7', inner: '#38bdf8', tip: '#f5f3ff' }, // Violet outer + sapphire inner
  { outer: '#10b981', inner: '#ffd166', tip: '#ecfdf5' }, // Emerald outer + gold inner
];

/**
 * Recreates the exact 3 reference firework styles for the final "2027" page:
 *  1. Golden Kamuro / Weeping Willow (long hair-thin drooping copper-gold tails + glitter)
 *  2. Senrin "Thousand-Flowers" spherical chrysanthemum bouquet (cream-white & champagne gold)
 *  3. Dual-color Pistil Chrysanthemums & multicolor Peonies with smooth long-exposure curved tails
 *  4. Crisscrossing golden-white rising comet launch trails
 */
export const NewYearFireworks: React.FC<NewYearFireworksProps> = ({ stageRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    const rockets: Rocket[] = [];
    const sparks: StreakSpark[] = [];
    const flashes: BurstFlash[] = [];

    const addFlash = (x: number, y: number, r: number, color: string) => {
      flashes.push({ x, y, r, color, life: 0, maxLife: 0.42 });
    };

    /** Ref 1: Golden Kamuro / Weeping Willow with long hair-thin drooping tails + glitter */
    const burstKamuroWillow = (bx: number, by: number, scale = 1) => {
      addFlash(bx, by, 95 * scale, 'rgba(255, 204, 110, 0.34)');
      const strands = 96;
      for (let i = 0; i < strands; i++) {
        const ang = (Math.PI * 2 * i) / strands + (Math.random() - 0.5) * 0.14;
        const speed = (65 + Math.random() * 145) * scale;
        const isCopper = i % 3 === 0;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed * 0.88 - 18,
          life: 0,
          maxLife: 2.3 + Math.random() * 0.85,
          width: isCopper ? 1.55 : 1.05 + Math.random() * 0.4,
          color: isCopper ? '#e59a4a' : '#f7cf70',
          tipColor: '#fff6d6',
          drag: 0.978,
          gravity: 96, // heavy graceful weeping willow droop
          trail: [],
          maxTrail: 20, // long silky waterfall tails
          glitter: Math.random() < 0.45,
        });
      }
      // Bright silver-white crown inside the top of the willow
      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.1;
        const speed = (45 + Math.random() * 55) * scale;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 1.05 + Math.random() * 0.35,
          width: 1.1,
          color: '#f1f5ff',
          tipColor: '#ffffff',
          drag: 0.955,
          gravity: 34,
          trail: [],
          maxTrail: 10,
        });
      }
    };

    /** Ref 2: Massive Senrin / Thousand-Flowers spherical chrysanthemum bouquet */
    const burstSenrinBouquet = (bx: number, by: number, scale = 1) => {
      addFlash(bx, by, 120 * scale, 'rgba(255, 232, 184, 0.3)');
      const clusterCount = 15;
      for (let c = 0; c < clusterCount; c++) {
        const cAng = (Math.PI * 2 * c) / clusterCount + (Math.random() - 0.5) * 0.35;
        const cDist = Math.sqrt(Math.random()) * 78 * scale;
        const cx = bx + Math.cos(cAng) * cDist;
        const cy = by + Math.sin(cAng) * cDist;
        const rays = 14;
        for (let r = 0; r < rays; r++) {
          const rAng = (Math.PI * 2 * r) / rays + (Math.random() - 0.5) * 0.2;
          const speed = (48 + Math.random() * 34) * scale;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(rAng) * speed,
            vy: Math.sin(rAng) * speed,
            life: 0,
            maxLife: 0.95 + Math.random() * 0.45,
            width: 0.95 + Math.random() * 0.35,
            color: r % 2 === 0 ? '#f6d28b' : '#fff3d4',
            tipColor: '#ffffff',
            drag: 0.946,
            gravity: 22, // minimal droop so each puff reads like a dandelion
            trail: [],
            maxTrail: 8,
            glitter: true,
          });
        }
      }
    };

    /** Ref 3: Dual-color Pistil Chrysanthemum with crisp long-exposure curved tails */
    const burstPistilChrysanthemum = (bx: number, by: number, scale = 1) => {
      const set = PISTIL_SETS[Math.floor(Math.random() * PISTIL_SETS.length)];
      addFlash(bx, by, 92 * scale, `${set.outer}44`);

      // Outer luminous petal streaks
      const outerCount = 68;
      for (let i = 0; i < outerCount; i++) {
        const ang = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.08;
        const speed = (138 + Math.random() * 44) * scale;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 1.55 + Math.random() * 0.45,
          width: 1.65 + Math.random() * 0.5,
          color: set.outer,
          tipColor: set.tip,
          drag: 0.966,
          gravity: 58, // smooth parabolic droop
          trail: [],
          maxTrail: 16,
        });
      }

      // Inner contrasting pistil ring
      const innerCount = 42;
      for (let i = 0; i < innerCount; i++) {
        const ang = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.08;
        const speed = (78 + Math.random() * 24) * scale;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 1.25 + Math.random() * 0.35,
          width: 1.4,
          color: set.inner,
          tipColor: '#fff8ee',
          drag: 0.96,
          gravity: 46,
          trail: [],
          maxTrail: 13,
        });
      }
    };

    /** Vibrant multicolor peony streaks */
    const burstMulticolorPeony = (bx: number, by: number, scale = 1) => {
      const set = PISTIL_SETS[Math.floor(Math.random() * PISTIL_SETS.length)];
      addFlash(bx, by, 85 * scale, `${set.inner}40`);
      const count = 78;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (75 + Math.random() * 135) * scale;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0,
          maxLife: 1.35 + Math.random() * 0.5,
          width: 1.35 + Math.random() * 0.65,
          color: i % 2 === 0 ? set.outer : set.inner,
          tipColor: set.tip,
          drag: 0.964,
          gravity: 56,
          trail: [],
          maxTrail: 14,
          glitter: Math.random() < 0.25,
        });
      }
    };

    const burstAt = (bx: number, by: number, style?: BurstStyle, scale = 1) => {
      const styles: BurstStyle[] = [
        'kamuroWillow',
        'senrinBouquet',
        'pistilChrysanthemum',
        'multicolorPeony',
      ];
      const chosen = style ?? styles[Math.floor(Math.random() * styles.length)];
      if (chosen === 'kamuroWillow') burstKamuroWillow(bx, by, scale);
      else if (chosen === 'senrinBouquet') burstSenrinBouquet(bx, by, scale);
      else if (chosen === 'pistilChrysanthemum') burstPistilChrysanthemum(bx, by, scale);
      else burstMulticolorPeony(bx, by, scale);
    };

    /** Launch crisscrossing golden-white comet rockets rising from the bottom */
    const launchRocket = (targetX?: number, targetY?: number, forcedStyle?: BurstStyle) => {
      const styles: BurstStyle[] = [
        'kamuroWillow',
        'senrinBouquet',
        'pistilChrysanthemum',
        'multicolorPeony',
      ];
      const tx = targetX ?? width * (0.14 + Math.random() * 0.72);
      const ty = targetY ?? height * (0.14 + Math.random() * 0.44);
      // Angled bottom origin for crisp crisscrossing launch trails (Ref 3)
      const sx = Math.max(20, Math.min(width - 20, tx + (Math.random() - 0.5) * Math.min(width * 0.48, 220)));
      const flightTime = 0.85 + Math.random() * 0.3;
      const g = 150;
      const vx = (tx - sx) / flightTime;
      const vy = (ty - (height + 16) - 0.5 * g * flightTime * flightTime) / flightTime;

      rockets.push({
        x: sx,
        y: height + 16,
        vx,
        vy,
        targetY: ty,
        color: '#fff2cc',
        style: forcedStyle ?? styles[Math.floor(Math.random() * styles.length)],
        trail: [],
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (stageRef.current >= 10.6) {
        burstAt(e.clientX, e.clientY, undefined, 0.95);
      }
    };

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;
    let smoothOpacity = 0;
    let launchTimer = 0.15;
    let didOpeningShow = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      elapsed += dt;

      const targetOp = Math.max(0, Math.min(1, (stageRef.current - 10.45) / 0.45));
      smoothOpacity += (targetOp - smoothOpacity) * Math.min(1, dt * 4.5);

      ctx.clearRect(0, 0, width, height);

      if (smoothOpacity > 0.01) {
        if (!didOpeningShow && smoothOpacity > 0.35) {
          // Layered grand opening inspired directly by all 3 references
          burstKamuroWillow(width * 0.5, height * 0.28, 1.05);
          launchRocket(width * 0.24, height * 0.22, 'pistilChrysanthemum');
          launchRocket(width * 0.76, height * 0.24, 'senrinBouquet');
          didOpeningShow = true;
        }

        launchTimer -= dt;
        if (launchTimer <= 0) {
          launchRocket();
          if (Math.random() < 0.48) launchRocket();
          launchTimer = 0.8 + Math.random() * 0.95;
        }

        ctx.globalCompositeOperation = 'lighter';

        // Soft glowing burst core flashes
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i];
          f.life += dt;
          if (f.life >= f.maxLife) {
            flashes.splice(i, 1);
            continue;
          }
          const remain = 1 - f.life / f.maxLife;
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (1.2 - remain * 0.35));
          grad.addColorStop(0, f.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = remain * remain * smoothOpacity;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Thick bright golden-white ascending comet launch trails
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 22) r.trail.shift();

          r.x += r.vx * dt;
          r.y += r.vy * dt;
          r.vy += 150 * dt;

          if (r.trail.length > 1) {
            for (let j = 1; j < r.trail.length; j++) {
              const p0 = r.trail[j - 1];
              const p1 = r.trail[j];
              const ratio = j / r.trail.length;
              ctx.globalAlpha = ratio * 0.85 * smoothOpacity;
              ctx.strokeStyle = ratio > 0.72 ? '#ffffff' : '#ffcf75';
              ctx.lineWidth = 0.8 + ratio * 2.1;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
          }

          if (r.y <= r.targetY || r.vy >= -20) {
            burstAt(r.x, r.y, r.style, 0.82 + Math.random() * 0.32);
            rockets.splice(i, 1);
          }
        }

        // Long-exposure tapered glowing firework tails & glittering tips
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }

          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > s.maxTrail) s.trail.shift();

          const dragFactor = Math.pow(s.drag, dt * 60);
          s.vx *= dragFactor;
          s.vy = s.vy * dragFactor + s.gravity * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          const remain = 1 - s.life / s.maxLife;
          const glitterFlicker =
            s.glitter && remain < 0.55
              ? 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 24 + i * 3.1))
              : 1;

          // Tapered continuous glowing tail
          if (s.trail.length > 1) {
            const head = s.trail[s.trail.length - 1];
            const tail = s.trail[0];
            const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
            grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
            grad.addColorStop(0.55, s.color);
            grad.addColorStop(1, s.tipColor);

            ctx.globalAlpha = Math.pow(remain, 1.15) * glitterFlicker * smoothOpacity;
            ctx.strokeStyle = grad;
            ctx.lineWidth = Math.max(0.5, s.width * (0.35 + 0.65 * remain));
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y);
            for (let j = 1; j < s.trail.length; j++) {
              ctx.lineTo(s.trail[j].x, s.trail[j].y);
            }
            ctx.stroke();
          }

          // Crisp pinpoint glowing head
          ctx.globalAlpha = Math.pow(remain, 1.05) * glitterFlicker * smoothOpacity;
          ctx.fillStyle = s.tipColor;
          ctx.beginPath();
          ctx.arc(s.x, s.y, Math.max(0.55, s.width * 0.68), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      } else if (didOpeningShow && stageRef.current < 10.0) {
        didOpeningShow = false;
        rockets.length = 0;
        sparks.length = 0;
        flashes.length = 0;
      }

      rafId = requestAnimationFrame(frame);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [stageRef]);

  return (
    <canvas
      ref={canvasRef}
      className="ny-fireworks-canvas"
      aria-hidden="true"
    />
  );
};
