import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  color: string;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
  hue: string;
}

interface GalaxyDot {
  angle: number;
  radius: number;
  size: number;
  alpha: number;
  color: string;
  sparkle: boolean;
}

interface Galaxy {
  cxFrac: number;
  cyFrac: number;
  tilt: number;
  squash: number;
  scale: number;
  rotSpeed: number;
  coreRgb: string;
  midRgb: string;
  armRgb: string;
  dots: GalaxyDot[];
}

const STAR_COLORS = ['#fffaf0', '#ffe6f0', '#f9dfa2', '#d6e9ff', '#ffffff'];
const DUST_COLORS = [
  '#f6d8e6',
  '#d2b2ef',
  '#fae3b4',
  '#a9c6f8',
  '#e7dcff',
  '#ffffff',
];

function buildGalaxy(
  cxFrac: number,
  cyFrac: number,
  tilt: number,
  squash: number,
  scale: number,
  rotSpeed: number,
  coreRgb: string,
  midRgb: string,
  armRgb: string,
  palette: string[]
): Galaxy {
  const dots: GalaxyDot[] = [];
  const arms = 4;
  const perArm = 105;

  // Dense core stardust cluster
  for (let i = 0; i < 65; i++) {
    const r = Math.pow(Math.random(), 2.1) * 0.24;
    const angle = Math.random() * Math.PI * 2;
    dots.push({
      angle,
      radius: r,
      size: 0.7 + Math.random() * 1.4,
      alpha: 0.4 + Math.random() * 0.55,
      color: '#fff8f2',
      sparkle: Math.random() < 0.16,
    });
  }

  // Flowing logarithmic spiral arms made of hundreds of fine particles
  for (let a = 0; a < arms; a++) {
    const baseAngle = (a / arms) * Math.PI * 2;
    for (let i = 0; i < perArm; i++) {
      const f = i / perArm;
      const scatter = (Math.random() - 0.5) * (0.18 + f * 0.72);
      const radialJitter = (Math.random() - 0.5) * 0.12 * (0.4 + f);
      const r = Math.max(0.04, Math.pow(f, 0.76) * 1.05 + radialJitter);
      const size = f < 0.3 ? 0.9 + Math.random() * 1.3 : 0.45 + Math.random() * 1.15;
      const alpha = (0.12 + (1 - f * 0.8) * 0.62) * (0.55 + Math.random() * 0.45);
      dots.push({
        angle: baseAngle + f * 3.25 + scatter,
        radius: r,
        size,
        alpha,
        color: palette[Math.floor(Math.random() * palette.length)],
        sparkle: Math.random() < 0.08,
      });
    }
  }

  return { cxFrac, cyFrac, tilt, squash, scale, rotSpeed, coreRgb, midRgb, armRgb, dots };
}

/**
 * Rich, silky-smooth particle cosmos:
 * - Two lush multi-arm spiral galaxies tucked in opposite corners
 * - Full-screen drifting stardust & diagonal Milky Way particle stream
 * - Twinkling stars with soft halos
 * - Occasional diagonal falling/shooting stars
 */
