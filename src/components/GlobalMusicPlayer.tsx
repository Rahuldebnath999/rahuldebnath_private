import React, { useEffect, useRef, useState } from 'react';

const SITE_MUSIC_SRC = '/site-music.mp3';

/**
 * Persistent site-wide background music player.
 * - Preloads immediately so playback starts right as the site opens (zero delay)
 * - Unlocks instantly on the very first user gesture if a mobile browser blocks autoplay
 * - Loops seamlessly across Project Picker, Chapter 1, and Chapter 2
 * - Exposes only a minimal circular Play/Pause logo icon in the lower bottom-right corner
 */
export const GlobalMusicPlayer: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.85;
    audio.loop = true;

    const tryPlay = () => {
      const promise = audio.play();
      if (promise !== undefined) {
        promise.catch(() => {
          // Browser blocked autoplay before user interaction — will start on first gesture
        });
      }
    };

    // Attempt immediate playback right on website open
    tryPlay();

    const onFirstGesture = () => {
      if (audio.paused) {
        tryPlay();
      }
    };

    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('touchstart', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.muted = false;
      audio.play().catch(() => {});
      setIsMuted(false);
      (window as unknown as { __SITE_MUTED__?: boolean }).__SITE_MUTED__ = false;
      window.dispatchEvent(new CustomEvent('site-sound-change', { detail: { muted: false } }));
      return;
    }
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
    (window as unknown as { __SITE_MUTED__?: boolean }).__SITE_MUTED__ = nextMuted;
    window.dispatchEvent(new CustomEvent('site-sound-change', { detail: { muted: nextMuted } }));
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={SITE_MUSIC_SRC}
        preload="auto"
        loop
        autoPlay
        playsInline
      />
      <button
        type="button"
        className="site-music-btn"
        onClick={toggleMute}
        aria-label={isMuted ? 'Sound on' : 'Sound off'}
        title={isMuted ? 'Sound on' : 'Sound off'}
      >
        {isMuted ? (
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>
    </>
  );
};
