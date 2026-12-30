import React, { useEffect, useRef } from 'react';
import {
  build2026Scene,
  loadAllStoryScenes,
  PARTICLE_COUNT,
  type CloudFrame,
} from './storyScenes';

interface NewYearPointCloudProps {
  /** Continuous progress 0.0 (2026) -> 5.0 (Scene 5: Final Warm Hug) */
  stageRef: React.MutableRefObject<number>;
}

const VERT_SRC = `
attribute vec3 aPosA;
attribute vec3 aColA;
attribute vec3 aPosB;
attribute vec3 aColB;
attribute vec2 aSeed; // (phase, edgeWeight)
uniform float uTime;
uniform float uAspect;
uniform float uMix;
uniform float uAssemble;
uniform vec2 uPointer;
uniform float uDpr;
uniform float uBottomAlign;
uniform float uYearScene;
uniform float uFaceZoom;
uniform float uNoteScale;
uniform float uNoteDissolve;
varying vec3 vColor;
varying float vAlpha;

vec3 noiseWave(vec3 p, float t) {
  float wx = sin(p.y * 3.0 + t * 1.1) * cos(p.z * 2.2 - t * 0.68);
  float wy = sin(p.x * 2.5 - t * 0.92) * cos(p.y * 2.0 + t * 0.62);
  float wz = cos(p.x * 2.8 + p.y * 2.1 - t * 1.0);
  return vec3(wx, wy, wz);
}

void main() {
  float m = uMix * uMix * (3.0 - 2.0 * uMix);
  vec3 p = mix(aPosA, aPosB, m);
  vec3 col = mix(aColA, aColB, m);

  // Ambient flowing particles (aSeed.y > 0.96) drift gently across the whole screen
  bool isAmbient = (aSeed.y > 0.96);
  if (isAmbient) {
    float driftY = mod(p.y + uTime * (0.025 + aSeed.x * 0.04) + 1.7, 3.4) - 1.7;
    float driftX = p.x + sin(uTime * 0.22 + aSeed.x * 12.0) * 0.08;
    p = vec3(driftX, driftY, p.z);
  }

  // Cinematic two-beat camera shot:
  // Beat 1 (5->6): pure dive straight into the boy's top head (no text morph yet!)
  // Beat 2 (6->7): zoom OUT from inside his head to reveal Particle Note 1
  vec2 faceCenter = vec2(-0.04, 0.54);
  if (!isAmbient) {
    if (uFaceZoom > 0.001) {
      float zScale = 1.0 + uFaceZoom * 4.2;
      p.xy = (p.xy - faceCenter) * zScale + mix(faceCenter, vec2(0.0), uFaceZoom);
    } else if (uNoteScale < 0.999) {
      p.xy *= uNoteScale;
    }
  }

  // Smooth billowing TouchDesigner curl-noise swirl mid-transition (disappear -> reform clearly!)
  float swirlAmt = isAmbient ? 0.0 : sin(m * 3.14159265);
  vec3 tCurl = noiseWave(p * 1.45 + aSeed.x * 2.2, uTime * 1.15 + m * 2.4);
  p += tCurl * (swirlAmt * (0.36 + aSeed.y * 0.5));

  // Initial void -> 2026 assembly swirl
  float invA = 1.0 - uAssemble;
  float sAng = aSeed.x * 6.2831853 + invA * 3.4;
  float sRad = invA * invA * (1.2 + aSeed.y * 1.2);
  p.x += cos(sAng) * sRad;
  p.y += sin(sAng) * sRad * 0.72;
  p.z += sin(sAng * 1.7) * sRad * 0.85;

  // Scene 0 ("2026") breathes slowly with silky grain motion; lineart & note scenes stay razor-sharp
  float isYearScene = uYearScene;
  float waveBand = isAmbient ? 0.0 : smoothstep(0.42, 0.96, sin(p.x * 1.8 - uTime * 0.52 + p.y * 0.5));
  float isSoftDust = smoothstep(0.65, 0.95, aSeed.y);
  vec3 idleCurl = noiseWave(p * 1.35 + aSeed.x * 0.6, uTime * 0.55);
  float sceneDrift = isAmbient ? 0.0 : (isSoftDust * 0.01 * (0.3 + 0.7 * waveBand));
  float yearDrift = isAmbient ? 0.0 : (mix(0.014, 0.036, aSeed.y) * (0.45 + 0.55 * waveBand));
  p += idleCurl * mix(sceneDrift, yearDrift, isYearScene);
  p.y += (isAmbient ? 0.0 : (sin(uTime * 0.75 + p.x * 1.4 + aSeed.x * 6.0) * 0.012)) * isYearScene;

  // Gentle 3D sway on "2026" only; subtle pointer-only parallax on lineart Scenes 1–5
  float yaw = uPointer.x * 0.055 + sin(uTime * 0.35) * 0.045 * isYearScene;
  float pitch = uPointer.y * 0.025 + cos(uTime * 0.28) * 0.02 * isYearScene;
  float cy = cos(yaw);
  float sy = sin(yaw);
  float rx = p.x * cy + p.z * sy;
  float rz0 = -p.x * sy + p.z * cy;
  float cp = cos(pitch);
  float sp = sin(pitch);
  float ry = p.y * cp - rz0 * sp;
  float rz = p.y * sp + rz0 * cp;

  // Fill the entire page top-to-bottom AND flush bottom-edge of artwork directly to ndc.y = -1.0 (zero gap underneath!)
  float fitW = uAspect * 1.0;
  float fitH = 1.0;
  float scale = isAmbient ? 0.88 : min(fitW / 1.05, fitH / 0.98);
  float zCam = max(0.85, 3.6 - rz);
  float persp = (scale * 3.6) / zCam;

  // Scene 0 ("2026") centers vertically in the exact middle; Scenes 1–5 anchor flush to bottom (-1.0)
  float centeredY = ry * persp;
  float bottomedY = -1.0 + (ry + 1.0) * persp;
  float ndcY = isAmbient ? centeredY : mix(centeredY, bottomedY, uBottomAlign);
  vec2 ndc = vec2((rx * persp) / uAspect, ndcY);
  gl_Position = vec4(ndc, clamp(-rz * 0.2, -0.99, 0.99), 1.0);

  // Pin-sharp fine grains matching every ink stroke 1-to-1 without blobbing together
  float basePt = isAmbient
    ? (mix(0.45, 0.95, aSeed.x) * uDpr)
    : (mix(1.15, 1.92, aSeed.x) * uDpr);
  gl_PointSize = max(1.0, basePt * clamp(2.9 / zCam, 0.82, 1.24) * (1.0 - swirlAmt * 0.14));

  float shimmer = 0.90 + 0.10 * sin(uTime * 2.1 + aSeed.x * 16.0);
  vColor = col * shimmer;
  // Mid-transition fade so each scene visibly disappears into particles before the next reforms clearly!
  float dissolveEase = uNoteDissolve * uNoteDissolve * (3.0 - 2.0 * uNoteDissolve);
  vAlpha = isAmbient
    ? (uAssemble * (0.45 + 0.45 * sin(uTime * 1.4 + aSeed.x * 18.0)))
    : (uAssemble * (1.0 - swirlAmt * 0.42) * (1.0 - dissolveEase));
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  if (vAlpha < 0.02) discard;
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float core = 1.0 - smoothstep(0.18, 0.5, d);
  gl_FragColor = vec4(vColor, core * vAlpha);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) || 'Shader compile error');
  }
  return s;
}

function link(gl: WebGLRenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || 'Program link error');
  }
  return p;
}

export const NewYearPointCloud: React.FC<NewYearPointCloudProps> = ({ stageRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    const prog = link(gl, VERT_SRC, FRAG_SRC);
    gl.useProgram(prog);

    const bufPosA = gl.createBuffer()!;
    const bufColA = gl.createBuffer()!;
    const bufPosB = gl.createBuffer()!;
    const bufColB = gl.createBuffer()!;
    const bufSeed = gl.createBuffer()!;

    // Immediate frame-1 "2026" cloud while the 5 approved illustrations decode in parallel
    let scenes: CloudFrame[] = [build2026Scene()];
    let curA = -1;
    let curB = -1;
    let disposed = false;

    const seeds = new Float32Array(PARTICLE_COUNT * 2);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      seeds[i * 2] = Math.random();
      seeds[i * 2 + 1] = scenes[0].edge[i];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufSeed);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

    const uploadPair = (ia: number, ib: number) => {
      if (ia !== curA) {
        curA = ia;
        gl.bindBuffer(gl.ARRAY_BUFFER, bufPosA);
        gl.bufferData(gl.ARRAY_BUFFER, scenes[ia].pos, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufColA);
        gl.bufferData(gl.ARRAY_BUFFER, scenes[ia].color, gl.DYNAMIC_DRAW);
      }
      if (ib !== curB) {
        curB = ib;
        gl.bindBuffer(gl.ARRAY_BUFFER, bufPosB);
        gl.bufferData(gl.ARRAY_BUFFER, scenes[ib].pos, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, bufColB);
        gl.bufferData(gl.ARRAY_BUFFER, scenes[ib].color, gl.DYNAMIC_DRAW);
      }
    };
    uploadPair(0, 0);

    // Load & sample all 5 approved illustrations into morphing point clouds
    loadAllStoryScenes()
      .then((loaded) => {
        if (disposed) return;
        scenes = loaded;
        curA = -1;
        curB = -1;
        uploadPair(0, Math.min(1, loaded.length - 1));
      })
      .catch(() => {
        // Keep 2026 cleanly visible if an image ever fails to load
      });

    const bind = (name: string, buf: WebGLBuffer, size: number) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uAspect = gl.getUniformLocation(prog, 'uAspect');
    const uMix = gl.getUniformLocation(prog, 'uMix');
    const uAssemble = gl.getUniformLocation(prog, 'uAssemble');
    const uPointer = gl.getUniformLocation(prog, 'uPointer');
    const uDpr = gl.getUniformLocation(prog, 'uDpr');
    const uBottomAlign = gl.getUniformLocation(prog, 'uBottomAlign');
    const uYearScene = gl.getUniformLocation(prog, 'uYearScene');
    const uFaceZoom = gl.getUniformLocation(prog, 'uFaceZoom');
    const uNoteScale = gl.getUniformLocation(prog, 'uNoteScale');
    const uNoteDissolve = gl.getUniformLocation(prog, 'uNoteDissolve');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let mouseX = 0;
    let mouseY = 0;
    let smX = 0;
    let smY = 0;
    const onMove = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(1, width)) * 2 - 1;
      mouseY = -((e.clientY / Math.max(1, height)) * 2 - 1);
    };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let rafId = 0;
    const startNow = performance.now();
    let lastNow = startNow;
    let smoothStage = 0;

    const render = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      const elapsed = (now - startNow) * 0.001;

      // Continuous single-swipe dive straight through the boy's head (no pause on zoomed face!):
      // 0: 2026 | 1..5: Scenes 1-5 | 5->6: Dive into head & immediately zoom out to Note 1 | 6..9: Note 1-3 -> Constellation Note
      const maxIdx = Math.max(0, scenes.length - 1); // 9
      const targetStage = Math.max(0, Math.min(maxIdx, stageRef.current));
      const inDive = smoothStage > 4.95 && smoothStage < 6.05 && targetStage >= 5;
      const lerpSpeed = inDive ? 1.25 : 4.5;
      smoothStage += (targetStage - smoothStage) * Math.min(1, dt * lerpSpeed);

      let ia = 0;
      let ib = 0;
      let mixAmt = 0;
      let faceZoom = 0;
      let noteScale = 1;
      let bottomAlign = 0;
      const noteDissolve = 0;

      if (smoothStage <= 5) {
        ia = Math.min(maxIdx, Math.floor(smoothStage));
        ib = Math.min(maxIdx, ia + 1);
        mixAmt = ib === ia ? 0 : smoothStage - ia;
        bottomAlign = smoothStage < 1 ? smoothStage : 1;
      } else if (smoothStage < 6) {
        const t = smoothStage - 5; // 0..1 continuous unbroken shot
        if (t < 0.45) {
          // First half: pure Scene 5 diving 5.2x straight into the boy's head (no text yet!)
          const u = t / 0.45;
          const eased = u * u * (3 - 2 * u);
          ia = 5;
          ib = 5;
          mixAmt = 0;
          faceZoom = eased;
          bottomAlign = 1 - eased;
        } else {
          // Second half: no pause — immediately emerge & zoom OUT from inside his head into Note 1
          const u = (t - 0.45) / 0.55;
          const eased = u * u * (3 - 2 * u);
          ia = 5;
          ib = Math.min(maxIdx, 6);
          mixAmt = eased;
          faceZoom = u < 0.35 ? 1 - u / 0.35 : 0;
          noteScale = u < 0.2 ? 0.28 : 0.28 + 0.72 * Math.min(1, (u - 0.2) / 0.8);
          bottomAlign = 0;
        }
      } else {
        // Note 1 -> Note 2 -> Note 3 -> For 2027 Constellation Note (all centered & razor-sharp!)
        ia = Math.min(maxIdx, Math.floor(smoothStage));
        ib = Math.min(maxIdx, ia + 1);
        mixAmt = ib === ia ? 0 : smoothStage - ia;
        bottomAlign = 0;
      }

      uploadPair(ia, ib);
      // Slow breathing wave applies to both "2026" (stage 0) and finale "2027" (stage 10)
      const yearScene = Math.max(
        Math.max(0, Math.min(1, 1 - smoothStage)),
        Math.max(0, Math.min(1, smoothStage - (maxIdx - 1)))
      );

      const rawA = Math.min(1, elapsed / 2.0);
      const assemble = 1 - Math.pow(1 - rawA, 3);
      smX += (mouseX - smX) * Math.min(1, dt * 3.0);
      smY += (mouseY - smY) * Math.min(1, dt * 3.0);

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      bind('aPosA', bufPosA, 3);
      bind('aColA', bufColA, 3);
      bind('aPosB', bufPosB, 3);
      bind('aColB', bufColB, 3);
      bind('aSeed', bufSeed, 2);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uAspect, Math.max(0.4, width / Math.max(1, height)));
      gl.uniform1f(uMix, mixAmt);
      gl.uniform1f(uAssemble, assemble);
      gl.uniform2f(uPointer, smX, smY);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uBottomAlign, bottomAlign);
      gl.uniform1f(uYearScene, yearScene);
      gl.uniform1f(uFaceZoom, faceZoom);
      gl.uniform1f(uNoteScale, noteScale);
      gl.uniform1f(uNoteDissolve, noteDissolve);
      gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      [bufPosA, bufColA, bufPosB, bufColB, bufSeed].forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, [stageRef]);

  return (
    <canvas
      ref={canvasRef}
      className="ny-cloud-canvas"
      aria-label="Our first meet story rendered in animated 3D point-cloud particles"
    />
  );
};
