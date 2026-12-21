import type { LilyBasis, Vec3 } from './bouquet3dHighRes';

export interface BouquetSurfaceBuffers {
  vertexCount: number;
  pos: Float32Array;
  norm: Float32Array;
  color: Float32Array;
  meta: Float32Array; // (order, kind, alpha, 0)
  anim: Float32Array; // (flowerIdx, petalIdx, ring, phase)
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
 * Generates the exact matching solid velvety 3D backing surface under the
 * fine grainy micro-dots so zero empty gaps exist anywhere inside any lily
 * petal, blood lily core, olive leaf, pleated cone wrap, skirt, or ribbon!
 */
export function buildBouquetSurface(lilies: LilyBasis[]): BouquetSurfaceBuffers {
  const sPos: number[] = [];
  const sNorm: number[] = [];
  const sCol: number[] = [];
  const sMeta: number[] = [];
  const sAnim: number[] = [];

  const addTri = (
    a: Vec3, b: Vec3, c: Vec3,
    n: Vec3,
    ca: [number, number, number], cb: [number, number, number], cc: [number, number, number],
    order: number, kind: number, alpha: number,
    fi = 0, pi = 0, rw = 0, phase = 0
  ) => {
    sPos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    sNorm.push(n.x, n.y, n.z, n.x, n.y, n.z, n.x, n.y, n.z);
    sCol.push(ca[0], ca[1], ca[2], cb[0], cb[1], cb[2], cc[0], cc[1], cc[2]);
    sMeta.push(order, kind, alpha, 0, order, kind, alpha, 0, order, kind, alpha, 0);
    sAnim.push(fi, pi, rw, phase, fi, pi, rw, phase, fi, pi, rw, phase);
  };

  // ── 1. Pleated dusty-rose paper cone wrap ──
  const coneRing = (th: number, s: number): Vec3 => {
    const backLift = 0.14 * (-Math.sin(th) * 0.5 + 0.5);
    const sideWings = 0.2 * Math.pow(Math.abs(Math.cos(th)), 2.1);
    const pleat =
      0.058 * Math.sin(th * 9 + 0.35) * smoothstep(0.06, 0.9, s) +
      0.024 * Math.cos(th * 16 - 0.7) * s;
    const rad = 0.20 + Math.pow(s, 0.86) * 0.86 + pleat;
    const yTop = 0.08 + backLift + sideWings + 0.036 * Math.sin(th * 5);
    return { x: Math.cos(th) * rad, y: mix(-0.84, yTop, s), z: Math.sin(th) * rad * 0.82 };
  };

  const cSegs = 64;
  for (let i = 0; i < cSegs; i++) {
    const th0 = (i / cSegs) * Math.PI * 2;
    const th1 = ((i + 1) / cSegs) * Math.PI * 2;
    const b0 = coneRing(th0, 0);
    const b1 = coneRing(th1, 0);
    const t0 = coneRing(th0, 1);
    const t1 = coneRing(th1, 1);
    const cr = 0.5 + 0.5 * Math.sin(th0 * 9 + 0.35);
    const n = vnorm({ x: Math.cos(th0), y: -0.2, z: Math.sin(th0) });
    const dk: [number, number, number] = [0.34 + 0.14 * cr, 0.35 + 0.14 * cr, 0.39 + 0.14 * cr];
    const lt: [number, number, number] = [0.74 + 0.16 * cr, 0.74 + 0.16 * cr, 0.78 + 0.16 * cr];
    addTri(b0, b1, t1, n, dk, dk, lt, 0.2, 0, 0.92);
    addTri(b0, t1, t0, n, dk, lt, lt, 0.2, 0, 0.92);
  }

  // ── 2. Flared bell skirt ──
  const skirtRing = (th: number, s: number): Vec3 => {
    const pleat = 0.036 * Math.sin(th * 8 + 0.25) * s;
    const rad = 0.20 + Math.pow(s, 0.88) * 0.24 + pleat;
    return { x: Math.cos(th) * rad, y: mix(-0.84, -1.52, s), z: Math.sin(th) * rad * 0.8 };
  };
  for (let i = 0; i < 48; i++) {
    const th0 = (i / 48) * Math.PI * 2;
    const th1 = ((i + 1) / 48) * Math.PI * 2;
    const t0 = skirtRing(th0, 0);
    const t1 = skirtRing(th1, 0);
    const b0 = skirtRing(th0, 1);
    const b1 = skirtRing(th1, 1);
    const cr = 0.5 + 0.5 * Math.sin(th0 * 8 + 0.25);
    const n = vnorm({ x: Math.cos(th0), y: -0.05, z: Math.sin(th0) });
    const tc: [number, number, number] = [0.62 + 0.16 * cr, 0.62 + 0.16 * cr, 0.67 + 0.16 * cr];
    const bc: [number, number, number] = [0.34 + 0.12 * cr, 0.35 + 0.12 * cr, 0.39 + 0.12 * cr];
    addTri(t0, t1, b1, n, tc, tc, bc, 0.14, 0, 0.92);
    addTri(t0, b1, b0, n, tc, bc, bc, 0.14, 0, 0.92);
  }

  // ── 3. Olive-sage leaves ──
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
    const toW = (lx: number, ly: number, lz: number): Vec3 => ({
      x: lf.p.x + b.right.x * lx + b.fwd.x * ly + b.up.x * lz,
      y: lf.p.y + b.right.y * lx + b.fwd.y * ly + b.up.y * lz,
      z: lf.p.z + b.right.z * lx + b.fwd.z * ly + b.up.z * lz,
    });
    for (let i = 0; i < 12; i++) {
      const s0 = i / 12;
      const s1 = (i + 1) / 12;
      const w0 = 0.098 * Math.sin(s0 * Math.PI);
      const w1 = 0.098 * Math.sin(s1 * Math.PI);
      const z0 = -0.05 * s0 * s0;
      const z1 = -0.05 * s1 * s1;
      const l0 = toW(-w0, s0 * lf.len, z0);
      const r0 = toW(w0, s0 * lf.len, z0);
      const l1 = toW(-w1, s1 * lf.len, z1);
      const r1 = toW(w1, s1 * lf.len, z1);
      const c0: [number, number, number] = [0.12 + 0.14 * s0, 0.24 + 0.24 * s0, 0.1 + 0.12 * s0];
      const c1: [number, number, number] = [0.14 + 0.18 * s1, 0.28 + 0.28 * s1, 0.12 + 0.14 * s1];
      addTri(l0, r0, r1, b.up, c0, c0, c1, 0.48 + s0 * 0.16, 0, 0.9);
      addTri(l0, r1, l1, b.up, c0, c1, c1, 0.48 + s0 * 0.16, 0, 0.9);
    }
  });

  // ── 4. (Red blood lily cores removed for a clean, pure stargazer bouquet) ─

  // ── 5. 6 Velvety Shaded 3D Stargazer Lily Petals (zero-gap!) ──
  const cThroat: [number, number, number] = [0.76, 0.88, 0.44];
  const cDeep: [number, number, number] = [0.74, 0.08, 0.36];
  const cMid: [number, number, number] = [0.90, 0.36, 0.60];
  const cBlush: [number, number, number] = [0.96, 0.68, 0.80];
  const cPearl: [number, number, number] = [0.99, 0.94, 0.97];

  const petalColor = (s: number, u: number): [number, number, number] => {
    const au = Math.abs(u);
    const margin = smoothstep(0.56, 0.9, au) + smoothstep(0.84, 1.0, s) * 0.86;
    const throat = 1 - smoothstep(0.05, 0.27, s);
    const heart = 1 - smoothstep(0.0, 0.62, au);
    const ao = 0.68 + 0.32 * smoothstep(0.04, 0.3, s);
    let r = mix(cBlush[0], cMid[0], smoothstep(0.76, 0.36, au));
    let g = mix(cBlush[1], cMid[1], smoothstep(0.76, 0.36, au));
    let b = mix(cBlush[2], cMid[2], smoothstep(0.76, 0.36, au));
    r = mix(r, cDeep[0], heart * 0.72);
    g = mix(g, cDeep[1], heart * 0.72);
    b = mix(b, cDeep[2], heart * 0.72);
    r = mix(r, cPearl[0], clamp01(margin));
    g = mix(g, cPearl[1], clamp01(margin));
    b = mix(b, cPearl[2], clamp01(margin));
    r = mix(r, cThroat[0], throat * 0.92);
    g = mix(g, cThroat[1], throat * 0.92);
    b = mix(b, cThroat[2], throat * 0.92);
    return [r * ao, g * ao, b * ao];
  };

  lilies.forEach((lily, fi) => {
    if (lily.scale < 0.1) return;
    for (let pi = 0; pi < 6; pi++) {
      const ring = pi % 2;
      const petalLen = (ring === 0 ? 0.50 : 0.54) * lily.scale;
      const maxWidth = (ring === 0 ? 0.168 : 0.138) * lily.scale;
      const phase = lily.swayPhase + pi * 0.85;
      const ns = 18;
      const nu = 8;

      for (let is = 0; is < ns; is++) {
        const s0 = 0.03 + (is / ns) * 0.97;
        const s1 = 0.03 + ((is + 1) / ns) * 0.97;
        const w0 = lilyWidth(maxWidth, s0) + Math.sin(s0 * Math.PI * 5.5 + pi * 1.3) * 0.008 * Math.sin(s0 * Math.PI);
        const w1 = lilyWidth(maxWidth, s1) + Math.sin(s1 * Math.PI * 5.5 + pi * 1.3) * 0.008 * Math.sin(s1 * Math.PI);
        for (let iu = 0; iu < nu; iu++) {
          const u0 = (iu / nu) * 2 - 1;
          const u1 = ((iu + 1) / nu) * 2 - 1;
          const a = { x: u0 * w0, y: s0 * petalLen, z: lilyZ(s0, u0) - 0.003 };
          const b = { x: u1 * w0, y: s0 * petalLen, z: lilyZ(s0, u1) - 0.003 };
          const c = { x: u1 * w1, y: s1 * petalLen, z: lilyZ(s1, u1) - 0.003 };
          const d = { x: u0 * w1, y: s1 * petalLen, z: lilyZ(s1, u0) - 0.003 };
          const n = vnorm({ x: -(u0 + u1) * 0.18, y: 0.3 * s0, z: 0.92 });
          const ca = petalColor(s0, u0);
          const cb = petalColor(s0, u1);
          const cc = petalColor(s1, u1);
          const cd = petalColor(s1, u0);
          addTri(a, b, c, n, ca, cb, cc, 0.56 + s0 * 0.22, 1, 0.92, fi, pi, ring, phase);
          addTri(a, c, d, n, ca, cc, cd, 0.56 + s0 * 0.22, 1, 0.92, fi, pi, ring, phase);
        }
      }
    }
  });

  // ── 6. Fully Detailed Solid 3D Blue Morpho Butterfly (kind = 3) ──
  // Exact shared wing equations with bouquet3dHighRes.ts so surface & dots lock seamlessly.
  const bfColor = (
    u: number,
    v: number,
    isHind: boolean
  ): [number, number, number] => {
    const borderStart = isHind ? 0.80 : mix(0.76, 0.62, clamp01((v - 0.15) / 0.85));
    const costalEdge = !isHind && v > 0.90;
    const isApexTip = !isHind && u > 0.68 && v > 0.58;
    const edgeMask = clamp01((u - borderStart) / 0.085);
    const borderMask = Math.max(edgeMask, costalEdge ? smoothstep(0.90, 0.96, v) : 0, isApexTip ? smoothstep(0.68, 0.78, u) : 0);

    // Radiating Morpho venation
    const veinPhase = isHind
      ? (v * 5.2 + u * 0.4)
      : (v * 6.4 - (1 - u) * 0.6);
    const veinDist = Math.abs(Math.sin(veinPhase * Math.PI));
    const vein = (1 - smoothstep(0.0, 0.095, veinDist)) * smoothstep(0.06, 0.22, u) * 0.72;
    // Discal cell dark bar near base of forewing
    const discalBar = !isHind && Math.abs(u - 0.34) < 0.032 && v > 0.08 && v < 0.62 ? 0.58 : 0;

    // Iridescent sapphire -> electric morpho-blue -> luminous cyan-azure gradient
    const baseHue = smoothstep(0.0, 0.35, u);
    const lumPeak = Math.sin(clamp01(u / borderStart) * Math.PI);
    let r = mix(0.02, 0.07, baseHue) + lumPeak * 0.08;
    let g = mix(0.16, 0.68, baseHue) + lumPeak * 0.22;
    let b = mix(0.58, 1.0, baseHue) + lumPeak * 0.06;

    // Subtle dark shading near thorax attachment
    const baseAO = 0.62 + 0.38 * smoothstep(0.0, 0.26, u);
    r *= baseAO; g *= baseAO; b *= baseAO;

    // Darken veins & discal cell
    const darkVein = Math.max(vein, discalBar);
    r = mix(r, 0.02, darkVein);
    g = mix(g, 0.05, darkVein);
    b = mix(b, 0.14, darkVein);

    // Velvet midnight-black outer border
    r = mix(r, 0.025, borderMask);
    g = mix(g, 0.035, borderMask);
    b = mix(b, 0.075, borderMask);

    // Soft ice-cyan double row of submarginal spots baked into surface border
    const spotRowA = isHind ? 0.87 : mix(0.84, 0.76, clamp01(v));
    const spotRowB = isHind ? 0.94 : mix(0.92, 0.86, clamp01(v));
    const spotSpacing = isHind ? 5.0 : 6.0;
    const spotPhase = Math.abs(Math.sin((v + 0.04) * Math.PI * spotSpacing));
    const inSpotA = Math.abs(u - spotRowA) < 0.024 && spotPhase > 0.78 && v > 0.04 && v < 0.92;
    const inSpotB = Math.abs(u - spotRowB) < 0.018 && spotPhase < 0.24 && v > 0.06 && v < 0.90;
    if (inSpotA || inSpotB) {
      r = mix(r, 0.92, 0.9);
      g = mix(g, 0.97, 0.9);
      b = mix(b, 1.0, 0.9);
    }

    return [clamp01(r), clamp01(g), clamp01(b)];
  };

  const bfForewing = (side: number, u: number, v: number): Vec3 => {
    // v: 0 (inner/bottom notch) -> 1 (leading costal edge)
    const span = 0.355 * (0.48 + 0.52 * Math.sin(Math.pow(v, 0.62) * Math.PI * 0.78));
    const apexSweep = 0.105 * Math.pow(v, 1.7) * Math.pow(u, 1.15);
    const termenScallop = 0.008 * Math.sin(v * Math.PI * 6.0) * u * (1 - v * 0.5);
    const x = side * (0.012 + u * (span + apexSweep) + termenScallop);
    const y = -0.025 + v * (0.125 + 0.17 * u) + 0.055 * Math.sin(v * Math.PI) * u;
    const z = 0.028 * Math.sin(u * Math.PI) - 0.01 * (1 - v) * u;
    return { x, y, z };
  };

  const bfHindwing = (side: number, u: number, v: number): Vec3 => {
    // v: 0 (bottom tail near abdomen) -> 1 (upper edge meeting forewing notch)
    const fanEnv = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94);
    const span = 0.255 * (0.34 + 0.66 * fanEnv);
    const scallop = 0.015 * Math.sin(v * Math.PI * 6.0) * Math.pow(u, 1.2);
    const x = side * (0.012 + u * span + scallop);
    const y = -0.015 - (1 - v) * (0.13 + 0.145 * u) + 0.028 * Math.sin(v * Math.PI) * u;
    const z = 0.018 * Math.sin(u * Math.PI) - 0.008;
    return { x, y, z };
  };

  for (const side of [-1, 1]) {
    // Upper Forewing solid mesh
    const nu = 16;
    const nv = 16;
    for (let iu = 0; iu < nu; iu++) {
      const u0 = iu / nu;
      const u1 = (iu + 1) / nu;
      for (let iv = 0; iv < nv; iv++) {
        const v0 = iv / nv;
        const v1 = (iv + 1) / nv;
        const a = bfForewing(side, u0, v0);
        const b = bfForewing(side, u1, v0);
        const c = bfForewing(side, u1, v1);
        const d = bfForewing(side, u0, v1);
        const n = vnorm({ x: side * 0.16, y: 0.22, z: 0.96 });
        const ca = bfColor(u0, v0, false);
        const cb = bfColor(u1, v0, false);
        const cc = bfColor(u1, v1, false);
        const cd = bfColor(u0, v1, false);
        addTri(a, b, c, n, ca, cb, cc, 0.85, 3, 0.98, 0, 0, side, 0);
        addTri(a, c, d, n, ca, cc, cd, 0.85, 3, 0.98, 0, 0, side, 0);
      }
    }
    // Lower Hindwing solid mesh
    const hnu = 14;
    const hnv = 16;
    for (let iu = 0; iu < hnu; iu++) {
      const u0 = iu / hnu;
      const u1 = (iu + 1) / hnu;
      for (let iv = 0; iv < hnv; iv++) {
        const v0 = iv / hnv;
        const v1 = (iv + 1) / hnv;
        const a = bfHindwing(side, u0, v0);
        const b = bfHindwing(side, u1, v0);
        const c = bfHindwing(side, u1, v1);
        const d = bfHindwing(side, u0, v1);
        const n = vnorm({ x: side * 0.14, y: 0.18, z: 0.97 });
        const ca = bfColor(u0, v0, true);
        const cb = bfColor(u1, v0, true);
        const cc = bfColor(u1, v1, true);
        const cd = bfColor(u0, v1, true);
        addTri(a, b, c, n, ca, cb, cc, 0.85, 3, 0.98, 0, 0, side, 0);
        addTri(a, c, d, n, ca, cc, cd, 0.85, 3, 0.98, 0, 0, side, 0);
      }
    }
  }

  // Smooth tapered body (thorax, segmented abdomen & head) with wingSide = 0
  const bodySegs = 14;
  for (let i = 0; i < bodySegs; i++) {
    const t0 = i / bodySegs;
    const t1 = (i + 1) / bodySegs;
    const y0 = mix(-0.155, 0.105, t0);
    const y1 = mix(-0.155, 0.105, t1);
    const w0 = t0 > 0.84 ? 0.017 : t0 > 0.56 ? 0.022 : mix(0.008, 0.018, Math.sin(t0 * Math.PI * 1.1));
    const w1 = t1 > 0.84 ? 0.017 : t1 > 0.56 ? 0.022 : mix(0.008, 0.018, Math.sin(t1 * Math.PI * 1.1));
    const z0 = 0.014 + (t0 > 0.56 && t0 < 0.86 ? 0.008 : 0);
    const z1 = 0.014 + (t1 > 0.56 && t1 < 0.86 ? 0.008 : 0);
    const stripe = i % 2 === 0 ? 0.04 : 0.0;
    const c0: [number, number, number] = [0.05 + stripe, 0.07 + stripe * 1.2, 0.14 + stripe * 1.8];
    const c1: [number, number, number] = [0.08 + stripe, 0.12 + stripe * 1.2, 0.22 + stripe * 1.8];
    const n = vnorm({ x: 0, y: 0.25, z: 0.97 });
    addTri({ x: -w0, y: y0, z: z0 }, { x: w0, y: y0, z: z0 }, { x: w1, y: y1, z: z1 }, n, c0, c0, c1, 0.85, 3, 1.0, 0, 0, 0, 0);
    addTri({ x: -w0, y: y0, z: z0 }, { x: w1, y: y1, z: z1 }, { x: -w1, y: y1, z: z1 }, n, c0, c1, c1, 0.85, 3, 1.0, 0, 0, 0, 0);
  }

  return {
    vertexCount: sPos.length / 3,
    pos: new Float32Array(sPos),
    norm: new Float32Array(sNorm),
    color: new Float32Array(sCol),
    meta: new Float32Array(sMeta),
    anim: new Float32Array(sAnim),
  };
}
