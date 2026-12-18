import gsap from 'gsap';
import { isCoarsePointer, prefersReducedMotion } from './utils.ts';

export function initCursor(): void {
  const existingDot = document.querySelector('.custom-cursor-dot');
  const existingFollower = document.querySelector('.custom-cursor-follower');
  existingDot?.remove();
  existingFollower?.remove();

  // Skip hover cursor physics on touch/mobile screens or reduced motion
  if (isCoarsePointer() || prefersReducedMotion()) {
    return;
  }

  const magneticElements = document.querySelectorAll<HTMLElement>('[data-magnetic]');
  magneticElements.forEach((el) => {
    const strength = Number.parseFloat(el.getAttribute('data-magnetic-strength') || '0.35');
    let rect = el.getBoundingClientRect();
    const xTo = gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.3, ease: 'power2.out', overwrite: 'auto' });

    el.addEventListener(
      'mouseenter',
      () => {
        el.style.willChange = 'transform';
        rect = el.getBoundingClientRect();
      },
      { passive: true }
    );

    el.addEventListener(
      'mousemove',
      (e: MouseEvent) => {
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * strength);
        yTo(relY * strength);
      },
      { passive: true }
    );

    el.addEventListener(
      'mouseleave',
      () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.4)',
          overwrite: 'auto',
          onComplete: () => {
            el.style.willChange = 'auto';
          }
        });
      },
      { passive: true }
    );
  });
}
