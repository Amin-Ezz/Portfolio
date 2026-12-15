import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initScrollEngine() {
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 860;

  let lenis = null;

  // Configure ScrollTrigger to ignore mobile address bar height fluctuations and avoid post-scroll jumps
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });

  // On touch/mobile devices, rely 100% on the native 120Hz GPU compositor.
  // Lenis is only initialized for fine pointers/desktop to avoid touch friction and post-scroll momentum mismatch.
  if (!isTouchDevice) {
    try {
      lenis = new Lenis({
        smoothWheel: false,
        syncTouch: false,
        autoRaf: false
      });

      // Connect Lenis to GSAP ticker so programmatic scrollTo animations tick on every animation frame
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
    } catch (err) {
      console.warn('Lenis initialized in fallback mode', err);
    }
  }

  // Restore GSAP lagSmoothing so the engine smoothly recovers from any frame spikes
  gsap.ticker.lagSmoothing(500, 33);

  // Universal smooth scroll handler for all anchor links (top navbar, mobile menu, buttons, CTA, etc.)
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const targetId = anchor.getAttribute('href');
    if (targetId && targetId !== '#' && targetId.startsWith('#')) {
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetElement, { offset: -70, duration: 1.1 });
        } else {
          const navOffset = 70;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.scrollY - navOffset;
          window.scrollTo({
            top: Math.max(0, offsetPosition),
            behavior: 'smooth'
          });
        }
      }
    }
  });

  // Setup ScrollTrigger Animations
  setupScrollAnimations();

  // Recalculate ScrollTrigger on window width resize or orientation change ONLY.
  // Crucial: Ignore vertical resize caused by the mobile browser's address bar expanding/collapsing!
  let resizeTimer;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (lenis) lenis.resize();
      ScrollTrigger.refresh();
    }, 250);
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      lastWidth = window.innerWidth;
      if (lenis) lenis.resize();
      ScrollTrigger.refresh();
    }, 300);
  });

  return lenis;
}

