import React from 'react';

interface AnimationControlsProps {
  isMuted: boolean;
  isVisible: boolean;
  onToggleAudio: () => void;
}

/**
 * Minimal single floating glass music toggle (mute / unmute).
 */
export const AnimationControls: React.FC<AnimationControlsProps> = ({
  isMuted,
  isVisible,
  onToggleAudio,
}) => {
  return (
    <div
      className={`controls-dock ${isVisible ? 'is-visible' : ''}`}
      role="region"
      aria-label="Music control"
    >
      <button
        type="button"
        className="control-btn control-btn-icon"
        onClick={onToggleAudio}
        aria-label={isMuted ? 'Unmute music' : 'Mute music'}
        aria-pressed={!isMuted}
        title={isMuted ? 'Unmute music' : 'Mute music'}
      >
        {isMuted ? (
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>
    </div>
  );
};
