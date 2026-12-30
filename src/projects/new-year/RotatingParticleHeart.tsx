import React, { useEffect, useRef } from 'react';

interface RotatingParticleHeartProps {
  /** Shared continuous stage ref; visible strictly beneath finalWish (stage 10) */
  stageRef: React.MutableRefObject<number>;
}

interface HeartParticle {
  hx: number;
  hy: number;
  hz: number;
  miniIdx: number;
  mx: number;
  my: number;
  mz: number;
  bx: number;
  by: number;
  bz: number;
  size: number;
  color: string;
  phase: number;
  isSpec: boolean;
}

interface MiniHeart {
  cx: number;
  cy: number;
  cz: number;
  scale: number;
  rotOffset: number;
  rotSpeed: number;
  bobPhase: number;
  bobSpeed: number;
  tilt: number;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const HEART_PALETTE = [
  '#d90429', // classic crimson red
  '#ef233c', // bright scarlet red
  '#ff1e38', // vivid pure red
  '#c1121f', // deep velvet red
  '#b50b1d', // dark ruby red
  '#ff2a2a', // luminous highlight red
];

/**
 * Sample a point inside the TRUE solid 3D implicit heart volume:
 *   (x^2 + (9/4)y^2 + z^2 - 1)^3 - x^2 z^3 - (9/80) y^2 z^3 <= 0
 * Completely solid center — zero hollow gap from any rotation angle!
 */
function sampleSolid3DHeartPoint(): { x: number; y: number; z: number; spec: boolean } {
  for (let tries = 0; tries < 60; tries++) {
    const x = (Math.random() - 0.5) * 2.7;
    const y = (Math.random() - 0.5) * 2.5;
    const z = (Math.random() - 0.5) * 2.7;
    const a = x * x + 2.25 * y * y + z * z - 1;
    const f = a * a * a - x * x * z * z * z - 0.1125 * y * y * z * z * z;
    if (f <= 0) {
      // Flip Z -> screen Y so upright heart matches standard screen axes (x=width, y=height, z=depth)
      const spec = f > -0.18 && z > 0.25 && y > -0.3;
      return { x, y: -z, z: y, spec };
    }
  }
  return { x: 0, y: 0, z: 0, spec: false };
}

/**
 * Fully solid 3D rotating micro-particle heart beneath the yellow New Year wish (stage 10).
 * Touching/putting a finger on the heart scatters its 2,200 tiny particles into 16 small
 * rotating 3D hearts floating in the space around & below the note — NEVER overlapping it!
 */
export const RotatingParticleHeart: React.FC<RotatingParticleHeartProps> = ({
  stageRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // 12 crisp revolving small red hearts (more particles each = unmistakably sharp heart silhouette!)
    const MINI_COUNT = 12;
    const miniHearts: MiniHeart[] = [];
    for (let m = 0; m < MINI_COUNT; m++) {
      let cx = 0;
      let cy = 0;
      if (m < 6) {
        const frac = (m + 0.5) / 6;
        cx = (frac - 0.5) * Math.min(width * 0.84, 460);
        cy = height * (0.22 + (m % 2) * 0.12);
      } else if (m < 10) {
        const isLeft = m % 2 === 0;
        cx = (isLeft ? -1 : 1) * Math.min(width * 0.34, 210);
        cy = -height * (0.22 + Math.floor((m - 6) / 2) * 0.14);
      } else {
        const isLeft = m % 2 === 0;
        cx = (isLeft ? -1 : 1) * Math.min(width * 0.38, 235);
        cy = 0.04 * height;
      }

      miniHearts.push({
        cx,
        cy,
        cz: 0,
        scale: 0.72 + (m % 3) * 0.12,
        rotOffset: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.14 + Math.random() * 0.14),
        bobPhase: Math.random() * Math.PI * 2,
        bobSpeed: 0.12 + Math.random() * 0.14,
        tilt: 0,
      });
    }

    /** Sharp upright heart contour + light interior so every mini heart reads unmistakably */
    const sampleCrispMiniHeart = () => {
      const t = Math.random() * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      // Solid uniform interior fill (65%) + crisp glowing outline (35%) — zero empty space in the middle!
      const r =
        Math.random() < 0.35
          ? 0.94 + Math.random() * 0.08
          : Math.sqrt(Math.random()) * 0.94;
      return { x: hx * r, y: hy * r, z: (Math.random() - 0.5) * 4 };
    };

    // 3,400 ultra-fine micro-particles for richly detailed, completely solid big & small hearts
    const PARTICLE_COUNT = 3400;
    const particles: HeartParticle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = sampleSolid3DHeartPoint();
      const mp = sampleCrispMiniHeart();
      const miniIdx = i % MINI_COUNT;
      const ang = Math.random() * Math.PI * 2;
      const burstDist = 70 + Math.random() * 170;

      particles.push({
        hx: p.x * 58,
        hy: p.y * 58,
        hz: p.z * 58,
        miniIdx,
        mx: mp.x * 1.18,
        my: mp.y * 1.18,
        mz: mp.z,
        bx: Math.cos(ang) * burstDist,
        by: Math.abs(Math.sin(ang)) * burstDist * 0.55 + 24, // bias bursts slightly outward/downward
        bz: (Math.random() - 0.5) * 190,
        // Very small, delicate dust grains (never bulky dots)
        size: p.spec ? 0.58 + Math.random() * 0.35 : 0.45 + Math.random() * 0.4,
        color: p.spec
          ? '#ff3b3b'
          : HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)],
        phase: Math.random() * Math.PI * 2,
        isSpec: p.spec,
      });
    }

    const getMiniCenter = (mh: MiniHeart, idx: number, t: number) => {
      const ang = t * mh.rotSpeed + mh.rotOffset;
      const orbX = Math.min(width * 0.36, 175) * (0.55 + (idx % 4) * 0.16);
      const orbY = Math.min(height * 0.34, 240) * (0.45 + ((idx + 1) % 3) * 0.22);
      const rx = Math.cos(ang) * orbX + mh.cx * 0.22;
      const ry = Math.sin(ang * 0.82 + mh.bobPhase) * orbY + mh.cy * 0.22;
      return { x: width * 0.5 + rx, y: height * 0.5 + ry };
    };

    const embers: Ember[] = [];
    let isExploded = false;
    let morph = 0;
    let elapsed = 0;

    // Tap the big heart to burst into 16 small hearts; stay out until user taps ANY small heart!
    const onPointerDown = (e: PointerEvent) => {
      const s = stageRef.current;
      if (s < 9.6 || s > 10.45) return;

      if (!isExploded) {
        const heartCenterX = width * 0.5;
        const heartCenterY = height * 0.78;
        const dist = Math.hypot(e.clientX - heartCenterX, e.clientY - heartCenterY);
        if (dist < 130) {
          isExploded = true;
        }
      } else {
        // Check if tap landed on any revolving small heart
        for (let m = 0; m < miniHearts.length; m++) {
          const pos = getMiniCenter(miniHearts[m], m, elapsed);
          if (Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < 42) {
            isExploded = false;
            break;
          }
        }
      }
    };

    let rafId = 0;
    let lastNow = performance.now();
    let smoothOp = 0;
    let emberTimer = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      elapsed += dt;

      const s = stageRef.current;
      const targetOp =
        s < 9.55
          ? 0
          : s < 10.0
          ? (s - 9.55) / 0.45
          : s < 10.45
          ? 1
          : Math.max(0, 1 - (s - 10.45) / 0.35);
      smoothOp += (targetOp - smoothOp) * Math.min(1, dt * 5.0);

      if (s < 9.2 || s > 10.75) {
        isExploded = false;
      }

      const targetMorph = isExploded ? 1 : 0;
      morph += (targetMorph - morph) * Math.min(1, dt * (isExploded ? 2.4 : 2.1));

      ctx.clearRect(0, 0, width, height);

      if (smoothOp > 0.01) {
        const bigCX = width * 0.5;
        const bigCY = height * 0.78;
        const pulse = 1 + 0.038 * Math.sin(elapsed * 3.1);

        // Soft ambient crimson red aura behind primary heart
        const auraAlpha = smoothOp * (1 - morph * 0.78);
        if (auraAlpha > 0.02) {
          const glow = ctx.createRadialGradient(bigCX, bigCY, 4, bigCX, bigCY, 108);
          glow.addColorStop(0, `rgba(220, 18, 36, ${(0.28 * auraAlpha).toFixed(3)})`);
          glow.addColorStop(0.55, `rgba(180, 12, 28, ${(0.09 * auraAlpha).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(220, 18, 36, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }

        ctx.globalCompositeOperation = 'lighter';

        // Delicate tiny rose embers drifting gently beneath the note
        emberTimer -= dt;
        if (emberTimer <= 0 && !isExploded) {
          embers.push({
            x: bigCX + (Math.random() - 0.5) * 90,
            y: bigCY + (Math.random() - 0.5) * 52,
            vx: (Math.random() - 0.5) * 18,
            vy: -(12 + Math.random() * 18),
            life: 0,
            maxLife: 1.0 + Math.random() * 0.7,
            size: 0.45 + Math.random() * 0.55,
            color: HEART_PALETTE[Math.floor(Math.random() * HEART_PALETTE.length)],
          });
          emberTimer = 0.06;
        }

        for (let i = embers.length - 1; i >= 0; i--) {
          const em = embers[i];
          em.life += dt;
          if (em.life >= em.maxLife) {
            embers.splice(i, 1);
            continue;
          }
          em.x += em.vx * dt;
          em.y += em.vy * dt;
          ctx.globalAlpha =
            Math.sin((em.life / em.maxLife) * Math.PI) * 0.58 * smoothOp;
          ctx.fillStyle = em.color;
          ctx.beginPath();
          ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
          ctx.fill();
        }

        const burstArc = Math.sin(morph * Math.PI);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Big solid 3D heart kept still facing forward (no rotation)
          const bpx = p.hx * pulse;
          const bpy = p.hy * pulse;
          const bpz = p.hz * pulse;
          const xBig = bigCX + bpx;
          const yBig = bigCY + bpy;
          const zBig = bpz;

          // Small hearts stay upright (no self-spin) and slowly revolve across the whole screen
          const mh = miniHearts[p.miniIdx];
          const center = getMiniCenter(mh, p.miniIdx, elapsed);
          const xMini = center.x + p.mx * mh.scale;
          const yMini = center.y + p.my * mh.scale;
          const zMini = mh.cz + p.mz * mh.scale;

          const wx = xBig + (xMini - xBig) * morph + p.bx * burstArc * 0.45;
          const wy = yBig + (yMini - yBig) * morph + p.by * burstArc * 0.45;
          const wz = zBig + (zMini - zBig) * morph + p.bz * burstArc * 0.4;

          const persp = Math.max(0.6, Math.min(1.45, 420 / (420 - wz)));
          const sx = width * 0.5 + (wx - width * 0.5) * persp;
          const sy = height * 0.5 + (wy - height * 0.5) * persp;

          // Softly mask out any transient particle passing directly over the yellow Happy New Year note band
          let textSafe = 1;
          const nx = Math.abs(sx - width * 0.5) / (width * 0.36);
          const ny = Math.abs(sy - height * 0.48) / (height * 0.13);
          if (nx < 1 && ny < 1) {
            textSafe = Math.max(0, Math.min(1, Math.max(nx, ny) - 0.55) / 0.45);
          }

          const depthFade = Math.max(0.36, Math.min(1, (wz + 110) / 220));
          const tw = 0.86 + 0.14 * Math.sin(elapsed * 3.0 + p.phase);
          const boostMini = 1 + morph * 0.25;
          const finalAlpha = Math.min(
            1,
            depthFade * tw * smoothOp * textSafe * (p.isSpec ? 0.98 : 0.88) * boostMini
          );
          if (finalAlpha < 0.03) continue;

          ctx.globalAlpha = finalAlpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.38, p.size * persp), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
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
      className="ny-rotating-heart"
      aria-hidden="true"
    />
  );
};
