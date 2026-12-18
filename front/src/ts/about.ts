import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isCoarsePointer, onWidthResize, prefersReducedMotion, toPersianNumber } from './utils.ts';

gsap.registerPlugin(ScrollTrigger);

/**
 * About Me Section Controller & Animations
 */
export function initAboutSection(): void {
  const aboutSection = document.querySelector('#about');
  if (!aboutSection) return;

  if (prefersReducedMotion()) {
    gsap.set('.about-hero-heading-inner, .about-feature-item, .about-stat-item', { opacity: 1, y: 0 });
    return;
  }

  setupHeroAnimations();
  setupStatsCounters();
  setupFooterWordmark();
}

function setupHeroAnimations(): void {
  const heroCard = document.querySelector<HTMLElement>('.about-hero-card');
  if (!heroCard) return;

  const titleCluster = document.querySelector<HTMLElement>('.about-title-cluster');
  const bio = document.querySelector<HTMLElement>('.about-hero-bio');
  const metaPills = document.querySelectorAll<HTMLElement>('.about-meta-pill');
  const actionBtns = document.querySelectorAll<HTMLElement>('.about-actions-row > *');

  const heroTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: heroCard,
      start: 'top 80%',
      once: true
    }
  });

  if (titleCluster) {
    heroTimeline.from(titleCluster, {
      y: 25,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out'
    });
  }

  if (bio) {
    heroTimeline.from(
      bio,
      {
        y: 20,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out'
      },
      '-=0.55'
    );
  }

  if (metaPills.length > 0) {
    heroTimeline.from(
      metaPills,
      {
        y: 18,
        opacity: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: 'back.out(1.4)'
      },
      '-=0.5'
    );
  }

  if (actionBtns.length > 0) {
    heroTimeline.from(
      actionBtns,
      {
        y: 20,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out'
      },
      '-=0.4'
    );
  }

  const loopPath = document.querySelector<SVGPathElement>('.about-loop-path');
  if (loopPath) {
    const pathLength = typeof loopPath.getTotalLength === 'function' ? loopPath.getTotalLength() : 400;
    gsap.set(loopPath, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength
    });

    ScrollTrigger.create({
      trigger: heroCard,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.to(loopPath, {
          strokeDashoffset: 0,
          duration: 2.2,
          ease: 'power2.inOut'
        });
      }
    });
  }

  const portraitHolder = document.querySelector<HTMLElement>('.about-portrait-holder');
  if (portraitHolder) {
    gsap.from(portraitHolder, {
      scale: 0.94,
      y: 35,
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: portraitHolder,
        start: 'top 85%',
        once: true
      }
    });

    if (!isCoarsePointer() && window.matchMedia('(pointer: fine)').matches) {
      let rect = portraitHolder.getBoundingClientRect();
      const refreshRect = (): void => {
        rect = portraitHolder.getBoundingClientRect();
      };
      onWidthResize(refreshRect, 150);
      portraitHolder.addEventListener('mouseenter', refreshRect, { passive: true });

      const rotYTo = gsap.quickTo(portraitHolder, 'rotationY', { duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
      const rotXTo = gsap.quickTo(portraitHolder, 'rotationX', { duration: 0.4, ease: 'power2.out', overwrite: 'auto' });

      let tiltRaf = 0;
      portraitHolder.addEventListener(
        'mousemove',
        (e: MouseEvent) => {
          if (tiltRaf) return;
          const clientX = e.clientX;
          const clientY = e.clientY;
          tiltRaf = requestAnimationFrame(() => {
            tiltRaf = 0;
            const x = (clientX - rect.left) / rect.width - 0.5;
            const y = (clientY - rect.top) / rect.height - 0.5;
            gsap.set(portraitHolder, { transformPerspective: 900 });
            rotYTo(x * 8);
            rotXTo(-y * 8);
          });
        },
        { passive: true }
      );

      portraitHolder.addEventListener(
        'mouseleave',
        () => {
          if (tiltRaf) {
            cancelAnimationFrame(tiltRaf);
            tiltRaf = 0;
          }
          gsap.to(portraitHolder, {
            rotationY: 0,
            rotationX: 0,
            duration: 0.7,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        },
        { passive: true }
      );
    }
  }

  const stamp = document.querySelector<HTMLElement>('.about-rotating-stamp');
  if (stamp) {
    gsap.from(stamp, {
      scale: 0,
      rotation: -180,
      opacity: 0,
      duration: 1.1,
      ease: 'back.out(1.8)',
      scrollTrigger: {
        trigger: heroCard,
        start: 'top 75%',
        once: true
      }
    });
  }
}

function setupStatsCounters(): void {
  const statsBar = document.querySelector<HTMLElement>('.about-stats-bar');
  const statItems = document.querySelectorAll<HTMLElement>('.about-stat-item');
  if (!statsBar || statItems.length === 0) return;

  gsap.from(statItems, {
    y: 30,
    opacity: 0,
    stagger: 0.1,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: statsBar,
      start: 'top 85%',
      once: true
    }
  });

  const counters = document.querySelectorAll<HTMLElement>('[data-about-counter]');
  counters.forEach((el) => {
    const target = Number.parseInt(el.getAttribute('data-about-counter') || '0', 10);
    const prefix = el.getAttribute('data-counter-prefix') || '';
    const suffix = el.getAttribute('data-counter-suffix') || '';

    ScrollTrigger.create({
      trigger: statsBar,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            const current = Math.round(obj.val);
            el.textContent = prefix + toPersianNumber(current) + suffix;
          }
        });
      }
    });
  });
}

