import gsap from 'gsap';
import { onWidthResize, prefersReducedMotion } from './utils.ts';

export function initHero3D(): void {
  const heroSection = document.getElementById('hero');
  if (!heroSection) return;

  const circle = document.querySelector<HTMLElement>('.hero-brand-circle');
  if (prefersReducedMotion() || !circle) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const setX = gsap.quickTo(circle, 'x', { duration: 1.8, ease: 'power2.out' });
  const setY = gsap.quickTo(circle, 'y', { duration: 1.8, ease: 'power2.out' });

  let rect = heroSection.getBoundingClientRect();
  const refreshRect = (): void => {
    rect = heroSection.getBoundingClientRect();
  };

  onWidthResize(refreshRect, 150);

  heroSection.addEventListener(
    'mouseenter',
    () => {
      circle.style.willChange = 'transform';
      refreshRect();
    },
    { passive: true }
  );

  heroSection.addEventListener(
    'mouseleave',
    () => {
      circle.style.willChange = 'auto';
    },
    { passive: true }
  );

  const onMouseMove = (e: MouseEvent): void => {
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    setX(normX * 26);
    setY(normY * 18);
  };

  heroSection.addEventListener('mousemove', onMouseMove, { passive: true });
}
