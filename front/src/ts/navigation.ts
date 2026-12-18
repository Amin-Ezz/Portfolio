import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { t } from './i18n.ts';
import { getLenis } from './scroll.ts';
import { getSafeElementByHash, onWidthResize } from './utils.ts';

interface SectionBound {
  top: number;
  bottom: number;
}

/**
 * Floating Navigation Engine
 */
export function initNavigation(): void {
  const navSlab = document.querySelector<HTMLElement>('.nav-3d-slab');
  const backToTopBtn = document.getElementById('backToTop');
  const isAlwaysDarkPage = document.body.classList.contains('lumina-showcase-page');

  if (navSlab || backToTopBtn) {
    if (isAlwaysDarkPage && navSlab) {
      navSlab.classList.add('is-dark');
    }

    let ticking = false;
    let lastNavDark: boolean | null = isAlwaysDarkPage ? true : null;
    let lastBVisible: boolean | null = null;
    let lastBDark: boolean | null = null;

    const darkSections = Array.from(
      document.querySelectorAll<HTMLElement>(
        '#hero, #skills, #contact, [data-theme="dark"], .skills-section, .contact-section'
      )
    );

    let darkBounds: SectionBound[] = [];
    let navFixedOffset = 45;

    const onScroll = (): void => {
      const scrollY = window.scrollY;
      const innerHeight = window.innerHeight;

      if (navSlab && !isAlwaysDarkPage) {
        const checkY = scrollY + navFixedOffset;
        let isOverDark = false;
        for (let i = 0; i < darkBounds.length; i++) {
          if (checkY >= darkBounds[i].top && checkY <= darkBounds[i].bottom) {
            isOverDark = true;
            break;
          }
        }

        if (isOverDark !== lastNavDark) {
          lastNavDark = isOverDark;
          navSlab.classList.toggle('is-dark', isOverDark);
        }
      }

      if (backToTopBtn) {
        const shouldBeVisible = scrollY > innerHeight * 0.8;
        if (shouldBeVisible !== lastBVisible) {
          lastBVisible = shouldBeVisible;
          backToTopBtn.classList.toggle('is-visible', shouldBeVisible);
        }

        const bCheckY = scrollY + innerHeight - 50;
        let isBOverDark = false;
        for (let i = 0; i < darkBounds.length; i++) {
          if (bCheckY >= darkBounds[i].top && bCheckY <= darkBounds[i].bottom) {
            isBOverDark = true;
            break;
          }
        }

        if (isBOverDark !== lastBDark) {
          lastBDark = isBOverDark;
          backToTopBtn.classList.toggle('is-dark', isBOverDark);
        }
      }

      ticking = false;
    };

    const updateBounds = (): void => {
      const scrollY = window.scrollY;
      darkBounds = darkSections.map((sec) => {
        const rect = sec.getBoundingClientRect();
        return {
          top: rect.top + scrollY,
          bottom: rect.bottom + scrollY
        };
      });

      if (navSlab) {
        const nr = navSlab.getBoundingClientRect();
        navFixedOffset = nr.top + nr.height / 2;
      }

      onScroll();
    };

    updateBounds();
    onWidthResize(updateBounds, 150);
    ScrollTrigger.addEventListener('refresh', updateBounds);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updateBounds);
    }
    window.addEventListener('orientationchange', updateBounds, { passive: true });
    window.addEventListener('load', updateBounds, { passive: true });
    window.addEventListener('amin:langchange', updateBounds);

    const requestTick = (): void => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', requestTick, { passive: true });
    onScroll();

    const scrollToTop = (e?: Event): void => {
      e?.preventDefault();
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.4 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', scrollToTop);
    }

    document.querySelectorAll('.site-footer-top-btn').forEach((btn) => {
      btn.addEventListener('click', scrollToTop);
    });
  }

  initMobileDrawer();
}

function initMobileDrawer(): void {
  const toggleBtn = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileNavDrawer');
  const backdrop = document.getElementById('mobileNavBackdrop');
  if (!toggleBtn || !drawer) return;

  const openDrawer = (): void => {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    toggleBtn.classList.add('is-active');
    toggleBtn.setAttribute('aria-label', t('nav.closeMenu'));
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('mobile-menu-active');
    getLenis()?.stop();
  };

  const closeDrawer = (): void => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    toggleBtn.classList.remove('is-active');
    toggleBtn.setAttribute('aria-label', t('nav.openMenu'));
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mobile-menu-active');
    getLenis()?.start();
  };

  const syncToggleLabel = (): void => {
    const isOpen = drawer.classList.contains('is-open');
    toggleBtn.setAttribute('aria-label', isOpen ? t('nav.closeMenu') : t('nav.openMenu'));
  };

  syncToggleLabel();
  window.addEventListener('amin:langchange', syncToggleLabel);

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (drawer.classList.contains('is-open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  const mobileLinks = drawer.querySelectorAll<HTMLAnchorElement>('.mobile-nav-link, .mobile-nav-cta');
  mobileLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        closeDrawer();
        const target = getSafeElementByHash(href);
        if (target) {
          setTimeout(() => {
            const lenis = getLenis();
            if (lenis) {
              lenis.scrollTo(target, { offset: -30, duration: 1.2 });
            } else {
              target.scrollIntoView({ behavior: 'smooth' });
            }
          }, 200);
        }
      }
    });
  });
}
