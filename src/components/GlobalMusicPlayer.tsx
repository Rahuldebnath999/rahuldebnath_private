import React, { useEffect, useRef, useState } from 'react';

const SITE_MUSIC_SRC = '/site-music.mp3';

interface GlobalMusicPlayerProps {
  /** Only play & show Sound On/Off inside Chapter 2 ("New Year Wish"). Keeps audio preloaded always for 0ms start! */
  enabled: boolean;
}

/**
 * Chapter 2 ("New Year Wish") music player.
 * - Always preloaded in memory so clicking "New Year Wish" starts playback immediately (zero delay)
 * - Silent on the Chapter Picker and completely paused inside Chapter 1 ("For You My Babeee")
 * - Minimal circular Sound On/Off speaker icon in the lower bottom-right corner
 */
export const GlobalMusicPlayer: React.FC<GlobalMusicPlayerProps> = ({ enabled }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.85;
    audio.loop = true;

    if (!enabled) {
      audio.pause();
      audio.currentTime = 0;
      return;
    }

    const tryPlay = () => {
      const promise = audio.play();
      if (promise !== undefined) {
        promise.catch(() => {
          // Will unlock on next gesture if blocked
        });
      }
    };

    tryPlay();

    const onGesture = () => {
      if (audio.paused) {
        tryPlay();
      }
    };

    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('touchstart', onGesture);
    };
  }, [enabled]);

  // Also allow synchronous start directly from the Chapter Picker click handler (0ms iOS/Android start)
  useEffect(() => {
    const onDirectStart = () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.volume = 0.85;
      audio.loop = true;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    };
    window.addEventListener('start-new-year-music', onDirectStart);
    return () => window.removeEventListener('start-new-year-music', onDirectStart);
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
        playsInline
      />
      {enabled && (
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
      )}
    </>
  );
};
