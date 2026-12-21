import { APOLOGY_LANGUAGES } from '../data/languages';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface QuantizedPoint {
  kind: 'wrap' | 'ribbon' | 'leaf' | 'rose' | 'lily' | 'stamen' | 'anther' | 'butterfly';
  /** Base 3D world position (or local petal position when kind === 'lily' | 'stamen' | 'anther') */
  x: number;
  y: number;
  z: number;
  /** Base surface normal for directional 3D lighting */
  nx: number;
  ny: number;
  nz: number;
  /** Base RGB color before lighting */
  r: number;
  g: number;
  b: number;
  /** Assembly reveal order in [0, 1] */
  order: number;
  /** Relative font size multiplier */
  size: number;
  /** Index of the genuine apology word inside our 74-language pool */
  wordIdx: number;
  /** Lily/petal metadata for real 3D blooming & petal flutter */
  flowerIdx?: number;
  petalIdx?: number;
  /** 1 for outer sepal, 0 for inner petal */
  ring?: number;
  /** Wing side (-1 left, +1 right) for butterfly flapping */
  wingSide?: number;
  /** Extra alpha factor */
  alpha?: number;
}

export interface LilyDef {
  id: string;
  center: Vec3;
  /** Unit normal direction the lily faces */
  axis: Vec3;
  /** In-plane spin rotation in radians */
  spin: number;
  scale: number;
  bloomDelay: number;
  swayPhase: number;
  /** Basis vectors computed from axis + spin */
  right: Vec3;
  up: Vec3;
  fwd: Vec3;
}

export interface SparkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

export interface BouquetSceneData {
  points: QuantizedPoint[];
  lilies: LilyDef[];
  words: string[];
  butterflyPerch: Vec3;
}

// ── Vector helpers ──────────────────────────────────────────────────────────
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
    right: {
      x: r0.x * c + u0.x * s,
      y: r0.y * c + u0.y * s,
      z: r0.z * c + u0.z * s,
    },
    up: {
      x: -r0.x * s + u0.x * c,
      y: -r0.y * s + u0.y * c,
      z: -r0.z * s + u0.z * c,
    },
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Deterministic fast PRNG so every build looks identical & curated
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates the complete 3D parametric multilingual apology bouquet matching
 * the exact visual signature of the Instagram reel reference:
 * - Dusty-rose pleated florist paper cone with luminous pink-white rim
 * - Off-white / blush-silver waist ribbon & double-looped bow
 * - 7 sculpted 3D stargazer oriental pink lilies (cream-green throat, magenta
 *   heart stripe, crimson speckles, pearl-white edges, terracotta anthers!)
 * - 7 tucked dusty-mauve & warm-cream spiral roses
 * - Olive/sage leaves in shadowed recesses
 * - Electric cobalt-blue morpho butterfly flying in & perching at the crown
 *
 * EVERY point renders an authentic native-script "sorry" word from our 74 languages!
 */
