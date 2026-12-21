export interface Point {
  x: number;
  y: number;
}

export interface LilyPetalSpec {
  id: string;
  ring: 'outer' | 'inner';
  openAngle: number;
  closedAngle: number;
  length: number;
  maxHalfWidth: number;
  curl: number;
  tipWhip: number;
  /** Subtle organic ruffled silk wave amplitude along petal edges */
  ruffle: number;
  openScaleX: number;
  openScaleY: number;
  closedScaleX: number;
  closedScaleY: number;
  opacityScale: number;
  seed: number;
  bloomOffset: number;
  breatheDeg: number;
  breatheScaleY: number;
  breatheDuration: number;
}

export interface LilyPetalVein {
  id: string;
  d: string;
  /** -1 (left rim) .. 0 (center stripe) .. +1 (right rim) */
  frac: number;
  fontSize: number;
  tone: 'stripe' | 'rose' | 'blush' | 'pearl';
}

export interface LilyPetalGeometry {
  clipPathD: string;
  rimContourD: string;
  veins: LilyPetalVein[];
  /** Authentic tiny nectar papillae freckles along lower throat channel */
  speckles: { cx: number; cy: number; r: number; o: number }[];
}

export type LilyPose = 'openFace' | 'cupUp' | 'sideSweep';

/**
 * Curated asymmetric oriental lily poses with silky recurved S-curve petals
 * and subtle ruffled margins.
 */
