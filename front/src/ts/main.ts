import 'lenis/dist/lenis.css';
import '../css/main.css';
import '../css/liquid-glass.css';
import '../css/animations.css';
import '../css/skills.css';
import '../css/about.css';
import '../css/transition.css';
import '../css/brands.css';
import '../css/expert-impact.css';
import '../css/portfolio-footer.css';
import '../css/i18n-ltr.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initAboutSection, setupFooterWordmark } from './about.ts';
import { initContactForm } from './api.ts';
import { initBrandsSection } from './brands.ts';
import { initCursor } from './cursor.ts';
import { initHero3D } from './hero.ts';
import { initI18n } from './i18n.ts';
import { runInitialLoader } from './loader.ts';
import { initNavigation } from './navigation.ts';
import { initScrollEngine } from './scroll.ts';
import { initServicesSection } from './services.ts';
import { initSkillsSection } from './skills.ts';
import { initTransitions } from './transitions.ts';

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);
  window.ScrollTrigger = ScrollTrigger;
  initI18n();

  // Initialize Global Systems
  initCursor();
  initScrollEngine();
  initNavigation();
  initTransitions();

  // Initialize Page Sections
  initBrandsSection();
  initServicesSection();
  initSkillsSection();
  initAboutSection();
  setupFooterWordmark();
  initContactForm();

  // Pause off-screen and hidden-tab CSS animations to save mobile/desktop GPU & battery
  const animSections = Array.from(
    document.querySelectorAll<HTMLElement>(
      '.hero-section, .brands-section, .projects-section, .services-section, .skills-section, .transition-section, .about-mockup-section, .about-choice-section, .contact-section'
    )
  );

  if (animSections.length > 0) {
    const syncSectionAnimState = (sec: HTMLElement, isIntersecting: boolean): void => {
      sec.dataset.isVisible = isIntersecting ? 'true' : 'false';
      sec.dataset.offscreen = isIntersecting && !document.hidden ? 'false' : 'true';
    };

    if ('IntersectionObserver' in window) {
      const animObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            syncSectionAnimState(entry.target as HTMLElement, entry.isIntersecting);
          });
        },
        { rootMargin: '150px 0px 150px 0px' }
      );
      animSections.forEach((sec) => animObserver.observe(sec));
    }

    document.addEventListener('visibilitychange', () => {
      animSections.forEach((sec) => {
        const isVis = sec.dataset.isVisible !== 'false';
        sec.dataset.offscreen = isVis && !document.hidden ? 'false' : 'true';
      });
    });
  }

  // Initialize Hero if on Homepage
  const homepageHero = document.querySelector('body:not(.lumina-page) > main > .hero-section, main > .hero-section');
  if (homepageHero) {
    initHero3D();
    runInitialLoader();
  }
});
