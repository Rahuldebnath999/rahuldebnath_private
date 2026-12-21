import React from 'react';

interface FinalMessageProps {
  visible: boolean;
  totalLanguages: number;
  indianLanguages: number;
}

/**
 * Minimal, emotional apology message gradually revealed beneath the bouquet
 * once every tulip has completely bloomed.
 */
export const FinalMessage: React.FC<FinalMessageProps> = ({
  visible,
  totalLanguages,
  indianLanguages,
}) => {
  return (
    <section
      className={`final-message ${visible ? 'is-visible' : ''}`}
      aria-live="polite"
    >
      <h1 className="final-heading">I&apos;m Sorry</h1>
      <p className="final-subtitle">
        If I could say sorry in every language of the world, I still
        wouldn&apos;t have enough words.
      </p>
      <p className="final-meta">
        Woven from {totalLanguages} languages &middot; all {indianLanguages}{' '}
        scheduled Indian languages &amp; {totalLanguages - indianLanguages} across
        the world
      </p>
    </section>
  );
};