export const LILY_POSES: Record<LilyPose, LilyPetalSpec[]> = {
  openFace: [
    {
      id: 'outer-top',
      ring: 'outer',
      openAngle: -6,
      closedAngle: -2,
      length: 78,
      maxHalfWidth: 17.5,
      curl: 8.5,
      tipWhip: -5,
      ruffle: 1.35,
      openScaleX: 1.0,
      openScaleY: 1.0,
      closedScaleX: 0.4,
      closedScaleY: 0.88,
      opacityScale: 0.9,
      seed: 101,
      bloomOffset: 0.0,
      breatheDeg: 4.2,
      breatheScaleY: 1.045,
      breatheDuration: 3.8,
    },
    {
      id: 'outer-bl',
      ring: 'outer',
      openAngle: -110,
      closedAngle: -16,
      length: 76,
      maxHalfWidth: 17,
      curl: -10.5,
      tipWhip: 6,
      ruffle: 1.4,
      openScaleX: 1.0,
      openScaleY: 1.0,
      closedScaleX: 0.4,
      closedScaleY: 0.86,
      opacityScale: 0.88,
      seed: 211,
      bloomOffset: 0.08,
      breatheDeg: -5.0,
      breatheScaleY: 0.96,
      breatheDuration: 4.2,
    },
    {
      id: 'outer-br',
      ring: 'outer',
      openAngle: 108,
      closedAngle: 16,
      length: 76,
      maxHalfWidth: 17,
      curl: 11,
      tipWhip: -6,
      ruffle: 1.4,
      openScaleX: 1.0,
      openScaleY: 1.0,
      closedScaleX: 0.4,
      closedScaleY: 0.86,
      opacityScale: 0.88,
      seed: 307,
      bloomOffset: 0.14,
      breatheDeg: 4.9,
      breatheScaleY: 0.965,
      breatheDuration: 4.0,
    },
    {
      id: 'inner-tl',
      ring: 'inner',
      openAngle: -56,
      closedAngle: -9,
      length: 72,
      maxHalfWidth: 21.5,
      curl: -8,
      tipWhip: 4.2,
      ruffle: 1.75,
      openScaleX: 1.02,
      openScaleY: 1.0,
      closedScaleX: 0.36,
      closedScaleY: 0.82,
      opacityScale: 0.98,
      seed: 409,
      bloomOffset: 0.24,
      breatheDeg: -4.1,
      breatheScaleY: 1.04,
      breatheDuration: 3.5,
    },
    {
      id: 'inner-tr',
      ring: 'inner',
      openAngle: 52,
      closedAngle: 9,
      length: 72,
      maxHalfWidth: 21.5,
      curl: 8,
      tipWhip: -4.2,
      ruffle: 1.75,
      openScaleX: 1.02,
      openScaleY: 1.0,
      closedScaleX: 0.36,
      closedScaleY: 0.82,
      opacityScale: 0.98,
      seed: 503,
      bloomOffset: 0.32,
      breatheDeg: 4.0,
      breatheScaleY: 1.035,
      breatheDuration: 4.4,
    },
    {
      id: 'inner-bottom',
      ring: 'inner',
      openAngle: 174,
      closedAngle: 4,
      length: 64,
      maxHalfWidth: 21,
      curl: -5.5,
      tipWhip: 3.5,
      ruffle: 1.65,
      openScaleX: 1.06,
      openScaleY: 0.96,
      closedScaleX: 0.4,
      closedScaleY: 0.78,
      opacityScale: 1.0,
      seed: 613,
      bloomOffset: 0.4,
      breatheDeg: 3.5,
      breatheScaleY: 1.055,
      breatheDuration: 3.3,
    },
  ],

  cupUp: [
    {
      id: 'outer-top',
      ring: 'outer',
      openAngle: -4,
      closedAngle: -2,
      length: 76,
      maxHalfWidth: 16.5,
      curl: 6,
      tipWhip: -4,
      ruffle: 1.25,
      openScaleX: 0.98,
      openScaleY: 0.95,
      closedScaleX: 0.38,
      closedScaleY: 0.86,
      opacityScale: 0.88,
      seed: 131,
      bloomOffset: 0.0,
      breatheDeg: 3.8,
      breatheScaleY: 1.045,
      breatheDuration: 3.9,
    },
    {
      id: 'outer-bl',
      ring: 'outer',
      openAngle: -78,
      closedAngle: -14,
      length: 76,
      maxHalfWidth: 18,
      curl: -12,
      tipWhip: 7,
      ruffle: 1.55,
      openScaleX: 1.02,
      openScaleY: 1.0,
      closedScaleX: 0.38,
      closedScaleY: 0.84,
      opacityScale: 0.92,
      seed: 233,
      bloomOffset: 0.1,
      breatheDeg: -5.2,
      breatheScaleY: 1.03,
      breatheDuration: 4.1,
    },
    {
      id: 'outer-br',
      ring: 'outer',
      openAngle: 76,
      closedAngle: 14,
      length: 76,
      maxHalfWidth: 18,
      curl: 12,
      tipWhip: -7,
      ruffle: 1.55,
      openScaleX: 1.02,
      openScaleY: 1.0,
      closedScaleX: 0.38,
      closedScaleY: 0.84,
      opacityScale: 0.92,
      seed: 331,
      bloomOffset: 0.16,
      breatheDeg: 5.2,
      breatheScaleY: 1.03,
      breatheDuration: 3.6,
    },
    {
      id: 'inner-tl',
      ring: 'inner',
      openAngle: -40,
      closedAngle: -8,
      length: 72,
      maxHalfWidth: 21,
      curl: -7,
      tipWhip: 4,
      ruffle: 1.65,
      openScaleX: 1.0,
      openScaleY: 1.02,
      closedScaleX: 0.35,
      closedScaleY: 0.8,
      opacityScale: 0.98,
      seed: 431,
      bloomOffset: 0.25,
      breatheDeg: -4.1,
      breatheScaleY: 1.04,
      breatheDuration: 4.3,
    },
    {
      id: 'inner-tr',
      ring: 'inner',
      openAngle: 38,
      closedAngle: 8,
      length: 72,
      maxHalfWidth: 21,
      curl: 7,
      tipWhip: -4,
      ruffle: 1.65,
      openScaleX: 1.0,
      openScaleY: 1.02,
      closedScaleX: 0.35,
      closedScaleY: 0.8,
      opacityScale: 0.98,
      seed: 541,
      bloomOffset: 0.33,
      breatheDeg: 4.1,
      breatheScaleY: 1.04,
      breatheDuration: 3.8,
    },
    {
      id: 'inner-bottom',
      ring: 'inner',
      openAngle: 176,
      closedAngle: 2,
      length: 46,
      maxHalfWidth: 22,
      curl: 0,
      tipWhip: 0,
      ruffle: 1.4,
      openScaleX: 1.12,
      openScaleY: 0.92,
      closedScaleX: 0.42,
      closedScaleY: 0.72,
      opacityScale: 1.0,
      seed: 641,
      bloomOffset: 0.42,
      breatheDeg: 2.9,
      breatheScaleY: 1.055,
      breatheDuration: 3.4,
    },
  ],

  sideSweep: [
    {
      id: 'outer-top',
      ring: 'outer',
      openAngle: -16,
      closedAngle: -4,
      length: 80,
      maxHalfWidth: 16.5,
      curl: 11,
      tipWhip: -6,
      ruffle: 1.4,
      openScaleX: 0.96,
      openScaleY: 1.02,
      closedScaleX: 0.38,
      closedScaleY: 0.88,
      opacityScale: 0.88,
      seed: 151,
      bloomOffset: 0.0,
      breatheDeg: 4.6,
      breatheScaleY: 1.04,
      breatheDuration: 4.0,
    },
    {
      id: 'outer-bl',
      ring: 'outer',
      openAngle: -96,
      closedAngle: -15,
      length: 78,
      maxHalfWidth: 17.5,
      curl: -13,
      tipWhip: 7,
      ruffle: 1.55,
      openScaleX: 1.04,
      openScaleY: 0.98,
      closedScaleX: 0.38,
      closedScaleY: 0.85,
      opacityScale: 0.92,
      seed: 251,
      bloomOffset: 0.09,
      breatheDeg: -5.4,
      breatheScaleY: 0.96,
      breatheDuration: 4.3,
    },
    {
      id: 'outer-br',
      ring: 'outer',
      openAngle: 88,
      closedAngle: 14,
      length: 70,
      maxHalfWidth: 16,
      curl: 10,
      tipWhip: -6,
      ruffle: 1.35,
      openScaleX: 0.98,
      openScaleY: 1.0,
      closedScaleX: 0.38,
      closedScaleY: 0.85,
      opacityScale: 0.86,
      seed: 353,
      bloomOffset: 0.16,
      breatheDeg: 4.8,
      breatheScaleY: 1.03,
      breatheDuration: 3.6,
    },
    {
      id: 'inner-tl',
      ring: 'inner',
      openAngle: -54,
      closedAngle: -8,
      length: 74,
      maxHalfWidth: 21,
      curl: -10,
      tipWhip: 5,
      ruffle: 1.65,
      openScaleX: 1.02,
      openScaleY: 1.0,
      closedScaleX: 0.35,
      closedScaleY: 0.82,
      opacityScale: 0.98,
      seed: 457,
      bloomOffset: 0.26,
      breatheDeg: -4.2,
      breatheScaleY: 1.04,
      breatheDuration: 3.7,
    },
    {
      id: 'inner-tr',
      ring: 'inner',
      openAngle: 44,
      closedAngle: 8,
      length: 68,
      maxHalfWidth: 19.5,
      curl: 7,
      tipWhip: -4,
      ruffle: 1.5,
      openScaleX: 0.98,
      openScaleY: 1.0,
      closedScaleX: 0.35,
      closedScaleY: 0.8,
      opacityScale: 0.96,
      seed: 557,
      bloomOffset: 0.34,
      breatheDeg: 4.0,
      breatheScaleY: 1.035,
      breatheDuration: 4.5,
    },
    {
      id: 'inner-bottom',
      ring: 'inner',
      openAngle: 158,
      closedAngle: 4,
      length: 58,
      maxHalfWidth: 20,
      curl: -8,
      tipWhip: 4,
      ruffle: 1.5,
      openScaleX: 1.05,
      openScaleY: 0.96,
      closedScaleX: 0.4,
      closedScaleY: 0.78,
      opacityScale: 1.0,
      seed: 653,
      bloomOffset: 0.42,
      breatheDeg: 3.9,
      breatheScaleY: 1.05,
      breatheDuration: 3.5,
    },
  ],
};

