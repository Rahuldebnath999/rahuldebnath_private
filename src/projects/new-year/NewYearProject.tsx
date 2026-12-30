import React, { useEffect, useRef, useState } from 'react';
import { NewYearPointCloud } from './NewYearPointCloud';
import { NoteStarsBackground } from './NoteStarsBackground';
import { NewYearFireworks } from './NewYearFireworks';
import { RotatingParticleHeart } from './RotatingParticleHeart';
import { ConstellationSky } from './ConstellationSky';
import {
  MidnightFlipCountdown,
  NEW_YEAR_UNLOCK_MS,
} from './MidnightFlipCountdown';
import { STORY_SCENES } from './storyScenes';
import './newYear.css';

interface NewYearProjectProps {
  onBack: () => void;
  onUnlockedChange?: (unlocked: boolean) => void;
}

/** Flip to `true` when ready to re-enable the midnight Fliqlo countdown lock */
const COUNTDOWN_ENABLED = true;

function isAlreadyUnlocked(): boolean {
  if (!COUNTDOWN_ENABLED) return true;
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') return true;
  }
  return Date.now() >= NEW_YEAR_UNLOCK_MS;
}

/**
 * Chapter 2: "New Year Wish"
 * Locked behind a Fliqlo-inspired flip countdown (HH · MM · SS) until 12:00 AM Jan 1, 2027.
 * At midnight, the clock dissolves into stardust particles and reveals the full story!
 */
export const NewYearProject: React.FC<NewYearProjectProps> = ({
  onBack,
  onUnlockedChange,
}) => {
  const [unlocked, setUnlocked] = useState<boolean>(() => isAlreadyUnlocked());
  const stageRef = useRef(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [constellationsActive, setConstellationsActive] = useState(false);
  const [wishBoxOpen, setWishBoxOpen] = useState(false);
  const [showBackBtn, setShowBackBtn] = useState(true);

  useEffect(() => {
    onUnlockedChange?.(unlocked);
  }, [unlocked, onUnlockedChange]);

  useEffect(() => {
    if (!unlocked) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTop = 0;

    // Last scene (index 9) displays the "For 2027" particle note alongside Libra & Capricorn
    const maxStops = STORY_SCENES.length - 1;

    const onScroll = () => {
      const vh = Math.max(1, scroller.clientHeight);
      const maxScroll = Math.max(1, maxStops * vh);
      const p = Math.max(0, Math.min(1, scroller.scrollTop / maxScroll));
      const stage = p * maxStops;
      stageRef.current = stage;
      setConstellationsActive((prev) => {
        // Active strictly on the constellation page (stage 9), fading away as finale 2027 begins
        const next = stage >= 8.55 && stage < 9.55;
        return prev === next ? prev : next;
      });
      setShowBackBtn((prev) => {
        const next = stage < 0.35;
        return prev === next ? prev : next;
      });
    };

    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [unlocked]);

  if (!unlocked) {
    return (
      <MidnightFlipCountdown
        onBack={onBack}
        onUnlock={() => setUnlocked(true)}
      />
    );
  }

  return (
    <main className="ny-page" aria-label="New Year Wish">
      <div className="ny-vignette" aria-hidden="true" />

      <button
        type="button"
        className={`project-back-btn${showBackBtn ? '' : ' is-hidden'}`}
        onClick={onBack}
        aria-label="Back to chapters"
        tabIndex={showBackBtn ? 0 : -1}
      >
        ← Chapters
      </button>

      {/* Twinkling & falling stars that fade in strictly behind the particle note texts */}
      <NoteStarsBackground stageRef={stageRef} />

      {/* Graceful champagne-gold & blush firecrackers on the finale 2027 slide */}
      <NewYearFireworks stageRef={stageRef} />

      {/* Rotating 3D pink-red particle heart beneath "At the very end, I wish you a Happy New Year babe" */}
      <RotatingParticleHeart stageRef={stageRef} />

      {/* 100% pure 42,000-grain WebGL 3D point cloud (fades cleanly when particle wish box is open) */}
      <div className={`ny-cloud-layer${wishBoxOpen ? ' is-hidden' : ''}`}>
        <NewYearPointCloud stageRef={stageRef} />
      </div>

      {/* Interactive Libra (Wishes) & Capricorn (Promises) constellation sky after Note 3 */}
      <ConstellationSky
        active={constellationsActive}
        onModalChange={setWishBoxOpen}
      />

      {/* Invisible vertical scroll-snap track: 2026 -> Scenes 1-5 -> dive through head -> Note 1-3 -> For 2027 + Constellations */}
      <div ref={scrollerRef} className="ny-snap-scroller" aria-label="Story scroll track">
        {STORY_SCENES.map((scene) => (
          <section key={scene.id} className="ny-snap-stop" aria-hidden="true" />
        ))}
      </div>
    </main>
  );
};
