import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from './i18n.ts';
import { getLenis } from './scroll.ts';
import { isSafeSameOriginPath, prefersReducedMotion } from './utils.ts';

gsap.registerPlugin(ScrollTrigger);

/**
 * Lumina Showcase Redesign Engine (Black & White Edition)
 * Sticky Sidebar support, Carousel controls, Lightbox, and Entrance Animations
 */
export function initLuminaRedesign(): void {
  if (document.documentElement.dataset.luminaInit === 'true') return;
  document.documentElement.dataset.luminaInit = 'true';

  if (!prefersReducedMotion()) {
    const heroSection = document.getElementById('hero');
    if (heroSection) {
      const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

      heroTL
        .fromTo('.lumina-top-subnav', { opacity: 0, y: -15 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.1 })
        .fromTo('.lumina-stage-card', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.3')
        .fromTo('.lumina-info-card', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.5');
    }

    const animateSection = (selector: string, triggerSelector?: string, yOffset = 30): void => {
      const target = document.querySelector<HTMLElement>(selector);
      if (target) {
        gsap.fromTo(
          target,
          { opacity: 0, y: yOffset },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            onComplete: () => {
              gsap.set(target, { clearProps: 'transform,opacity' });
            },
            scrollTrigger: {
              trigger: triggerSelector || target,
              start: 'top 85%',
              once: true,
              fastScrollEnd: true
            }
          }
        );
      }
    };

    animateSection('.lumina-about-section', '.lumina-about-section');
    animateSection('.lumina-carousel-section', '.lumina-carousel-section');
    animateSection('.lumina-next-section', '.lumina-next-section');
    animateSection('.lumina-quick-contact-section', '.lumina-quick-contact-section');
  }

  initCarousel();
  initLightbox();
}

function initCarousel(): void {
  const viewport = document.getElementById('luminaCarouselViewport');
  const slides = Array.from(document.querySelectorAll<HTMLElement>('.lumina-carousel-slide'));
  const prevBtn = document.getElementById('carouselPrev') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('carouselNext') as HTMLButtonElement | null;
  const dotsContainer = document.getElementById('carouselDots');

  if (!viewport || slides.length === 0) return;

  let currentIndex = 0;
  const totalSlides = slides.length;

  let dots = Array.from(document.querySelectorAll<HTMLButtonElement>('.lumina-carousel-dot'));

  const updateDots = (activeIdx: number): void => {
    currentIndex = activeIdx;
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeIdx);
    });
    if (prevBtn) prevBtn.disabled = activeIdx === 0;
    if (nextBtn) nextBtn.disabled = activeIdx === totalSlides - 1;
  };

  const goToSlide = (idx: number): void => {
    const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
    currentIndex = clamped;
    const targetSlide = slides[clamped];
    if (targetSlide) {
      targetSlide.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'start'
      });
      updateDots(clamped);
    }
  };

  if (dots.length === 0 && dotsContainer) {
    dotsContainer.replaceChildren();
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `lumina-carousel-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', t('project.goToSlide', { n: idx + 1 }));
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });
  } else {
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => goToSlide(idx));
    });
  }

  window.addEventListener('amin:langchange', () => {
    dots.forEach((dot, idx) => {
      dot.setAttribute('aria-label', t('project.goToSlide', { n: idx + 1 }));
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentIndex + 1);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentIndex - 1);
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            const index = slides.indexOf(entry.target as HTMLElement);
            if (index !== -1) {
              updateDots(index);
            }
          }
        });
      },
      {
        root: viewport,
        threshold: 0.55
      }
    );

    slides.forEach((slide) => observer.observe(slide));
  }

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  viewport.addEventListener('mousedown', (e: MouseEvent) => {
    isDown = true;
    viewport.classList.add('is-dragging');
    startX = e.pageX - viewport.offsetLeft;
    scrollLeft = viewport.scrollLeft;
  });

  window.addEventListener(
    'mouseup',
    () => {
      if (isDown) {
        isDown = false;
        viewport.classList.remove('is-dragging');
      }
    },
    { passive: true }
  );

  viewport.addEventListener('mousemove', (e: MouseEvent) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - viewport.offsetLeft;
    const walk = (x - startX) * 1.5;
    viewport.scrollLeft = scrollLeft - walk;
  });

  viewport.addEventListener('keydown', (e: KeyboardEvent) => {
    const isLtr = document.documentElement.dir === 'ltr';
    if (e.key === 'ArrowRight') {
      goToSlide(isLtr ? currentIndex + 1 : currentIndex - 1);
    } else if (e.key === 'ArrowLeft') {
      goToSlide(isLtr ? currentIndex - 1 : currentIndex + 1);
    }
  });

  updateDots(0);
}

function initLightbox(): void {
  const modal = document.getElementById('luminaLightboxModal');
  const modalImg = document.getElementById('luminaLightboxImg') as HTMLImageElement | null;
  const modalCaption = document.getElementById('luminaLightboxCaption');
  const closeBtn = document.getElementById('luminaLightboxClose');

  if (!modal || !modalImg) return;

  const openLightbox = (src: string, alt: string): void => {
    if (!isSafeSameOriginPath(src)) return;
    modalImg.src = src;
    modalImg.alt = alt || '';
    if (modalCaption) modalCaption.textContent = alt || '';
    modal.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();
  };

  const closeLightbox = (): void => {
    modal.classList.remove('is-active');
    document.body.style.overflow = '';
    getLenis()?.start();
  };

  document.querySelectorAll<HTMLElement>('[data-zoom-src]').forEach((el) => {
    el.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      const src = el.getAttribute('data-zoom-src');
      const alt = el.getAttribute('data-zoom-alt') || el.getAttribute('alt') || '';
      if (src && isSafeSameOriginPath(src)) {
        openLightbox(src, alt);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  modal.addEventListener('click', (e: MouseEvent) => {
    if (e.target === modal || e.target === closeBtn) closeLightbox();
  });

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) {
      closeLightbox();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initLuminaRedesign();
  });
} else {
  initLuminaRedesign();
}
