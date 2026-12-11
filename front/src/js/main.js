import 'lenis/dist/lenis.css';
import '../css/main.css';
import '../css/liquid-glass.css';
import '../css/animations.css';
import '../css/skills.css';
import '../css/about.css';
import '../css/transition.css';
import '../css/brands.css';
import '../css/expert-impact.css';

import { initCursor } from './cursor.js';
import { initHero3D } from './hero.js';
import { initTransitions } from './transitions.js';
import { initNavigation } from './navigation.js';
import { initScrollEngine } from './scroll.js';
import { initBrandsSection } from './brands.js';
import { initServicesSection } from './services.js';
import { initSkillsSection } from './skills.js';
import { initAboutSection, setupFooterWordmark } from './about.js';
import { runInitialLoader } from './loader.js';
import { initContactForm } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Global Systems
  initCursor();
  const lenis = initScrollEngine();
  window.lenis = lenis;
  initNavigation();
  initTransitions();

  // Initialize Brands & Collaborations Marquee Section («افتخار همکاری با برندها»)
  initBrandsSection();

  // Initialize Services & Collaboration Tabs («راه‌های همکاری با من»)
  initServicesSection();

  // Initialize Interactive Skills Section («مهارت‌ها»)
  initSkillsSection();

  // Initialize Editorial About Me Section («درباره من») & standalone footer wordmark
  initAboutSection();
  setupFooterWordmark();

  // Initialize Interactive Contact Form connected to Django Backend
  initContactForm();

  // Pause off-screen CSS infinite animations to save mobile/desktop GPU & battery
  if ('IntersectionObserver' in window) {
    const animSections = document.querySelectorAll('.hero-section, .services-section, .about-mockup-section, .contact-section');
    if (animSections.length > 0) {
      const animObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          entry.target.dataset.offscreen = entry.isIntersecting ? 'false' : 'true';
        });
      }, { rootMargin: '150px 0px 150px 0px' });
      animSections.forEach((sec) => animObserver.observe(sec));
    }
  }

  // Initialize Hero if on Homepage
  const homepageHero = document.querySelector('body:not(.lumina-page) > main > .hero-section, main > .hero-section');
  if (homepageHero) {
    initHero3D();

    // Run hero entrance animation
    runInitialLoader(() => {});
  }
});
