import React from 'react';
import { StarfieldBackground } from './StarfieldBackground';

export type ProjectId = 'bouquet' | 'new-year';

interface ProjectPickerProps {
  onSelect: (project: ProjectId) => void;
}

/**
 * Compact mobile-first chapter picker styled with the Uiverse
 * glowing rounded button & bouncy jelly squash-and-stretch animation.
 */
export const ProjectPicker: React.FC<ProjectPickerProps> = ({ onSelect }) => {
  return (
    <main className="picker-shell" aria-label="Choose a chapter">
      <StarfieldBackground />
      <div className="picker-aura" aria-hidden="true" />
      <div className="picker-inner">
        <p className="picker-eyebrow">Choose a chapter</p>

        <div className="picker-list">
          <button
            type="button"
            className="jelly-btn jelly-btn-bouquet"
            onClick={() => onSelect('bouquet')}
            aria-label="Open For You My Babeee"
          >
            <span className="jelly-btn-label">For You My Babeee</span>
            <span className="jelly-btn-sub">A Bouquet of Apologies</span>
          </button>

          <button
            type="button"
            className="jelly-btn jelly-btn-newyear"
            onClick={() => onSelect('new-year')}
            aria-label="Open New Year Wish"
          >
            <span className="jelly-btn-label">New Year Wish</span>
            <span className="jelly-btn-sub">2027</span>
          </button>
        </div>
      </div>
    </main>
  );
};
