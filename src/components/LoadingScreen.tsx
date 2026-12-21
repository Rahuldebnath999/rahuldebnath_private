import { useCallback, useEffect, useRef, useState } from 'react';

interface LoadingScreenProps {
  ready: boolean;
  onUnwrap: () => void;
  onFinished: () => void;
}

/**
 * Option B — Fully Animated Pearl Ivory & Dusty-Rose Silk Cross-Ribbon Intro.
 * Zero static photos: the linen lid, stitched dusty-rose satin bands, and multi-layered
 * sculpted bow are all animated in SVG/CSS so the knot genuinely loosens, the loops
 * pull apart, the bands sweep off-frame (vertical up, horizontal left), and the
 * ivory lid swings open to the right right as the 3D bouquet begins to bloom.
 */
export function LoadingScreen({ ready, onUnwrap, onFinished }: LoadingScreenProps) {
  const holdingRef = useRef(false);
  const rafRef = useRef(0);
  const lastNowRef = useRef(0);
  const holdRef = useRef(0);

  const [hold, setHold] = useState(0); // 0 -> 1 live bow pull tension
  const [holding, setHolding] = useState(false);
  const [phase, setPhase] = useState<'tied' | 'untying' | 'opening' | 'done'>('tied');

  const triggerUnwrap = useCallback(() => {
    holdingRef.current = false;
    setHolding(false);
    setHold(1);
    holdRef.current = 1;
    setPhase('untying');

    // ~0.78s for knot unravel & satin bands whipping off-frame
    window.setTimeout(() => {
      setPhase('opening');
      onUnwrap();
    }, 780);

    // Unmount smoothly once the lid swings past the right edge
    window.setTimeout(() => {
      setPhase('done');
      onFinished();
    }, 1920);
  }, [onUnwrap, onFinished]);

  useEffect(() => {
    const tick = (now: number) => {
      const dt = lastNowRef.current ? Math.min(0.05, (now - lastNowRef.current) * 0.001) : 0;
      lastNowRef.current = now;

      if (phase === 'tied') {
        if (holdingRef.current) {
          const next = Math.min(1, holdRef.current + dt / 0.85);
          holdRef.current = next;
          setHold(next);
          if (next >= 1) {
            triggerUnwrap();
            return;
          }
        } else if (holdRef.current > 0) {
          const next = Math.max(0, holdRef.current - dt * 1.6);
          holdRef.current = next;
          setHold(next);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, triggerUnwrap]);

  const startHold = (e: React.PointerEvent<HTMLElement>) => {
    if (!ready || phase !== 'tied') return;
    holdingRef.current = true;
    setHolding(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const endHold = () => {
    if (!holdingRef.current || phase !== 'tied') return;
    holdingRef.current = false;
    setHolding(false);
    if (holdRef.current >= 0.58) {
      triggerUnwrap();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!ready || phase !== 'tied') return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!holdingRef.current) {
        holdingRef.current = true;
        setHolding(true);
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      endHold();
    }
  };

  const isUntying = phase === 'untying' || phase === 'opening' || phase === 'done';
  const isOpening = phase === 'opening' || phase === 'done';

  return (
    <div
      className={`optb-intro ${isOpening ? 'is-opening' : ''}`}
      role="dialog"
      aria-label="Hold the ribbon to open"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Hinged 3D Pearl-Ivory Linen Gift-Box Lid */}
      <div className={`optb-lid ${isOpening ? 'is-swung-open' : ''}`}>
        <div className="optb-linen-grain" aria-hidden="true" />
        <div className="optb-studio-light" aria-hidden="true" />

        {/* Quiet serif whisper revealed on the bare ivory lid as the ribbon clears */}
        <p className={`optb-lid-mark ${isUntying ? 'is-revealed' : ''}`}>
          For You My Babeee
        </p>

        {/* Vertical Dusty-Rose Satin Band (asymmetrical editorial position like Option B) */}
        <div
          className={`optb-ribbon-v ${isUntying ? 'is-swept-up' : ''}`}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onPointerLeave={endHold}
          style={{
            transform: isUntying ? undefined : `translate(-50%, ${-hold * 44}px)`,
          }}
          aria-hidden="true"
        />

        {/* Horizontal Dusty-Rose Satin Band (lower-middle third like Option B) */}
        <div
          className={`optb-ribbon-h ${isUntying ? 'is-swept-left' : ''}`}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onPointerLeave={endHold}
          style={{
            transform: isUntying ? undefined : `translate(${-hold * 52}px, -50%)`,
          }}
          aria-hidden="true"
        />

        {/* Animated Sculptural Dusty-Rose Satin Two-Loop Bow */}
        <button
          type="button"
          className={`optb-bow-btn ${isUntying ? 'is-untying' : ''} ${ready ? 'is-ready' : ''} ${holding ? 'is-holding' : ''}`}
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerCancel={endHold}
          onPointerLeave={endHold}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          aria-label="Hold the ribbon to open"
          style={{
            transform: isUntying
              ? undefined
              : `translate(-50%, -33.1%) scale(${1 + hold * 0.08}) rotate(${-hold * 5}deg)`,
          }}
        >
          <svg
            className="optb-bow-svg"
            viewBox="0 0 440 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <filter id="optbShadow" x="-25%" y="-25%" width="150%" height="165%">
                <feDropShadow dx="-6" dy="14" stdDeviation="10" floodColor="#5a3840" floodOpacity="0.28" />
              </filter>

              {/* Soft dusty-rose silk gradients matching Option B */}
              <linearGradient id="optbLoopL" x1="0.05" y1="0" x2="0.95" y2="1">
                <stop offset="0%" stopColor="#b07a84" />
                <stop offset="28%" stopColor="#dca9b2" />
                <stop offset="52%" stopColor="#f8e5e8" />
                <stop offset="78%" stopColor="#c98e99" />
                <stop offset="100%" stopColor="#9c646f" />
              </linearGradient>
              <linearGradient id="optbLoopR" x1="0.1" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stopColor="#a7707b" />
                <stop offset="26%" stopColor="#dfadb6" />
                <stop offset="50%" stopColor="#fcedf0" />
                <stop offset="76%" stopColor="#cd939e" />
                <stop offset="100%" stopColor="#975f6a" />
              </linearGradient>
              <linearGradient id="optbInner" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c4b55" />
                <stop offset="100%" stopColor="#b8848e" />
              </linearGradient>
              <linearGradient id="optbTailL" x1="0.6" y1="0" x2="0.1" y2="1">
                <stop offset="0%" stopColor="#a8727d" />
                <stop offset="30%" stopColor="#dca9b2" />
                <stop offset="54%" stopColor="#f3dbe0" />
                <stop offset="86%" stopColor="#c58a95" />
                <stop offset="100%" stopColor="#a06873" />
              </linearGradient>
              <linearGradient id="optbTailR" x1="0.3" y1="0" x2="0.9" y2="1">
                <stop offset="0%" stopColor="#a06a75" />
                <stop offset="32%" stopColor="#dfadb6" />
                <stop offset="58%" stopColor="#f6dfe3" />
                <stop offset="88%" stopColor="#c88e99" />
                <stop offset="100%" stopColor="#9e6772" />
              </linearGradient>
              <radialGradient id="optbKnot" cx="38%" cy="28%" r="74%">
                <stop offset="0%" stopColor="#fff3f5" />
                <stop offset="38%" stopColor="#e2b2ba" />
                <stop offset="78%" stopColor="#b87e89" />
                <stop offset="100%" stopColor="#89535e" />
              </radialGradient>
            </defs>

            <g filter="url(#optbShadow)">
              {/* Left & right angled cut tails */}
              <path
                className="optb-tail-l"
                d="M204 128 C170 176, 120 248, 72 302 L120 326 C158 264, 192 194, 218 140 Z"
                fill="url(#optbTailL)"
                stroke="#9a626d"
                strokeOpacity="0.35"
                strokeWidth="1"
                style={!isUntying && hold > 0 ? { transform: `translate(${-hold * 16}px, ${hold * 24}px) rotate(${hold * 9}deg)` } : undefined}
              />
              <path
                className="optb-tail-r"
                d="M234 128 C268 176, 318 248, 366 302 L318 326 C280 264, 246 194, 220 140 Z"
                fill="url(#optbTailR)"
                stroke="#9a626d"
                strokeOpacity="0.35"
                strokeWidth="1"
                style={!isUntying && hold > 0 ? { transform: `translate(${hold * 16}px, ${hold * 26}px) rotate(${-hold * 9}deg)` } : undefined}
              />

              {/* Subtle dark inner fold pockets for realistic 3D thickness */}
              <path
                d="M204 120 C152 142, 92 146, 70 112 C62 100, 80 92, 114 100 C150 108, 182 114, 206 118 Z"
                fill="url(#optbInner)"
              />
              <path
                d="M234 120 C286 142, 346 146, 368 112 C376 100, 358 92, 324 100 C288 108, 256 114, 232 118 Z"
                fill="url(#optbInner)"
              />

              {/* Sculpted Left Satin Loop */}
              <path
                className="optb-loop-l"
                d="M205 118 C164 56, 86 24, 58 64 C40 90, 66 130, 116 134 C154 137, 186 130, 208 124 Z"
                fill="url(#optbLoopL)"
                stroke="#9e6671"
                strokeOpacity="0.3"
                strokeWidth="1"
                style={!isUntying && hold > 0 ? { transform: `translate(${-hold * 20}px, ${hold * 8}px) rotate(${-hold * 13}deg) scaleX(${1 + hold * 0.16})` } : undefined}
              />
              <path
                d="M196 114 C158 70, 102 46, 74 66"
                stroke="#fff7f9"
                strokeOpacity="0.58"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Sculpted Right Satin Loop */}
              <path
                className="optb-loop-r"
                d="M233 118 C274 56, 352 24, 380 64 C398 90, 372 130, 322 134 C284 137, 252 130, 230 124 Z"
                fill="url(#optbLoopR)"
                stroke="#9e6671"
                strokeOpacity="0.3"
                strokeWidth="1"
                style={!isUntying && hold > 0 ? { transform: `translate(${hold * 16}px, ${-hold * 6}px) rotate(${hold * 11}deg) scaleX(${1 - hold * 0.14})` } : undefined}
              />
              <path
                d="M242 114 C280 70, 336 46, 364 66"
                stroke="#fff9fa"
                strokeOpacity="0.62"
                strokeWidth="2.8"
                strokeLinecap="round"
              />

              {/* Compact pleated center knot */}
              <path
                className="optb-knot"
                d="M195 96 C207 88, 231 88, 243 96 C249 109, 249 130, 241 142 C229 150, 209 150, 197 142 C189 130, 189 109, 195 96 Z"
                fill="url(#optbKnot)"
                style={!isUntying && hold > 0 ? { transform: `scale(${1 - hold * 0.16})` } : undefined}
              />
              {/* Subtle vertical silk creases across knot */}
              <path d="M210 96 C206 112, 206 128, 210 140" stroke="#8f5762" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M228 96 C232 112, 232 128, 228 140" stroke="#8f5762" strokeOpacity="0.3" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          </svg>
        </button>

        {/* Soft velvety shadow veil that washes in & dissolves straight into the blooming bouquet */}
        <div
          className={`optb-shadow-veil ${isOpening ? 'is-clearing' : ''}`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