export function buildBouquetScene(): BouquetSceneData {
  const rng = createRng(20261220);
  const points: QuantizedPoint[] = [];

  // Compact verified native-script apology words from ALL 74 languages
  // (keeps full Indic conjuncts & Arabic/Urdu/Hebrew ligatures intact!).
  const words = APOLOGY_LANGUAGES.map((l) => l.text);
  let wordCursor = 0;
  const nextWord = () => {
    const idx = wordCursor % words.length;
    wordCursor = (wordCursor + 1) % words.length;
    return idx;
  };

  // ── 1. PLEATED DUSTY-ROSE FLORIST PAPER WRAP ────────────────────────────
  const paperDark = [98, 56, 74];
  const paperMid = [168, 114, 134];
  const paperLight = [214, 166, 184];
  const paperRim = [255, 225, 232]; // exact luminous rim highlight from reference!

  // Upper pleated cone wrapping from waist (y = -0.82) to scalloped collar (y = 0.24..0.46)
  const coneRows = 22;
  for (let ir = 0; ir < coneRows; ir++) {
    const s = ir / (coneRows - 1); // 0 = waist, 1 = top collar rim
    const count = Math.floor(24 + s * 46);
    for (let ic = 0; ic < count; ic++) {
      const theta = (ic / count) * Math.PI * 2 + (ir % 2) * 0.04;
      // Front faces +Z; keep upper back collar slightly taller for florist silhouette
      const backLift = 0.14 * (-Math.sin(theta) * 0.5 + 0.5);
      // Signature wide flared wing corners on left & right sides
      const sideWings = 0.16 * Math.pow(Math.abs(Math.cos(theta)), 2.2);
      const pleat =
        0.055 * Math.sin(theta * 9 + 0.4) * smoothstep(0.08, 0.9, s) +
        0.025 * Math.cos(theta * 15 - 0.8) * s;

      const radBase = 0.22 + Math.pow(s, 0.86) * 0.88 + pleat;
      const yTop = 0.14 + backLift + sideWings + 0.04 * Math.sin(theta * 5);
      const y = mix(-0.82, yTop, s);

      const x = Math.cos(theta) * radBase;
      const z = Math.sin(theta) * radBase * 0.86;

      // Approximate surface normal leaning outward
      const pleatDeriv = 0.25 * Math.cos(theta * 9 + 0.4);
      const n = vnorm({
        x: Math.cos(theta) - Math.sin(theta) * pleatDeriv,
        y: -0.26,
        z: Math.sin(theta) + Math.cos(theta) * pleatDeriv,
      });

      const creaseShade = 0.5 + 0.5 * Math.sin(theta * 9 + 0.4);
      const rimFactor = smoothstep(0.9, 1.0, s);
      const tone = clamp01(0.18 + 0.52 * s + 0.22 * creaseShade);

      let r = mix(paperDark[0], paperLight[0], tone);
      let g = mix(paperDark[1], paperLight[1], tone);
      let b = mix(paperDark[2], paperLight[2], tone);

      // Subtle paper midtone warmth on inner folds
      if (s > 0.2 && s < 0.85) {
        r = mix(r, paperMid[0], 0.25);
        g = mix(g, paperMid[1], 0.25);
        b = mix(b, paperMid[2], 0.25);
      }
      // Crisp bright pink-white highlight rim
      r = mix(r, paperRim[0], 0.82 * rimFactor);
      g = mix(g, paperRim[1], 0.82 * rimFactor);
      b = mix(b, paperRim[2], 0.82 * rimFactor);

      // Scatter-assemble upward from the waist
      const order = clamp01(s * 0.62 + rng() * 0.24);

      points.push({
        kind: 'wrap',
        x,
        y,
        z,
        nx: n.x,
        ny: n.y,
        nz: n.z,
        r: Math.round(r),
        g: Math.round(g),
        b: Math.round(b),
        order,
        size: rimFactor > 0.5 ? 1.04 : 0.96,
        wordIdx: nextWord(),
      });
    }
  }

  // Lower flared bell skirt below the waist (y = -0.82 down to -1.52)
  const skirtRows = 12;
  for (let ir = 0; ir < skirtRows; ir++) {
    const s = ir / (skirtRows - 1);
    const count = Math.floor(24 + s * 18);
    for (let ic = 0; ic < count; ic++) {
      const theta = (ic / count) * Math.PI * 2;
      const pleat = 0.03 * Math.sin(theta * 8 + 0.3) * s;
      const rad = 0.22 + Math.pow(s, 0.9) * 0.24 + pleat;
      const y = mix(-0.82, -1.52, s);
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad * 0.84;
      const n = vnorm({ x: Math.cos(theta), y: -0.1, z: Math.sin(theta) });
      const crease = 0.5 + 0.5 * Math.sin(theta * 8 + 0.3);
      const tone = clamp01(0.18 + 0.45 * crease - 0.16 * s);

      points.push({
        kind: 'wrap',
        x,
        y,
        z,
        nx: n.x,
        ny: n.y,
        nz: n.z,
        r: Math.round(mix(paperDark[0], paperLight[0], tone)),
        g: Math.round(mix(paperDark[1], paperLight[1], tone)),
        b: Math.round(mix(paperDark[2], paperLight[2], tone)),
        order: clamp01(0.05 + s * 0.22 + rng() * 0.16),
        size: 0.9,
        wordIdx: nextWord(),
      });
    }
  }

  // ── 2. OFF-WHITE / PALE BLUSH-SILVER RIBBON & DOUBLE-LOOPED BOW ─────────
  const ribDark = [176, 160, 168];
  const ribLight = [250, 242, 246];

  // Snug waist tie band
  for (let ir = 0; ir < 3; ir++) {
    const yy = -0.855 + ir * 0.032;
    const count = 28;
    for (let ic = 0; ic < count; ic++) {
      const th = (ic / count) * Math.PI * 2;
      const rad = 0.238;
      points.push({
        kind: 'ribbon',
        x: Math.cos(th) * rad,
        y: yy,
        z: Math.sin(th) * rad * 0.88,
        nx: Math.cos(th),
        ny: 0.1,
        nz: Math.sin(th),
        r: ribLight[0],
        g: ribLight[1],
        b: ribLight[2],
        order: clamp01(0.32 + rng() * 0.18),
        size: 0.92,
        wordIdx: nextWord(),
      });
    }
  }

  // Two sculpted bow loops facing slightly forward (+Z)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const t = i / 33;
      const a = t * Math.PI * 2;
      const lx = side * (0.04 + 0.18 * (0.5 - 0.5 * Math.cos(a)));
      const ly = -0.82 + 0.095 * Math.sin(a) + 0.03 * Math.cos(a);
      const lz = 0.24 + 0.05 * Math.sin(a * 0.5);
      for (const dy of [-0.022, 0.022]) {
        const shade = 0.5 + 0.5 * Math.sin(a);
        points.push({
          kind: 'ribbon',
          x: lx,
          y: ly + dy,
          z: lz,
          nx: side * 0.2,
          ny: Math.cos(a) * 0.4,
          nz: 0.9,
          r: Math.round(mix(ribDark[0], ribLight[0], shade)),
          g: Math.round(mix(ribDark[1], ribLight[1], shade)),
          b: Math.round(mix(ribDark[2], ribLight[2], shade)),
          order: clamp01(0.45 + t * 0.2 + rng() * 0.1),
          size: 0.88,
          wordIdx: nextWord(),
        });
      }
    }

    // Draping hanging ribbon tails sweeping down the flared skirt
    for (let i = 0; i < 22; i++) {
      const t = i / 21;
      const tx = side * (0.05 + t * 0.16 + 0.03 * Math.sin(t * Math.PI * 1.4));
      const ty = -0.84 - t * 0.64;
      const tz = 0.24 + t * 0.15 + 0.02 * Math.sin(t * 5);
      points.push({
        kind: 'ribbon',
        x: tx,
        y: ty,
        z: tz,
        nx: side * 0.15,
        ny: 0.1,
        nz: 0.98,
        r: Math.round(mix(ribDark[0], ribLight[0], 0.85 - t * 0.2)),
        g: Math.round(mix(ribDark[1], ribLight[1], 0.85 - t * 0.2)),
        b: Math.round(mix(ribDark[2], ribLight[2], 0.85 - t * 0.2)),
        order: clamp01(0.5 + t * 0.18 + rng() * 0.08),
        size: 0.86,
        wordIdx: nextWord(),
      });
    }
  }

  // ── 3. OLIVE / SAGE BOTANICAL LEAVES IN SHADOWED RECESSES ───────────────
  const leafSpots: { p: Vec3; dir: Vec3; len: number }[] = [
    { p: { x: -0.66, y: 0.24, z: 0.18 }, dir: { x: -0.7, y: 0.5, z: 0.45 }, len: 0.44 },
    { p: { x: 0.64, y: 0.26, z: 0.16 }, dir: { x: 0.72, y: 0.46, z: 0.44 }, len: 0.44 },
    { p: { x: -0.26, y: 0.22, z: 0.34 }, dir: { x: -0.5, y: 0.72, z: 0.42 }, len: 0.36 },
    { p: { x: 0.24, y: 0.24, z: 0.32 }, dir: { x: 0.48, y: 0.7, z: 0.42 }, len: 0.36 },
    { p: { x: -0.44, y: 0.62, z: 0.06 }, dir: { x: -0.55, y: 0.78, z: 0.25 }, len: 0.38 },
    { p: { x: 0.42, y: 0.64, z: 0.04 }, dir: { x: 0.52, y: 0.8, z: 0.25 }, len: 0.38 },
    { p: { x: -0.58, y: 0.06, z: 0.44 }, dir: { x: -0.78, y: 0.22, z: 0.56 }, len: 0.32 },
    { p: { x: 0.58, y: 0.08, z: 0.42 }, dir: { x: 0.78, y: 0.2, z: 0.56 }, len: 0.32 },
  ];

  leafSpots.forEach((lf, li) => {
    const basis = makeBasis(lf.dir, li * 0.7);
    for (let is = 0; is < 6; is++) {
      const s = 0.15 + (is / 5) * 0.85;
      const w = 0.11 * Math.sin(s * Math.PI);
      for (const u of [-0.65, 0, 0.65]) {
        const lx = u * w;
        const ly = s * lf.len;
        const lz = -0.04 * s * s;
        const px = lf.p.x + basis.right.x * lx + basis.fwd.x * ly + basis.up.x * lz;
        const py = lf.p.y + basis.right.y * lx + basis.fwd.y * ly + basis.up.y * lz;
        const pz = lf.p.z + basis.right.z * lx + basis.fwd.z * ly + basis.up.z * lz;
        const tone = 0.35 + 0.55 * s;
        points.push({
          kind: 'leaf',
          x: px,
          y: py,
          z: pz,
          nx: basis.up.x,
          ny: basis.up.y,
          nz: basis.up.z,
          r: Math.round(mix(56, 118, tone)),
          g: Math.round(mix(74, 134, tone)),
          b: Math.round(mix(44, 86, tone)),
          order: clamp01(0.54 + s * 0.2 + rng() * 0.1),
          size: 0.88,
          wordIdx: nextWord(),
        });
      }
    }
  });

  // ── 4. TUCKED DUSTY-MAUVE & WARM-CREAM SPIRAL ROSES ─────────────────────
  const roseDefs: { c: Vec3; axis: Vec3; cream: boolean; scale: number }[] = [
    { c: { x: 0.16, y: 0.42, z: 0.44 }, axis: { x: 0.15, y: 0.45, z: 0.88 }, cream: false, scale: 1.02 },
    { c: { x: -0.18, y: 0.36, z: 0.46 }, axis: { x: -0.18, y: 0.42, z: 0.88 }, cream: true, scale: 0.94 },
    { c: { x: 0.24, y: 0.12, z: 0.54 }, axis: { x: 0.22, y: 0.22, z: 0.94 }, cream: false, scale: 0.96 },
    { c: { x: -0.68, y: 0.36, z: 0.24 }, axis: { x: -0.65, y: 0.4, z: 0.65 }, cream: false, scale: 0.92 },
    { c: { x: 0.66, y: 0.34, z: 0.26 }, axis: { x: 0.64, y: 0.38, z: 0.66 }, cream: true, scale: 0.94 },
    { c: { x: -0.12, y: 0.72, z: 0.12 }, axis: { x: -0.05, y: 0.78, z: 0.62 }, cream: false, scale: 0.9 },
    { c: { x: 0.34, y: 0.64, z: 0.14 }, axis: { x: 0.32, y: 0.68, z: 0.66 }, cream: true, scale: 0.88 },
  ];

  roseDefs.forEach((rd, ri) => {
    const basis = makeBasis(rd.axis, ri * 1.1);
    const darkCol = rd.cream ? [146, 126, 114] : [126, 68, 86];
    const lightCol = rd.cream ? [232, 214, 198] : [206, 134, 152];
    const petals = 13;
    for (let k = 0; k < petals; k++) {
      const q = k / (petals - 1);
      const ang = k * 2.39996; // golden angle spiral!
      const rad = (0.045 + q * 0.22) * rd.scale;
      const height = (0.14 - q * 0.08) * rd.scale;
      for (let j = 0; j < 7; j++) {
        const u = (j / 6) * 2 - 1;
        const th = ang + u * (0.48 - q * 0.12);
        const rr = rad * (1 + 0.12 * (1 - u * u));
        const px =
          rd.c.x +
          basis.right.x * Math.cos(th) * rr +
          basis.up.x * Math.sin(th) * rr +
          basis.fwd.x * (height - u * u * 0.02);
        const py =
          rd.c.y +
          basis.right.y * Math.cos(th) * rr +
          basis.up.y * Math.sin(th) * rr +
          basis.fwd.y * (height - u * u * 0.02);
        const pz =
          rd.c.z +
          basis.right.z * Math.cos(th) * rr +
          basis.up.z * Math.sin(th) * rr +
          basis.fwd.z * (height - u * u * 0.02);
        const tone = clamp01(0.2 + q * 0.65 + (1 - Math.abs(u)) * 0.12);
        points.push({
          kind: 'rose',
          x: px,
          y: py,
          z: pz,
          nx: basis.fwd.x + Math.cos(th) * 0.45,
          ny: basis.fwd.y + Math.sin(th) * 0.45,
          nz: basis.fwd.z,
          r: Math.round(mix(darkCol[0], lightCol[0], tone)),
          g: Math.round(mix(darkCol[1], lightCol[1], tone)),
          b: Math.round(mix(darkCol[2], lightCol[2], tone)),
          order: clamp01(0.58 + q * 0.25 + rng() * 0.1),
          size: 0.9,
          wordIdx: nextWord(),
        });
      }
    }
  });

  // ── 5. 7 PROMINENT 3D STARGAZER ORIENTAL PINK LILIES ───────────────────
  const rawLilies: Omit<LilyDef, 'right' | 'up' | 'fwd'>[] = [
    // Lower-left hero (large forward-facing star from the reel!)
    {
      id: 'lily-fl',
      center: { x: -0.30, y: 0.10, z: 0.66 },
      axis: { x: -0.26, y: 0.14, z: 0.95 },
      spin: 0.28,
      scale: 1.08,
      bloomDelay: 0.0,
      swayPhase: 0.0,
    },
    // Upper-left prominent stargazer
    {
      id: 'lily-ul',
      center: { x: -0.44, y: 0.50, z: 0.42 },
      axis: { x: -0.46, y: 0.44, z: 0.77 },
      spin: -0.35,
      scale: 0.98,
      bloomDelay: 0.14,
      swayPhase: 1.1,
    },
    // Lower-right prominent lily
    {
      id: 'lily-fr',
      center: { x: 0.50, y: 0.16, z: 0.56 },
      axis: { x: 0.52, y: 0.20, z: 0.83 },
      spin: 0.52,
      scale: 1.02,
      bloomDelay: 0.2,
      swayPhase: 2.0,
    },
    // Center crown focal lily (matches close-up shot!)
    {
      id: 'lily-center',
      center: { x: 0.02, y: 0.40, z: 0.54 },
      axis: { x: 0.04, y: 0.40, z: 0.91 },
      spin: 0.12,
      scale: 1.06,
      bloomDelay: 0.08,
      swayPhase: 3.1,
    },
    // Top upper crown lily
    {
      id: 'lily-top',
      center: { x: -0.06, y: 0.72, z: 0.26 },
      axis: { x: -0.06, y: 0.78, z: 0.62 },
      spin: -0.18,
      scale: 0.9,
      bloomDelay: 0.28,
      swayPhase: 4.2,
    },
    // Upper-right angled lily
    {
      id: 'lily-ur',
      center: { x: 0.52, y: 0.50, z: 0.30 },
      axis: { x: 0.58, y: 0.52, z: 0.62 },
      spin: 0.4,
      scale: 0.92,
      bloomDelay: 0.34,
      swayPhase: 5.0,
    },
    // Soft side-left peek lily
    {
      id: 'lily-sl',
      center: { x: -0.74, y: 0.20, z: 0.30 },
      axis: { x: -0.82, y: 0.22, z: 0.52 },
      spin: -0.6,
      scale: 0.86,
      bloomDelay: 0.4,
      swayPhase: 2.6,
    },
  ];

  const lilies: LilyDef[] = rawLilies.map((rl) => ({
    ...rl,
    ...makeBasis(rl.axis, rl.spin),
  }));

  // Signature stargazer petal palette (verified from step_45_shot_11.png!)
  const lilyThroat = [208, 222, 152];
  const lilyDeep = [188, 36, 98];
  const lilyMid = [226, 102, 152];
  const lilyWhite = [252, 240, 246];
  const lilySpeckle = [104, 18, 48];
  const filamentCol = [226, 232, 184];
  const antherCol = [212, 96, 36];

  lilies.forEach((lily, fi) => {
    const pCount = 6;
    for (let pi = 0; pi < pCount; pi++) {
      const ring = pi % 2; // 0 = inner wider petal, 1 = outer slightly narrower sepal
      const petalLen = (ring === 0 ? 0.54 : 0.57) * lily.scale;
      const maxWidth = (ring === 0 ? 0.165 : 0.142) * lily.scale;

      // Rich dense 3D curved petal grid
      const ns = 9;
      for (let is = 0; is < ns; is++) {
        const s = 0.08 + (is / (ns - 1)) * 0.92;
        const w = maxWidth * Math.sin(Math.pow(s, 0.66) * Math.PI) * (1 - 0.16 * s);
        const nu = s < 0.22 || s > 0.88 ? 3 : 5;
        for (let iu = 0; iu < nu; iu++) {
          const u = nu === 1 ? 0 : (iu / (nu - 1)) * 2 - 1;
          const lx = u * w;
          const ly = s * petalLen;
          // 3D cupped belly + central groove + recurved drooping lily tip!
          const lz =
            -0.048 * (1 - u * u) * Math.sin(s * Math.PI) +
            0.022 * Math.abs(u) * s -
            0.165 * Math.pow(Math.max(0, s - 0.56), 2);

          // Approximate local normal pointing outward from cupped face
          const nl = vnorm({ x: -u * 0.28, y: 0.34 * s, z: 0.92 });

          // Signature Stargazer color mapping!
          const margin = smoothstep(0.58, 0.92, Math.abs(u)) + smoothstep(0.84, 1.0, s) * 0.8;
          const throatBlend = 1 - smoothstep(0.08, 0.28, s);
          const heartBand = 1 - smoothstep(0.0, 0.58, Math.abs(u));

          let r = mix(lilyMid[0], lilyDeep[0], heartBand * 0.72);
          let g = mix(lilyMid[1], lilyDeep[1], heartBand * 0.72);
          let b = mix(lilyMid[2], lilyDeep[2], heartBand * 0.72);

          // Blend bright creamy pearl-white along margins & tip!
          r = mix(r, lilyWhite[0], clamp01(margin));
          g = mix(g, lilyWhite[1], clamp01(margin));
          b = mix(b, lilyWhite[2], clamp01(margin));

          // Pale lime-cream chartreuse throat
          r = mix(r, lilyThroat[0], throatBlend * 0.92);
          g = mix(g, lilyThroat[1], throatBlend * 0.92);
          b = mix(b, lilyThroat[2], throatBlend * 0.92);

          // Authentic scattered dark crimson speckles inside pink inner face
          if (s > 0.22 && s < 0.68 && Math.abs(u) < 0.56 && rng() < 0.14) {
            r = lilySpeckle[0];
            g = lilySpeckle[1];
            b = lilySpeckle[2];
          }

          points.push({
            kind: 'lily',
            x: lx,
            y: ly,
            z: lz,
            nx: nl.x,
            ny: nl.y,
            nz: nl.z,
            r: Math.round(r),
            g: Math.round(g),
            b: Math.round(b),
            order: clamp01(0.62 + s * 0.22 + rng() * 0.08),
            size: ring === 0 ? 1.0 : 0.95,
            wordIdx: nextWord(),
            flowerIdx: fi,
            petalIdx: pi,
            ring,
          });
        }
      }
    }

    // 6 graceful curving filaments + elongated terracotta/rust-orange anthers!
    for (let si = 0; si < 6; si++) {
      const ang = (si / 6) * Math.PI * 2 + 0.3;
      const stLen = 0.25 * lily.scale;
      for (let j = 1; j <= 4; j++) {
        const t = j / 4;
        const fx = Math.cos(ang) * (0.04 + t * 0.095) * lily.scale;
        const fy = Math.sin(ang) * (0.04 + t * 0.095) * lily.scale;
        const fz = t * stLen + 0.03 * Math.sin(t * Math.PI);
        points.push({
          kind: 'stamen',
          x: fx,
          y: fy,
          z: fz,
          nx: 0,
          ny: 0.4,
          nz: 0.9,
          r: filamentCol[0],
          g: filamentCol[1],
          b: filamentCol[2],
          order: clamp01(0.8 + t * 0.1),
          size: 0.72,
          wordIdx: nextWord(),
          flowerIdx: fi,
        });
      }
      // Rust-orange anther cap
      const ax = Math.cos(ang) * 0.14 * lily.scale;
      const ay = Math.sin(ang) * 0.14 * lily.scale;
      const az = stLen + 0.02;
      points.push({
        kind: 'anther',
        x: ax,
        y: ay,
        z: az,
        nx: 0,
        ny: 0.3,
        nz: 0.95,
        r: antherCol[0],
        g: antherCol[1],
        b: antherCol[2],
        order: 0.9,
        size: 1.15,
        wordIdx: nextWord(),
        flowerIdx: fi,
      });
    }
  });

  // ── 6. ELECTRIC COBALT-BLUE MORPHO BUTTERFLY ────────────────────────────
  const butterflyPerch: Vec3 = { x: 0.30, y: 0.78, z: 0.40 };
  for (const side of [-1, 1]) {
    // Upper forewing + lower hindwing
    for (let i = 0; i < 36; i++) {
      const u = rng(); // distance outward from body
      const v = rng() * 2 - 1; // vertical span along wing
      const isHind = v < -0.15;
      const span = isHind ? 0.20 : 0.28;
      const wx = side * (0.018 + u * span * Math.sqrt(Math.max(0.1, 1 - v * v * 0.72)));
      const wy = v * (isHind ? 0.16 : 0.18) + (isHind ? -0.05 : 0.06) * u;
      const wz = 0.02 * Math.sin(u * Math.PI);

      const isEdge = u > 0.78 || Math.abs(v) > 0.84;
      const isSpeck = isEdge && rng() < 0.28;
      const r = isSpeck ? 225 : isEdge ? 16 : Math.round(mix(28, 72, u));
      const g = isSpeck ? 245 : isEdge ? 24 : Math.round(mix(96, 178, u));
      const b = isSpeck ? 255 : isEdge ? 42 : Math.round(mix(220, 255, u));

      points.push({
        kind: 'butterfly',
        x: wx,
        y: wy,
        z: wz,
        nx: side * 0.2,
        ny: 0.3,
        nz: 0.94,
        r,
        g,
        b,
        order: 0.95,
        size: 0.92,
        wordIdx: nextWord(),
        wingSide: side,
      });
    }
  }

  return { points, lilies, words, butterflyPerch };
}
