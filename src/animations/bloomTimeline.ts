import gsap from 'gsap';
import {
  addStemAndLeafAnimations,
  prepareStemsAndLeaves,
  setStemsAndLeavesFinal,
} from './stemGrowth';
import {
  addPetalBloomAnimations,
  prepareTulipBuds,
  setTulipsFinal,
  startIdleBreeze,
} from './petalAnimations';

export interface BloomController {
  timeline: gsap.core.Timeline;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  destroy: () => void;
}

interface BloomCallbacks {
  onPhaseChange?: (phase: 'atmosphere' | 'growing' | 'blooming' | 'complete') => void;
  onComplete?: () => void;
  reducedMotion?: boolean;
}

/**
 * Orchestrates the complete 6-phase cinematic blooming timeline:
 * Phase 1: Dark atmosphere & ambient radial backlight
 * Phase 2: Stems grow upward from bottom center
 * Phase 3: Leaves unfold + calligraphy ribbon tie wraps bouquet waist
 * Phase 4: Tulip buds appear closed
 * Phase 5: Petals open individually in staggered sequence
 * Phase 6: Final bouquet sway, petal breathing & apology message reveal
 */
export function createBloomController(
  svgRoot: SVGSVGElement,
  backdropGlowEl: HTMLElement | null,
  callbacks: BloomCallbacks = {}
): BloomController {
  let stopIdle: (() => void) | null = null;
  let idlePaused = false;
  let activeTimeline: gsap.core.Timeline | null = null;

  const stopAllIdle = () => {
    if (stopIdle) {
      stopIdle();
      stopIdle = null;
    }
    gsap.killTweensOf(
      svgRoot.querySelectorAll(
        '.flower-head, .petal-group, .stamen-arm, .lily-bud-group, .leaf-group, .bouquet-wrap-back, .bouquet-wrap-front, .bouquet-ribbon-group, .lily-stamens'
      )
    );
  };

  if (callbacks.reducedMotion) {
    if (backdropGlowEl) gsap.set(backdropGlowEl, { opacity: 1, scale: 1 });
    setStemsAndLeavesFinal(svgRoot);
    setTulipsFinal(svgRoot);
    callbacks.onPhaseChange?.('complete');
    callbacks.onComplete?.();

    const noopTl = gsap.timeline();
    return {
      timeline: noopTl,
      pause: () => undefined,
      resume: () => undefined,
      replay: () => {
        callbacks.onComplete?.();
      },
      destroy: () => {
        noopTl.kill();
      },
    };
  }

  const buildAndPlay = (): gsap.core.Timeline => {
    stopAllIdle();
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }

    // Reset initial hidden state cleanly for crisp replayability
    if (backdropGlowEl) {
      gsap.set(backdropGlowEl, { opacity: 0.08, scale: 0.82 });
    }
    prepareStemsAndLeaves(svgRoot);
    prepareTulipBuds(svgRoot);

    const tl = gsap.timeline({
      onComplete: () => {
        callbacks.onPhaseChange?.('complete');
        callbacks.onComplete?.();
        stopIdle = startIdleBreeze(svgRoot);
        if (idlePaused) {
          gsap.globalTimeline.pause();
        }
      },
    });

    // Phase 1 — Initial atmosphere glow slowly breathes to life
    tl.call(() => callbacks.onPhaseChange?.('atmosphere'), [], 0);
    if (backdropGlowEl) {
      tl.to(
        backdropGlowEl,
        {
          opacity: 1,
          scale: 1,
          duration: 2.2,
          ease: 'sine.out',
        },
        0.1
      );
    }

    // Phase 2 & 3 — Stems grow upward, leaves unfold, bouquet ribbon ties
    tl.call(() => callbacks.onPhaseChange?.('growing'), [], 0.55);
    addStemAndLeafAnimations(tl, svgRoot);

    // Phase 4 & 5 — Buds form closed, then petals bloom one by one
    tl.call(() => callbacks.onPhaseChange?.('blooming'), [], 2.0);
    addPetalBloomAnimations(tl, svgRoot);

    // Short poised pause right as the last petal settles before revealing the message
    tl.to({}, { duration: 0.35 });

    activeTimeline = tl;
    return tl;
  };

  let tl = buildAndPlay();

  return {
    get timeline() {
      return tl;
    },
    pause: () => {
      idlePaused = true;
      if (tl.isActive() || tl.progress() < 1) {
        tl.pause();
      } else {
        gsap.globalTimeline.pause();
      }
    },
    resume: () => {
      idlePaused = false;
      gsap.globalTimeline.resume();
      if (tl.progress() < 1) {
        tl.resume();
      }
    },
    replay: () => {
      idlePaused = false;
      gsap.globalTimeline.resume();
      tl = buildAndPlay();
    },
    destroy: () => {
      stopAllIdle();
      activeTimeline?.kill();
      gsap.globalTimeline.resume();
    },
  };
}
