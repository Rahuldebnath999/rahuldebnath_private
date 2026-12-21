import { ONE_TILE, ZERO_TILE } from './wordAtlas';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LilyBasis {
  center: Vec3;
  right: Vec3;
  up: Vec3;
  fwd: Vec3;
  scale: number;
  bloomDelay: number;
  swayPhase: number;
}

export interface WordBuffers {
  vertexCount: number;
  pos: Float32Array;
  norm: Float32Array;
  color: Float32Array;
  corner: Float32Array;
  meta: Float32Array; // (tileIdx, size, order, kind)
  anim: Float32Array; // (flowerIdx, petalIdx, ringOrWing, phase)
}

export interface HighResBouquetBuffers {
  words: WordBuffers;
  lilies: LilyBasis[];
  butterflyPerch: Vec3;
  glyphCount: number;
}

function vnorm(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function vcross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function makeBasis(axis: Vec3, spin: number): { right: Vec3; up: Vec3; fwd: Vec3 } {
  const fwd = vnorm(axis);
  const worldUp: Vec3 = Math.abs(fwd.y) > 0.9 ? { x: 0, y: 0, z: 1 } : { x: 0, y: 1, z: 0 };
  const r0 = vnorm(vcross(worldUp, fwd));
  const u0 = vcross(fwd, r0);
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  return {
    fwd,
    right: { x: r0.x * c + u0.x * s, y: r0.y * c + u0.y * s, z: r0.z * c + u0.z * s },
    up: { x: -r0.x * s + u0.x * c, y: -r0.y * s + u0.y * c, z: -r0.z * s + u0.z * c },
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function lilyWidth(maxW: number, s: number): number {
  return maxW * Math.sin(Math.pow(s, 0.66) * Math.PI) * (1 - 0.16 * s);
}

function lilyZ(s: number, u: number): number {
  return (
    -0.052 * (1 - u * u) * Math.sin(s * Math.PI) +
    0.028 * Math.abs(u) * s -
    0.19 * Math.pow(Math.max(0, s - 0.54), 2)
  );
}

/**
 * ULTRA-DENSE, ZERO-SPACE PURE SMALL-DOT 3D BOUQUET (~68,000 micro-dots!)
 * Calibrated mathematically so neighboring dots kiss seamlessly with NO empty
 * black gaps inside ANY lily petal, stamen, anther, rose spiral, olive leaf,
 * pleated dusty-rose paper cone, flared bell skirt, waist bow, or butterfly wing!
 */
export function buildHighResBouquet(): HighResBouquetBuffers {
  const rng = createRng(20261227);
  let bc = 0;
  const nextDot = () => {
    bc++;
    return bc % 2 === 0 ? ZERO_TILE : ONE_TILE;
  };

  const wPts: {
    x: number; y: number; z: number;
    nx: number; ny: number; nz: number;
    r: number; g: number; b: number;
    tile: number; size: number; order: number; kind: number;
    fi: number; pi: number; rw: number; phase: number;
  }[] = [];

  const push = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    size: number, order: number, kind: number,
    fi = 0, pi = 0, rw = 0, phase = 0
  ) => {
    wPts.push({ x, y, z, nx, ny, nz, r, g, b, tile: nextDot(), size, order, kind, fi, pi, rw, phase });
  };

  // ── 1. PLEATED DUSTY-ROSE FLORIST PAPER WRAP (zero-gap dense dots!) ─────
  const coneRing = (th: number, s: number): Vec3 => {
    const backLift = 0.14 * (-Math.sin(th) * 0.5 + 0.5);
    const sideWings = 0.2 * Math.pow(Math.abs(Math.cos(th)), 2.1);
    const pleat =
      0.058 * Math.sin(th * 9 + 0.35) * smoothstep(0.06, 0.9, s) +
      0.024 * Math.cos(th * 16 - 0.7) * s;
    const rad = 0.20 + Math.pow(s, 0.86) * 0.86 + pleat;
    const yTop = 0.08 + backLift + sideWings + 0.036 * Math.sin(th * 5);
    const y = mix(-0.84, yTop, s);
    return { x: Math.cos(th) * rad, y, z: Math.sin(th) * rad * 0.82 };
  };

  const pDark = [118 / 255, 122 / 255, 134 / 255];
  const pMid = [198 / 255, 200 / 255, 208 / 255];
  const pLight = [238 / 255, 238 / 255, 244 / 255];
  const pRim = [255 / 255, 255 / 255, 255 / 255];

  const coneRows = 78;
  for (let ir = 0; ir < coneRows; ir++) {
    const s = ir / (coneRows - 1);
    const cols = Math.floor(78 + s * 158);
    const isRim = ir >= coneRows - 2;
    for (let ic = 0; ic < cols; ic++) {
      const th = (ic / cols) * Math.PI * 2 + (ir % 2) * (Math.PI / cols);
      const p = coneRing(th, s);
      const crease = 0.5 + 0.5 * Math.sin(th * 9 + 0.35);
      const fine = 0.04 * Math.sin(s * 60 + th * 20);
      const tone = clamp01(0.16 + 0.48 * s + 0.3 * crease + fine);
      const pd = 0.34 * Math.cos(th * 9 + 0.35);
      const n = vnorm({ x: Math.cos(th) - Math.sin(th) * pd, y: -0.22, z: Math.sin(th) + Math.cos(th) * pd });

      let r = mix(pDark[0], pLight[0], tone);
      let g = mix(pDark[1], pLight[1], tone);
      let b = mix(pDark[2], pLight[2], tone);
      if (s > 0.16 && s < 0.88) {
        r = mix(r, pMid[0], 0.22);
        g = mix(g, pMid[1], 0.22);
        b = mix(b, pMid[2], 0.22);
      }
      if (isRim) {
        r = pRim[0]; g = pRim[1]; b = pRim[2];
      }
      push(p.x, p.y, p.z, n.x, n.y, n.z, r, g, b, isRim ? 0.0155 : 0.022, clamp01(s * 0.5 + rng() * 0.12), 0);
    }
  }

  // Lower flared bell skirt (zero-gap dense dots!)
  const skirtRing = (th: number, s: number): Vec3 => {
    const pleat = 0.036 * Math.sin(th * 8 + 0.25) * s;
    const rad = 0.20 + Math.pow(s, 0.88) * 0.24 + pleat;
    return { x: Math.cos(th) * rad, y: mix(-0.84, -1.52, s), z: Math.sin(th) * rad * 0.8 };
  };
  const skRows = 44;
  for (let ir = 0; ir < skRows; ir++) {
    const s = ir / (skRows - 1);
    const cols = Math.floor(68 + s * 76);
    const isBottom = ir >= skRows - 2;
    for (let ic = 0; ic < cols; ic++) {
      const th = (ic / cols) * Math.PI * 2 + (ir % 2) * (Math.PI / cols);
      const p = skirtRing(th, s);
      const crease = 0.5 + 0.5 * Math.sin(th * 8 + 0.25);
      const tone = clamp01(0.14 + 0.58 * crease - 0.14 * s);
      const n = vnorm({ x: Math.cos(th), y: -0.05, z: Math.sin(th) });
      const r = isBottom ? pRim[0] : mix(pDark[0], pLight[0], tone);
      const g = isBottom ? pRim[1] : mix(pDark[1], pLight[1], tone);
      const b = isBottom ? pRim[2] : mix(pDark[2], pLight[2], tone);
      push(p.x, p.y, p.z, n.x, n.y, n.z, r, g, b, isBottom ? 0.015 : 0.021, clamp01(0.05 + s * 0.2), 0);
    }
  }

  // ── 2. SATIN ROSE-PINK WAIST RIBBON & DOUBLE-LOOPED BOW ────────
  for (let ir = 0; ir < 7; ir++) {
    const yy = -0.88 + ir * 0.014;
    const cols = 78;
    for (let ic = 0; ic < cols; ic++) {
      const th = (ic / cols) * Math.PI * 2;
      const rad = 0.224;
      const isEdge = ir === 0 || ir === 6;
      const sh = isEdge ? 1.0 : 0.72 + 0.14 * Math.sin(ir * 0.9);
      push(
        Math.cos(th) * rad, yy, Math.sin(th) * rad * 0.84,
        Math.cos(th), 0.1, Math.sin(th),
        mix(0.82, 1.0, sh), mix(0.28, 0.72, sh), mix(0.48, 0.84, sh),
        isEdge ? 0.014 : 0.0175, 0.34, 0
      );
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 110; i++) {
      const t = i / 109;
      const a = t * Math.PI * 2;
      const lx = side * (0.04 + 0.195 * (0.5 - 0.5 * Math.cos(a)));
      const ly = -0.835 + 0.1 * Math.sin(a) + 0.025 * Math.cos(a);
      const lz = 0.215 + 0.055 * Math.sin(a * 0.5);
      for (const dy of [-0.024, -0.016, -0.008, 0, 0.008, 0.016, 0.024]) {
        const isEdge = Math.abs(dy) > 0.02;
        const sh = isEdge ? 1.0 : 0.45 + 0.45 * Math.sin(a);
        push(lx, ly + dy, lz, 0, 0.2, 0.98, mix(0.80, 1.0, sh), mix(0.24, 0.68, sh), mix(0.44, 0.80, sh), isEdge ? 0.012 : 0.0155, 0.44 + t * 0.12, 0);
      }
    }
    for (let i = 0; i < 82; i++) {
      const t = i / 81;
      const tx = side * (0.045 + t * 0.16 + 0.03 * Math.sin(t * Math.PI * 1.4));
      const ty = -0.86 - t * 0.62;
      const tz = 0.215 + t * 0.15;
      for (const dx of [-0.018, -0.009, 0, 0.009, 0.018]) {
        const isEdge = Math.abs(dx) > 0.014;
        const sh = isEdge ? 0.98 : 0.72 - t * 0.16;
        push(tx + dx, ty, tz, 0, 0.1, 0.98, mix(0.76, 1.0, sh), mix(0.22, 0.64, sh), mix(0.42, 0.78, sh), isEdge ? 0.012 : 0.0155, 0.48 + t * 0.12, 0);
      }
    }
  }

  // ── 3. VEINED OLIVE-SAGE BOTANICAL LEAVES (zero-gap dots!) ──────────────
  const leaves = [
    { p: { x: -0.58, y: 0.18, z: 0.14 }, dir: { x: -0.78, y: 0.56, z: 0.24 }, len: 0.52 },
    { p: { x: 0.58, y: 0.18, z: 0.14 }, dir: { x: 0.78, y: 0.56, z: 0.24 }, len: 0.52 },
    { p: { x: -0.34, y: 0.48, z: 0.02 }, dir: { x: -0.54, y: 0.82, z: 0.18 }, len: 0.46 },
    { p: { x: 0.34, y: 0.48, z: 0.02 }, dir: { x: 0.54, y: 0.82, z: 0.18 }, len: 0.46 },
    { p: { x: -0.18, y: 0.14, z: 0.24 }, dir: { x: -0.25, y: 0.92, z: 0.26 }, len: 0.42 },
    { p: { x: 0.18, y: 0.14, z: 0.24 }, dir: { x: 0.25, y: 0.92, z: 0.26 }, len: 0.42 },
  ];
  leaves.forEach((lf, li) => {
    const b = makeBasis(lf.dir, li * 0.7);
    const ns = 34;
    for (let is = 0; is < ns; is++) {
      const s = 0.04 + (is / (ns - 1)) * 0.96;
      const hw = 0.098 * Math.sin(s * Math.PI);
      const nu = 11;
      for (let iu = 0; iu < nu; iu++) {
        const u = (iu / (nu - 1)) * 2 - 1;
        const isEdge = iu === 0 || iu === nu - 1;
        const isMid = iu === 5;
        const lx = u * hw;
        const ly = s * lf.len;
        const lz = -0.05 * s * s + 0.01 * Math.abs(u);
        const tone = isEdge ? 0.92 : isMid ? 0.8 : 0.22 + 0.5 * s;
        push(
          lf.p.x + b.right.x * lx + b.fwd.x * ly + b.up.x * lz,
          lf.p.y + b.right.y * lx + b.fwd.y * ly + b.up.y * lz,
          lf.p.z + b.right.z * lx + b.fwd.z * ly + b.up.z * lz,
          b.up.x, b.up.y, b.up.z,
          mix(0.14, 0.58, tone), mix(0.24, 0.78, tone), mix(0.12, 0.44, tone),
          isEdge ? 0.013 : 0.0185, 0.5 + s * 0.16, 0
        );
      }
    }
  });

  // ── 4. (Red blood lilies removed for a clean, pure stargazer lily bouquet) ─

  // ── 5. 11 LUSH 3D STARGAZER LILIES — cleanly nested INSIDE/ABOVE collar! ─
  const rawLilies = [
    // Front 6 hero stargazer lilies (draping forward & gracefully over the collar!)
    { center: { x: 0.0, y: 0.50, z: 0.64 }, axis: { x: 0.02, y: 0.22, z: 0.97 }, spin: 0.18, scale: 1.20, bloomDelay: 0.0, swayPhase: 0.0 },
    { center: { x: -0.56, y: 0.78, z: 0.40 }, axis: { x: -0.44, y: 0.36, z: 0.82 }, spin: -0.35, scale: 1.04, bloomDelay: 0.14, swayPhase: 1.2 },
    { center: { x: 0.56, y: 0.76, z: 0.40 }, axis: { x: 0.44, y: 0.36, z: 0.82 }, spin: 0.42, scale: 1.04, bloomDelay: 0.22, swayPhase: 2.3 },
    { center: { x: -0.54, y: 0.30, z: 0.54 }, axis: { x: -0.44, y: 0.12, z: 0.89 }, spin: 0.55, scale: 1.00, bloomDelay: 0.30, swayPhase: 3.4 },
    { center: { x: 0.54, y: 0.31, z: 0.54 }, axis: { x: 0.44, y: 0.12, z: 0.89 }, spin: -0.48, scale: 1.00, bloomDelay: 0.36, swayPhase: 4.5 },
    { center: { x: 0.0, y: 1.02, z: 0.22 }, axis: { x: 0.0, y: 0.62, z: 0.78 }, spin: -0.1, scale: 0.94, bloomDelay: 0.42, swayPhase: 5.2 },
    // Back 5 lush filler stargazer lilies tucked strictly behind front paper wall!
    { center: { x: -0.34, y: 0.66, z: 0.20 }, axis: { x: -0.26, y: 0.38, z: 0.89 }, spin: 0.46, scale: 0.94, bloomDelay: 0.18, swayPhase: 0.7 },
    { center: { x: 0.34, y: 0.64, z: 0.20 }, axis: { x: 0.26, y: 0.38, z: 0.89 }, spin: -0.32, scale: 0.94, bloomDelay: 0.26, swayPhase: 1.9 },
    { center: { x: -0.30, y: 0.36, z: 0.22 }, axis: { x: -0.22, y: 0.28, z: 0.93 }, spin: -0.54, scale: 0.86, bloomDelay: 0.32, swayPhase: 2.8 },
    { center: { x: 0.30, y: 0.36, z: 0.22 }, axis: { x: 0.22, y: 0.28, z: 0.93 }, spin: 0.38, scale: 0.86, bloomDelay: 0.38, swayPhase: 3.9 },
    { center: { x: 0.0, y: 0.86, z: 0.08 }, axis: { x: 0.0, y: 0.50, z: 0.86 }, spin: 0.28, scale: 0.90, bloomDelay: 0.44, swayPhase: 4.8 },
  ];

  const lilies: LilyBasis[] = rawLilies.map((rl) => ({ ...rl, ...makeBasis(rl.axis, rl.spin) }));
  while (lilies.length < 12) {
    lilies.push({
      center: { x: 0, y: 100, z: -100 },
      right: { x: 1, y: 0, z: 0 }, up: { x: 0, y: 1, z: 0 }, fwd: { x: 0, y: 0, z: 1 },
      scale: 0.01, bloomDelay: 9, swayPhase: 0,
    });
  }

  const cThroat: [number, number, number] = [0.80, 0.92, 0.50];
  const cDeep: [number, number, number] = [0.82, 0.10, 0.40];
  const cMid: [number, number, number] = [0.94, 0.40, 0.64];
  const cBlush: [number, number, number] = [0.98, 0.72, 0.84];
  const cPearl: [number, number, number] = [1.0, 0.96, 0.98];
  const cSpeck: [number, number, number] = [0.34, 0.03, 0.15];
  const cFil: [number, number, number] = [0.88, 0.94, 0.68];
  const cAnth: [number, number, number] = [0.96, 0.40, 0.12];
  const cAnthDk: [number, number, number] = [0.56, 0.18, 0.06];

  rawLilies.forEach((rl, fi) => {
    for (let pi = 0; pi < 6; pi++) {
      const ring = pi % 2;
      const petalLen = (ring === 0 ? 0.50 : 0.54) * rl.scale;
      const maxWidth = (ring === 0 ? 0.168 : 0.138) * rl.scale;
      const phase = rl.swayPhase + pi * 0.85;

      // Curated papillae spot centers for realistic stargazer lily freckles!
      const spotList: { s: number; u: number; rad: number }[] = [];
      for (let sp = 0; sp < 14; sp++) {
        spotList.push({ s: 0.18 + rng() * 0.46, u: (rng() - 0.5) * 0.9, rad: 0.032 + rng() * 0.022 });
      }

      // Ultra-dense seamless 42×23 grid — ZERO black gaps anywhere inside a petal!
      const ns = 42;
      for (let is = 0; is < ns; is++) {
        const s = 0.03 + (is / (ns - 1)) * 0.97;
        const ruffle = Math.sin(s * Math.PI * 5.5 + pi * 1.3) * 0.008 * Math.sin(s * Math.PI);
        const w = lilyWidth(maxWidth, s) + ruffle;
        const nu = s < 0.14 || s > 0.92 ? 11 : 23;
        for (let iu = 0; iu < nu; iu++) {
          const u = (iu / (nu - 1)) * 2 - 1;
          const au = Math.abs(u);
          const isRim = iu === 0 || iu === nu - 1 || is === ns - 1;
          const lx = u * w;
          const ly = s * petalLen;
          const lz = lilyZ(s, u);
          const nl = vnorm({ x: -u * 0.34, y: 0.32 * s, z: 0.92 });

          // Fine lengthwise botanical vein striations + throat AO shadow!
          const veinWave = 0.5 + 0.5 * Math.sin(u * 18.0);
          const centerGroove = 1 - smoothstep(0.0, 0.14, au);
          const ao = 0.68 + 0.32 * smoothstep(0.04, 0.3, s);
          const margin = smoothstep(0.54, 0.88, au) + smoothstep(0.84, 1.0, s) * 0.88;
          const throatBlend = (1 - smoothstep(0.04, 0.27, s)) * (0.68 + 0.32 * centerGroove);
          const heartBand = 1 - smoothstep(0.0, 0.62, au);

          let r = mix(cBlush[0], cMid[0], smoothstep(0.76, 0.36, au));
          let g = mix(cBlush[1], cMid[1], smoothstep(0.76, 0.36, au));
          let b = mix(cBlush[2], cMid[2], smoothstep(0.76, 0.36, au));

          r = mix(r, cDeep[0], heartBand * (0.62 + 0.22 * veinWave));
          g = mix(g, cDeep[1], heartBand * (0.62 + 0.22 * veinWave));
          b = mix(b, cDeep[2], heartBand * (0.62 + 0.22 * veinWave));

          if (s > 0.24 && s < 0.84) {
            r = mix(r, cPearl[0], centerGroove * 0.22);
            g = mix(g, cPearl[1], centerGroove * 0.22);
            b = mix(b, cPearl[2], centerGroove * 0.22);
          }
          r = mix(r, cPearl[0], clamp01(margin));
          g = mix(g, cPearl[1], clamp01(margin));
          b = mix(b, cPearl[2], clamp01(margin));
          r = mix(r, cThroat[0], throatBlend * 0.94);
          g = mix(g, cThroat[1], throatBlend * 0.94);
          b = mix(b, cThroat[2], throatBlend * 0.94);

          r *= ao; g *= ao; b *= ao;

          if (!isRim) {
            for (let sp = 0; sp < spotList.length; sp++) {
              const st = spotList[sp];
              const d = Math.hypot((s - st.s) * 1.15, (u - st.u) * 0.55);
              if (d < st.rad) {
                const sf = 1 - d / st.rad;
                r = mix(r, cSpeck[0], sf * 0.94);
                g = mix(g, cSpeck[1], sf * 0.94);
                b = mix(b, cSpeck[2], sf * 0.94);
                break;
              }
            }
          } else {
            r = 1.0; g = 0.97; b = 0.99;
          }

          push(lx, ly, isRim ? lz + 0.005 : lz, nl.x, nl.y, nl.z, r, g, b, isRim ? 0.014 : 0.0185, 0.58 + s * 0.22, 1, fi, pi, ring, phase);
        }
      }
    }

    // 6 tall, proud curving stamen sticks + 1 central pistil rising clearly ABOVE every petal!
    for (let si = 0; si < 6; si++) {
      const ang = (si / 6) * Math.PI * 2 + 0.3;
      const stLen = 0.42 * rl.scale;
      for (let j = 1; j <= 28; j++) {
        const t = j / 28;
        push(
          Math.cos(ang) * (0.022 + t * 0.145) * rl.scale,
          Math.sin(ang) * (0.022 + t * 0.145) * rl.scale,
          t * stLen + 0.055 * Math.sin(t * Math.PI),
          0, 0.3, 0.95,
          mix(0.76, cFil[0], t), mix(0.88, cFil[1], t), mix(0.46, cFil[2], t),
          0.019, 0.72 + t * 0.1, 2, fi, si, 0, rl.swayPhase + si * 0.7
        );
      }
      // Bold, unmistakable double-lobed rust-orange/terracotta anther!
      const ax = Math.cos(ang) * 0.168 * rl.scale;
      const ay = Math.sin(ang) * 0.168 * rl.scale;
      const az = stLen + 0.02;
      for (let k = -5; k <= 5; k++) {
        const sh = Math.abs(k) <= 2 ? 1.0 : 0.65;
        push(
          ax + Math.cos(ang + 1.15) * k * 0.0085 * rl.scale,
          ay + Math.sin(ang + 1.15) * k * 0.0085 * rl.scale,
          az + (Math.abs(k) === 5 ? -0.008 : 0.005),
          0, 0.3, 0.95, mix(cAnthDk[0], 1.0, sh), mix(cAnthDk[1], 0.46, sh), mix(cAnthDk[2], 0.14, sh),
          0.025, 0.84, 2, fi, si, 0, rl.swayPhase + si * 0.7
        );
      }
    }

    // Proud central pistil stick with pale lime-cream stigma tip!
    const pistilLen = 0.48 * rl.scale;
    for (let j = 1; j <= 24; j++) {
      const t = j / 24;
      push(
        0.01 * Math.sin(t * Math.PI) * rl.scale,
        0.01 * Math.cos(t * Math.PI * 0.5) * rl.scale,
        t * pistilLen,
        0, 0.25, 0.96,
        mix(0.68, 0.92, t), mix(0.84, 0.96, t), mix(0.42, 0.68, t),
        t > 0.9 ? 0.028 : 0.021, 0.75 + t * 0.1, 2, fi, 6, 0, rl.swayPhase
      );
    }
  });

  // ── 6. FULLY DETAILED ELECTRIC BLUE MORPHO BUTTERFLY (lands on petals & flies!) ──
  // Matches exact wing equations in bouquetSurface.ts so dots & solid wings lock together.
  const butterflyPerch: Vec3 = { x: 0.24, y: 0.72, z: 0.76 };
  const bfForewing = (side: number, u: number, v: number): Vec3 => {
    const span = 0.355 * (0.48 + 0.52 * Math.sin(Math.pow(v, 0.62) * Math.PI * 0.78));
    const apexSweep = 0.105 * Math.pow(v, 1.7) * Math.pow(u, 1.15);
    const termenScallop = 0.008 * Math.sin(v * Math.PI * 6.0) * u * (1 - v * 0.5);
    const x = side * (0.012 + u * (span + apexSweep) + termenScallop);
    const y = -0.025 + v * (0.125 + 0.17 * u) + 0.055 * Math.sin(v * Math.PI) * u;
    const z = 0.028 * Math.sin(u * Math.PI) - 0.01 * (1 - v) * u;
    return { x, y, z };
  };
  const bfHindwing = (side: number, u: number, v: number): Vec3 => {
    const fanEnv = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94);
    const span = 0.255 * (0.34 + 0.66 * fanEnv);
    const scallop = 0.015 * Math.sin(v * Math.PI * 6.0) * Math.pow(u, 1.2);
    const x = side * (0.012 + u * span + scallop);
    const y = -0.015 - (1 - v) * (0.13 + 0.145 * u) + 0.028 * Math.sin(v * Math.PI) * u;
    const z = 0.018 * Math.sin(u * Math.PI) - 0.008;
    return { x, y, z };
  };

  // Segmented velvety thorax, tapered abdomen & head (wingSide = 0 stays steady)
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const by = mix(-0.155, 0.105, t);
    const isHead = t > 0.86;
    const isThorax = t > 0.54 && t <= 0.86;
    const bodySz = isHead ? 0.016 : isThorax ? 0.022 : mix(0.009, 0.018, Math.sin(t * Math.PI * 1.1));
    const ring = i % 2 === 0 && !isHead;
    const r = ring ? 0.22 : isThorax ? 0.06 : 0.04;
    const g = ring ? 0.36 : isThorax ? 0.12 : 0.07;
    const b = ring ? 0.58 : isThorax ? 0.26 : 0.16;
    push(0, by, isThorax ? 0.022 : 0.016, 0, 0.24, 0.97, r, g, b, bodySz, 0.85, 3, 0, 0, 0, 0);
  }
  // Tiny glossy compound eyes with cyan glint + delicate trailing legs
  for (const side of [-1, 1]) {
    push(side * 0.014, 0.098, 0.022, side * 0.3, 0.3, 0.9, 0.05, 0.08, 0.14, 0.011, 0.85, 3, 0, 0, 0, 0);
    push(side * 0.016, 0.101, 0.025, side * 0.3, 0.3, 0.9, 0.68, 0.94, 1.0, 0.0055, 0.85, 3, 0, 0, 0, 0);
    // Gracefully arched clubbed antennae — clearly visible against the dark sky
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      const ax = side * (0.006 + Math.pow(t, 1.12) * 0.082);
      const ay = 0.104 + t * 0.128 + Math.sin(t * Math.PI) * 0.014;
      const az = 0.022 + t * 0.014;
      const isClub = i >= 14;
      push(
        ax, ay, az,
        0, 0.25, 0.96,
        isClub ? 0.22 : 0.44, isClub ? 0.58 : 0.78, isClub ? 0.96 : 1.0,
        isClub ? 0.0125 : 0.0076, 0.85, 3, 0, 0, side * 0.08, 0
      );
    }
    // Delicate slender perched legs tucked under thorax
    for (let i = 1; i <= 6; i++) {
      const t = i / 6;
      push(side * (0.012 + t * 0.028), 0.02 - t * 0.045, 0.006 - t * 0.008, 0, 0, 1, 0.08, 0.1, 0.16, 0.0045, 0.85, 3, 0, 0, 0, 0);
    }
  }

  // Crisp wing detail dots: radiating veins, scalloped outer fringe, double pearl-white spots & shimmer!
  for (const side of [-1, 1]) {
    // 1. Radiating forewing vein strands (7 primary veins)
    for (let vi = 0; vi < 7; vi++) {
      const vBase = 0.08 + (vi / 6) * 0.82;
      for (let s = 1; s <= 18; s++) {
        const u = s / 18;
        const v = clamp01(vBase + (u - 0.5) * 0.03 * (vi - 3));
        const p = bfForewing(side, u, v);
        push(p.x, p.y, p.z + 0.004, side * 0.16, 0.22, 0.96, 0.02, 0.04, 0.11, 0.0068, 0.85, 3, 0, 0, side, 0);
      }
    }
    // 2. Radiating hindwing vein strands (6 primary veins)
    for (let vi = 0; vi < 6; vi++) {
      const vBase = 0.10 + (vi / 5) * 0.80;
      for (let s = 1; s <= 14; s++) {
        const u = s / 14;
        const p = bfHindwing(side, u, vBase);
        push(p.x, p.y, p.z + 0.004, side * 0.14, 0.18, 0.97, 0.02, 0.04, 0.11, 0.0066, 0.85, 3, 0, 0, side, 0);
      }
    }
    // 3. Double row of luminous pearl-white / ice-cyan submarginal spots (forewing & hindwing)
    for (let si = 0; si < 9; si++) {
      const v = 0.09 + (si / 8) * 0.80;
      const uA = mix(0.84, 0.76, v);
      const uB = mix(0.92, 0.86, v);
      const pA = bfForewing(side, uA, v);
      const pB = bfForewing(side, uB, clamp01(v + 0.045));
      push(pA.x, pA.y, pA.z + 0.006, side * 0.16, 0.22, 0.96, 0.94, 0.98, 1.0, 0.0115, 0.85, 3, 0, 0, side, 0);
      push(pB.x, pB.y, pB.z + 0.006, side * 0.16, 0.22, 0.96, 0.78, 0.94, 1.0, 0.0085, 0.85, 3, 0, 0, side, 0);
    }
    for (let si = 0; si < 7; si++) {
      const v = 0.11 + (si / 6) * 0.78;
      const pA = bfHindwing(side, 0.86, v);
      const pB = bfHindwing(side, 0.94, clamp01(v + 0.05));
      push(pA.x, pA.y, pA.z + 0.006, side * 0.14, 0.18, 0.97, 0.94, 0.98, 1.0, 0.011, 0.85, 3, 0, 0, side, 0);
      push(pB.x, pB.y, pB.z + 0.006, side * 0.14, 0.18, 0.97, 0.76, 0.93, 1.0, 0.0082, 0.85, 3, 0, 0, side, 0);
    }
    // 4. Crisp scalloped outer border fringe flecks & dark velvet outline
    for (let i = 0; i <= 26; i++) {
      const v = i / 26;
      const pf = bfForewing(side, 1.0, v);
      const isFleck = i % 3 === 1;
      push(pf.x, pf.y, pf.z + 0.005, side * 0.16, 0.22, 0.96, isFleck ? 0.90 : 0.02, isFleck ? 0.96 : 0.03, isFleck ? 1.0 : 0.08, isFleck ? 0.0072 : 0.0085, 0.85, 3, 0, 0, side, 0);
    }
    for (let i = 0; i <= 22; i++) {
      const v = i / 22;
      const ph = bfHindwing(side, 1.0, v);
      const isFleck = i % 3 === 1;
      push(ph.x, ph.y, ph.z + 0.005, side * 0.14, 0.18, 0.97, isFleck ? 0.90 : 0.02, isFleck ? 0.96 : 0.03, isFleck ? 1.0 : 0.08, isFleck ? 0.007 : 0.0082, 0.85, 3, 0, 0, side, 0);
    }
    // 5. Delicate iridescent morpho shimmer dust across the electric-blue wing face
    const bfHash = (x: number) => {
      const s = Math.sin(x * 12.9898) * 43758.5453;
      return s - Math.floor(s);
    };
    for (let ir = 0; ir < 12; ir++) {
      const u = 0.12 + (ir / 12) * 0.62;
      for (let iv = 0; iv < 10; iv++) {
        const v = 0.10 + (iv / 9) * 0.78;
        const pf = bfForewing(side, u, v);
        const h = bfHash(ir * 19.3 + iv * 7.1 + side * 3.7);
        if (h > 0.38) {
          push(pf.x, pf.y, pf.z + 0.005, side * 0.16, 0.22, 0.96, 0.32, 0.86, 1.0, 0.0068 + h * 0.0045, 0.85, 3, 0, 0, side, 0);
        }
        if (ir < 10) {
          const ph = bfHindwing(side, u, v);
          if (h < 0.62) {
            push(ph.x, ph.y, ph.z + 0.005, side * 0.14, 0.18, 0.97, 0.28, 0.80, 1.0, 0.0065 + (1 - h) * 0.004, 0.85, 3, 0, 0, side, 0);
          }
        }
      }
    }
  }

  // Pack cleanly into flat Float32Arrays
  const wcCount = wPts.length;
  const vCount = wcCount * 6;
  const pos = new Float32Array(vCount * 3);
  const norm = new Float32Array(vCount * 3);
  const color = new Float32Array(vCount * 3);
  const corner = new Float32Array(vCount * 2);
  const meta = new Float32Array(vCount * 4);
  const anim = new Float32Array(vCount * 4);
  const qc = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];

  for (let i = 0; i < wcCount; i++) {
    const p = wPts[i];
    for (let k = 0; k < 6; k++) {
      const vi = i * 6 + k;
      pos[vi * 3] = p.x; pos[vi * 3 + 1] = p.y; pos[vi * 3 + 2] = p.z;
      norm[vi * 3] = p.nx; norm[vi * 3 + 1] = p.ny; norm[vi * 3 + 2] = p.nz;
      color[vi * 3] = p.r; color[vi * 3 + 1] = p.g; color[vi * 3 + 2] = p.b;
      corner[vi * 2] = qc[k][0]; corner[vi * 2 + 1] = qc[k][1];
      meta[vi * 4] = p.tile; meta[vi * 4 + 1] = p.size; meta[vi * 4 + 2] = p.order; meta[vi * 4 + 3] = p.kind;
      anim[vi * 4] = p.fi; anim[vi * 4 + 1] = p.pi; anim[vi * 4 + 2] = p.rw; anim[vi * 4 + 3] = p.phase;
    }
  }

  return {
    words: { vertexCount: vCount, pos, norm, color, corner, meta, anim },
    lilies,
    butterflyPerch,
    glyphCount: wcCount,
  };
}
