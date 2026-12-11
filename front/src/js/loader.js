import gsap from 'gsap';
import { toPersianNumber } from './scroll.js';

export function runInitialLoader(onComplete) {
  const isReturning = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true' || 
    (document.referrer && document.referrer.includes('/projects/'));

  if (isReturning) {
    if (onComplete) onComplete();
    return;
  }

  orchestrateHeroEntrance(onComplete);
}

function orchestrateHeroEntrance(onFinished) {
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      if (onFinished) onFinished();
    }
  });

  // 1. Logo appears
  tl.fromTo('.nav-logo', { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.6 }, 0.05);

  // 2. Navigation bar appears
  tl.fromTo('.nav-3d-slab, .liquid-glass-nav', { opacity: 0, y: -20, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7 }, 0.15);

  // 3. Right CTA & theme buttons appear
  tl.fromTo('.nav-right-actions', { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.6 }, 0.2);

  // 5. Hero editorial masthead, copy & portrait reveal
  tl.fromTo('.hero-brand-masthead',
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' },
    0.25
  );

  tl.fromTo('.hero-eyebrow-label',
    { y: 12, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.6 },
    0.35
  );

  tl.fromTo('.hero-heading-inner',
    { y: '105%', opacity: 0 },
    { y: '0%', opacity: 1, duration: 0.85, ease: 'power4.out' },
    0.45
  );

  tl.fromTo('.hero-brand-role, .hero-brand-bio, .hero-brand-footer',
    { y: 14, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.65, stagger: 0.08 },
    0.55
  );

  // 6. Portrait & gray circle appear
  tl.fromTo('.hero-portrait-col', { opacity: 0, y: 24, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' }, 0.45);
}
