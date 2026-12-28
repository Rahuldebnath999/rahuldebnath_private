import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackgroundParticles } from '../../components/BackgroundParticles';
import { BouquetCanvas, type BouquetCanvasHandle } from '../../components/BouquetCanvas';
import { AnimationControls } from '../../components/AnimationControls';
import { LoadingScreen } from '../../components/LoadingScreen';
import { LetterSection } from '../../components/LetterSection';
import { EnvelopeSection } from '../../components/EnvelopeSection';

interface BouquetProjectProps {
  onBack?: () => void;
}

export function BouquetProject({ onBack }: BouquetProjectProps) {
  const bouquetRef = useRef<BouquetCanvasHandle | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const letterCardRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0);
  const fullScrollRef = useRef(0);
  const letterCornerRef = useRef<{ x: number; y: number } | null>(null);
  const envelopeCornerRef = useRef<{ x: number; y: number } | null>(null);
  const tapTargetRef = useRef<{ x: number; y: number; expiresAt: number } | null>(null);
  const introActiveRef = useRef(true);

  const [bouquetReady, setBouquetReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [, setHasUnwrapped] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [letterVisible, setLetterVisible] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const showControlsTimer = window.setTimeout(() => setControlsVisible(true), 220);
    let lastScrollY = window.scrollY;

    const updateScrollState = () => {
      const vh = Math.max(1, window.innerHeight);
      const y = window.scrollY;
      if (tapTargetRef.current && Math.abs(y - lastScrollY) > 6) {
        tapTargetRef.current = null;
      }
      lastScrollY = y;

      const p = Math.max(0, Math.min(1, y / (vh * 0.92)));
      scrollProgressRef.current = p;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      fullScrollRef.current = Math.max(0, Math.min(1, y / maxScroll));

      if (letterCardRef.current) {
        const rect = letterCardRef.current.getBoundingClientRect();
        const targetPxX = rect.right - 12;
        const targetPxY = rect.top + 8;
        letterCornerRef.current = {
          x: (targetPxX / Math.max(1, window.innerWidth)) * 2 - 1,
          y: -((targetPxY / vh) * 2 - 1),
        };
      }

      const envEl = document.querySelector('.env-wrapper');
      if (envEl) {
        const er = envEl.getBoundingClientRect();
        envelopeCornerRef.current = {
          x: ((er.right - 24) / Math.max(1, window.innerWidth)) * 2 - 1,
          y: -(((er.top + 18) / vh) * 2 - 1),
        };
      }

      setScrolledPastHero(p > 0.18);
      if (p > 0.48) setLetterVisible(true);
    };

    // Start the piano music immediately on the loading screen (and keep looping forever)
    const tryStartAudio = () => {
      const el = audioElRef.current;
      if (!el || el.dataset.userMuted || !el.paused) return;
      if (el) el.volume = 1;
      el.muted = false;
      el.play()
        .then(() => setIsMuted(false))
        .catch(() => setIsMuted(true));
    };
    tryStartAudio();

    const handleGlobalTap = (e: PointerEvent) => {
      // Unlock audio immediately on the very first touch/hold (even on the loading screen)
      tryStartAudio();
      if (introActiveRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('.controls-dock')) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      tapTargetRef.current = {
        x: (e.clientX / vw) * 2 - 1,
        y: -((e.clientY / vh) * 2 - 1),
        expiresAt: performance.now() + 9000,
      };
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    window.addEventListener('pointerdown', handleGlobalTap, { passive: true });
    window.addEventListener('touchstart', tryStartAudio, { passive: true });

    return () => {
      window.clearTimeout(showControlsTimer);
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      window.removeEventListener('pointerdown', handleGlobalTap);
      window.removeEventListener('touchstart', tryStartAudio);
      audioElRef.current?.pause();
    };
  }, []);

  const handleReady = useCallback(() => {
    setBouquetReady(true);
    bouquetRef.current?.setPaused(true);
  }, []);

  const handleUnwrap = useCallback(() => {
    window.scrollTo(0, 0);
    scrollProgressRef.current = 0;
    fullScrollRef.current = 0;
    tapTargetRef.current = null;
    introActiveRef.current = false;
    setHasUnwrapped(true);
    bouquetRef.current?.replay();
    // Will auto-play cleanly once /music.mp3 is added!
    const el = audioElRef.current;
    if (el && el.src) {
      if (el) el.volume = 1;
      el.muted = false;
      el.play()
        .then(() => setIsMuted(false))
        .catch(() => setIsMuted(true));
    }
  }, []);

  const handleLoaderFinished = useCallback(() => {
    setShowLoader(false);
  }, []);

  const handleComplete = useCallback(() => {
    // Bloom finished — idle swaying continues smoothly
  }, []);

  const handleToggleAudio = useCallback(async () => {
    const el = audioElRef.current;
    if (!el) return;
    if (isMuted) {
      delete el.dataset.userMuted;
      el.muted = false;
      try {
        await el.play();
        setIsMuted(false);
      } catch {
        setIsMuted(true);
      }
    } else {
      el.dataset.userMuted = '1';
      el.muted = true;
      el.pause();
      setIsMuted(true);
    }
  }, [isMuted]);

  const scrollToLetter = useCallback(() => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
  }, []);

  return (
    <main className="scene-shell">
      {/* Custom song element — ready for your audio file at /public/music.mp3 */}
      <audio
        ref={audioElRef}
        src="/music.mp3"
        autoPlay
        loop
        preload="auto"
        playsInline
        onEnded={(e) => {
          const el = e.currentTarget;
          el.currentTime = 0;
          if (!el.dataset.userMuted) {
            el.play().catch(() => {});
          }
        }}
      />

      <div className="ambient-backdrop is-breathing" aria-hidden="true" />
      <BackgroundParticles reducedMotion={reducedMotion} />
      <div className="scene-vignette" aria-hidden="true" />

      <div className={`bouquet-canvas-layer ${showLoader ? 'is-above-loader' : scrolledPastHero ? 'is-pass-through' : ''}`}>
        <BouquetCanvas
          ref={bouquetRef}
          reducedMotion={reducedMotion}
          onComplete={handleComplete}
          onReady={handleReady}
          scrollProgressRef={scrollProgressRef}
          fullScrollRef={fullScrollRef}
          letterCornerRef={letterCornerRef}
          envelopeCornerRef={envelopeCornerRef}
          tapTargetRef={tapTargetRef}
          introActiveRef={introActiveRef}
        />
      </div>

      <div className="scroll-story">
        <section className="hero-section" aria-label="Flower bouquet">
          <button
            type="button"
            className={`scroll-cue ${scrolledPastHero || showLoader ? 'is-hidden' : ''}`}
            onClick={scrollToLetter}
            aria-label="Scroll down to read the letter"
          >
            <span className="scroll-cue-text">A note awaits</span>
            <span className="scroll-cue-arrow" aria-hidden="true">↓</span>
          </button>
        </section>

        <LetterSection ref={letterCardRef} visible={letterVisible} />
        <EnvelopeSection />
      </div>

      <AnimationControls
        isMuted={isMuted}
        isVisible={controlsVisible}
        onToggleAudio={handleToggleAudio}
      />

      {onBack && (
        <button
          type="button"
          className="project-back-btn"
          onClick={() => {
            audioElRef.current?.pause();
            onBack();
          }}
          aria-label="Back to chapters"
        >
          ← Chapters
        </button>
      )}

      {showLoader && (
        <LoadingScreen
          ready={bouquetReady}
          onUnwrap={handleUnwrap}
          onFinished={handleLoaderFinished}
        />
      )}
    </main>
  );
}

export default BouquetProject;