/**
 * Footer Giant Wordmark ("AMIN EZ") — Left-to-Right Letter Reveal & Circular Cursor Spotlight
 */
export function setupFooterWordmark(): void {
  const wrap = document.querySelector<HTMLElement>('.pf-giant-wordmark-wrap');
  if (!wrap || wrap.dataset.wordmarkInit === 'true') return;
  wrap.dataset.wordmarkInit = 'true';

  const baseChars = wrap.querySelectorAll<HTMLElement>('.pf-giant-wordmark-base .pf-char');
  const glowChars = wrap.querySelectorAll<HTMLElement>('.pf-giant-wordmark-glow .pf-char');
  if (!baseChars.length) return;

  if (prefersReducedMotion()) {
    gsap.set([baseChars, glowChars], { clearProps: 'all' });
  } else {
    const animateSet = (chars: NodeListOf<HTMLElement>): void => {
      gsap.fromTo(
        chars,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.085,
          ease: 'power3.out',
          onComplete: () => {
            gsap.set(chars, { clearProps: 'transform,opacity,willChange' });
          },
          scrollTrigger: {
            trigger: wrap,
            start: 'top 92%',
            once: true,
            fastScrollEnd: true
          }
        }
      );
    };

    animateSet(baseChars);
    if (glowChars.length) animateSet(glowChars);
  }

  // Circular radial spotlight tracking cursor position (Desktop fine pointer only, RAF batched)
  if (!isCoarsePointer() && window.matchMedia('(pointer: fine)').matches) {
    let rect = wrap.getBoundingClientRect();
    const refreshRect = (): void => {
      rect = wrap.getBoundingClientRect();
    };
    onWidthResize(refreshRect, 150);
    wrap.addEventListener('mouseenter', refreshRect, { passive: true });

    let rafId = 0;
    let clientX = 0;
    let clientY = 0;

    wrap.addEventListener(
      'mousemove',
      (e: MouseEvent) => {
        clientX = e.clientX;
        clientY = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            wrap.style.setProperty('--mx', `${(clientX - rect.left).toFixed(1)}px`);
            wrap.style.setProperty('--my', `${(clientY - rect.top).toFixed(1)}px`);
          });
        }
      },
      { passive: true }
    );

    wrap.addEventListener(
      'mouseleave',
      () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { passive: true }
    );
  }
}
