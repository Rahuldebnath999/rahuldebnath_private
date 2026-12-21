import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { ATLAS_COLS, ATLAS_ROWS, ZERO_TILE, buildWordAtlas } from '../engine/wordAtlas';
import { buildHighResBouquet } from '../engine/bouquet3dHighRes';
import { buildBouquetSurface } from '../engine/bouquetSurface';

export interface BouquetCanvasHandle {
  replay: () => void;
  setPaused: (paused: boolean) => void;
  setZoomed: (zoomed: boolean) => void;
}

interface BouquetCanvasProps {
  reducedMotion: boolean;
  onComplete: () => void;
  onZoomChange?: (zoomed: boolean) => void;
  onReady?: () => void;
  scrollProgressRef?: React.MutableRefObject<number>;
  fullScrollRef?: React.MutableRefObject<number>;
  letterCornerRef?: React.MutableRefObject<{ x: number; y: number } | null>;
  envelopeCornerRef?: React.MutableRefObject<{ x: number; y: number } | null>;
  tapTargetRef?: React.MutableRefObject<{ x: number; y: number; expiresAt: number } | null>;
  introActiveRef?: React.MutableRefObject<boolean>;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

const SHARED_GLSL = `
uniform float uTime;
uniform float uAspect;
uniform float uZoom;
uniform vec2 uCamOffset;
uniform float uYaw;
uniform float uPitch;
uniform float uReduced;
uniform vec3 uBfPos;
uniform float uBfFlap;
uniform float uBfTilt;
uniform float uBfYaw;
uniform float uDissolve;
uniform float uHideBouquet;

uniform vec3 uLilyC0, uLilyC1, uLilyC2, uLilyC3, uLilyC4, uLilyC5, uLilyC6, uLilyC7, uLilyC8, uLilyC9, uLilyC10, uLilyC11;
uniform vec3 uLilyR0, uLilyR1, uLilyR2, uLilyR3, uLilyR4, uLilyR5, uLilyR6, uLilyR7, uLilyR8, uLilyR9, uLilyR10, uLilyR11;
uniform vec3 uLilyU0, uLilyU1, uLilyU2, uLilyU3, uLilyU4, uLilyU5, uLilyU6, uLilyU7, uLilyU8, uLilyU9, uLilyU10, uLilyU11;
uniform vec3 uLilyF0, uLilyF1, uLilyF2, uLilyF3, uLilyF4, uLilyF5, uLilyF6, uLilyF7, uLilyF8, uLilyF9, uLilyF10, uLilyF11;
uniform float uLilyOpen[12];

void getLily(int idx, out vec3 c, out vec3 r, out vec3 u, out vec3 f, out float op) {
  if (idx == 0)       { c = uLilyC0; r = uLilyR0; u = uLilyU0; f = uLilyF0; op = uLilyOpen[0]; }
  else if (idx == 1)  { c = uLilyC1; r = uLilyR1; u = uLilyU1; f = uLilyF1; op = uLilyOpen[1]; }
  else if (idx == 2)  { c = uLilyC2; r = uLilyR2; u = uLilyU2; f = uLilyF2; op = uLilyOpen[2]; }
  else if (idx == 3)  { c = uLilyC3; r = uLilyR3; u = uLilyU3; f = uLilyF3; op = uLilyOpen[3]; }
  else if (idx == 4)  { c = uLilyC4; r = uLilyR4; u = uLilyU4; f = uLilyF4; op = uLilyOpen[4]; }
  else if (idx == 5)  { c = uLilyC5; r = uLilyR5; u = uLilyU5; f = uLilyF5; op = uLilyOpen[5]; }
  else if (idx == 6)  { c = uLilyC6; r = uLilyR6; u = uLilyU6; f = uLilyF6; op = uLilyOpen[6]; }
  else if (idx == 7)  { c = uLilyC7; r = uLilyR7; u = uLilyU7; f = uLilyF7; op = uLilyOpen[7]; }
  else if (idx == 8)  { c = uLilyC8; r = uLilyR8; u = uLilyU8; f = uLilyF8; op = uLilyOpen[8]; }
  else if (idx == 9)  { c = uLilyC9; r = uLilyR9; u = uLilyU9; f = uLilyF9; op = uLilyOpen[9]; }
  else if (idx == 10) { c = uLilyC10; r = uLilyR10; u = uLilyU10; f = uLilyF10; op = uLilyOpen[10]; }
  else                { c = uLilyC11; r = uLilyR11; u = uLilyU11; f = uLilyF11; op = uLilyOpen[11]; }
}

vec3 transformPt(vec3 p, float kind, vec4 anim, inout vec3 n) {
  vec3 wp = p;
  if (kind > 0.5 && kind < 1.5) {
    int fi = int(anim.x + 0.5);
    float pi = anim.y;
    float ring = anim.z;
    float phase = anim.w;
    vec3 lc, lr, lu, lf;
    float op;
    getLily(fi, lc, lr, lu, lf, op);
    float az = (pi / 6.0) * 6.2831853;
    float ca = cos(az);
    float sa = sin(az);
    vec3 dir = lr * ca + lu * sa;
    vec3 tanV = -lr * sa + lu * ca;
    float targetFlare = (ring > 0.5) ? 1.24 : 1.05;
    float flutter = (uReduced > 0.5) ? 0.0 : sin(uTime * 2.0 + phase) * 0.075 * op;
    float flare = 0.22 + (targetFlare - 0.22) * op + flutter;
    float cf = cos(flare);
    float sf = sin(flare);
    vec3 pFwd = dir * sf + lf * cf;
    vec3 pNorm = -dir * cf + lf * sf;
    vec3 lp = p * (0.34 + 0.66 * op);
    wp = lc + tanV * lp.x + pFwd * lp.y + pNorm * lp.z;
    n = tanV * n.x + pFwd * n.y + pNorm * n.z;
  } else if (kind > 1.5 && kind < 2.5) {
    int fi = int(anim.x + 0.5);
    float phase = anim.w;
    vec3 lc, lr, lu, lf;
    float op;
    getLily(fi, lc, lr, lu, lf, op);
    float bob = (uReduced > 0.5) ? 0.0 : sin(uTime * 2.3 + phase) * 0.012 * op;
    float sc = 0.2 + 0.8 * op;
    wp = lc + lr * (p.x * sc + bob) + lu * (p.y * sc) + lf * (p.z * sc);
    n = lf;
  } else if (kind > 2.5 && kind < 3.5) {
    // ── Cobalt-blue Morpho Butterfly: live wing flap + banking flight orientation! ──
    float fa = anim.z * uBfFlap;
    float cfl = cos(fa);
    float sfl = sin(fa);
    vec3 bp = vec3(p.x * cfl - p.z * sfl, p.y, p.x * sfl + p.z * cfl);
    // Bank/roll in flight
    float ct = cos(uBfTilt);
    float st = sin(uBfTilt);
    vec3 bt = vec3(bp.x * ct - bp.y * st, bp.x * st + bp.y * ct, bp.z);
    // Gentle heading turn
    float cyb = cos(uBfYaw);
    float syb = sin(uBfYaw);
    wp = uBfPos + vec3(bt.x * cyb + bt.z * syb, bt.y, -bt.x * syb + bt.z * cyb);
    n = vec3(0.0, 0.25, 0.96);
  }
  return wp;
}

vec4 projNdc(vec3 wp, float bias, out float persp) {
  vec3 rel = wp - vec3(uCamOffset.x, uCamOffset.y, 0.0);
  float cy = cos(uYaw);
  float sy = sin(uYaw);
  float rx = rel.x * cy + rel.z * sy;
  float rz0 = -rel.x * sy + rel.z * cy;
  float cp = cos(uPitch);
  float sp = sin(uPitch);
  float ry = rel.y * cp - rz0 * sp;
  float rz = rel.y * sp + rz0 * cp;
  float zFromCam = max(0.5, 4.2 - rz);
  // Gently pull back on narrow mobile portrait screens so the full bouquet + starry background breathe!
  float mobileFit = (uAspect < 0.85) ? mix(0.58, 0.96, clamp((uAspect - 0.42) / 0.43, 0.0, 1.0)) : 1.0;
  persp = (0.90 * uZoom * mobileFit) / zFromCam;
  vec2 ndc = vec2((rx * persp * 2.65) / uAspect, ry * persp * 2.65 + (uZoom > 1.35 ? 0.0 : -0.02));
  return vec4(ndc, clamp(-rz * 0.35 + bias, -0.99, 0.99), 1.0);
}
`;

// Pass 1: Silky-smooth flowers + pixel-fine grainy velvet paper bouquet wrap!
const SURF_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aColor;
attribute vec4 aMeta; // (order, kind, alpha, 0)
attribute vec4 aAnim;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
${SHARED_GLSL}
void main() {
  float rawReveal = (uReduced > 0.5) ? 1.0 : clamp((uTime - aMeta.x * 1.65) / 0.85, 0.0, 1.0);
  float reveal = 1.0 - pow(1.0 - rawReveal, 3.0);
  vec3 n = aNorm;
  vec3 wp = transformPt(aPos, aMeta.y, aAnim, n);
  float persp;
  // Front 6 hero lilies (idx < 6) drape cleanly ABOVE & OVER the front paper collar;
  // Back 5 filler lilies (idx >= 6) obey true 3D depth so they NEVER poke through the cone!
  // Butterfly (kind == 3) sits strictly above all petals & stamens (and behind its dot details at -0.24).
  bool isBfSurf = (aMeta.y > 2.5 && aMeta.y < 3.5);
  bool isFlower = (aMeta.y > 0.5 && aMeta.y < 2.5);
  bool isFrontLily = (isFlower && aAnim.x < 5.5);
  float layerBias = isBfSurf
    ? -0.22
    : isFrontLily
    ? (-0.028 - (1.0 - aAnim.x * 0.14) * 0.008)
    : isFlower
    ? 0.0
    : 0.012;
  float dissolveFade = 1.0;
  if (!isBfSurf && uDissolve > 0.001) {
    float dh = fract(sin(dot(aPos.xy + vec2(aMeta.x, aAnim.w), vec2(12.9898, 78.233))) * 43758.5453);
    float d2 = fract(sin(dot(aPos.yz + vec2(aMeta.y, aPos.x), vec2(39.346, 11.135))) * 43758.5453);
    float w = smoothstep(0.0, 0.72, uDissolve);
    wp.x += (dh - 0.5) * 1.45 * w;
    wp.y += (0.28 + d2 * 1.15) * w;
    wp.z += (d2 - 0.5) * 0.9 * w;
    dissolveFade = 1.0 - smoothstep(0.02, 0.56, uDissolve);
  }
  gl_Position = projNdc(wp, layerBias, persp);
  if (isBfSurf) {
    gl_Position.z = -0.78 + clamp(gl_Position.z, -1.0, 1.0) * 0.04;
  }
  vec3 N = normalize(n);
  vec3 L = normalize(vec3(-0.28, 0.62, 0.74));
  vec3 V = normalize(vec3(0.0, 0.12, 1.0));
  vec3 H = normalize(L + V);
  float ndl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);
  float spec = pow(max(dot(N, H), 0.0), isBfSurf ? 18.0 : 14.0) * (isBfSurf ? 0.34 : aMeta.y > 0.5 ? 0.24 : 0.10);
  vColor = min(vec3(1.0), aColor * (isBfSurf ? (0.64 + 0.46 * ndl) : (0.52 + 0.54 * ndl)) + vec3(spec * (isBfSurf ? 0.45 : 1.0), spec * (isBfSurf ? 0.88 : 1.0), spec));
  vAlpha = aMeta.z * (isBfSurf ? 1.0 : (reveal * dissolveFade * (1.0 - uHideBouquet)));
  vKind = aMeta.y;
}
`;
const SURF_FRAG = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  if (vAlpha < 0.02) discard;
  if (vKind < 0.5) {
    // Grainy velvet texture on the bouquet wrap, skirt & leaves
    float g1 = hash21(gl_FragCoord.xy * 1.13);
    float g2 = hash21(floor(gl_FragCoord.xy * 0.5) * 2.17);
    float grain = mix(g1, g2, 0.35);
    float sparkle = pow(g1, 10.0) * 0.22;
    vec3 col = vColor * (0.76 + grain * 0.44) + vec3(sparkle * 0.9, sparkle * 0.78, sparkle * 0.85);
    gl_FragColor = vec4(min(vec3(1.0), col), vAlpha);
  } else if (vKind > 2.5) {
    // Iridescent Morpho butterfly scale shimmer — silky electric blue velvet with subtle cyan sparkle
    float g = hash21(gl_FragCoord.xy * 1.47);
    float micro = mix(0.90, 1.10, g);
    float glint = pow(g, 14.0) * 0.24 * vColor.b;
    vec3 col = vColor * micro + vec3(glint * 0.45, glint * 0.92, glint);
    gl_FragColor = vec4(min(vec3(1.0), col), vAlpha);
  } else {
    // Crisp, uniform small-dot stipple pattern across every lily petal & blood-lily core!
    // Matches the bouquet's delicate dot craft with zero flat plastic look and zero huge gaps.
    float pitch = 3.8;
    vec2 cell = fract(gl_FragCoord.xy / pitch) - 0.5;
    float d = length(cell);
    float lum = dot(vColor, vec3(0.299, 0.587, 0.114));
    float dotR = mix(0.28, 0.45, clamp(lum, 0.0, 1.0));
    float dotMask = 1.0 - smoothstep(dotR - 0.10, dotR + 0.08, d);
    // Subtle dark shaded base between micro-dots so petals keep lush depth & zero hollow holes
    vec3 col = mix(vColor * 0.28, min(vec3(1.0), vColor * 1.18), dotMask);
    gl_FragColor = vec4(col, vAlpha);
  }
}
`;