export interface StamenSpec {
  id: string;
  angle: number;
  length: number;
  curve: number;
}

export const LILY_STAMENS: StamenSpec[] = [
  { id: 's1', angle: -34, length: 40, curve: -8 },
  { id: 's2', angle: -14, length: 44, curve: -3.5 },
  { id: 's3', angle: 6, length: 42, curve: 3.5 },
  { id: 's4', angle: 26, length: 39, curve: 8 },
  { id: 's5', angle: -64, length: 32, curve: -6.5 },
  { id: 's6', angle: 56, length: 31, curve: 6.5 },
];

function fmt(n: number): string {
  return n.toFixed(1);
}

function samplePointsToPath(points: Point[], closed = false): string {
  if (points.length === 0) return '';
  let d = `M ${fmt(points[0].x)} ${fmt(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const mx = (prev.x + curr.x) / 2;
    const my = (prev.y + curr.y) / 2;
    if (i === 1) {
      d += ` L ${fmt(mx)} ${fmt(my)}`;
    } else {
      d += ` Q ${fmt(prev.x)} ${fmt(prev.y)} ${fmt(mx)} ${fmt(my)}`;
    }
  }
  const last = points[points.length - 1];
  d += ` L ${fmt(last.x)} ${fmt(last.y)}`;
  if (closed) d += ' Z';
  return d;
}

function lilyHalfWidth(spec: LilyPetalSpec, t: number): number {
  const belly = Math.sin(Math.pow(t, 0.7) * Math.PI);
  const taper = 1 - 0.3 * Math.pow(t, 2.0);
  const sharpness = spec.ring === 'outer' ? 0.86 : 0.7;
  return spec.maxHalfWidth * Math.pow(Math.max(0, belly), sharpness) * taper;
}

function lilyCenterX(spec: LilyPetalSpec, t: number): number {
  return spec.curl * Math.pow(t, 1.5) + spec.tipWhip * Math.pow(t, 3.0);
}

/**
 * Museum-grade ruffled botanical lily petal using LENGTHWISE radiating calligraphy
 * veins fanning gracefully from the lime-cream throat to the whipped pearl tip!
 */
export function buildLilyPetalGeometry(
  spec: LilyPetalSpec,
  uidPrefix: string
): LilyPetalGeometry {
  const samples = 22;
  const leftPts: Point[] = [];
  const rightPts: Point[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const cx = lilyCenterX(spec, t);
    const baseHw = lilyHalfWidth(spec, t);
    const env = Math.sin(t * Math.PI);
    const ruffleWave = Math.sin(t * Math.PI * 5.0 + spec.seed * 0.1) * spec.ruffle * env;
    const hw = Math.max(0.2, baseHw + ruffleWave);
    const y = -t * spec.length;
    leftPts.push({ x: cx - hw, y });
    rightPts.push({ x: cx + hw, y });
  }

  const clipPathD = samplePointsToPath(
    [...leftPts, ...rightPts.slice(0, -1).reverse()],
    true
  );

  // Ruffled continuous pearl-white margin rim
  const rimContourD = samplePointsToPath(
    [...leftPts.slice(1), ...rightPts.slice(1, -1).reverse()],
    false
  );

  // 7 lengthwise radiating silk calligraphy veins following real lily venation!
  const veinFracs = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78];
  const veins: LilyPetalVein[] = veinFracs.map((frac, idx) => {
    const pts: Point[] = [];
    for (let i = 1; i <= samples - 1; i++) {
      const t = i / samples;
      const cx = lilyCenterX(spec, t);
      const hw = lilyHalfWidth(spec, t);
      const y = -t * spec.length;
      pts.push({ x: cx + hw * frac, y });
    }
    const ad = Math.abs(frac);
    const tone: LilyPetalVein['tone'] =
      ad < 0.08 ? 'stripe' : ad < 0.36 ? 'rose' : ad < 0.66 ? 'blush' : 'pearl';
    const fontSize = ad < 0.08 ? 3.25 : ad < 0.36 ? 2.95 : ad < 0.66 ? 2.8 : 2.65;
    return {
      id: `${uidPrefix}-v${idx}`,
      d: samplePointsToPath(pts, false),
      frac,
      fontSize,
      tone,
    };
  });

  // Authentic clustered burgundy nectar papillae freckles along the throat groove
  const speckles = [
    { cx: -2.4, cy: -13, r: 0.72, o: 0.85 },
    { cx: 2.1, cy: -15, r: 0.68, o: 0.82 },
    { cx: -0.9, cy: -19, r: 0.76, o: 0.78 },
    { cx: 3.3, cy: -21, r: 0.62, o: 0.72 },
    { cx: -3.2, cy: -23, r: 0.64, o: 0.68 },
    { cx: 1.2, cy: -25, r: 0.68, o: 0.65 },
    { cx: -1.6, cy: -29, r: 0.58, o: 0.58 },
    { cx: 2.6, cy: -31, r: 0.54, o: 0.52 },
    { cx: 0.2, cy: -35, r: 0.5, o: 0.46 },
  ];

  return { clipPathD, rimContourD, veins, speckles };
}

export function buildLilyBudGeometry(
  length: number,
  maxHalfWidth: number,
  uidPrefix: string
) {
  const samples = 16;
  const leftPts: Point[] = [];
  const rightPts: Point[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const y = -t * length;
    const hw = maxHalfWidth * Math.sin(Math.pow(t, 0.62) * Math.PI) * (1 - 0.32 * t);
    leftPts.push({ x: -hw, y });
    rightPts.push({ x: hw, y });
  }

  const clipPathD = samplePointsToPath(
    [...leftPts, ...rightPts.slice(0, -1).reverse()],
    true
  );
  const rimD = samplePointsToPath(
    [...leftPts.slice(1), ...rightPts.slice(1, -1).reverse()],
    false
  );

  const strands = [-0.52, -0.18, 0.18, 0.52].map((frac, idx) => {
    const pts: Point[] = [];
    for (let i = 1; i < samples; i++) {
      const t = i / samples;
      const y = -t * length;
      const hw = maxHalfWidth * Math.sin(Math.pow(t, 0.62) * Math.PI) * (1 - 0.32 * t);
      pts.push({ x: hw * frac, y });
    }
    return {
      id: `${uidPrefix}-b${idx}`,
      d: samplePointsToPath(pts, false),
      tone: Math.abs(frac) < 0.3 ? 'mid' : 'edge',
    };
  });

  return { clipPathD, rimD, strands };
}

export interface LeafGeometryPaths {
  clipPathD: string;
  rimContourD: string;
  rows: {
    id: string;
    d: string;
    t: number;
    fontSize: number;
    toneIndex: 0 | 1 | 2 | 3;
  }[];
}

export function buildLeafGeometry(
  length: number,
  maxHalfWidth: number,
  curve: number,
  uidPrefix: string
): LeafGeometryPaths {
  const samples = 16;
  const leftPts: Point[] = [];
  const rightPts: Point[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const cx = curve * Math.pow(t, 1.55);
    const y = -t * length;
    const hw = maxHalfWidth * Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - 0.18 * t);
    leftPts.push({ x: cx - hw, y });
    rightPts.push({ x: cx + hw, y });
  }

  const clipPathD = samplePointsToPath(
    [...leftPts, ...rightPts.slice(0, -1).reverse()],
    true
  );
  const rimContourD = samplePointsToPath(
    [...leftPts.slice(1), ...rightPts.slice(1, -1).reverse()],
    false
  );

  const strandOffsets = [-0.48, 0, 0.48];
  const rows: LeafGeometryPaths['rows'] = strandOffsets.map((frac, idx) => {
    const pts: Point[] = [];
    for (let i = 1; i < samples; i++) {
      const t = i / samples;
      const cx = curve * Math.pow(t, 1.55);
      const y = -t * length;
      const hw = maxHalfWidth * Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - 0.18 * t);
      pts.push({ x: cx + hw * frac, y });
    }
    const dist = Math.abs(frac);
    return {
      id: `${uidPrefix}-s${idx}`,
      d: samplePointsToPath(pts, false),
      t: dist,
      fontSize: dist > 0.3 ? 3.2 : 3.55,
      toneIndex: dist > 0.3 ? 2 : 1,
    };
  });

  return { clipPathD, rimContourD, rows };
}

/**
 * Computes graceful curved longitudinal typography strands flowing inside any
 * scalloped silk wrapping paper shape (fanning organically from bottom waist!).
 */
export function buildCurvedFanRows(
  topStart: Point,
  topEnd: Point,
  bottomStart: Point,
  bottomEnd: Point,
  strandCount: number,
  uidPrefix: string,
  bowAmount = 0
): { id: string; d: string; frac: number }[] {
  const rows: { id: string; d: string; frac: number }[] = [];
  for (let i = 0; i < strandCount; i++) {
    const f = strandCount === 1 ? 0.5 : (i + 0.5) / strandCount;
    const x1 = bottomStart.x + (bottomEnd.x - bottomStart.x) * f;
    const y1 = bottomStart.y + (bottomEnd.y - bottomStart.y) * f;
    const x2 = topStart.x + (topEnd.x - topStart.x) * f;
    const y2 = topStart.y + (topEnd.y - topStart.y) * f;
    const mx = (x1 + x2) / 2 + bowAmount * (f - 0.5);
    const my = (y1 + y2) / 2 - Math.abs(bowAmount) * 0.18;
    rows.push({
      id: `${uidPrefix}-fn${i}`,
      d: `M ${fmt(x1)} ${fmt(y1)} Q ${fmt(mx)} ${fmt(my)} ${fmt(x2)} ${fmt(y2)}`,
      frac: f,
    });
  }
  return rows;
}
