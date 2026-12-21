import { APOLOGY_LANGUAGES } from '../data/languages';

export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 10; // 80 slots: 0..73 = 74 genuine languages, 74 = '0', 75 = '1'
export const TILE_W = 256;
export const TILE_H = 128;

export const ZERO_TILE = 74;
export const ONE_TILE = 75;

const FONT_STACK =
  "'Noto Sans', 'Noto Sans Devanagari', 'Noto Sans Bengali', 'Noto Sans Gujarati', 'Noto Sans Gurmukhi', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Kannada', 'Noto Sans Malayalam', 'Noto Sans Oriya', 'Noto Sans Meetei Mayek', 'Noto Sans Ol Chiki', 'Noto Sans Arabic', 'Noto Sans Hebrew', 'Noto Sans JP', 'Noto Sans KR', 'Noto Sans SC', 'Noto Sans TC', 'Noto Sans Thai', 'Noto Sans Lao', 'Noto Sans Khmer', 'Noto Sans Myanmar', 'Noto Sans Sinhala', 'Noto Sans Georgian', 'Noto Sans Armenian', 'Noto Sans Ethiopic', sans-serif";

export interface WordAtlasResult {
  canvas: HTMLCanvasElement;
  wordCount: number;
}

/**
 * Renders all 74 genuine native-script "sorry" / "I'm sorry" languages PLUS
 * crisp bold binary '0' and '1' detailing glyphs onto a single 2048×1280
 * white-on-transparent texture atlas for locked 60–120 FPS WebGL rendering.
 */
export function buildWordAtlas(): WordAtlasResult {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * TILE_W;
  canvas.height = ATLAS_ROWS * TILE_H;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return { canvas, wordCount: APOLOGY_LANGUAGES.length };
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  // Slots 0..73: all 74 genuine native-script apology words
  APOLOGY_LANGUAGES.forEach((lang, idx) => {
    const col = idx % ATLAS_COLS;
    const row = Math.floor(idx / ATLAS_COLS);
    const cx = col * TILE_W + TILE_W * 0.5;
    const cy = row * TILE_H + TILE_H * 0.52;

    let fontSize = 70;
    ctx.font = `700 ${fontSize}px ${FONT_STACK}`;
    const measured = ctx.measureText(lang.text).width;
    const maxW = TILE_W * 0.92;
    if (measured > maxW) {
      fontSize = Math.max(36, Math.floor((fontSize * maxW) / measured));
      ctx.font = `700 ${fontSize}px ${FONT_STACK}`;
    }

    ctx.save();
    ctx.direction = lang.direction;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(lang.text, cx, cy);
    ctx.restore();
  });

  // Slots 74 & 75: crisp silky luminous round dots ('.') for zero-gap detailing & sharp borders
  const drawDot = (tileIdx: number) => {
    const col = tileIdx % ATLAS_COLS;
    const row = Math.floor(tileIdx / ATLAS_COLS);
    const cx = col * TILE_W + TILE_W * 0.5;
    const cy = row * TILE_H + TILE_H * 0.5;
    const r = 46;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.68, 'rgba(255,255,255,0.98)');
    grad.addColorStop(0.88, 'rgba(255,255,255,0.52)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  drawDot(ZERO_TILE);
  drawDot(ONE_TILE);

  return { canvas, wordCount: APOLOGY_LANGUAGES.length };
}
