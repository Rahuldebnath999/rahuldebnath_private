import gsap from 'gsap';

/**
 * Configures every oriental lily head as a tightly cupped closed bud with
 * slender folded petals and hidden stamens ready to unfurl dramatically.
 */
export function prepareTulipBuds(root: SVGSVGElement): void {
  const heads = root.querySelectorAll<SVGGElement>('.flower-head');
  heads.forEach((head) => {
    const tilt = Number(head.dataset.tilt ?? '0');
    const targetScale = Number(head.dataset.scale ?? '1');

    gsap.set(head, {
      rotation: tilt * 0.45,
      scaleX: targetScale * 0.28,
      scaleY: targetScale * 0.34,
      opacity: 0,
      svgOrigin: '0 0',
    });

    const glow = head.querySelector<SVGCircleElement>('.flower-glow');
    if (glow) gsap.set(glow, { opacity: 0, scale: 0.35, svgOrigin: '0 0' });

    const stamens = head.querySelector<SVGGElement>('.lily-stamens');
    if (stamens) {
      gsap.set(stamens, { opacity: 0, scale: 0.2, svgOrigin: '0 0' });
    }

    const petals = head.querySelectorAll<SVGGElement>('.petal-group');
    petals.forEach((petal) => {
      const closedAngle = Number(petal.dataset.closedAngle ?? '0');
      const closedScaleX = Number(petal.dataset.closedScalex ?? '0.42');
      const closedScaleY = Number(petal.dataset.closedScaley ?? '0.84');
      gsap.set(petal, {
        rotation: closedAngle,
        scaleX: closedScaleX,
        scaleY: closedScaleY,
        opacity: 0.35,
        svgOrigin: '0 0',
      });
    });
  });
}

/**
 * Phase 4 (closed pointed lily buds appear) and Phase 5 (dramatic staggered
 * petal unfurling: outer sepals peel wide open first, inner lush petals
 * sweep outward right after, pale lime-cream throat & stamens bloom open!).
 */
export function addPetalBloomAnimations(
  tl: gsap.core.Timeline,
  root: SVGSVGElement
): void {
  const heads = root.querySelectorAll<SVGGElement>('.flower-head');

  heads.forEach((head) => {
    const bloomDelay = Number(head.dataset.bloomDelay ?? '2.5');
    const tilt = Number(head.dataset.tilt ?? '0');
    const targetScale = Number(head.dataset.scale ?? '1');
    const faceScaleY = Number(head.dataset.faceScaley ?? '0.92');
    const glow = head.querySelector<SVGCircleElement>('.flower-glow');
    const stamens = head.querySelector<SVGGElement>('.lily-stamens');
    const petals = head.querySelectorAll<SVGGElement>('.petal-group');

    // Phase 4: Sleek closed lily bud emerges
    const budStart = bloomDelay - 0.85;
    tl.to(
      head,
      {
        opacity: 1,
        scaleX: targetScale * 0.72,
        scaleY: targetScale * 0.82,
        rotation: tilt * 0.6,
        duration: 0.85,
        ease: 'power2.out',
        svgOrigin: '0 0',
      },
      budStart
    );

    // Phase 5: Lily head gently settles open into its natural bouquet angle
    tl.to(
      head,
      {
        scaleX: targetScale,
        scaleY: targetScale * faceScaleY,
        rotation: tilt,
        duration: 2.2,
        ease: 'power3.out',
        svgOrigin: '0 0',
      },
      bloomDelay
    );

    if (glow) {
      tl.to(
        glow,
        {
          opacity: 1,
          scale: 1,
          duration: 2.2,
          ease: 'sine.out',
          svgOrigin: '0 0',
        },
        bloomDelay + 0.1
      );
    }

    // Individual dramatic sweeping petal unfurling!
    petals.forEach((petal) => {
      const openAngle = Number(petal.dataset.openAngle ?? '0');
      const openScaleX = Number(petal.dataset.openScalex ?? '1');
      const openScaleY = Number(petal.dataset.openScaley ?? '1');
      const offset = Number(petal.dataset.bloomOffset ?? '0');
      const startAt = bloomDelay + offset;

      tl.to(
        petal,
        {
          rotation: openAngle,
          scaleX: openScaleX,
          scaleY: openScaleY,
          opacity: 1,
          duration: 1.95,
          ease: 'power2.out',
          svgOrigin: '0 0',
        },
        startAt
      );
    });

    // Golden curving stamens gracefully unfurl from the glowing heart
    if (stamens) {
      tl.to(
        stamens,
        {
          opacity: 1,
          scale: 1,
          duration: 1.25,
          ease: 'back.out(1.25)',
          svgOrigin: '0 0',
        },
        bloomDelay + 0.65
      );
    }
  });
}

