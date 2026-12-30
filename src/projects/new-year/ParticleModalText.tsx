import React, { useEffect, useRef } from 'react';

interface ParticleModalTextProps {
  /** Wish or promise text rendered purely in floating particles */
  text: string;
  /** Changing this key triggers a smooth vanish-into-dust -> reform animation */
  textKey: string;
}

interface GlyphDot {
  x: number;
  y: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  r: number;
  warm: boolean;
  phase: number;
}

/**
 * Renders a constellation wish or promise purely in floating ivory & champagne-gold
 * canvas particles directly over the open starry night sky (zero box, zero border).
 * When `textKey` changes, current particles scatter & vanish into stardust before
 * smoothly reforming into the next wish or promise.
 */
export const ParticleModalText: React.FC<ParticleModalTextProps> = ({
  text,
  textKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentRef = useRef<{
    dots: GlyphDot[];
    mode: 'in' | 'out';
    progress: number;
  }>({
    dots: [],
    mode: 'in',
    progress: 0,
  });
  const pendingRef = useRef<{ text: string; key: string } | null>(null);
  const activeKeyRef = useRef<string>('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fullscreen canvas so particles scatter & swirl across the ENTIRE screen — never clipped to a box!
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const buildDots = (content: string): GlyphDot[] => {
      const off = document.createElement('canvas');
      off.width = cssW;
      off.height = cssH;
      const octx = off.getContext('2d')!;

      octx.clearRect(0, 0, cssW, cssH);
      octx.fillStyle = '#fff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';

      // Auto-fit serif typography comfortably centered with generous open sky around it
      const maxWidth = Math.min(520, cssW * 0.86);
      const maxHeight = Math.min(620, cssH * 0.72);
      const wrapLines = (sz: number) => {
        octx.font = `600 ${sz}px "Cormorant Garamond", "Playfair Display", Georgia, serif`;
        const out: string[] = [];
        for (const para of content.split('\n')) {
          const words = para.split(' ');
          let line = '';
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (octx.measureText(test).width > maxWidth && line) {
              out.push(line);
              line = word;
            } else {
              line = test;
            }
          }
          if (line) out.push(line);
        }
        return out;
      };

      let fontSize = Math.round(Math.min(maxWidth * 0.1, 42));
      let lines = wrapLines(fontSize);
      let lineHeight = fontSize * 1.44;
      while (fontSize > 18 && lines.length * lineHeight > maxHeight) {
        fontSize -= 1;
        lineHeight = fontSize * 1.4;
        lines = wrapLines(fontSize);
      }

      const totalH = lines.length * lineHeight;
      const startY = (cssH - totalH) * 0.5 + lineHeight * 0.5;
      lines.forEach((ln, idx) => {
        octx.fillText(ln, cssW * 0.5, startY + idx * lineHeight);
      });

      const img = octx.getImageData(0, 0, cssW, cssH).data;
      const dots: GlyphDot[] = [];
      const spreadMax = Math.max(cssW, cssH) * 0.58;
      for (let y = 0; y < cssH; y += 1) {
        for (let x = 0; x < cssW; x += 1) {
          const a = img[(y * cssW + x) * 4 + 3];
          if (a < 82) continue;
          const ang = Math.random() * Math.PI * 2;
          const inDist = 70 + Math.random() * spreadMax;
          const outDist = 90 + Math.random() * spreadMax * 1.15;
          dots.push({
            x: x + Math.cos(ang) * inDist,
            y: y + Math.sin(ang) * inDist,
            tx: x,
            ty: y,
            sx: x + Math.cos(ang) * outDist,
            sy: y + Math.sin(ang) * outDist - 35,
            r: a > 200 ? 0.84 + Math.random() * 0.25 : 0.6 + Math.random() * 0.2,
            warm: Math.random() < 0.24,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
      return dots;
    };

    if (!activeKeyRef.current) {
      activeKeyRef.current = textKey;
      currentRef.current = {
        dots: buildDots(text),
        mode: 'in',
        progress: 0,
      };
      pendingRef.current = null;
    } else if (activeKeyRef.current !== textKey) {
      pendingRef.current = { text, key: textKey };
      currentRef.current.mode = 'out';
      currentRef.current.progress = 0;
    }

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      elapsed += dt;

      const state = currentRef.current;
      ctx.clearRect(0, 0, cssW, cssH);

      if (state.mode === 'in') {
        state.progress = Math.min(1, state.progress + dt * 1.4);
        const ease = 1 - Math.pow(1 - state.progress, 3);
        const alphaBase = 0.25 + 0.75 * ease;

        for (let i = 0; i < state.dots.length; i++) {
          const d = state.dots[i];
          const px = d.x + (d.tx - d.x) * ease;
          const py = d.y + (d.ty - d.y) * ease;
          const tw = 0.88 + 0.12 * Math.sin(elapsed * 2.4 + d.phase);
          const a = alphaBase * tw;
          ctx.fillStyle = d.warm
            ? `rgba(248, 222, 162, ${a.toFixed(3)})`
            : `rgba(248, 244, 236, ${a.toFixed(3)})`;
          ctx.fillRect(px, py, d.r * 1.45, d.r * 1.45);
        }
      } else {
        state.progress = Math.min(1, state.progress + dt * 2.75);
        const ease = state.progress * state.progress;
        const alphaBase = Math.max(0, 1 - ease);

        for (let i = 0; i < state.dots.length; i++) {
          const d = state.dots[i];
          const px = d.tx + (d.sx - d.tx) * ease;
          const py = d.ty + (d.sy - d.ty) * ease;
          const a = alphaBase * 0.92;
          if (a < 0.02) continue;
          ctx.fillStyle = d.warm
            ? `rgba(248, 222, 162, ${a.toFixed(3)})`
            : `rgba(248, 244, 236, ${a.toFixed(3)})`;
          ctx.fillRect(px, py, d.r * 1.4, d.r * 1.4);
        }

        if (state.progress >= 1 && pendingRef.current) {
          const next = pendingRef.current;
          pendingRef.current = null;
          activeKeyRef.current = next.key;
          currentRef.current = {
            dots: buildDots(next.text),
            mode: 'in',
            progress: 0,
          };
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [text, textKey]);

  return (
    <canvas
      ref={canvasRef}
      className="ny-particle-modal-canvas"
      aria-label={text}
    />
  );
};
