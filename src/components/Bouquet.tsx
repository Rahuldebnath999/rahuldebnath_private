import React, { useMemo } from 'react';
import { getLanguagesForFlower, type ApologyLanguage } from '../data/languages';
import {
  BOUQUET_FLOWERS,
  CROWN_LILY_BUDS,
  type FlowerConfig,
} from '../data/flowerConfig';
import { Stem } from './Stem';
import { TypographyLeaf } from './TypographyLeaf';
import { Lily } from './Lily';
import { LilyBud } from './LilyBud';
import { BouquetWrapBack, BouquetWrapFront } from './BouquetWrap';

interface BouquetProps {
  svgRef: React.RefObject<SVGSVGElement>;
  hoveredFlowerId: string | null;
  onHoverStart: (flower: FlowerConfig, languages: ApologyLanguage[], e: React.MouseEvent) => void;
  onHoverMove: (e: React.MouseEvent) => void;
  onHoverEnd: () => void;
}

/**
 * Hand-wrapped blush-pink bouquet of 9 oriental pink lilies + 2 tall crown buds,
 * feathery fern sprays, deeply pleated wrapping paper cone & flared skirt, and
 * double-looped pink raffia bow — built purely from 74 languages saying "sorry".
 */
export const Bouquet: React.FC<BouquetProps> = ({
  svgRef,
  hoveredFlowerId,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
}) => {
  const { backLeaves, frontLeaves, sortedFlowers, flowerLangMap } = useMemo(() => {
    const langMap = new Map<string, ApologyLanguage[]>();
    const back: { leaf: FlowerConfig['leaves'][number]; langs: ApologyLanguage[] }[] = [];
    const front: { leaf: FlowerConfig['leaves'][number]; langs: ApologyLanguage[] }[] = [];

    for (const flower of BOUQUET_FLOWERS) {
      const langs = getLanguagesForFlower(flower.languageIds);
      langMap.set(flower.id, langs);
      for (const leaf of flower.leaves) {
        if (leaf.layer === 'back') back.push({ leaf, langs });
        else front.push({ leaf, langs });
      }
    }

    const sorted = [...BOUQUET_FLOWERS].sort((a, b) => a.zOrder - b.zOrder);
    return {
      backLeaves: back,
      frontLeaves: front,
      sortedFlowers: sorted,
      flowerLangMap: langMap,
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="bouquet-svg"
      viewBox="175 72 650 695"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="A hand-wrapped blush-pink paper bouquet of nine blooming oriental pink lilies with tall buds, feathery greenery, and a double-looped bow — constructed entirely from words meaning sorry in 74 Indian and international languages."
    >
      {/* Layer 1: Wide flared blush-pink wrapping collar & feathery fern cushion */}
      <BouquetWrapBack />

      {/* Layer 2: Background emerald foliage sprigs */}
      <g className="bouquet-leaves-back" aria-hidden="true">
        {backLeaves.map(({ leaf, langs }) => (
          <TypographyLeaf key={leaf.id} leaf={leaf} languages={langs} />
        ))}
      </g>

      {/* Layer 3: Slender curved lily stems */}
      <g className="bouquet-stems" aria-hidden="true">
        {sortedFlowers.map((flower) => (
          <Stem
            key={`${flower.id}-stem`}
            tulip={flower}
            languages={flowerLangMap.get(flower.id) ?? []}
          />
        ))}
      </g>

      {/* Layer 4: Tall slender unopened crown lily buds flanking the top bloom */}
      <g className="bouquet-crown-buds" aria-hidden="true">
        {CROWN_LILY_BUDS.map((bud, idx) => (
          <LilyBud key={bud.id} bud={bud} seedOffset={331 + idx * 149} />
        ))}
      </g>

      {/* Layer 5: Foreground foliage sprigs */}
      <g className="bouquet-leaves-front" aria-hidden="true">
        {frontLeaves.map(({ leaf, langs }) => (
          <TypographyLeaf key={leaf.id} leaf={leaf} languages={langs} />
        ))}
      </g>

      {/* Layer 6: 9 lush blooming oriental pink lilies with moving petals & stamens */}
      <g className="bouquet-heads">
        {sortedFlowers.map((flower) => (
          <Lily
            key={flower.id}
            flower={flower}
            isHovered={hoveredFlowerId === flower.id}
            onHoverStart={onHoverStart}
            onHoverMove={onHoverMove}
            onHoverEnd={onHoverEnd}
          />
        ))}
      </g>

      {/* Layer 7: Pinched pleated cone wrap, flared bell skirt & pink raffia bow */}
      <BouquetWrapFront />
    </svg>
  );
};