// Pass 2: Fine grainy stardust micro-dots glistening seamlessly over the solid velvet surfaces!
const DOT_VERT = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec3 aColor;
attribute vec2 aCorner;
attribute vec4 aMeta; // (tileIdx, size, order, kind)
attribute vec4 aAnim;
varying vec2 vUv;
varying vec3 vColor;
varying float vAlpha;
${SHARED_GLSL}
void main() {
  float tileIdx = aMeta.x;
  float sz = aMeta.y;
  float order = aMeta.z;
  float kind = aMeta.w;

  // Enable delicate crisp small dots on EVERYTHING: wrap, skirt, bow, blood lilies, stamens & lily petals!
  if (tileIdx < ${ZERO_TILE - 0.5}) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vUv = vec2(0.0);
    vColor = vec3(0.0);
    vAlpha = 0.0;
    return;
  }

  float rawReveal = (uReduced > 0.5) ? 1.0 : clamp((uTime - order * 1.65) / 0.85, 0.0, 1.0);
  float reveal = 1.0 - pow(1.0 - rawReveal, 3.0);

  vec3 n = aNorm;
  vec3 wp = transformPt(aPos, kind, aAnim, n);
  // Never scatter butterfly dots/antennae during intro reveal (when uTime == 0)!
  bool isBfReveal = (kind > 2.5 && kind < 3.5);
  if (!isBfReveal && reveal < 0.999) {
    float sc = (1.0 - reveal) * (1.0 - reveal) * 0.34;
    float ang = aAnim.w * 3.1 + tileIdx * 1.7;
    wp.x += cos(ang) * sc;
    wp.y -= sc * 0.55;
    wp.z += sin(ang) * sc * 0.4;
  }

  float grainHash = fract(sin(dot(aPos.xy + vec2(tileIdx * 0.37, order), vec2(12.9898, 78.233))) * 43758.5453);
  float grainHash2 = fract(sin(dot(aPos.yz + vec2(order * 1.9, tileIdx * 0.73), vec2(39.346, 11.135))) * 43758.5453);
  float grainHash3 = fract(sin(dot(aPos.xz + vec2(aAnim.w * 2.1, sz * 17.3), vec2(93.989, 67.345))) * 43758.5453);

  // Enable crisp morpho butterfly (kind == 3.0) with steady silhouette (no random jitter!)
  bool isButterfly = (kind > 2.5 && kind < 3.5);
  if (kind < 1.5 || isButterfly == false && kind > 2.5) {
    wp.x += (grainHash - 0.5) * 0.015;
    wp.y += (grainHash2 - 0.5) * 0.015;
    wp.z += (grainHash3 - 0.5) * 0.01;
  }

  // Front 6 hero lilies & their stamens drape cleanly ABOVE the paper collar;
  // Back 5 filler lilies stay tucked cleanly behind the front wall!
  float persp;
  bool isStamen = (kind > 1.5 && kind < 2.5);
  bool isBf = (kind > 2.5 && kind < 3.5);
  bool isFlowerPt = (kind > 0.5 && kind < 2.5);
  bool isFrontLilyPt = (isFlowerPt && aAnim.x < 5.5);
  float baseBias = isBf
    ? -0.24
    : isFrontLilyPt
    ? (-0.032 - (1.0 - aAnim.x * 0.14) * 0.008)
    : isFlowerPt
    ? -0.004
    : 0.008;
  float dotBias = isStamen ? (baseBias - 0.048) : baseBias;
  float dotDissolveFade = 1.0;
  float dotDissolveScale = 1.0;
  if (!isBf && uDissolve > 0.001) {
    float dStart = grainHash3 * 0.34;
    float dw = smoothstep(dStart, dStart + 0.62, uDissolve);
    float swirl = grainHash * 6.2831853 + dw * 2.4;
    float spread = (0.65 + grainHash2 * 2.35) * dw * dw;
    wp.x += cos(swirl) * spread;
    wp.y += (0.45 + grainHash * 1.85) * dw + sin(swirl) * 0.35 * dw;
    wp.z += sin(swirl) * (0.45 + grainHash3 * 1.1) * dw;
    dotDissolveScale = mix(1.0, 0.42, dw);
    dotDissolveFade = 1.0 - smoothstep(0.24, 0.96, uDissolve);
  }
  vec4 center = projNdc(wp, dotBias, persp);

  vec3 N = normalize(n);
  vec3 L = normalize(vec3(-0.28, 0.62, 0.74));
  float ndl = clamp(dot(N, L) * 0.5 + 0.5, 0.0, 1.0);

  // Delicate small dot sizing: crisp bold stamen sticks & anthers, fine dots on petals, grainy wrap!
  bool isLilyPetal = (kind > 0.5 && kind < 1.5);
  bool isHighlight = (!isLilyPetal && !isStamen && ndl > 0.68 && grainHash3 > 0.94);
  bool isRimOrTip = (sz < 0.0145);
  float baseMult = isBf
    ? (0.38 + grainHash * 0.10)
    : isStamen
    ? (sz > 0.023 ? 0.58 : 0.42)
    : isLilyPetal
    ? (isRimOrTip ? 0.24 : (0.20 + grainHash * 0.16))
    : isRimOrTip
    ? (0.20 + grainHash * 0.24)
    : isHighlight
    ? (0.72 + grainHash * 0.22)
    : (0.22 + pow(grainHash, 1.35) * 0.48);
  float halfH = sz * baseMult * dotDissolveScale;
  vec2 offset = vec2(aCorner.x * halfH, aCorner.y * halfH) * persp * 2.15;
  float finalZ = isBf ? (-0.86 + clamp(center.z, -1.0, 1.0) * 0.04) : center.z;
  gl_Position = vec4(center.xy + vec2(offset.x / uAspect, offset.y), finalZ, 1.0);

  float glint = pow(grainHash, 5.0) * 0.48;
  float grainLight = 0.74 + grainHash2 * 0.42 + glint;
  float shade = ((kind > 1.5 && kind < 3.5) ? (0.92 + 0.22 * ndl) : (0.50 + 0.66 * ndl)) * grainLight;

  float col = mod(tileIdx, ${ATLAS_COLS}.0);
  float row = floor(tileIdx / ${ATLAS_COLS}.0);
  vec2 localUv = aCorner * 0.5 + 0.5;
  vUv = vec2(col / ${ATLAS_COLS}.0, row / ${ATLAS_ROWS}.0) +
        vec2(localUv.x, 1.0 - localUv.y) * vec2(1.0 / ${ATLAS_COLS}.0, 1.0 / ${ATLAS_ROWS}.0);
  vColor = min(vec3(1.0), aColor * shade);
  vAlpha = isBf ? (isHighlight ? 0.98 : (0.76 + grainHash * 0.24)) : (reveal * dotDissolveFade * (1.0 - uHideBouquet) * (isHighlight ? 0.98 : (0.68 + grainHash * 0.30)));
}
`;
const DOT_FRAG = `
precision mediump float;
uniform sampler2D uAtlas;
varying vec2 vUv;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float a = texture2D(uAtlas, vUv).a * vAlpha;
  if (a < 0.18) discard;
  gl_FragColor = vec4(vColor, min(1.0, a * 1.28));
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Shader compile error');
  }
  return s;
}

