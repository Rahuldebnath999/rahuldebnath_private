import React, { useMemo } from 'react';
import { APOLOGY_LANGUAGES } from '../data/languages';
import { buildCurvedFanRows } from '../utils/lilyGeometry';
import { buildApologyStream, renderCompactApologyRun } from '../utils/typographyText';

/**
 * Luxury Parisian curved silk tissue & blush florist wrapping paper —
 * organic scalloped Bezier collars, deep soft chiaroscuro gradient folds,
 * curved pleated skirt resting on a subtle moonlight reflection ellipse,
 * and a double-looped silk raffia bow — woven purely from apology words!
 */
export const BouquetWrapBack: React.FC = React.memo(() => {
  const langsLeft = useMemo(() => APOLOGY_LANGUAGES.slice(0, 26), []);
  const langsRight = useMemo(() => APOLOGY_LANGUAGES.slice(24, 52), []);
  const langsCenter = useMemo(() => APOLOGY_LANGUAGES.slice(46, 74), []);

  const leftFan = useMemo(
    () =>
      buildCurvedFanRows(
        { x: 222, y: 312 },
        { x: 432, y: 266 },
        { x: 432, y: 598 },
        { x: 492, y: 598 },
        7,
        'wbl',
        -22
      ),
    []
  );
  const rightFan = useMemo(
    () =>
      buildCurvedFanRows(
        { x: 568, y: 266 },
        { x: 778, y: 312 },
        { x: 508, y: 598 },
        { x: 568, y: 598 },
        7,
        'wbr',
        22
      ),
    []
  );

  const leftWingD =
    'M 432 598 C 362 508, 286 418, 212 316 C 272 288, 356 268, 434 264 C 464 380, 480 492, 492 598 Z';
  const rightWingD =
    'M 568 598 C 638 508, 714 418, 788 316 C 728 288, 644 268, 566 264 C 536 380, 520 492, 508 598 Z';
  const centerFanD =
    'M 426 598 C 378 492, 336 388, 302 284 C 430 250, 570 250, 698 284 C 664 388, 622 492, 574 598 Z';

  const leftRimD = 'M 432 598 C 362 508, 286 418, 212 316 C 272 288, 356 268, 434 264';
  const rightRimD = 'M 566 264 C 644 268, 728 288, 788 316 C 714 418, 638 508, 568 598';

  const leftStreams = useMemo(
    () => leftFan.map((_, i) => buildApologyStream(langsLeft, 14, 143 + i * 29, true)),
    [leftFan, langsLeft]
  );
  const rightStreams = useMemo(
    () => rightFan.map((_, i) => buildApologyStream(langsRight, 14, 217 + i * 29, true)),
    [rightFan, langsRight]
  );
  const rimL = useMemo(() => buildApologyStream(langsLeft, 20, 491, true), [langsLeft]);
  const rimR = useMemo(() => buildApologyStream(langsRight, 20, 521, true), [langsRight]);

  // Feathery dark-emerald asparagus-fern sprays peeking softly behind the lilies
  const fernSprigAngles = useMemo(
    () => [-66, -54, -42, -30, -16, -2, 12, 26, 38, 50, 64],
    []
  );
  const fernStream = useMemo(
    () => buildApologyStream(langsCenter, 10, 911, true),
    [langsCenter]
  );

  return (
    <g className="bouquet-wrap-back" aria-hidden="true">
      <defs>
        <linearGradient id="silk-back-l" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#f8dbe5" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#c48a9c" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#6c4252" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="silk-back-r" x1="85%" y1="0%" x2="15%" y2="100%">
          <stop offset="0%" stopColor="#f8dbe5" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#c48a9c" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#6c4252" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id="silk-center-fan" cx="50%" cy="22%" r="72%">
          <stop offset="0%" stopColor="#fae2ea" stopOpacity="0.12" />
          <stop offset="65%" stopColor="#b07a8d" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#4f2c3a" stopOpacity="0.1" />
        </radialGradient>

        <clipPath id="clip-back-l">
          <path d={leftWingD} />
        </clipPath>
        <clipPath id="clip-back-r">
          <path d={rightWingD} />
        </clipPath>
        <path id="rim-back-l" d={leftRimD} />
        <path id="rim-back-r" d={rightRimD} />
        {leftFan.map((r) => (
          <path key={r.id} id={r.id} d={r.d} />
        ))}
        {rightFan.map((r) => (
          <path key={r.id} id={r.id} d={r.d} />
        ))}
        {fernSprigAngles.map((ang, i) => {
          const rad = (ang * Math.PI) / 180;
          const len = i % 2 === 0 ? 212 : 182;
          const x2 = 500 + Math.sin(rad) * len;
          const y2 = 465 - Math.cos(rad) * len * 0.85;
          const cx = 500 + Math.sin(rad) * len * 0.48;
          const cy = 465 - Math.cos(rad) * len * 0.52;
          return (
            <path
              key={`fern-p-${i}`}
              id={`fern-sprig-${i}`}
              d={`M 500 482 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
            />
          );
        })}
      </defs>

      {/* Center translucent tissue halo behind bouquet dome */}
      <path d={centerFanD} fill="url(#silk-center-fan)" />

      {/* Left scalloped blush silk collar wing */}
      <path d={leftWingD} fill="url(#silk-back-l)" />
      <g clipPath="url(#clip-back-l)">
        {leftFan.map((r, i) => (
          <text
            key={r.id}
            fontSize={3.1}
            fill={i < 2 ? '#f8dce6' : '#c996a7'}
            fillOpacity={i < 2 ? 0.56 : 0.38}
          >
            <textPath href={`#${r.id}`} startOffset="6%">
              {renderCompactApologyRun(leftStreams[i], r.id)}
            </textPath>
          </text>
        ))}
      </g>
      <text fontSize={3.25} fill="#fce4ed" fillOpacity={0.78} fontWeight={500}>
        <textPath href="#rim-back-l" startOffset="1%">
          {renderCompactApologyRun(rimL, 'rim-bl')}
        </textPath>
      </text>

      {/* Right scalloped blush silk collar wing */}
      <path d={rightWingD} fill="url(#silk-back-r)" />
      <g clipPath="url(#clip-back-r)">
        {rightFan.map((r, i) => (
          <text
            key={r.id}
            fontSize={3.1}
            fill={i > 4 ? '#f8dce6' : '#c996a7'}
            fillOpacity={i > 4 ? 0.56 : 0.38}
          >
            <textPath href={`#${r.id}`} startOffset="6%">
              {renderCompactApologyRun(rightStreams[i], r.id)}
            </textPath>
          </text>
        ))}
      </g>
      <text fontSize={3.25} fill="#fce4ed" fillOpacity={0.78} fontWeight={500}>
        <textPath href="#rim-back-r" startOffset="1%">
          {renderCompactApologyRun(rimR, 'rim-br')}
        </textPath>
      </text>

      {/* Feathery dark-emerald fern filler sprays behind the glowing pink lilies */}
      <g className="bouquet-fern-cushion">
        {fernSprigAngles.map((_, i) => (
          <text
            key={`fern-t-${i}`}
            fontSize={3.05}
            fill={i % 2 === 0 ? '#4d8258' : '#355f3e'}
            fillOpacity={0.76}
          >
            <textPath href={`#fern-sprig-${i}`} startOffset="12%">
              {renderCompactApologyRun(fernStream, `fn-${i}`)}
            </textPath>
          </text>
        ))}
      </g>
    </g>
  );
});

BouquetWrapBack.displayName = 'BouquetWrapBack';

export const BouquetWrapFront: React.FC = React.memo(() => {
  const langsA = useMemo(() => APOLOGY_LANGUAGES.slice(0, 30), []);
  const langsB = useMemo(() => APOLOGY_LANGUAGES.slice(28, 58), []);
  const langsC = useMemo(() => APOLOGY_LANGUAGES.slice(46, 74), []);
  const langsRibbon = useMemo(() => APOLOGY_LANGUAGES.slice(0, 22), []);
  const langsRibbon2 = useMemo(() => APOLOGY_LANGUAGES.slice(22, 48), []);

  // Organic curved silk cone & bell skirt silhouettes (no stiff straight boxes!)
  const skirtD =
    'M 466 600 C 446 656, 412 706, 388 746 C 460 762, 540 762, 612 746 C 588 706, 554 656, 534 600 Z';
  const leftConeD =
    'M 462 602 C 402 560, 338 518, 286 468 C 364 476, 444 486, 514 504 C 520 538, 524 570, 526 602 Z';
  const rightConeD =
    'M 538 602 C 598 560, 662 518, 714 468 C 636 476, 556 486, 486 504 C 480 538, 476 570, 474 602 Z';

  const coneFanL = useMemo(
    () =>
      buildCurvedFanRows(
        { x: 300, y: 472 },
        { x: 506, y: 504 },
        { x: 462, y: 602 },
        { x: 518, y: 602 },
        7,
        'cfl',
        -12
      ),
    []
  );
  const coneFanR = useMemo(
    () =>
      buildCurvedFanRows(
        { x: 494, y: 504 },
        { x: 700, y: 472 },
        { x: 482, y: 602 },
        { x: 538, y: 602 },
        7,
        'cfr',
        12
      ),
    []
  );
  const skirtFan = useMemo(
    () =>
      buildCurvedFanRows(
        { x: 468, y: 604 },
        { x: 532, y: 604 },
        { x: 396, y: 744 },
        { x: 604, y: 744 },
        8,
        'skf',
        0
      ),
    []
  );

  const rimConeL = 'M 286 468 C 364 476, 444 486, 514 504';
  const rimConeR = 'M 486 504 C 556 486, 636 476, 714 468';

  const coneStreamsL = useMemo(
    () => coneFanL.map((_, i) => buildApologyStream(langsA, 12, 401 + i * 29, true)),
    [coneFanL, langsA]
  );
  const coneStreamsR = useMemo(
    () => coneFanR.map((_, i) => buildApologyStream(langsB, 12, 503 + i * 29, true)),
    [coneFanR, langsB]
  );
  const skirtStreams = useMemo(
    () => skirtFan.map((_, i) => buildApologyStream(langsC, 13, 311 + i * 29, true)),
    [skirtFan, langsC]
  );
  const rimConeSL = useMemo(() => buildApologyStream(langsA, 16, 607, true), [langsA]);
  const rimConeSR = useMemo(() => buildApologyStream(langsB, 16, 631, true), [langsB]);

  const bowLeftStream = useMemo(
    () => buildApologyStream(langsRibbon, 12, 701, true),
    [langsRibbon]
  );
  const bowRightStream = useMemo(
    () => buildApologyStream(langsRibbon2, 12, 733, true),
    [langsRibbon2]
  );
  const bowLeftInner = useMemo(
    () => buildApologyStream(langsRibbon2, 10, 751, true),
    [langsRibbon2]
  );
  const bowRightInner = useMemo(
    () => buildApologyStream(langsRibbon, 10, 761, true),
    [langsRibbon]
  );
  const waistStream = useMemo(
    () => buildApologyStream(langsRibbon, 9, 769, true),
    [langsRibbon]
  );
  const tailLeftStream = useMemo(
    () => buildApologyStream(langsRibbon2, 16, 809, true),
    [langsRibbon2]
  );
  const tailRightStream = useMemo(
    () => buildApologyStream(langsRibbon, 16, 853, true),
    [langsRibbon]
  );

  return (
    <g className="bouquet-wrap-front" aria-hidden="true">
      <defs>
        <radialGradient id="plinth-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5c9da" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#a06f85" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#070810" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="silk-skirt-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6b3e50" stopOpacity="0.22" />
          <stop offset="28%" stopColor="#cf94a8" stopOpacity="0.22" />
          <stop offset="54%" stopColor="#f4cad8" stopOpacity="0.28" />
          <stop offset="78%" stopColor="#b57a8e" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#5d3546" stopOpacity="0.24" />
        </linearGradient>

        <linearGradient id="silk-cone-l" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fae0e9" stopOpacity="0.26" />
          <stop offset="58%" stopColor="#cb8ea3" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#6a3e50" stopOpacity="0.24" />
        </linearGradient>

        <linearGradient id="silk-cone-r" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff0f5" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#d89fb2" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#724457" stopOpacity="0.26" />
        </linearGradient>

        <linearGradient id="bow-silk-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffdae7" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#e58cab" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#9c4866" stopOpacity="0.2" />
        </linearGradient>

        <clipPath id="clip-skirt">
          <path d={skirtD} />
        </clipPath>
        <clipPath id="clip-cone-l">
          <path d={leftConeD} />
        </clipPath>
        <clipPath id="clip-cone-r">
          <path d={rightConeD} />
        </clipPath>

        <path id="rim-cone-l" d={rimConeL} />
        <path id="rim-cone-r" d={rimConeR} />
        {coneFanL.map((r) => (
          <path key={r.id} id={r.id} d={r.d} />
        ))}
        {coneFanR.map((r) => (
          <path key={r.id} id={r.id} d={r.d} />
        ))}
        {skirtFan.map((r) => (
          <path key={r.id} id={r.id} d={r.d} />
        ))}

        <path id="bow-waist-band" d="M 462 602 Q 500 612 538 602" />
        <path
          id="bow-loop-l"
          d="M 498 603 C 454 570, 392 586, 410 618 C 424 640, 470 626, 498 607"
        />
        <path
          id="bow-loop-l2"
          d="M 498 605 C 456 592, 412 604, 424 628 C 434 646, 472 630, 498 607"
        />
        <path
          id="bow-loop-r"
          d="M 502 603 C 546 570, 608 586, 590 618 C 576 640, 530 626, 502 607"
        />
        <path
          id="bow-loop-r2"
          d="M 502 605 C 544 592, 588 604, 576 628 C 566 646, 528 630, 502 607"
        />
        <path id="bow-tail-l" d="M 495 608 C 464 648, 426 696, 392 746" />
        <path id="bow-tail-r" d="M 505 608 C 536 648, 574 696, 608 746" />
      </defs>

      {/* Soft moonlight gallery reflection beneath the flared bouquet skirt */}
      <ellipse cx={500} cy={752} rx={155} ry={18} fill="url(#plinth-glow)" />

      {/* Flared bell-shaped bottom skirt with curved pleats */}
      <path d={skirtD} fill="url(#silk-skirt-grad)" />
      <g clipPath="url(#clip-skirt)">
        {skirtFan.map((r, i) => (
          <text
            key={r.id}
            fontSize={3.15}
            fill={i === 3 || i === 4 ? '#fbe1ea' : '#c992a4'}
            fillOpacity={i === 3 || i === 4 ? 0.62 : 0.44}
          >
            <textPath href={`#${r.id}`} startOffset="4%">
              {renderCompactApologyRun(skirtStreams[i], r.id)}
            </textPath>
          </text>
        ))}
      </g>

      {/* Left gathered curved cone fold */}
      <path d={leftConeD} fill="url(#silk-cone-l)" />
      <g clipPath="url(#clip-cone-l)">
        {coneFanL.map((r, i) => (
          <text
            key={r.id}
            fontSize={3.1}
            fill={i < 2 ? '#fbe2eb' : '#d29cae'}
            fillOpacity={i < 2 ? 0.64 : 0.46}
          >
            <textPath href={`#${r.id}`} startOffset="4%">
              {renderCompactApologyRun(coneStreamsL[i], r.id)}
            </textPath>
          </text>
        ))}
      </g>
      <text fontSize={3.2} fill="#fff2f6" fillOpacity={0.86} fontWeight={500}>
        <textPath href="#rim-cone-l" startOffset="1%">
          {renderCompactApologyRun(rimConeSL, 'rim-cl')}
        </textPath>
      </text>

      {/* Right gathered curved cone fold overlapping softly over left */}
      <path
        d={rightConeD}
        fill="none"
        stroke="#070810"
        strokeWidth={2.0}
        strokeOpacity={0.42}
      />
      <path d={rightConeD} fill="url(#silk-cone-r)" />
      <g clipPath="url(#clip-cone-r)">
        {coneFanR.map((r, i) => (
          <text
            key={r.id}
            fontSize={3.1}
            fill={i > 4 ? '#fff0f5' : '#daa6b8'}
            fillOpacity={i > 4 ? 0.66 : 0.48}
          >
            <textPath href={`#${r.id}`} startOffset="4%">
              {renderCompactApologyRun(coneStreamsR[i], r.id)}
            </textPath>
          </text>
        ))}
      </g>
      <text fontSize={3.2} fill="#fff5f8" fillOpacity={0.9} fontWeight={500}>
        <textPath href="#rim-cone-r" startOffset="1%">
          {renderCompactApologyRun(rimConeSR, 'rim-cr')}
        </textPath>
      </text>

      {/* Sculpted double-looped silk raffia bow & flowing calligraphy tails */}
      <g className="bouquet-ribbon-group">
        <path
          d="M 498 603 C 454 570, 392 586, 410 618 C 424 640, 470 626, 498 607"
          fill="url(#bow-silk-grad)"
        />
        <path
          d="M 502 603 C 546 570, 608 586, 590 618 C 576 640, 530 626, 502 607"
          fill="url(#bow-silk-grad)"
        />

        <text fontSize={3.8} fill="#ffe6ef" fillOpacity={0.98} fontWeight={500}>
          <textPath href="#bow-waist-band" startOffset="50%" textAnchor="middle">
            {renderCompactApologyRun(waistStream, 'bw-w')}
          </textPath>
        </text>

        <text fontSize={3.5} fill="#ffd3e2" fillOpacity={0.96} fontWeight={500}>
          <textPath href="#bow-loop-l" startOffset="1%">
            {renderCompactApologyRun(bowLeftStream, 'bw-l')}
          </textPath>
        </text>
        <text fontSize={3.15} fill="#ffe8f0" fillOpacity={0.86}>
          <textPath href="#bow-loop-l2" startOffset="1%">
            {renderCompactApologyRun(bowLeftInner, 'bw-l2')}
          </textPath>
        </text>
        <text fontSize={3.5} fill="#ffd3e2" fillOpacity={0.96} fontWeight={500}>
          <textPath href="#bow-loop-r" startOffset="1%">
            {renderCompactApologyRun(bowRightStream, 'bw-r')}
          </textPath>
        </text>
        <text fontSize={3.15} fill="#ffe8f0" fillOpacity={0.86}>
          <textPath href="#bow-loop-r2" startOffset="1%">
            {renderCompactApologyRun(bowRightInner, 'bw-r2')}
          </textPath>
        </text>

        {/* Soft pinched fabric knot */}
        <ellipse cx={500} cy={604} rx={11} ry={7.8} fill="#070810" fillOpacity={0.55} />
        <ellipse cx={500} cy={604} rx={9.5} ry={6.5} fill="url(#bow-silk-grad)" />
        <text
          x={500}
          y={604}
          textAnchor="middle"
          fontSize={3.2}
          fill="#fff7fa"
          fillOpacity={0.98}
          fontWeight={600}
          letterSpacing="0.06em"
        >
          sorry
        </text>

        <text fontSize={3.45} fill="#f9c8d8" fillOpacity={0.9} fontWeight={400}>
          <textPath href="#bow-tail-l" startOffset="1%">
            {renderCompactApologyRun(tailLeftStream, 'bw-tl')}
          </textPath>
        </text>
        <text fontSize={3.45} fill="#f9c8d8" fillOpacity={0.9} fontWeight={400}>
          <textPath href="#bow-tail-r" startOffset="1%">
            {renderCompactApologyRun(tailRightStream, 'bw-tr')}
          </textPath>
        </text>
      </g>
    </g>
  );
});

BouquetWrapFront.displayName = 'BouquetWrapFront';
