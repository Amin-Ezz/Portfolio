import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isCoarsePointer, prefersReducedMotion } from './utils.ts';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive Brands & Collaborations Marquee Section
 * Supports infinite left-to-right marquee looping, mouse spotlight, viewport & tab auto-pause,
 * and touch pause on mobile.
 */
export function initBrandsSection(): void {
  const brandsSection = document.querySelector<HTMLElement>('.brands-section');
  if (!brandsSection) return;

  const cards = brandsSection.querySelectorAll<HTMLElement>('.brand-card-logo');
  const viewport = brandsSection.querySelector<HTMLElement>('.brands-marquee-viewport');
  const groups = brandsSection.querySelectorAll<HTMLElement>('.brands-marquee-group');

  // Mousemove spotlight effect on each card (Desktop pointer:fine only)
  if (!isCoarsePointer() && window.matchMedia('(pointer: fine)').matches) {
    cards.forEach((card) => {
      let rafId = 0;
      let mouseX = 0;
      let mouseY = 0;

      card.addEventListener(
        'mousemove',
        (e: MouseEvent) => {
          mouseX = e.offsetX;
          mouseY = e.offsetY;
          if (!rafId) {
            rafId = requestAnimationFrame(() => {
              card.style.setProperty('--mouse-x', `${mouseX}px`);
              card.style.setProperty('--mouse-y', `${mouseY}px`);
              rafId = 0;
            });
          }
        },
        { passive: true }
      );

      card.addEventListener(
        'mouseleave',
        () => {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { passive: true }
      );
    });
  }

  let isInViewport = false;
  const syncPlayState = (): void => {
    const state = isInViewport && !document.hidden ? 'running' : 'paused';
    groups.forEach((g) => {
      g.style.animationPlayState = state;
    });
  };

  if ('IntersectionObserver' in window && groups.length > 0) {
    const marqueeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewport = entry.isIntersecting;
          syncPlayState();
        });
      },
      { rootMargin: '150px 0px 150px 0px' }
    );
    marqueeObserver.observe(brandsSection);
    document.addEventListener('visibilitychange', syncPlayState);
  }

  if (viewport && groups.length > 0) {
    viewport.addEventListener(
      'touchstart',
      () => {
        groups.forEach((g) => {
          g.style.animationPlayState = 'paused';
        });
      },
      { passive: true }
    );

    viewport.addEventListener(
      'touchend',
      () => {
        syncPlayState();
      },
      { passive: true }
    );
  }

  if (prefersReducedMotion()) return;

  const header = brandsSection.querySelector<HTMLElement>('.brands-header');
  if (header) {
    gsap.set(header.children, { clearProps: 'opacity,transform,visibility' });
  }

  if (viewport) {
    gsap.from(viewport, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(viewport, { clearProps: 'transform,opacity' });
      },
      scrollTrigger: {
        trigger: viewport,
        start: 'top 88%',
        once: true,
        fastScrollEnd: true
      }
    });
  }
}
