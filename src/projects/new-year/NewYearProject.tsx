import React, { useEffect, useRef } from 'react';
import { NewYearPointCloud } from './NewYearPointCloud';
import { STORY_SCENES } from './storyScenes';
import './newYear.css';

interface NewYearProjectProps {
  onBack: () => void;
}

/**
 * Chapter 2: "New Year Wish"
 * 100% PURE 3D particle film — zero underlying photos, zero dots, zero captions.
 * Every swipe snaps cleanly onto the next scene so the 42,000 particles lock
 * razor-sharp into the exact lineart before swirling into the next scene!
 */
export const NewYearProject: React.FC<NewYearProjectProps> = ({ onBack }) => {
  const stageRef = useRef(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTop = 0;

    const onScroll = () => {
      const vh = Math.max(1, scroller.clientHeight);
      const maxScroll = Math.max(1, (STORY_SCENES.length - 1) * vh);
      const p = Math.max(0, Math.min(1, scroller.scrollTop / maxScroll));
      stageRef.current = p * (STORY_SCENES.length - 1);
    };

    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <main className="ny-page" aria-label="New Year Wish">
      <div className="ny-vignette" aria-hidden="true" />

      <button
        type="button"
        className="project-back-btn"
        onClick={onBack}
        aria-label="Back to chapters"
      >
        ← Chapters
      </button>

      {/* 100% pure 42,000-grain WebGL 3D point cloud */}
      <div className="ny-cloud-layer">
        <NewYearPointCloud stageRef={stageRef} />
      </div>

      {/* Invisible vertical scroll-snap track */}
      <div ref={scrollerRef} className="ny-snap-scroller" aria-label="Story scroll track">
        {STORY_SCENES.map((scene) => (
          <section key={scene.id} className="ny-snap-stop" aria-hidden="true" />
        ))}
      </div>
    </main>
  );
};