export const StarfieldBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars: Star[] = [];
    let dust: DustParticle[] = [];
    let shooters: ShootingStar[] = [];
    let nextShootAt = performance.now() + 900;

    // Two detailed spiral particle galaxies tucked gracefully in the corners
    const galaxies: Galaxy[] = [
      buildGalaxy(
        0.14,
        0.16,
        -0.44,
        0.52,
        1.08,
        0.024,
        '255, 226, 240',
        '212, 128, 198',
        '130, 82, 186',
        ['#fff0f7', '#f7b2d4', '#dfa4f2', '#c09cf5', '#e5e0ff']
      ),
      buildGalaxy(
        0.86,
        0.84,
        0.38,
        0.48,
        1.12,
        -0.02,
        '255, 242, 206',
        '236, 182, 114',
        '98, 136, 224',
        ['#fff8e6', '#f8d492', '#b8d0ff', '#dce8ff', '#e4c8f6']
      ),
    ];

    const seedSpace = () => {
      // Crisp twinkling background stars across entire viewport
      const starCount = Math.min(185, Math.max(85, Math.floor((width * height) / 6200)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() < 0.14 ? 1.45 + Math.random() * 0.95 : 0.45 + Math.random() * 0.9,
        baseAlpha: 0.24 + Math.random() * 0.7,
        speed: 0.65 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      }));

      // Full-space drifting stardust & diagonal Milky Way particle stream
      const dustCount = Math.min(280, Math.max(130, Math.floor((width * height) / 3800)));
      dust = Array.from({ length: dustCount }, (_, idx) => {
        const inBand = idx < dustCount * 0.62;
        let x: number;
        let y: number;
        if (inBand) {
          // Soft diagonal band connecting the top-left & bottom-right galaxies
          const t = Math.random();
          const spread = (Math.random() - 0.5) * 0.42;
          x = (t + spread * 0.55) * width;
          y = (t - spread * 0.55) * height;
        } else {
          x = Math.random() * width;
          y = Math.random() * height;
        }
        return {
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 6,
          r: inBand ? 0.55 + Math.random() * 1.15 : 0.4 + Math.random() * 0.85,
          alpha: inBand ? 0.16 + Math.random() * 0.42 : 0.1 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2,
          color: DUST_COLORS[Math.floor(Math.random() * DUST_COLORS.length)],
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedSpace();
    };
    resize();

    const spawnShooter = () => {
      const fromTop = Math.random() < 0.65;
      const startX = fromTop ? Math.random() * width * 0.85 : -40;
      const startY = fromTop ? -30 : Math.random() * height * 0.45;
      const angle = 0.52 + Math.random() * 0.28;
      const speed = 380 + Math.random() * 240;
      const tints = ['255, 244, 224', '255, 206, 224', '214, 236, 255'];
      shooters.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 90 + Math.random() * 95,
        life: 0,
        maxLife: 0.85 + Math.random() * 0.55,
        hue: tints[Math.floor(Math.random() * tints.length)],
      });
    };

    let rafId = 0;
    let lastNow = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle diagonal cosmic nebula haze connecting both corner galaxies
      const bandGrad = ctx.createLinearGradient(0, 0, width, height);
      bandGrad.addColorStop(0, 'rgba(182, 112, 184, 0.08)');
      bandGrad.addColorStop(0.5, 'rgba(108, 92, 168, 0.045)');
      bandGrad.addColorStop(1, 'rgba(218, 178, 120, 0.08)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Full-space drifting stardust particles
      for (const p of dust) {
        if (!reducedMotion) {
          p.x = (p.x + p.vx * dt + width) % width;
          p.y = (p.y + p.vy * dt + height) % height;
        }
        const pulse = reducedMotion ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.phase));
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Lush multi-arm particle spiral galaxies tucked in the corners
      const maxDim = Math.max(width, height);
      const galRadius = Math.min(265, Math.max(138, maxDim * 0.21));
      for (const g of galaxies) {
        const gx = width * g.cxFrac;
        const gy = height * g.cyFrac;
        const rMax = galRadius * g.scale;
        const rot = reducedMotion ? 0 : t * g.rotSpeed;

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(g.tilt);
        ctx.scale(1, g.squash);

        // Multi-layered soft nebula glow behind the particle arms
        const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, rMax * 1.25);
        halo.addColorStop(0, `rgba(${g.coreRgb}, 0.34)`);
        halo.addColorStop(0.18, `rgba(${g.midRgb}, 0.22)`);
        halo.addColorStop(0.45, `rgba(${g.armRgb}, 0.12)`);
        halo.addColorStop(0.78, `rgba(${g.armRgb}, 0.04)`);
        halo.addColorStop(1, `rgba(${g.armRgb}, 0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, rMax * 1.25, 0, Math.PI * 2);
        ctx.fill();

        // Swirling spiral arms made of hundreds of luminous particles
        for (const d of g.dots) {
          const ang = d.angle + rot;
          const dx = Math.cos(ang) * d.radius * rMax;
          const dy = Math.sin(ang) * d.radius * rMax;
          const twinkle = reducedMotion
            ? 0.9
            : 0.58 + 0.42 * Math.sin(t * (d.sparkle ? 2.6 : 1.1) + d.angle * 2.0);
          ctx.globalAlpha = d.alpha * twinkle;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(dx, dy, d.size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright warm galactic nucleus
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, rMax * 0.28);
        core.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
        core.addColorStop(0.32, `rgba(${g.coreRgb}, 0.38)`);
        core.addColorStop(0.7, `rgba(${g.midRgb}, 0.14)`);
        core.addColorStop(1, `rgba(${g.midRgb}, 0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, rMax * 0.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // 4. Crisp blinking / twinkling stars across the whole sky
      for (const s of stars) {
        const twinkle = reducedMotion
          ? 0.85
          : 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        const alpha = s.baseAlpha * twinkle;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.55 && alpha > 0.42) {
          ctx.globalAlpha = alpha * 0.28;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Occasional diagonal falling / shooting stars
      if (!reducedMotion) {
        if (now >= nextShootAt) {
          spawnShooter();
          nextShootAt = now + 1700 + Math.random() * 2300;
        }

        for (let i = shooters.length - 1; i >= 0; i--) {
          const sh = shooters[i];
          sh.life += dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;

          const p = sh.life / sh.maxLife;
          if (p >= 1 || sh.x > width + 180 || sh.y > height + 180) {
            shooters.splice(i, 1);
            continue;
          }

          const fade = Math.sin(p * Math.PI);
          const mag = Math.hypot(sh.vx, sh.vy) || 1;
          const tailX = sh.x - (sh.vx / mag) * sh.len;
          const tailY = sh.y - (sh.vy / mag) * sh.len;

          const grad = ctx.createLinearGradient(sh.x, sh.y, tailX, tailY);
          grad.addColorStop(0, `rgba(${sh.hue}, ${(fade * 0.94).toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(${sh.hue}, ${(fade * 0.44).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${sh.hue}, 0)`);

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.65;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${(fade * 0.96).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />;
};
