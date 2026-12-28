/**
 * Image-sampled 3D point-cloud loader for Chapter 2: "New Year Wish".
 * Converts the 5 approved fine-line & dot-stipple illustrations directly into
 * razor-sharp 16,500-grain 3D point clouds that share the exact same vertex
 * count for silky GPU morphing as the user swipes up!
 */

export const PARTICLE_COUNT = 42000;

export interface StorySceneMeta {
  id: string;
  label: string;
  caption: string;
  image?: string;
}

export const STORY_SCENES: StorySceneMeta[] = [
  { id: 'year', label: '2026', caption: 'Where our story began' },
  {
    id: 'waiting',
    label: 'Outside the café',
    caption: 'Waiting outside the café with a bag on his shoulder…',
    image: '/new-year/scene1.jpg',
  },
  {
    id: 'arriving',
    label: 'She arrived',
    caption: 'Coming from behind, holding a bouquet of flowers',
    image: '/new-year/scene2.jpg',
  },
  {
    id: 'firstHug',
    label: 'The first hug',
    caption: 'One warm embrace that felt like home',
    image: '/new-year/scene3.jpg',
  },
  {
    id: 'cafeTalk',
    label: 'Inside the café',
    caption: 'Talking endlessly over warm cups',
    image: '/new-year/scene4.jpg',
  },
  {
    id: 'finalHug',
    label: 'Until 2027',
    caption: 'One last hug — and I’d meet you all over again',
    image: '/new-year/scene5.jpg',
  },
];

export interface CloudFrame {
  pos: Float32Array;   // length PARTICLE_COUNT * 3
  color: Float32Array; // length PARTICLE_COUNT * 3
  edge: Float32Array;  // length PARTICLE_COUNT (0..1 noise/smoke drift weight)
}

function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Build the crisp fullscreen "2026" typography cloud synchronously for frame 1. */
export function build2026Scene(): CloudFrame {
  const cw = 960;
  const ch = 540;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#f6f2eb';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 320px "Cormorant Garamond", "Playfair Display", Georgia, serif';
  ctx.fillText('2026', cw / 2, ch / 2 + 12);

  const img = ctx.getImageData(0, 0, cw, ch).data;
  const rng = rand(2026);
  const pts: Array<{ x: number; y: number; edge: number }> = [];

  const step = 3;
  const isLit = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= cw || y >= ch) return false;
    return img[(y * cw + x) * 4 + 3] > 60;
  };

  for (let y = 0; y < ch; y += step) {
    for (let x = 0; x < cw; x += step) {
      if (img[(y * cw + x) * 4 + 3] < 60) continue;
      const onEdge =
        !isLit(x - step, y) ||
        !isLit(x + step, y) ||
        !isLit(x, y - step) ||
        !isLit(x, y + step);
      pts.push({ x, y, edge: onEdge ? 0.88 : 0.2 });
    }
  }

  const pos = new Float32Array(PARTICLE_COUNT * 3);
  const color = new Float32Array(PARTICLE_COUNT * 3);
  const edge = new Float32Array(PARTICLE_COUNT);
  const shapeCount = Math.floor(PARTICLE_COUNT * 0.92);
  const n = pts.length || 1;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    if (i < shapeCount) {
      const p = pts[Math.floor(((i + rng() * 0.85) / shapeCount) * n) % n];
      pos[i * 3] = ((p.x + (rng() - 0.5) * 2.8) / cw - 0.5) * 3.15;
      pos[i * 3 + 1] = (0.5 - (p.y + (rng() - 0.5) * 2.8) / ch) * 1.85;
      pos[i * 3 + 2] = (rng() - 0.5) * (p.edge > 0.5 ? 0.24 : 0.14);

      if (p.edge > 0.5 && rng() < 0.34) {
        color[i * 3] = 0.96;
        color[i * 3 + 1] = 0.82;
        color[i * 3 + 2] = 0.56;
      } else {
        const lum = p.edge > 0.5 ? 0.8 + rng() * 0.2 : 0.5 + rng() * 0.45;
        color[i * 3] = lum;
        color[i * 3 + 1] = lum * 0.985;
        color[i * 3 + 2] = lum * 0.955;
      }
      edge[i] = p.edge;
    } else {
      pos[i * 3] = (rng() - 0.5) * 3.9;
      pos[i * 3 + 1] = (rng() - 0.5) * 2.3;
      pos[i * 3 + 2] = (rng() - 0.5) * 1.1;
      const lum = 0.22 + rng() * 0.32;
      color[i * 3] = lum;
      color[i * 3 + 1] = lum * 0.96;
      color[i * 3 + 2] = lum * 0.92;
      edge[i] = 0.95;
    }
  }

  return { pos, color, edge };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Sample an approved pure-black line/stipple illustration directly into
 * PARTICLE_COUNT luminous 3D grain points — automatically tight-framing the
 * artwork bounding box so characters & café read crisply on mobile & desktop!
 */