function setupScrollAnimations() {
  const isMobile = window.innerWidth <= 860 || window.matchMedia('(pointer: coarse)').matches;

  // Line reveals
  const revealWrappers = document.querySelectorAll('.reveal-wrapper');
  revealWrappers.forEach(wrapper => {
    const inner = wrapper.querySelector('.reveal-inner');
    if (inner) {
      gsap.to(inner, {
        y: '0%',
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      });
    }
  });

  // Editorial Bridges (Brands → Projects & Experience → About) — lightweight GPU reveal for headline & copy
  document.querySelectorAll('.brands-projects-bridge').forEach((brandsBridge) => {
    const bridgeHeadline = brandsBridge.querySelector('.bridge-headline');
    const bridgeCopy = brandsBridge.querySelector('.bridge-copy');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && (bridgeHeadline || bridgeCopy)) {
      const bridgeTl = gsap.timeline({
        scrollTrigger: {
          trigger: brandsBridge,
          start: 'top 84%',
          once: true
        },
        onComplete: () => {
          gsap.set([bridgeHeadline, bridgeCopy].filter(Boolean), { clearProps: 'transform,opacity' });
        }
      });

      if (bridgeHeadline) {
        bridgeTl.fromTo(
          bridgeHeadline,
          { y: 26, opacity: 0, scale: 0.985 },
          { y: 0, opacity: 1, scale: 1, duration: 0.75, ease: 'power3.out' }
        );
      }

      if (bridgeCopy) {
        bridgeTl.fromTo(
          bridgeCopy,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' },
          bridgeHeadline ? '-=0.45' : 0
        );
      }
    }
  });

  // Projects-to-Services Editorial Bridge — lightweight GPU reveal
  const psBridge = document.querySelector('.projects-services-bridge');
  if (psBridge) {
    const psHeadline = psBridge.querySelector('.ps-bridge-headline');
    const psCopy = psBridge.querySelector('.ps-bridge-copy');
    const psCard = psBridge.querySelector('.ps-studio-card');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && (psHeadline || psCopy || psCard)) {
      const psTl = gsap.timeline({
        scrollTrigger: {
          trigger: psBridge,
          start: 'top 84%',
          once: true
        },
        onComplete: () => {
          gsap.set([psHeadline, psCopy, psCard].filter(Boolean), { clearProps: 'transform,opacity' });
        }
      });

      if (psHeadline) {
        psTl.fromTo(
          psHeadline,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
        );
      }

      if (psCopy) {
        psTl.fromTo(
          psCopy,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' },
          psHeadline ? '-=0.45' : 0
        );
      }

      if (psCard) {
        psTl.fromTo(
          psCard,
          { y: 28, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.75, ease: 'power3.out' },
          '-=0.5'
        );
      }
    }
  }

  // Services Section Header & Tabs — lightweight GPU reveal (cards animate in services.js)
  const servicesSec = document.getElementById('services');
  if (servicesSec) {
    const servicesHeader = servicesSec.querySelector('.services-header-centered');
    const servicesTabs = servicesSec.querySelector('.services-tabs');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && (servicesHeader || servicesTabs)) {
      const srvTl = gsap.timeline({
        scrollTrigger: {
          trigger: servicesSec,
          start: 'top 84%',
          once: true
        },
        onComplete: () => {
          gsap.set([servicesHeader, servicesTabs].filter(Boolean), { clearProps: 'transform,opacity' });
        }
      });

      if (servicesHeader) {
        srvTl.fromTo(
          servicesHeader,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
        );
      }

      if (servicesTabs) {
        srvTl.fromTo(
          servicesTabs,
          { y: 18, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' },
          servicesHeader ? '-=0.4' : 0
        );
      }
    }
  }

  // Decision Comparison Section («حالا انتخاب با توئه...») — lightweight GPU reveal
  const choiceSec = document.querySelector('.about-choice-section');
  if (choiceSec) {
    const choiceTitle = choiceSec.querySelector('.choice-title');
    const choiceCards = choiceSec.querySelectorAll('.choice-card');
    const choiceOr = choiceSec.querySelector('.choice-or-badge');
    const choiceCta = choiceSec.querySelector('.choice-cta-btn');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && (choiceTitle || choiceCards.length > 0)) {
      const choiceTl = gsap.timeline({
        scrollTrigger: {
          trigger: choiceSec,
          start: 'top 82%',
          once: true
        },
        onComplete: () => {
          gsap.set([choiceTitle, choiceOr, choiceCta, ...choiceCards].filter(Boolean), { clearProps: 'transform,opacity' });
        }
      });

      if (choiceTitle) {
        choiceTl.fromTo(
          choiceTitle,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }
        );
      }

      if (choiceCards.length > 0) {
        choiceTl.fromTo(
          choiceCards,
          { y: 28, opacity: 0, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out' },
          choiceTitle ? '-=0.4' : 0
        );
      }

      if (choiceOr) {
        choiceTl.fromTo(
          choiceOr,
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' },
          '-=0.55'
        );
      }

      if (choiceCta) {
        choiceTl.fromTo(
          choiceCta,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' },
          '-=0.35'
        );
      }
    }
  }

  // Transition bridge (Hero → Projects): lightweight smooth trigger reveal
  const transitionReveals = document.querySelectorAll('.transition-reveal');
  if (transitionReveals.length > 0) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      gsap.set(transitionReveals, { clearProps: 'all' });
    } else {
      gsap.to(transitionReveals, {
        opacity: 1,
        y: 0,
        ease: 'power2.out',
        duration: 0.75,
        stagger: 0.12,
        scrollTrigger: {
          trigger: '.transition-section',
          start: 'top 75%',
          toggleActions: 'play none none none'
        }
      });
    }
  }

  // Professional Experience Roadmap — Lightweight GSAP ScrollTrigger SVG path draw & cumulative step illumination
  const experienceTimeline = document.querySelector('.experience-timeline');
  const experienceItems = document.querySelectorAll('.experience-item');
  const curveFill = document.querySelector('.experience-curve-fill');

  if (experienceTimeline && experienceItems.length > 0) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      experienceItems.forEach(item => item.classList.add('is-active'));
    } else {
      // Lightweight single scrubbed SVG stroke draw down the roadmap curve
      if (curveFill && typeof curveFill.getTotalLength === 'function') {
        const pathLen = curveFill.getTotalLength();
        gsap.set(curveFill, {
          strokeDasharray: pathLen,
          strokeDashoffset: pathLen
        });
        gsap.to(curveFill, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: experienceTimeline,
            start: 'top 65%',
            end: 'bottom 55%',
            scrub: 0.25
          }
        });
      }

      // First item starts active; remaining items illuminate cumulatively as scroll reaches them
      experienceItems.forEach((item, index) => {
        if (index === 0) {
          item.classList.add('is-active');
          return;
        }
        ScrollTrigger.create({
          trigger: item,
          start: 'top 64%',
          onEnter: () => item.classList.add('is-active'),
          onLeaveBack: () => item.classList.remove('is-active')
        });
      });
    }
  }
  const sectionHeaders = document.querySelectorAll('.anim-section-header');
  sectionHeaders.forEach(header => {
    gsap.from(header.children, {
      y: 40,
      opacity: 0,
      force3D: true,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(header.children, { clearProps: 'transform,opacity' });
      },
      scrollTrigger: {
        trigger: header,
        start: 'top 85%',
        toggleActions: 'play none none none'
      }
    });
  });

  // Project cards in the Selected Works grid — silky smooth 60fps entrance
  const gridCards = document.querySelectorAll('.work-grid-card');
  const worksGrid = document.querySelector('.works-grid-container');
  if (gridCards.length > 0 && worksGrid) {
    const isMobile = window.innerWidth <= 860 || window.matchMedia('(pointer: coarse)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isReturningFromProject = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true' ||
                                   document.documentElement.classList.contains('is-returning-from-project');

    if (reducedMotion || isReturningFromProject) {
      worksGrid.classList.add('is-animated');
      gsap.set(gridCards, { clearProps: 'all' });
      gsap.set(worksGrid.querySelectorAll('.work-card-line-inner'), { clearProps: 'all' });
    } else {
      // Disable CSS transitions while GSAP drives the entrance on GPU
      gridCards.forEach(card => card.classList.add('is-entering'));

      // Lightweight initial state — subtle vertical offset for a light entrance
      gsap.set(gridCards, {
        y: isMobile ? 22 : 30,
        opacity: 0,
        scale: 0.985,
        force3D: true
      });

      const workTl = gsap.timeline({
        scrollTrigger: {
          trigger: worksGrid,
          start: 'top 82%',
          once: true
        },
        onComplete: () => {
          gridCards.forEach(card => card.classList.remove('is-entering'));
          worksGrid.classList.add('is-animated');
          gsap.set(gridCards, { clearProps: 'transform,scale,willChange' });
          gsap.set(worksGrid.querySelectorAll('.work-card-line-inner'), { clearProps: 'all' });
        }
      });

      // One-by-one sequential entrance with a light, crisp animation
      gridCards.forEach((card, idx) => {
        workTl.to(card, {
          y: 0,
          opacity: 1,
          scale: 1,
          force3D: true,
          duration: 0.48,
          ease: 'power2.out',
          onComplete: () => {
            card.classList.remove('is-entering');
            gsap.set(card, { clearProps: 'transform,scale,willChange' });
          }
        }, idx * 0.18);
      });
    }
  }




  // Statistics Live Counter Animation
  const statsElements = document.querySelectorAll('.stat-counter-number');
  statsElements.forEach(el => {
    const targetValue = parseInt(el.getAttribute('data-target') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';

    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        const obj = { count: 0 };
        gsap.to(obj, {
          count: targetValue,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            const current = Math.round(obj.count);
            // Convert to Persian numeral string
            el.textContent = toPersianNumber(current) + suffix;
          }
        });
      }
    });
  });

  // Image Parallax Effect in Detail Pages
  const parallaxImages = document.querySelectorAll('[data-parallax-img]');
  parallaxImages.forEach(img => {
    gsap.to(img, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: img.parentElement,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });
}

/**
 * Converts English digits to Persian digits
 */
export function toPersianNumber(num) {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (d) => persianDigits[parseInt(d, 10)]);
}