/**
 * Starts rich, clearly visible, poetic perpetual movement on:
 * - Every individual lily petal (independent sway rotation + curl/length breathing!)
 * - Every stamen filament gently bobbing inside the throat
 * - Whole lily heads drifting naturally in a warm breeze
 * - Tall crown buds & foliage sprigs swaying organically
 */
export function startIdleBreeze(root: SVGSVGElement): () => void {
  const tweens: gsap.core.Tween[] = [];

  const heads = root.querySelectorAll<SVGGElement>('.flower-head');
  heads.forEach((head) => {
    const tilt = Number(head.dataset.tilt ?? '0');
    const amp = Number(head.dataset.swayAmp ?? '2.4');
    const dur = Number(head.dataset.swayDuration ?? '6.2');
    const phase = Number(head.dataset.swayPhase ?? '0');

    tweens.push(
      gsap.to(head, {
        rotation: tilt + amp,
        duration: dur * 0.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: phase * 0.22,
        svgOrigin: '0 0',
      })
    );

    // Clearly visible independent living motion on EVERY single petal!
    const petals = head.querySelectorAll<SVGGElement>('.petal-group');
    petals.forEach((petal, idx) => {
      const openAngle = Number(petal.dataset.openAngle ?? '0');
      const openScaleY = Number(petal.dataset.openScaley ?? '1');
      const breatheDeg = Number(petal.dataset.breatheDeg ?? '4.5');
      const breatheScaleY = Number(petal.dataset.breatheScaley ?? '1.04');
      const breatheDur = Number(petal.dataset.breatheDuration ?? '3.8');

      tweens.push(
        gsap.to(petal, {
          rotation: openAngle + breatheDeg,
          scaleY: openScaleY * breatheScaleY,
          duration: breatheDur,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: (phase * 0.3 + idx * 0.38) % 2.4,
          svgOrigin: '0 0',
        })
      );
    });

    // Subtle delicate stamen sway inside each lily heart
    const stamens = head.querySelectorAll<SVGGElement>('.stamen-arm');
    stamens.forEach((arm, idx) => {
      tweens.push(
        gsap.to(arm, {
          rotation: idx % 2 === 0 ? 4.2 : -4.2,
          duration: 2.8 + (idx % 3) * 0.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: (phase + idx * 0.3) % 1.8,
          svgOrigin: '0 0',
        })
      );
    });
  });

  // Tall crown buds swaying softly above the bouquet
  const buds = root.querySelectorAll<SVGGElement>('.lily-bud-group');
  buds.forEach((bud, idx) => {
    const angle = Number(bud.dataset.angle ?? '0');
    const amp = Number(bud.dataset.swayAmp ?? '3.0');
    const dur = Number(bud.dataset.swayDuration ?? '5.6');
    tweens.push(
      gsap.to(bud, {
        rotation: angle + (idx % 2 === 0 ? amp : -amp),
        duration: dur * 0.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        svgOrigin: '0 0',
      })
    );
  });

  // Background foliage sprigs swaying gently
  const leaves = root.querySelectorAll<SVGGElement>('.leaf-group');
  leaves.forEach((leaf, idx) => {
    const angle = Number(leaf.dataset.angle ?? '0');
    tweens.push(
      gsap.to(leaf, {
        rotation: angle + (idx % 2 === 0 ? 2.4 : -2.4),
        duration: 4.2 + (idx % 4) * 0.55,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: idx * 0.25,
        svgOrigin: '0 0',
      })
    );
  });

  return () => {
    tweens.forEach((t) => t.kill());
  };
}

export function setTulipsFinal(root: SVGSVGElement): void {
  const heads = root.querySelectorAll<SVGGElement>('.flower-head');
  heads.forEach((head) => {
    const tilt = Number(head.dataset.tilt ?? '0');
    const targetScale = Number(head.dataset.scale ?? '1');
    const faceScaleY = Number(head.dataset.faceScaley ?? '0.92');

    gsap.set(head, {
      rotation: tilt,
      scaleX: targetScale,
      scaleY: targetScale * faceScaleY,
      opacity: 1,
      svgOrigin: '0 0',
    });

    const glow = head.querySelector<SVGCircleElement>('.flower-glow');
    if (glow) gsap.set(glow, { opacity: 1, scale: 1, svgOrigin: '0 0' });

    const stamens = head.querySelector<SVGGElement>('.lily-stamens');
    if (stamens) gsap.set(stamens, { opacity: 1, scale: 1, svgOrigin: '0 0' });

    const petals = head.querySelectorAll<SVGGElement>('.petal-group');
    petals.forEach((petal) => {
      const openAngle = Number(petal.dataset.openAngle ?? '0');
      const openScaleX = Number(petal.dataset.openScalex ?? '1');
      const openScaleY = Number(petal.dataset.openScaley ?? '1');
      gsap.set(petal, {
        rotation: openAngle,
        scaleX: openScaleX,
        scaleY: openScaleY,
        opacity: 1,
        svgOrigin: '0 0',
      });
    });
  });
}
