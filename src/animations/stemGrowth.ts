import gsap from 'gsap';

/**
 * Configures initial hidden state for stems, leaves, tall crown buds,
 * blush pleated florist paper wrap, and pink raffia bow.
 */
export function prepareStemsAndLeaves(root: SVGSVGElement): void {
  const stemRects = root.querySelectorAll<SVGRectElement>('.stem-clip-rect');
  stemRects.forEach((rect) => {
    const targetY = Number(rect.dataset.targetY ?? '0');
    const targetH = Number(rect.dataset.targetHeight ?? '0');
    gsap.set(rect, { attr: { y: targetY + targetH, height: 0 } });
  });

  const leaves = root.querySelectorAll<SVGGElement>('.leaf-group');
  leaves.forEach((leaf) => {
    const angle = Number(leaf.dataset.angle ?? '0');
    const closedOffset = Number(leaf.dataset.closedOffset ?? '0');
    gsap.set(leaf, {
      rotation: angle + closedOffset,
      scale: 0.72,
      opacity: 0,
      svgOrigin: '0 0',
    });
    const rect = leaf.querySelector<SVGRectElement>('.leaf-clip-rect');
    if (rect) {
      const targetY = Number(rect.dataset.targetY ?? '0');
      const targetH = Number(rect.dataset.targetHeight ?? '0');
      gsap.set(rect, { attr: { y: targetY + targetH, height: 0 } });
    }
  });

  const buds = root.querySelectorAll<SVGGElement>('.lily-bud-group');
  buds.forEach((bud) => {
    const angle = Number(bud.dataset.angle ?? '0');
    gsap.set(bud, {
      rotation: angle * 0.5,
      scale: 0.35,
      opacity: 0,
      svgOrigin: '0 0',
    });
  });

  const wrapBack = root.querySelectorAll<SVGGElement>('.bouquet-wrap-back');
  gsap.set(wrapBack, { opacity: 0, scaleY: 0.65, scaleX: 0.86, svgOrigin: '500 598' });

  const wrapFront = root.querySelectorAll<SVGGElement>('.bouquet-wrap-front');
  gsap.set(wrapFront, { opacity: 0, y: 26 });

  const ribbonGroup = root.querySelectorAll<SVGGElement>('.bouquet-ribbon-group');
  gsap.set(ribbonGroup, { opacity: 0, scale: 0.72, svgOrigin: '500 605' });
}

/**
 * Adds Phase 2 (stem upward growth) and Phase 3 (fern unfolding, tall crown buds,
 * pleated blush paper wrapping, and pink raffia bow).
 */
export function addStemAndLeafAnimations(
  tl: gsap.core.Timeline,
  root: SVGSVGElement
): void {
  const wrapBack = root.querySelectorAll<SVGGElement>('.bouquet-wrap-back');
  if (wrapBack.length > 0) {
    tl.to(
      wrapBack,
      {
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        duration: 1.5,
        ease: 'power2.out',
        svgOrigin: '500 598',
      },
      0.22
    );
  }

  const stemGroups = root.querySelectorAll<SVGGElement>('.stem-group');
  stemGroups.forEach((group) => {
    const delay = Number(group.dataset.stemDelay ?? '0');
    const rect = group.querySelector<SVGRectElement>('.stem-clip-rect');
    if (!rect) return;
    const targetY = Number(rect.dataset.targetY ?? '0');
    const targetH = Number(rect.dataset.targetHeight ?? '0');

    tl.to(
      rect,
      {
        attr: { y: targetY, height: targetH },
        duration: 1.6,
        ease: 'power2.out',
      },
      0.4 + delay
    );
  });

  const leaves = root.querySelectorAll<SVGGElement>('.leaf-group');
  leaves.forEach((leaf) => {
    const delay = Number(leaf.dataset.delay ?? '1.1');
    const angle = Number(leaf.dataset.angle ?? '0');
    const rect = leaf.querySelector<SVGRectElement>('.leaf-clip-rect');

    tl.to(leaf, { opacity: 1, duration: 0.4, ease: 'power1.out' }, delay);

    if (rect) {
      const targetY = Number(rect.dataset.targetY ?? '0');
      const targetH = Number(rect.dataset.targetHeight ?? '0');
      tl.to(
        rect,
        {
          attr: { y: targetY, height: targetH },
          duration: 1.3,
          ease: 'power2.out',
        },
        delay
      );
    }

    tl.to(
      leaf,
      {
        rotation: angle,
        scale: 1,
        duration: 1.5,
        ease: 'power3.out',
        svgOrigin: '0 0',
      },
      delay + 0.08
    );
  });

  // Slender tall crown lily buds rise gracefully
  const buds = root.querySelectorAll<SVGGElement>('.lily-bud-group');
  buds.forEach((bud) => {
    const delay = Number(bud.dataset.delay ?? '1.85');
    const angle = Number(bud.dataset.angle ?? '0');
    tl.to(
      bud,
      {
        opacity: 1,
        scale: 1,
        rotation: angle,
        duration: 1.25,
        ease: 'power3.out',
        svgOrigin: '0 0',
      },
      delay
    );
  });

  const wrapFront = root.querySelectorAll<SVGGElement>('.bouquet-wrap-front');
  if (wrapFront.length > 0) {
    tl.to(
      wrapFront,
      {
        opacity: 1,
        y: 0,
        duration: 1.25,
        ease: 'power3.out',
      },
      1.25
    );
  }

  const ribbonGroup = root.querySelectorAll<SVGGElement>('.bouquet-ribbon-group');
  if (ribbonGroup.length > 0) {
    tl.to(
      ribbonGroup,
      {
        opacity: 1,
        scale: 1,
        duration: 1.05,
        ease: 'back.out(1.25)',
        svgOrigin: '500 605',
      },
      1.9
    );
  }
}

export function setStemsAndLeavesFinal(root: SVGSVGElement): void {
  const stemRects = root.querySelectorAll<SVGRectElement>('.stem-clip-rect');
  stemRects.forEach((rect) => {
    const targetY = Number(rect.dataset.targetY ?? '0');
    const targetH = Number(rect.dataset.targetHeight ?? '0');
    gsap.set(rect, { attr: { y: targetY, height: targetH } });
  });

  const leaves = root.querySelectorAll<SVGGElement>('.leaf-group');
  leaves.forEach((leaf) => {
    const angle = Number(leaf.dataset.angle ?? '0');
    gsap.set(leaf, {
      rotation: angle,
      scale: 1,
      opacity: 1,
      svgOrigin: '0 0',
    });
    const rect = leaf.querySelector<SVGRectElement>('.leaf-clip-rect');
    if (rect) {
      const targetY = Number(rect.dataset.targetY ?? '0');
      const targetH = Number(rect.dataset.targetHeight ?? '0');
      gsap.set(rect, { attr: { y: targetY, height: targetH } });
    }
  });

  const buds = root.querySelectorAll<SVGGElement>('.lily-bud-group');
  buds.forEach((bud) => {
    const angle = Number(bud.dataset.angle ?? '0');
    gsap.set(bud, { rotation: angle, scale: 1, opacity: 1, svgOrigin: '0 0' });
  });

  gsap.set(root.querySelectorAll('.bouquet-wrap-back'), {
    opacity: 1,
    scaleX: 1,
    scaleY: 1,
    svgOrigin: '500 598',
  });
  gsap.set(root.querySelectorAll('.bouquet-wrap-front'), { opacity: 1, y: 0 });
  gsap.set(root.querySelectorAll('.bouquet-ribbon-group'), {
    opacity: 1,
    scale: 1,
    svgOrigin: '500 605',
  });
}