function sampleImageToCloud(
  img: HTMLImageElement,
  seedNum: number,
  options?: { leftBottom?: boolean; scaleMult?: number }
): CloudFrame {
  const isPortrait = img.naturalHeight > img.naturalWidth;
  const cw = isPortrait ? 540 : 960;
  const ch = isPortrait ? 960 : 540;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, 0, 0, cw, ch);

  const data = ctx.getImageData(0, 0, cw, ch).data;
  const rng = rand(seedNum);

  const cands: Array<{ x: number; y: number; r: number; g: number; b: number; lum: number }> = [];
  let minX = cw;
  let maxX = 0;
  let minY = ch;
  let maxY = 0;

  // Since all 5 uploaded scenes are already razor-sharp pure lineart on #000000,
  // sample bright ink/gold/blush pixels directly so every delicate line stays crystal clear!
  for (let y = 1; y < ch - 1; y += 1) {
    for (let x = 1; x < cw - 1; x += 1) {
      // Mask out bottom-right watermark sparkles cleanly
      if (x > cw * 0.78 && y > ch * 0.86) continue;
      const idx = (y * cw + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < 0.14) continue;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const boost = Math.min(1.65, 1.08 + lum * 0.65);
      cands.push({
        x,
        y,
        r: Math.min(1, r * boost + 0.07),
        g: Math.min(1, g * boost + 0.07),
        b: Math.min(1, b * boost + 0.07),
        lum,
      });
    }
  }

  if (cands.length === 0) return build2026Scene();

  const bw = Math.max(100, maxX - minX);
  const bh = Math.max(100, maxY - minY);
  const midX = (minX + maxX) * 0.5;
  const scaleMult = options?.scaleMult ?? 1;
  // Ground every scene cleanly to the bottom edge so feet, sidewalk & café sit naturally!
  const fitScale = (isPortrait ? 1.98 / bh : Math.min(3.1 / bw, 1.98 / bh)) * scaleMult;
  const bottomY = -1.0;
  const alignLeftBottom = options?.leftBottom === true;

  // Shuffle candidates deterministically so morph transitions swirl organically
  // instead of scanning rigidly top-to-bottom!
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = cands[i];
    cands[i] = cands[j];
    cands[j] = tmp;
  }

  const pos = new Float32Array(PARTICLE_COUNT * 3);
  const color = new Float32Array(PARTICLE_COUNT * 3);
  const edge = new Float32Array(PARTICLE_COUNT);

  const shapeCount = Math.floor(PARTICLE_COUNT * 0.88);
  const n = cands.length;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    if (i < shapeCount) {
      const c = cands[i % n];
      // Zero random pixel jitter on resting lineart so strokes match the illustration 1-to-1!
      const wx = alignLeftBottom
        ? -1.05 + (c.x - minX) * fitScale
        : (c.x - midX) * fitScale;
      const wy = bottomY + (maxY - c.y) * fitScale;
      const wz = (c.lum - 0.5) * 0.08;

      pos[i * 3] = wx;
      pos[i * 3 + 1] = wy;
      pos[i * 3 + 2] = wz;

      color[i * 3] = c.r;
      color[i * 3 + 1] = c.g;
      color[i * 3 + 2] = c.b;

      // Softer dust points billow slightly more with curl-noise waves
      edge[i] = c.lum < 0.35 ? 0.85 : 0.24;
    } else {
      // Full-screen ambient flowing particles covering top-to-bottom & edge-to-edge!
      pos[i * 3] = (rng() - 0.5) * 5.6;
      pos[i * 3 + 1] = (rng() - 0.5) * 3.4;
      pos[i * 3 + 2] = (rng() - 0.5) * 1.4;
      const lum = 0.24 + rng() * 0.48;
      const warm = rng() < 0.45;
      color[i * 3] = warm ? lum * 1.05 : lum * 0.92;
      color[i * 3 + 1] = warm ? lum * 0.92 : lum * 0.96;
      color[i * 3 + 2] = warm ? lum * 0.72 : lum * 1.04;
      edge[i] = 1.0;
    }
  }

  return { pos, color, edge };
}

/** Load and convert all 5 approved illustrations in parallel. */
export async function loadAllStoryScenes(): Promise<CloudFrame[]> {
  const s0 = build2026Scene();
  const rest = await Promise.all(
    STORY_SCENES.slice(1).map(async (meta, idx) => {
      if (!meta.image) return s0;
      const img = await loadImage(meta.image);
      // Place Scene 1 ("waiting") flush in the bottom-left and enlarge it slightly
      const options = meta.id === 'waiting' ? { leftBottom: true, scaleMult: 1.32 } : undefined;
      return sampleImageToCloud(img, 300 + idx * 97, options);
    })
  );
  return [s0, ...rest];
}
