import { useEffect, useRef, useState } from 'react';

type EnvelopeStage = 'closed' | 'flapOpen' | 'cardOut' | 'cardOpen';

export function EnvelopeSection() {
  const [stage, setStage] = useState<EnvelopeStage>('closed');
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => clearTimers, []);

  const handleEnvelopeTap = () => {
    if (stage !== 'closed') return;
    clearTimers();
    setStage('flapOpen');
    schedule(() => setStage('cardOut'), 620);
  };

  const handleLetterTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (stage === 'cardOut') {
      clearTimers();
      setStage('cardOpen');
    } else if (stage === 'closed') {
      handleEnvelopeTap();
    }
  };

  const handleCloseLetter = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    clearTimers();
    setStage('cardOut');
    schedule(() => setStage('flapOpen'), 520);
    schedule(() => setStage('closed'), 1280);
  };

  return (
    <section className="envelope-section" aria-label="A sealed envelope for you">
      <div className={`envelope-stage is-${stage}`}>
        {/* 3D Interactive Envelope */}
        <div
          className="env-wrapper"
          onClick={handleEnvelopeTap}
          role={stage === 'closed' ? 'button' : undefined}
          tabIndex={stage === 'closed' ? 0 : undefined}
          aria-label={stage === 'closed' ? 'Tap to open the envelope' : undefined}
          onKeyDown={(e) => {
            if (stage === 'closed' && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              handleEnvelopeTap();
            }
          }}
        >
          <div className="env-back" aria-hidden="true" />

          <button
            type="button"
            className="env-card"
            onClick={handleLetterTap}
            aria-label={
              stage === 'cardOut'
                ? 'Tap to open the letter'
                : 'Letter inside envelope'
            }
          >
            <div className="env-card-cover">
              <span className="env-card-border" aria-hidden="true" />
              <span className="env-card-mark">Open Me</span>
              <span className="env-card-flourish" aria-hidden="true">✦</span>
            </div>
          </button>

          <div className="env-pocket" aria-hidden="true">
            <span className="env-fold env-fold-l" />
            <span className="env-fold env-fold-r" />
            <span className="env-fold env-fold-b" />
          </div>

          <div className="env-flap" aria-hidden="true" />

          <span className="env-seal" aria-hidden="true">
            <span className="env-seal-inner">♥</span>
          </span>
        </div>

        <p className="env-hint">
          {stage === 'closed' && 'Tap the envelope'}
          {stage === 'cardOut' && 'Tap the letter'}
          {(stage === 'flapOpen' || stage === 'cardOpen') && '\u00A0'}
        </p>

        {/* Option C — Ivory Cotton & Pressed Flowers Keepsake Scrapbook Letter */}
        <div
          className={`open-card-backdrop ${stage === 'cardOpen' ? 'is-open' : ''}`}
          onClick={handleCloseLetter}
          aria-hidden={stage !== 'cardOpen'}
        >
          <article
            className="optc-sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="My Favourite Moments keepsake letter"
          >
            {/* Delicate pressed-flower botanical shadows */}
            <div className="optc-floral-shadow optc-floral-tl" aria-hidden="true" />
            <div className="optc-floral-shadow optc-floral-tr" aria-hidden="true" />

            {/* Double thin cotton-paper border */}
            <span className="optc-border-outer" aria-hidden="true" />
            <span className="optc-border-inner" aria-hidden="true" />

            <button
              type="button"
              className="open-letter-close"
              onClick={handleCloseLetter}
              aria-label="Fold letter back into envelope"
            >
              Fold back
            </button>

            <div className="optc-content">
              <header className="optc-header">
                <h2 className="optc-title">My Favourite Moments</h2>
                <p className="optc-subtitle">Always &amp; Forever</p>
              </header>

              {/* Hero upper-center slightly tilted Polaroid */}
              <figure className="optc-polaroid optc-hero-photo">
                <span className="optc-tape optc-tape-top" aria-hidden="true" />
                <div className="optc-photo-frame optc-frame-hero">
                  <img
                    src="/memories/photo1.jpg"
                    alt="Playful cheek squeeze together"
                    className="optc-img-p1"
                  />
                </div>
                <figcaption className="optc-caption">
                  silly faces &amp; my favourite cheeks
                </figcaption>
              </figure>

              {/* Editorial middle row: Handwritten mini-note left + overlapping snapshots right */}
              <div className="optc-collage-row">
                <div className="optc-mini-note">
                  <p className="optc-mini-text">
                    Every little moment with you feels like home — soft smiles,
                    warm hands, and a heart I never want to let go of.
                  </p>
                </div>

                <div className="optc-right-stack">
                  <figure className="optc-polaroid optc-snap-top">
                    <span className="optc-tape optc-tape-tl" aria-hidden="true" />
                    <span className="optc-tape optc-tape-tr" aria-hidden="true" />
                    <div className="optc-photo-frame optc-frame-snap">
                      <img
                        src="/memories/photo2.jpg"
                        alt="A sweet kiss on the cheek"
                        className="optc-img-p2"
                      />
                    </div>
                    <figcaption className="optc-caption optc-caption-sm">
                      a kiss for my whole world
                    </figcaption>
                  </figure>

                  <figure className="optc-polaroid optc-snap-bottom">
                    <span className="optc-tape optc-tape-br" aria-hidden="true" />
                    <div className="optc-photo-frame optc-frame-snap">
                      <img
                        src="/memories/photo3.jpg"
                        alt="Resting gently on his shoulder holding hands"
                        className="optc-img-p3"
                      />
                    </div>
                    <figcaption className="optc-caption optc-caption-sm">
                      right where you belong
                    </figcaption>
                  </figure>
                </div>
              </div>

              {/* Teddy tucked neatly in the bottom-left corner (NOT in the middle!) */}
              <div className="optc-teddy-corner" aria-label="Plush teddy charm">
                <div className="optc-teddy-slot">
                  <img
                    src="/memories/teddy.png"
                    alt="Cute fluffy plush keychain teddy with a blue scarf"
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
