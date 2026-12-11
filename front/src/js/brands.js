import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Interactive Brands & Collaborations Marquee Section
 * Supports infinite left-to-right marquee looping, mouse spotlight, viewport auto-pause,
 * and touch pause on mobile.
 */
export function initBrandsSection() {
  const brandsSection = document.querySelector('.brands-section');
  if (!brandsSection) return;

  const cards = brandsSection.querySelectorAll('.brand-card-logo');
  const viewport = brandsSection.querySelector('.brands-marquee-viewport');
  const groups = brandsSection.querySelectorAll('.brands-marquee-group');

  // Mousemove spotlight effect on each card (Desktop pointer:fine only)
  if (window.matchMedia('(pointer: fine)').matches) {
    cards.forEach(card => {
      let rafId = 0;
      let mouseX = 0;
      let mouseY = 0;

      card.addEventListener('mousemove', (e) => {
        mouseX = e.offsetX;
        mouseY = e.offsetY;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            card.style.setProperty('--mouse-x', `${mouseX}px`);
            card.style.setProperty('--mouse-y', `${mouseY}px`);
            rafId = 0;
          });
        }
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }, { passive: true });
    });
  }

  // Marquee auto-pause when out of viewport to save GPU/CPU
  if ('IntersectionObserver' in window && groups.length > 0) {
    const marqueeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const state = entry.isIntersecting ? 'running' : 'paused';
        groups.forEach(g => { g.style.animationPlayState = state; });
      });
    }, { rootMargin: '150px 0px 150px 0px' });
    marqueeObserver.observe(brandsSection);
  }

  // Touch pause support for mobile devices
  if (viewport && groups.length > 0) {
    viewport.addEventListener('touchstart', () => {
      groups.forEach(g => { g.style.animationPlayState = 'paused'; });
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      groups.forEach(g => { g.style.animationPlayState = 'running'; });
    }, { passive: true });
  }

  // Entrance animation via ScrollTrigger (respecting prefers-reduced-motion)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const header = brandsSection.querySelector('.brands-header');
  if (header) {
    gsap.set(header.children, { clearProps: 'opacity,transform,visibility' });
  }

  if (viewport) {
    gsap.from(viewport, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: viewport,
        start: 'top 88%',
        toggleActions: 'play none none none'
      }
    });
  }
}
