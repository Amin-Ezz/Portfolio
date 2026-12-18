import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  getSafeElementByHash,
  isMobileDevice,
  onWidthResize,
  prefersReducedMotion,
  toPersianNumber
} from './utils.ts';

gsap.registerPlugin(ScrollTrigger);

export { toPersianNumber };

let activeLenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return activeLenis;
}

export function initScrollEngine(): Lenis | null {
  const isTouchOrMobile = isMobileDevice();
  const reducedMotion = prefersReducedMotion();

  let lenis: Lenis | null = null;

  // Configure ScrollTrigger to ignore mobile address bar height fluctuations and limit scroll callbacks
  ScrollTrigger.config({
    ignoreMobileResize: true,
    limitCallbacks: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });

  // On touch/mobile devices or reduced motion, rely 100% on the native 120Hz GPU compositor.
  // Lenis runs smoothly on fine-pointer desktops synced directly with ScrollTrigger.
  if (!isTouchOrMobile && !reducedMotion) {
    try {
      lenis = new Lenis({
        lerp: 0.115,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        autoRaf: false
      });

      lenis.on('scroll', ScrollTrigger.update);

      gsap.ticker.add((time: number) => {
        lenis?.raf(time * 1000);
      });

      // Required when driving Lenis from GSAP ticker so frame spikes don't desync scroll
      gsap.ticker.lagSmoothing(0);

      document.addEventListener('visibilitychange', () => {
        if (!lenis) return;
        if (document.hidden) {
          lenis.stop();
        } else {
          const isModalOpen =
            document.body.classList.contains('mobile-menu-active') ||
            document.getElementById('luminaLightboxModal')?.classList.contains('is-active');
          if (!isModalOpen) {
            lenis.start();
          }
        }
      });
    } catch (err) {
      console.warn('Lenis initialized in fallback mode', err);
      gsap.ticker.lagSmoothing(500, 33);
    }
  } else {
    gsap.ticker.lagSmoothing(500, 33);
  }

  // Universal smooth scroll handler for all anchor links (top navbar, mobile menu, buttons, CTA, etc.)
  document.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as Element | null;
    const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const targetId = anchor.getAttribute('href');
    if (targetId && targetId !== '#' && targetId.startsWith('#')) {
      const targetElement = getSafeElementByHash(targetId);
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
            behavior: reducedMotion ? 'auto' : 'smooth'
          });
        }
      }
    }
  });

  // Setup ScrollTrigger Animations
  setupScrollAnimations();

  // Recalculate ScrollTrigger on window width resize or orientation change ONLY.
  // Crucial: Ignore vertical resize caused by mobile browser address bars expanding/collapsing!
  onWidthResize(() => {
    lenis?.resize();
    ScrollTrigger.refresh();
  }, 250);

  window.addEventListener(
    'orientationchange',
    () => {
      setTimeout(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
      }, 300);
    },
    { passive: true }
  );

  activeLenis = lenis;
  (window as unknown as { lenis: Lenis | null }).lenis = lenis;
  return lenis;
}