function linkProgram(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compileShader(gl, gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(p, compileShader(gl, gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || 'Program link error');
  }
  return p;
}

function makeBuf(gl: WebGLRenderingContext, data: Float32Array): WebGLBuffer {
  const b = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return b;
}

function bind(gl: WebGLRenderingContext, prog: WebGLProgram, name: string, buf: WebGLBuffer, size: number) {
  const loc = gl.getAttribLocation(prog, name);
  if (loc < 0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
}

export const BouquetCanvas = React.forwardRef<BouquetCanvasHandle, BouquetCanvasProps>(
  ({ reducedMotion, onComplete, onZoomChange, onReady, scrollProgressRef, fullScrollRef, letterCornerRef, envelopeCornerRef, tapTargetRef, introActiveRef }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stateRef = useRef({
      elapsed: reducedMotion ? 10 : 0,
      paused: false,
      completedNotified: false,
      targetZoom: 1,
      currentZoom: 1,
      targetCamX: 0,
      targetCamY: -0.22,
      currentCamX: 0,
      currentCamY: -0.22,
      mouseX: 0,
      mouseY: 0,
      smoothMouseX: 0,
      smoothMouseY: 0,
    });

    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;
    const onZoomChangeRef = useRef(onZoomChange);
    onZoomChangeRef.current = onZoomChange;
    const onReadyRef = useRef(onReady);
    onReadyRef.current = onReady;

    useImperativeHandle(ref, () => ({
      replay: () => {
        const s = stateRef.current;
        s.elapsed = 0;
        s.paused = false;
        s.completedNotified = false;
        s.targetZoom = 1;
        s.targetCamX = 0;
        s.targetCamY = -0.22;
        onZoomChangeRef.current?.(false);
      },
      setPaused: (paused: boolean) => {
        stateRef.current.paused = paused;
      },
      setZoomed: (zoomed: boolean) => {
        const s = stateRef.current;
        s.targetZoom = zoomed ? 2.6 : 1;
        s.targetCamX = 0;
        s.targetCamY = zoomed ? 0.28 : -0.22;
        onZoomChangeRef.current?.(zoomed);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true });
      if (!gl) return;

      const geo = buildHighResBouquet();
      const surf = buildBouquetSurface(geo.lilies);

      const surfProg = linkProgram(gl, SURF_VERT, SURF_FRAG);
      const dotProg = linkProgram(gl, DOT_VERT, DOT_FRAG);

      const sBufs = {
        pos: makeBuf(gl, surf.pos),
        norm: makeBuf(gl, surf.norm),
        color: makeBuf(gl, surf.color),
        meta: makeBuf(gl, surf.meta),
        anim: makeBuf(gl, surf.anim),
      };
      const dBufs = {
        pos: makeBuf(gl, geo.words.pos),
        norm: makeBuf(gl, geo.words.norm),
        color: makeBuf(gl, geo.words.color),
        corner: makeBuf(gl, geo.words.corner),
        meta: makeBuf(gl, geo.words.meta),
        anim: makeBuf(gl, geo.words.anim),
      };

      const texture = gl.createTexture()!;
      const uploadAtlas = () => {
        const atlas = buildWordAtlas();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      };
      uploadAtlas();

      const uploadLilies = (prog: WebGLProgram) => {
        gl.useProgram(prog);
        geo.lilies.forEach((lily, idx) => {
          gl.uniform3f(gl.getUniformLocation(prog, `uLilyC${idx}`), lily.center.x, lily.center.y, lily.center.z);
          gl.uniform3f(gl.getUniformLocation(prog, `uLilyR${idx}`), lily.right.x, lily.right.y, lily.right.z);
          gl.uniform3f(gl.getUniformLocation(prog, `uLilyU${idx}`), lily.up.x, lily.up.y, lily.up.z);
          gl.uniform3f(gl.getUniformLocation(prog, `uLilyF${idx}`), lily.fwd.x, lily.fwd.y, lily.fwd.z);
        });
        gl.uniform1f(gl.getUniformLocation(prog, 'uReduced'), reducedMotion ? 1 : 0);
      };
      uploadLilies(surfProg);
      uploadLilies(dotProg);

      const getLocs = (prog: WebGLProgram) => ({
        time: gl.getUniformLocation(prog, 'uTime'),
        aspect: gl.getUniformLocation(prog, 'uAspect'),
        zoom: gl.getUniformLocation(prog, 'uZoom'),
        cam: gl.getUniformLocation(prog, 'uCamOffset'),
        yaw: gl.getUniformLocation(prog, 'uYaw'),
        pitch: gl.getUniformLocation(prog, 'uPitch'),
        bfPos: gl.getUniformLocation(prog, 'uBfPos'),
        bfFlap: gl.getUniformLocation(prog, 'uBfFlap'),
        bfTilt: gl.getUniformLocation(prog, 'uBfTilt'),
        bfYaw: gl.getUniformLocation(prog, 'uBfYaw'),
        dissolve: gl.getUniformLocation(prog, 'uDissolve'),
        hideBouquet: gl.getUniformLocation(prog, 'uHideBouquet'),
        lilyOpen: gl.getUniformLocation(prog, 'uLilyOpen'),
      });
      const sLoc = getLocs(surfProg);
      const dLoc = getLocs(dotProg);
      onReadyRef.current?.();

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      let width = window.innerWidth;
      let height = window.innerHeight;
      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();

      const onPointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / width) * 2 - 1;
        const ny = -((e.clientY / height) * 2 - 1);
        const s = stateRef.current;
        s.mouseX = nx;
        s.mouseY = -ny;
        if (s.targetZoom > 1.45) {
          s.targetCamX = Math.max(-0.95, Math.min(0.95, s.currentCamX + nx * 0.015));
          s.targetCamY = Math.max(-1.25, Math.min(0.85, s.currentCamY + ny * 0.015));
        }
      };
      const onWheel = (e: WheelEvent) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const s = stateRef.current;
        const aspect = Math.max(0.4, width / Math.max(1, height));
        const nx = (e.clientX / width) * 2 - 1;
        const ny = -((e.clientY / height) * 2 - 1);
        const prevZoom = s.targetZoom;
        const nextZoom = Math.max(0.9, Math.min(3.4, prevZoom * (e.deltaY < 0 ? 1.14 : 0.88)));
        const sf = (0.90 * prevZoom * 2.65) / 4.2;
        if (nextZoom > prevZoom) {
          const pull = 1 - prevZoom / nextZoom;
          s.targetCamX = Math.max(-0.95, Math.min(0.95, s.targetCamX + ((nx * aspect) / sf) * pull * 0.95));
          s.targetCamY = Math.max(-1.25, Math.min(0.85, s.targetCamY + ((ny - (prevZoom > 1.35 ? 0.0 : -0.02)) / sf) * pull * 0.95));
        } else if (nextZoom <= 1.15) {
          s.targetCamX = 0;
          s.targetCamY = -0.22;
        }
        s.targetZoom = nextZoom;
        onZoomChangeRef.current?.(nextZoom > 1.45);
      };
      const onClick = (e: MouseEvent) => {
        const s = stateRef.current;
        const aspect = Math.max(0.4, width / Math.max(1, height));
        const nx = (e.clientX / width) * 2 - 1;
        const ny = -((e.clientY / height) * 2 - 1);
        if (s.targetZoom > 1.55) {
          s.targetZoom = 1;
          s.targetCamX = 0;
          s.targetCamY = -0.22;
          onZoomChangeRef.current?.(false);
        } else {
          const sf = (0.90 * s.currentZoom * 2.65) / 4.2;
          s.targetCamX = Math.max(-0.88, Math.min(0.88, s.currentCamX + (nx * aspect) / sf));
          s.targetCamY = Math.max(-1.2, Math.min(0.82, s.currentCamY + (ny + 0.02) / sf));
          s.targetZoom = 2.6;
          onZoomChangeRef.current?.(true);
        }
      };

      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      canvas.addEventListener('wheel', onWheel, { passive: false });
      canvas.addEventListener('click', onClick);

      const lilyOpenArr = new Float32Array(12);
      let disposed = false;
      let rafId = 0;
      let lastNow = performance.now();

      const setUniforms = (
        loc: ReturnType<typeof getLocs>,
        t: number,
        aspect: number,
        zoom: number,
        cx: number,
        cy: number,
        yaw: number,
        pitch: number,
        bfX: number,
        bfY: number,
        bfZ: number,
        bfFlap: number,
        bfTilt: number,
        bfYaw: number,
        dissolve: number,
        hideBouquet: number
      ) => {
        gl.uniform1f(loc.time, t);
        gl.uniform1f(loc.aspect, aspect);
        gl.uniform1f(loc.zoom, zoom);
        gl.uniform2f(loc.cam, cx, cy);
        gl.uniform1f(loc.yaw, yaw);
        gl.uniform1f(loc.pitch, pitch);
        gl.uniform3f(loc.bfPos, bfX, bfY, bfZ);
        gl.uniform1f(loc.bfFlap, bfFlap);
        gl.uniform1f(loc.bfTilt, bfTilt);
        gl.uniform1f(loc.bfYaw, bfYaw);
        gl.uniform1f(loc.dissolve, dissolve);
        gl.uniform1f(loc.hideBouquet, hideBouquet);
        gl.uniform1fv(loc.lilyOpen, lilyOpenArr);
      };

      // Smooth repeating flight-and-petal-landing loop across the entire screen!
      const smooth = (x: number) => {
        const c = clamp01(x);
        return c * c * (3 - 2 * c);
      };
      const evalButterfly = (t: number) => {
        if (reducedMotion) {
          return { x: 0.24, y: 0.72, z: 0.76, flap: 0.3, tilt: 0.22, yaw: -0.15 };
        }
        const cycle = t % 18.0;
        let x = 0;
        let y = 0;
        let z = 0;
        let flying = true;
        let tilt = 0;
        let yawB = 0;

        if (cycle < 3.0) {
          // Sweep in gracefully from far left sky -> land on center hero lily petal!
          const p = smooth(cycle / 3.0);
          x = -1.75 + (0.24 + 1.75) * p;
          y = 0.25 + (0.72 - 0.25) * p + Math.sin(p * Math.PI) * 0.58;
          z = 0.95 + (0.76 - 0.95) * p + Math.sin(p * Math.PI) * 0.22;
          tilt = -0.25 * (1 - p);
          yawB = 0.35 * (1 - p);
        } else if (cycle < 6.5) {
          // Perched gently on center hero lily petal, breathing iridescent wings!
          flying = false;
          const p = cycle - 3.0;
          x = 0.24 + Math.sin(p * 1.1) * 0.012;
          y = 0.72 + Math.cos(p * 1.4) * 0.012;
          z = 0.76;
          tilt = 0.22;
          yawB = -0.18;
        } else if (cycle < 9.5) {
          // Take off & soar across upper-right sky -> land on upper-left lily petal!
          const p = smooth((cycle - 6.5) / 3.0);
          x = 0.24 + (-0.58 - 0.24) * p + Math.sin(p * Math.PI * 2) * 0.52;
          y = 0.72 + (0.98 - 0.72) * p + Math.sin(p * Math.PI) * 0.45;
          z = 0.76 + (0.58 - 0.76) * p + Math.sin(p * Math.PI) * 0.36;
          tilt = Math.sin(p * Math.PI * 2) * 0.35;
          yawB = Math.cos(p * Math.PI * 2) * 0.4;
        } else if (cycle < 12.6) {
          // Perched softly on upper-left stargazer lily petal!
          flying = false;
          const p = cycle - 9.5;
          x = -0.58 + Math.sin(p * 1.2) * 0.01;
          y = 0.98 + Math.cos(p * 1.5) * 0.01;
          z = 0.58;
          tilt = -0.26;
          yawB = 0.22;
        } else if (cycle < 15.2) {
          // Graceful diagonal glide -> land on lower-right hero lily petal!
          const p = smooth((cycle - 12.6) / 2.6);
          x = -0.58 + (0.64 + 0.58) * p;
          y = 0.98 + (0.42 - 0.98) * p + Math.sin(p * Math.PI) * 0.32;
          z = 0.58 + (0.72 - 0.58) * p + Math.sin(p * Math.PI) * 0.25;
          tilt = 0.28 * Math.sin(p * Math.PI);
          yawB = 0.25;
        } else {
          // Take off off-right screen edge & swoop wide back around to restart!
          const p = smooth((cycle - 15.2) / 2.8);
          x = 0.64 + 1.25 * p;
          y = 0.42 + Math.sin(p * Math.PI) * 0.78;
          z = 0.72 + Math.sin(p * Math.PI) * 0.3;
          tilt = -0.32 * p;
          yawB = -0.38 * p;
        }

        const flap = flying
          ? Math.sin(t * 15.5) * 0.82
          : 0.26 + Math.sin(t * 2.4) * 0.16;

        return { x, y, z, flap, tilt, yaw: yawB };
      };

      let smoothScroll = 0;
      let smoothFullScroll = 0;
      let bfTime = 0;
      let hideBouquetVal = introActiveRef?.current ? 1 : 0;
      let bfCurX = -0.35;
      let bfCurY = 0.25;
      let bfCurZ = 0.88;
      let bfCurTilt = 0;
      let bfCurYaw = 0;

      const render = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, (now - lastNow) * 0.001);
        lastNow = now;
        const st = stateRef.current;
        if (!reducedMotion) bfTime += dt;
        if (!st.paused && !reducedMotion) st.elapsed += dt;
        const t = reducedMotion ? 10 : st.elapsed;

        // Smoothly reveal the bouquet the instant the ribbon opens — butterfly stays alive uninterrupted!
        const targetHide = introActiveRef?.current ? 1 : 0;
        hideBouquetVal += (targetHide - hideBouquetVal) * Math.min(1, dt * (targetHide < hideBouquetVal ? 1.9 : 12));

        if (!st.completedNotified && t >= 4.0) {
          st.completedNotified = true;
          onCompleteRef.current();
        }

        const targetScroll = clamp01(scrollProgressRef?.current ?? 0);
        smoothScroll += (targetScroll - smoothScroll) * Math.min(1, dt * 6.5);
        const targetFullScroll = clamp01(fullScrollRef?.current ?? targetScroll);
        smoothFullScroll += (targetFullScroll - smoothFullScroll) * Math.min(1, dt * 5.0);
        const dissolve = smoothScroll;

        // Smoothly pull back to full view if the visitor begins scrolling down to the letter
        if (targetScroll > 0.04 && st.targetZoom > 1.01) {
          st.targetZoom = 1;
          st.targetCamX = 0;
          st.targetCamY = -0.22;
          onZoomChangeRef.current?.(false);
        }

        const lr = Math.min(1, dt * 6);
        st.currentZoom += (st.targetZoom - st.currentZoom) * lr;
        st.currentCamX += (st.targetCamX - st.currentCamX) * lr;
        st.currentCamY += (st.targetCamY - st.currentCamY) * lr;
        st.smoothMouseX += (st.mouseX - st.smoothMouseX) * Math.min(1, dt * 3.8);
        st.smoothMouseY += (st.mouseY - st.smoothMouseY) * Math.min(1, dt * 3.8);

        const swayWeight = 1 - smooth(smoothScroll * 1.1);
        const yaw = ((reducedMotion ? 0 : Math.sin(t * 0.4) * (st.currentZoom > 1.5 ? 0.05 : 0.14)) + st.smoothMouseX * (st.currentZoom > 1.5 ? 0.08 : 0.18)) * swayWeight;
        const pitch = ((reducedMotion ? 0 : Math.cos(t * 0.3) * (st.currentZoom > 1.5 ? 0.02 : 0.04)) + st.smoothMouseY * (st.currentZoom > 1.5 ? 0.04 : 0.08)) * swayWeight;
        const aspect = Math.max(0.4, width / Math.max(1, height));

        for (let i = 0; i < 12; i++) {
          lilyOpenArr[i] = reducedMotion
            ? 1.0
            : easeOutCubic(clamp01((t - (1.45 + geo.lilies[i].bloomDelay)) / 1.85));
        }

        // Helper: convert screen NDC (nx, ny) -> world coords right in front of the camera
        const ndcToWorld = (nx: number, ny: number, bz = 0.85) => {
          const zFromCam = Math.max(0.5, 4.2 - bz);
          const mobileFit = aspect < 0.85 ? 0.58 + (0.96 - 0.58) * clamp01((aspect - 0.42) / 0.43) : 1.0;
          const scale = (0.90 * st.currentZoom * mobileFit * 2.65) / zFromCam;
          return {
            x: st.currentCamX + (nx * aspect) / scale,
            y: st.currentCamY + (ny + (st.currentZoom > 1.35 ? 0.0 : 0.02)) / scale,
            z: bz,
          };
        };

        const baseBf = evalButterfly(reducedMotion ? 10 : bfTime);
        let goalX = baseBf.x;
        let goalY = baseBf.y;
        let goalZ = baseBf.z;
        let goalTilt = baseBf.tilt;
        let goalYaw = baseBf.yaw;
        let forceFlying = false;
        let forcePerched = false;

        const tapTarget = tapTargetRef?.current;
        const tapActive = !!(tapTarget && now < tapTarget.expiresAt && hideBouquetVal < 0.3);

        if (hideBouquetVal > 0.05) {
          // 1. Dark ribbon loading screen: gently orbit around the satin bow
          const orbA = bfTime * 0.72;
          goalX = -0.58 + Math.cos(orbA) * 0.42 + Math.sin(orbA * 0.5) * 0.14;
          goalY = 0.08 + Math.sin(orbA * 1.1) * 0.34;
          goalZ = 0.88 + Math.cos(orbA) * 0.12;
          goalTilt = Math.sin(orbA) * 0.28;
          goalYaw = Math.cos(orbA) * 0.32;
          forceFlying = true;
        } else if (tapActive && tapTarget) {
          // 2. Tap-anywhere flight: swoop right to wherever the user tapped on screen!
          const tw = ndcToWorld(tapTarget.x, tapTarget.y, 0.88);
          goalX = tw.x;
          goalY = tw.y;
          goalZ = tw.z;
          goalTilt = Math.sin(bfTime * 1.2) * 0.12;
          goalYaw = Math.cos(bfTime * 0.9) * 0.12;
          forcePerched = true;
        } else if (smoothFullScroll > 0.78) {
          // 3. Envelope area: keep gliding freely across the whole screen & around the envelope!
          const a = bfTime * 0.62;
          const freeX = Math.sin(a) * 0.68 + Math.cos(a * 0.48) * 0.16;
          const freeY = Math.sin(a * 1.45) * 0.56 + 0.06;
          const ew = ndcToWorld(freeX, freeY, 0.88);
          goalX = ew.x;
          goalY = ew.y;
          goalZ = ew.z;
          goalTilt = Math.cos(a) * 0.28;
          goalYaw = Math.sin(a * 1.1) * 0.24;
          forceFlying = true;
        } else if (smoothScroll > 0.16) {
          // 4. Scrolling through the letter: gracefully weave side-to-side across the whole page!
          const lp = clamp01((smoothFullScroll - 0.16) / 0.62);
          const a = bfTime * 0.58;
          const weaveX = Math.cos(lp * Math.PI * 2.5 + a * 0.45) * 0.66;
          const weaveY = (0.48 - lp * 0.72) + Math.sin(a * 1.35) * 0.26;
          const lw = ndcToWorld(weaveX, weaveY, 0.86);
          goalX = lw.x;
          goalY = lw.y;
          goalZ = lw.z;
          goalTilt = -Math.sin(lp * Math.PI * 2.5 + a * 0.45) * 0.28;
          goalYaw = Math.cos(lp * Math.PI * 2.5 + a * 0.45) * 0.22;
          forceFlying = true;
        } else {
          // 5. At the top hero bouquet: continuously roam & weave gracefully around the lilies!
          const a = bfTime * 0.54;
          goalX = Math.sin(a) * 0.72 + Math.cos(a * 0.43) * 0.18;
          goalY = 0.56 + Math.sin(a * 1.38) * 0.42;
          goalZ = 0.86 + Math.cos(a * 0.7) * 0.12;
          goalTilt = Math.cos(a) * 0.28;
          goalYaw = Math.sin(a * 1.1) * 0.26;
          forceFlying = true;
        }

        const followRate = Math.min(1, dt * (tapActive ? 4.2 : 3.2));
        bfCurX += (goalX - bfCurX) * followRate;
        bfCurY += (goalY - bfCurY) * followRate;
        bfCurZ += (goalZ - bfCurZ) * followRate;
        bfCurTilt += (goalTilt - bfCurTilt) * Math.min(1, dt * 4.5);
        bfCurYaw += (goalYaw - bfCurYaw) * Math.min(1, dt * 4.5);

        const dist = Math.hypot(goalX - bfCurX, goalY - bfCurY);
        const moving = dist > 0.085 || forceFlying;
        const flap = moving && (!forcePerched || dist > 0.06)
          ? Math.sin(bfTime * 15.8) * 0.84
          : forcePerched
          ? 0.24 + Math.sin(bfTime * 2.2) * 0.14
          : baseBf.flap;

        const bf = { x: bfCurX, y: bfCurY, z: bfCurZ, flap, tilt: bfCurTilt, yaw: bfCurYaw };

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Pass 1: Pixel-fine grainy velvet 3D backing surface (dissolves cleanly on scroll!)
        gl.depthMask(true);
        gl.useProgram(surfProg);
        bind(gl, surfProg, 'aPos', sBufs.pos, 3);
        bind(gl, surfProg, 'aNorm', sBufs.norm, 3);
        bind(gl, surfProg, 'aColor', sBufs.color, 3);
        bind(gl, surfProg, 'aMeta', sBufs.meta, 4);
        bind(gl, surfProg, 'aAnim', sBufs.anim, 4);
        setUniforms(sLoc, t, aspect, st.currentZoom, st.currentCamX, st.currentCamY, yaw, pitch, bf.x, bf.y, bf.z, bf.flap, bf.tilt, bf.yaw, dissolve, hideBouquetVal);
        gl.drawArrays(gl.TRIANGLES, 0, surf.vertexCount);

        // Pass 2: Multi-scale sparkling grainy dots + morpho butterfly (always alive above the letter!)
        gl.depthMask(false);
        gl.useProgram(dotProg);
        bind(gl, dotProg, 'aPos', dBufs.pos, 3);
        bind(gl, dotProg, 'aNorm', dBufs.norm, 3);
        bind(gl, dotProg, 'aColor', dBufs.color, 3);
        bind(gl, dotProg, 'aCorner', dBufs.corner, 2);
        bind(gl, dotProg, 'aMeta', dBufs.meta, 4);
        bind(gl, dotProg, 'aAnim', dBufs.anim, 4);
        setUniforms(dLoc, t, aspect, st.currentZoom, st.currentCamX, st.currentCamY, yaw, pitch, bf.x, bf.y, bf.z, bf.flap, bf.tilt, bf.yaw, dissolve, hideBouquetVal);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.drawArrays(gl.TRIANGLES, 0, geo.words.vertexCount);
        gl.depthMask(true);

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('wheel', onWheel);
        canvas.removeEventListener('click', onClick);
        [...Object.values(sBufs), ...Object.values(dBufs)].forEach((b) => gl.deleteBuffer(b));
        gl.deleteTexture(texture);
        gl.deleteProgram(surfProg);
        gl.deleteProgram(dotProg);
      };
    }, [reducedMotion]);

    return (
      <canvas
        ref={canvasRef}
        className="bouquet-canvas"
        style={{ cursor: 'zoom-in' }}
        aria-label="A 3D WebGL bouquet of eleven small-dot stippled pink stargazer lilies with proud curving stamens and terracotta anthers above olive-sage leaves, a grainy pleated dusty-rose paper wrap, and an off-white bow."
        role="img"
      />
    );
  }
);

BouquetCanvas.displayName = 'BouquetCanvas';