function setupScrollAnimations(): void {
  const isMobile = isMobileDevice();
  const reducedMotion = prefersReducedMotion();

  // Line reveals
  const revealWrappers = document.querySelectorAll<HTMLElement>('.reveal-wrapper');
  revealWrappers.forEach((wrapper) => {
    const inner = wrapper.querySelector<HTMLElement>('.reveal-inner');
    if (inner) {
      if (reducedMotion) {
        gsap.set(inner, { clearProps: 'all' });
        return;
      }
      gsap.to(inner, {
        y: '0%',
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(inner, { clearProps: 'transform,opacity,willChange' });
        },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 88%',
          once: true,
          fastScrollEnd: true
        }
      });
    }
  });

  // Editorial Bridges (Brands -> Projects & Experience -> About) — lightweight GPU reveal
  document.querySelectorAll<HTMLElement>('.brands-projects-bridge').forEach((brandsBridge) => {
    const bridgeHeadline = brandsBridge.querySelector<HTMLElement>('.bridge-headline');
    const bridgeCopy = brandsBridge.querySelector<HTMLElement>('.bridge-copy');

    if (!reducedMotion && (bridgeHeadline || bridgeCopy)) {
      const bridgeTl = gsap.timeline({
        scrollTrigger: {
          trigger: brandsBridge,
          start: 'top 84%',
          once: true,
          fastScrollEnd: true
        },
        onComplete: () => {
          gsap.set([bridgeHeadline, bridgeCopy].filter((el): el is HTMLElement => el !== null), {
            clearProps: 'transform,opacity,scale,willChange'
          });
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
  const psBridge = document.querySelector<HTMLElement>('.projects-services-bridge');
  if (psBridge) {
    const psHeadline = psBridge.querySelector<HTMLElement>('.ps-bridge-headline');
    const psCopy = psBridge.querySelector<HTMLElement>('.ps-bridge-copy');
    const psCard = psBridge.querySelector<HTMLElement>('.ps-studio-card');

    if (!reducedMotion && (psHeadline || psCopy || psCard)) {
      const psTl = gsap.timeline({
        scrollTrigger: {
          trigger: psBridge,
          start: 'top 84%',
          once: true,
          fastScrollEnd: true
        },
        onComplete: () => {
          gsap.set([psHeadline, psCopy, psCard].filter((el): el is HTMLElement => el !== null), {
            clearProps: 'transform,opacity,scale,willChange'
          });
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

  // Services Section Header & Tabs — lightweight GPU reveal (cards animate in services.ts)
  const servicesSec = document.getElementById('services');
  if (servicesSec) {
    const servicesHeader = servicesSec.querySelector<HTMLElement>('.services-header-centered');
    const servicesTabs = servicesSec.querySelector<HTMLElement>('.services-tabs');

    if (!reducedMotion && (servicesHeader || servicesTabs)) {
      const srvTl = gsap.timeline({
        scrollTrigger: {
          trigger: servicesSec,
          start: 'top 84%',
          once: true,
          fastScrollEnd: true
        },
        onComplete: () => {
          gsap.set([servicesHeader, servicesTabs].filter((el): el is HTMLElement => el !== null), {
            clearProps: 'transform,opacity,scale,willChange'
          });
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

  // Decision Comparison Section — lightweight GPU reveal
  const choiceSec = document.querySelector<HTMLElement>('.about-choice-section');
  if (choiceSec) {
    const choiceTitle = choiceSec.querySelector<HTMLElement>('.choice-title');
    const choiceCards = choiceSec.querySelectorAll<HTMLElement>('.choice-card');
    const choiceOr = choiceSec.querySelector<HTMLElement>('.choice-or-badge');
    const choiceCta = choiceSec.querySelector<HTMLElement>('.choice-cta-btn');

    if (!reducedMotion && (choiceTitle || choiceCards.length > 0)) {
      const choiceTl = gsap.timeline({
        scrollTrigger: {
          trigger: choiceSec,
          start: 'top 82%',
          once: true,
          fastScrollEnd: true
        },
        onComplete: () => {
          gsap.set(
            [choiceTitle, choiceOr, choiceCta, ...Array.from(choiceCards)].filter(
              (el): el is HTMLElement => el !== null
            ),
            { clearProps: 'transform,opacity,scale,willChange' }
          );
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

  // Transition bridge (Experience header/footer): lightweight smooth trigger reveal
  const transitionReveals = document.querySelectorAll<HTMLElement>('.transition-reveal');
  if (transitionReveals.length > 0) {
    if (reducedMotion) {
      transitionReveals.forEach((el) => el.classList.add('is-revealed'));
      gsap.set(transitionReveals, { clearProps: 'all' });
    } else {
      gsap.to(transitionReveals, {
        opacity: 1,
        y: 0,
        ease: 'power2.out',
        duration: 0.65,
        stagger: 0.1,
        onComplete: () => {
          transitionReveals.forEach((el) => el.classList.add('is-revealed'));
          gsap.set(transitionReveals, { clearProps: 'transform,opacity,willChange' });
        },
        scrollTrigger: {
          trigger: '.transition-section',
          start: 'top 85%',
          once: true,
          fastScrollEnd: true
        }
      });
    }
  }

  // Professional Experience Roadmap — Lightweight GSAP ScrollTrigger SVG path draw & cumulative step illumination
  const experienceTimeline = document.querySelector<HTMLElement>('.experience-timeline');
  const experienceItems = document.querySelectorAll<HTMLElement>('.experience-item');
  const curveFill = document.querySelector<SVGPathElement>('.experience-curve-fill');

  if (experienceTimeline && experienceItems.length > 0) {
    if (reducedMotion) {
      experienceItems.forEach((item) => item.classList.add('is-active'));
    } else {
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
            scrub: isMobile ? true : 0.2,
            onToggle: (self) => {
              curveFill.style.willChange = self.isActive ? 'stroke-dashoffset' : 'auto';
            }
          }
        });
      }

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

  const sectionHeaders = document.querySelectorAll<HTMLElement>('.anim-section-header');
  sectionHeaders.forEach((header) => {
    if (reducedMotion) {
      gsap.set(header.children, { clearProps: 'all' });
      return;
    }
    gsap.from(header.children, {
      y: 40,
      opacity: 0,
      force3D: true,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out',
      onComplete: () => {
        gsap.set(header.children, { clearProps: 'transform,opacity,willChange' });
      },
      scrollTrigger: {
        trigger: header,
        start: 'top 85%',
        once: true,
        fastScrollEnd: true
      }
    });
  });

  // Project cards in the Selected Works grid — silky smooth 60fps entrance
  const gridCards = document.querySelectorAll<HTMLElement>('.work-grid-card');
  const worksGrid = document.querySelector<HTMLElement>('.works-grid-container');
  if (gridCards.length > 0 && worksGrid) {
    const isReturningFromProject =
      sessionStorage.getItem('amin_trigger_reverse_transition') === 'true' ||
      document.documentElement.classList.contains('is-returning-from-project');

    if (reducedMotion || isReturningFromProject) {
      worksGrid.classList.add('is-animated');
      gsap.set(gridCards, { clearProps: 'all' });
      gsap.set(worksGrid.querySelectorAll('.work-card-line-inner'), { clearProps: 'all' });
    } else {
      gridCards.forEach((card) => card.classList.add('is-entering'));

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
          once: true,
          fastScrollEnd: true
        },
        onComplete: () => {
          gridCards.forEach((card) => card.classList.remove('is-entering'));
          worksGrid.classList.add('is-animated');
          gsap.set(gridCards, { clearProps: 'transform,opacity,scale,willChange' });
          gsap.set(worksGrid.querySelectorAll('.work-card-line-inner'), { clearProps: 'all' });
        }
      });

      gridCards.forEach((card, idx) => {
        workTl.to(
          card,
          {
            y: 0,
            opacity: 1,
            scale: 1,
            force3D: true,
            duration: 0.48,
            ease: 'power2.out',
            onComplete: () => {
              card.classList.remove('is-entering');
              gsap.set(card, { clearProps: 'transform,opacity,scale,willChange' });
            }
          },
          idx * 0.18
        );
      });
    }
  }

  // Statistics Live Counter Animation
  const statsElements = document.querySelectorAll<HTMLElement>('.stat-counter-number');
  statsElements.forEach((el) => {
    const targetValue = Number.parseInt(el.getAttribute('data-target') || '0', 10);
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
            el.textContent = toPersianNumber(current) + suffix;
          }
        });
      }
    });
  });

  // Image Parallax Effect in Detail Pages (fine-pointer desktops only)
  if (!isMobile && !reducedMotion) {
    const parallaxImages = document.querySelectorAll<HTMLElement>('[data-parallax-img]');
    parallaxImages.forEach((img) => {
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
}
