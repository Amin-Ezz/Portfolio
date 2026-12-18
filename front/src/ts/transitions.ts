import gsap from 'gsap';
import { localizeUrl, t } from './i18n.ts';
import { getLenis } from './scroll.ts';
import { isMobileDevice, isSafeSameOriginPath, isValidSlug } from './utils.ts';

interface ProjectOriginData {
  source: 'hero' | 'archive' | 'works';
  returnUrl: string;
  slug: string;
  targetIndex: number;
  scrollY?: number;
  title: string;
  imageSrc: string;
  timestamp: number;
}

/**
 * Cinematic Shared-Element Page Transition Engine
 * Supports forward card expansion into project case study
 * and exact reverse shrinking back to original source (Hero stack or Selected Works grid).
 */

export function isProjectDetailPage(): boolean {
  if (window.location.pathname.includes('/projects/all') || document.querySelector('.projects-archive-page')) {
    return false;
  }
  return Boolean(
    document.querySelector('.project-detail-hero-media') ||
      document.querySelector('.lumina-page') ||
      document.querySelector('.lumina-showcase-page') ||
      document.querySelector('.lumina-hero-section') ||
      document.querySelector('[data-project-page]') ||
      window.location.pathname.includes('/projects/')
  );
}

export function isArchivePage(): boolean {
  return window.location.pathname.includes('/projects/all') || Boolean(document.querySelector('.projects-archive-page'));
}

function parseOriginData(): ProjectOriginData | null {
  try {
    const saved = sessionStorage.getItem('amin_project_origin');
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Partial<ProjectOriginData>;
    if (!parsed || typeof parsed !== 'object') return null;

    const rawSlug = typeof parsed.slug === 'string' ? parsed.slug : 'lumina';
    const slug = isValidSlug(rawSlug) ? rawSlug : 'lumina';
    const source: ProjectOriginData['source'] =
      parsed.source === 'hero' || parsed.source === 'archive' || parsed.source === 'works'
        ? parsed.source
        : 'works';
    const rawReturnUrl = typeof parsed.returnUrl === 'string' ? parsed.returnUrl : '/#projects';
    const returnUrl = isSafeSameOriginPath(rawReturnUrl) ? rawReturnUrl : '/#projects';
    const rawImageSrc = typeof parsed.imageSrc === 'string' ? parsed.imageSrc : '';
    const imageSrc = isSafeSameOriginPath(rawImageSrc) ? rawImageSrc : '';

    return {
      source,
      returnUrl,
      slug,
      targetIndex: typeof parsed.targetIndex === 'number' ? parsed.targetIndex : 0,
      scrollY: typeof parsed.scrollY === 'number' ? parsed.scrollY : undefined,
      title: typeof parsed.title === 'string' ? parsed.title : '',
      imageSrc,
      timestamp: typeof parsed.timestamp === 'number' ? parsed.timestamp : Date.now()
    };
  } catch {
    return null;
  }
}

export function updateProjectDetailBackButtons(): void {
  if (!isProjectDetailPage()) return;

  const originData = parseOriginData();
  const isFromArchive = Boolean(
    originData && (originData.source === 'archive' || originData.returnUrl.includes('/projects/all'))
  );

  const setLinkTarget = (el: HTMLElement, baseHref: string): void => {
    if (el.tagName === 'A' || el.hasAttribute('href')) {
      el.dataset.baseHref = baseHref;
      el.setAttribute('href', localizeUrl(baseHref));
    } else {
      el.dataset.baseDataHref = baseHref;
      el.setAttribute('data-href', localizeUrl(baseHref));
    }
  };

  const backBtns = document.querySelectorAll<HTMLElement>('.nav-back-glass-btn, [data-return-home]');
  backBtns.forEach((btn) => {
    if (isFromArchive) {
      setLinkTarget(btn, '/projects/all.html');
      btn.setAttribute('aria-label', t('project.backToAll'));
      const span = btn.querySelector('span');
      if (span) span.textContent = t('project.backToAll');
    } else {
      setLinkTarget(btn, '/#projects');
      btn.setAttribute('aria-label', t('project.backToSelectedAria'));
      const span = btn.querySelector('span');
      if (span) span.textContent = t('project.backToHome');
    }
  });

  const breadcrumbLinks = document.querySelectorAll<HTMLAnchorElement>('.lumina-breadcrumbs a');
  breadcrumbLinks.forEach((link) => {
    const href = link.dataset.baseHref || link.getAttribute('href') || '';
    if (href.includes('projects') || href === '/#projects') {
      if (isFromArchive) {
        setLinkTarget(link, '/projects/all.html');
        link.textContent = t('project.breadcrumbsAll');
      } else {
        setLinkTarget(link, '/#projects');
        link.textContent = t('project.breadcrumbsProjects');
      }
    }
  });

  const navProjectsLink = document.querySelector<HTMLAnchorElement>('.nav-slab-links a[href*="projects"]');
  if (navProjectsLink && isFromArchive) {
    setLinkTarget(navProjectsLink, '/projects/all.html');
  }

  const mobileProjectsLink = document.querySelector<HTMLAnchorElement>('.mobile-nav-link[href*="projects"]');
  if (mobileProjectsLink && isFromArchive) {
    setLinkTarget(mobileProjectsLink, '/projects/all.html');
  }
}

export function initTransitions(): void {
  window.addEventListener('amin:langchange', () => {
    updateProjectDetailBackButtons();
  });

  let overlay = document.querySelector<HTMLElement>('.transition-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'transition-overlay';
    document.body.appendChild(overlay);
  }

  // Cross-page anchor hash tracking (replaces legacy inline scripts in projects/*.html)
  if (isProjectDetailPage() || isArchivePage()) {
    document
      .querySelectorAll<HTMLAnchorElement>(
        'a[href="/"], a[href="/en"], a[href*="/#"], a[href*="/en#"], a[href^="/index.html"]'
      )
      .forEach((link) => {
        link.addEventListener('click', () => {
          const href = link.getAttribute('href');
          if (href && href.includes('#')) {
            const hash = href.split('#')[1];
            if (hash && hash !== 'projects') {
              sessionStorage.setItem('amin_return_hash', hash);
              sessionStorage.removeItem('amin_project_origin');
              sessionStorage.removeItem('amin_trigger_reverse_transition');
            } else {
              sessionStorage.setItem('amin_return_hash', 'projects');
            }
          } else if (href === '/' || href === '/en' || href === '/index.html') {
            sessionStorage.removeItem('amin_return_hash');
            sessionStorage.removeItem('amin_project_origin');
            sessionStorage.removeItem('amin_trigger_reverse_transition');
          }
        });
      });
  }

  // Intercept clicks on any element with data-transition-target
  document.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as Element | null;
    const targetEl = target?.closest('[data-transition-target]') as HTMLElement | null;
    if (!targetEl) return;

    if (targetEl.classList.contains('hero-project-card') && !targetEl.classList.contains('is-active-card')) {
      return;
    }

    e.preventDefault();
    const href = targetEl.getAttribute('href') || targetEl.getAttribute('data-href');
    const title = targetEl.getAttribute('data-project-title') || t('project.defaultTitle');
    const imageSrc = targetEl.getAttribute('data-project-image');

    if (!href || !isSafeSameOriginPath(href)) return;

    executeCardExpansion(targetEl, href, title, imageSrc);
  });

  // Intercept clicks on return-to-home, section anchor buttons, and archive links on project detail pages
  document.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as Element | null;
    const returnBtn = target?.closest(
      'a[href="/"], a[href^="/#"], a[href="/en"], a[href^="/en#"], a[href="/index.html"], a[href^="/index.html#"], [data-return-home], a[href="/projects/all.html"], a[href^="/projects/all"], a[href="/en/projects/all.html"], a[href^="/en/projects/all"], .nav-back-glass-btn'
    ) as HTMLElement | null;
    if (!returnBtn) return;

    if (isProjectDetailPage()) {
      const isLogo = returnBtn.classList.contains('nav-logo') || Boolean(returnBtn.closest('.nav-logo'));
      const isBackBtn =
        returnBtn.classList.contains('nav-back-glass-btn') ||
        Boolean(returnBtn.closest('.nav-back-glass-btn')) ||
        returnBtn.hasAttribute('data-return-home');
      const isBreadcrumbProjects =
        Boolean(returnBtn.closest('.lumina-breadcrumbs')) &&
        ((returnBtn.getAttribute('href') || '').includes('projects') ||
          (returnBtn.getAttribute('href') || '').includes('/projects/all'));

      const originData = parseOriginData();
      const isFromArchive = Boolean(
        originData && (originData.source === 'archive' || originData.returnUrl.includes('/projects/all'))
      );

      let targetUrl = returnBtn.getAttribute('href') || '/';

      if (isLogo) {
        targetUrl = '/';
      } else if (isBackBtn || isBreadcrumbProjects) {
        targetUrl = isFromArchive ? '/projects/all.html' : '/#projects';
      }

      if (!isSafeSameOriginPath(targetUrl)) {
        targetUrl = '/';
      }

      e.preventDefault();
      executeProjectExit(targetUrl);
    }
  });

  // Global pageshow listener to handle BFCache restorations
  window.addEventListener('pageshow', (event: PageTransitionEvent) => {
    if (event.persisted) {
      const isReturning = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true';
      if (isReturning && !isProjectDetailPage()) {
        handlePageReturn();
      } else {
        document.querySelectorAll('.transition-clone-card').forEach((c) => c.remove());
        const currentOverlay = document.querySelector<HTMLElement>('.transition-overlay');
        if (currentOverlay) {
          gsap.killTweensOf(currentOverlay);
          currentOverlay.classList.remove('is-active');
          currentOverlay.style.opacity = '0';
          currentOverlay.style.clipPath = '';
          currentOverlay.style.pointerEvents = 'none';
        }
        document.documentElement.classList.remove('is-returning-from-project');
        document.querySelectorAll<HTMLElement>('.work-grid-card, .hero-project-card').forEach((card) => {
          card.style.opacity = '';
          card.style.visibility = '';
        });
        sessionStorage.removeItem('amin_trigger_reverse_transition');
        sessionStorage.removeItem('amin_project_origin');
        if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      }
    }
  });

  window.addEventListener('pagehide', () => {
    if (isProjectDetailPage() && !sessionStorage.getItem('amin_return_hash') && sessionStorage.getItem('amin_project_origin')) {
      sessionStorage.setItem('amin_trigger_reverse_transition', 'true');
    }
  });

  if (isProjectDetailPage()) {
    updateProjectDetailBackButtons();
    handlePageEntrance();
  } else {
    handlePageReturn();
  }
}

function executeCardExpansion(
  sourceElement: HTMLElement,
  targetUrl: string,
  title: string,
  imageSrc: string | null
): void {
  const rect = sourceElement.getBoundingClientRect();
  const isHero =
    Boolean(sourceElement.closest('.hero-3d-scene')) || sourceElement.classList.contains('hero-project-card');
  const isArchive =
    Boolean(sourceElement.closest('.projects-archive-page')) ||
    window.location.pathname.includes('/projects/all') ||
    Boolean(document.querySelector('.projects-archive-page'));

  const rawSlugAttr = sourceElement.getAttribute('data-slug');
  const derivedSlug =
    rawSlugAttr ||
    targetUrl
      .split('?')[0]
      .replace(/^\/en(?=\/)/i, '')
      .replace('/projects/', '')
      .replace('.html', '')
      .replace(/\//g, '');
  const slug = isValidSlug(derivedSlug) ? derivedSlug : 'lumina';

  let targetIndex = 0;
  if (isHero) {
    const heroCards = Array.from(document.querySelectorAll('.hero-project-card'));
    targetIndex = heroCards.indexOf(sourceElement);
    if (targetIndex < 0) targetIndex = 0;
  }

  const existingOrigin = parseOriginData();

  let originSource: ProjectOriginData['source'] = 'works';
  let returnUrl = '/#projects';

  if (isHero) {
    originSource = 'hero';
    returnUrl = '/';
  } else if (isArchive) {
    originSource = 'archive';
    returnUrl = '/projects/all.html';
  } else if (existingOrigin?.source) {
    originSource = existingOrigin.source;
    returnUrl = existingOrigin.returnUrl || (existingOrigin.source === 'archive' ? '/projects/all.html' : '/#projects');
  }

  const safeImageSrc = imageSrc && isSafeSameOriginPath(imageSrc) ? imageSrc : '';

  const originData: ProjectOriginData = {
    source: originSource,
    returnUrl,
    slug,
    targetIndex: isHero ? targetIndex : existingOrigin ? existingOrigin.targetIndex : 0,
    scrollY:
      isArchive || !existingOrigin
        ? window.scrollY
        : existingOrigin.scrollY
          ? existingOrigin.scrollY
          : window.scrollY,
    title,
    imageSrc: safeImageSrc,
    timestamp: Date.now()
  };

  sessionStorage.setItem('amin_project_origin', JSON.stringify(originData));

  const clone = document.createElement('div');
  clone.className = 'transition-clone-card';
  clone.style.cssText = `
    position: fixed;
    top: ${rect.top}px;
    left: ${rect.left}px;
    width: ${rect.width}px;
    height: ${rect.height}px;
    border-radius: 28px;
    overflow: hidden;
    z-index: 99999;
    background: #191920;
    box-shadow: 0 35px 80px rgba(0,0,0,0.35);
    pointer-events: none;
    transform-origin: center center;
    transform: translateZ(0);
    contain: strict;
    transition: none;
  `;

  if (safeImageSrc) {
    const inner = document.createElement('div');
    inner.style.cssText = 'width: 100%; height: 100%; position: relative; overflow: hidden;';

    const img = document.createElement('img');
    img.src = safeImageSrc;
    img.alt = title;
    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover;';

    const grad = document.createElement('div');
    grad.className = 'card-gradient-overlay';
    grad.style.cssText =
      'position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%); display: flex; align-items: flex-end; padding: 3rem;';

    const h2 = document.createElement('h2');
    h2.textContent = title;
    const titleFont =
      document.documentElement.lang === 'en' ? 'var(--font-en, Plus Jakarta Sans, sans-serif)' : 'var(--font-vazir)';
    h2.style.cssText = `color: #FFFFFF; font-size: clamp(2rem, 5vw, 4.5rem); font-weight: 900; font-family: ${titleFont};`;

    grad.appendChild(h2);
    inner.appendChild(img);
    inner.appendChild(grad);
    clone.appendChild(inner);
  }

  document.body.appendChild(clone);
  sourceElement.style.opacity = '0';

  const localizedTargetUrl = localizeUrl(targetUrl);
  const safeDestination = isSafeSameOriginPath(localizedTargetUrl) ? localizedTargetUrl : '/';

  const tl = gsap.timeline({
    onComplete: () => {
      window.location.href = safeDestination;
    }
  });

  tl.to(clone, {
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    borderRadius: '0px',
    duration: 0.85,
    ease: 'power4.inOut'
  });

  const overlay = document.querySelector<HTMLElement>('.transition-overlay');
  if (overlay) {
    overlay.classList.add('is-active');
    tl.to(
      overlay,
      {
        opacity: 1,
        clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
        duration: 0.35,
        ease: 'power2.in'
      },
      '-=0.3'
    );
  }
}

export function executeProjectExit(targetUrl = '/'): void {
  sessionStorage.setItem('amin_trigger_reverse_transition', 'true');

  let originData = parseOriginData();

  if (!originData) {
    let slug = 'lumina';
    let title = 'LUMINA';
    let imageSrc = '/images/lumina-hero.webp';
    const path = window.location.pathname;
    if (path.includes('mod-style')) {
      slug = 'mod-style';
      title = 'MODSTYLE';
      imageSrc = '/images/modstyle-hero.webp?v=3';
    } else if (path.includes('fit-predict')) {
      slug = 'fit-predict';
      title = 'FITPREDICT';
      imageSrc = '/images/fitpredict-hero.webp';
    } else if (path.includes('project-management')) {
      slug = 'project-management';
      title = 'NORTHWIND';
      imageSrc = '/images/northwind-hero.webp';
    } else if (path.includes('trip-os')) {
      slug = 'trip-os';
      title = 'TRIP OS';
      imageSrc = '/images/tripos-hero.webp';
    }
    originData = {
      source: 'works',
      slug,
      targetIndex: 0,
      title,
      imageSrc,
      returnUrl: '/#projects',
      timestamp: Date.now()
    };
    sessionStorage.setItem('amin_project_origin', JSON.stringify(originData));
  }

  const isFromArchive = Boolean(
    originData && (originData.source === 'archive' || originData.returnUrl.includes('/projects/all'))
  );

  const safeInputTarget = isSafeSameOriginPath(targetUrl) ? targetUrl : '/';
  const normalizedTarget = safeInputTarget.replace(/^\/en(?=\/|#|$)/i, '') || '/';

  let finalTargetUrl = normalizedTarget;
  if (normalizedTarget.includes('/projects/all')) {
    finalTargetUrl = '/projects/all.html';
    sessionStorage.removeItem('amin_return_hash');
    sessionStorage.setItem('amin_trigger_reverse_transition', 'true');
    originData.source = 'archive';
    originData.returnUrl = '/projects/all.html';
    sessionStorage.setItem('amin_project_origin', JSON.stringify(originData));
  } else if (normalizedTarget === '/#projects' || normalizedTarget.endsWith('/#projects')) {
    if (isFromArchive) {
      finalTargetUrl = '/projects/all.html';
      sessionStorage.removeItem('amin_return_hash');
      sessionStorage.setItem('amin_trigger_reverse_transition', 'true');
    } else {
      finalTargetUrl = '/';
      sessionStorage.setItem('amin_return_hash', 'projects');
      sessionStorage.setItem('amin_trigger_reverse_transition', 'true');
    }
  } else if (normalizedTarget === '/' || normalizedTarget === '/index.html') {
    if (isFromArchive) {
      finalTargetUrl = '/projects/all.html';
      sessionStorage.removeItem('amin_return_hash');
      sessionStorage.setItem('amin_trigger_reverse_transition', 'true');
    } else {
      finalTargetUrl = '/';
      sessionStorage.removeItem('amin_return_hash');
      sessionStorage.removeItem('amin_project_origin');
      sessionStorage.removeItem('amin_trigger_reverse_transition');
    }
  } else if (normalizedTarget.includes('#')) {
    const hash = normalizedTarget.split('#')[1];
    sessionStorage.setItem('amin_return_hash', hash);
    sessionStorage.removeItem('amin_project_origin');
    sessionStorage.removeItem('amin_trigger_reverse_transition');
  }

  finalTargetUrl = localizeUrl(finalTargetUrl);
  const safeDestination = isSafeSameOriginPath(finalTargetUrl) ? finalTargetUrl : '/';

  const projectTitle = document.querySelector<HTMLElement>(
    '.project-detail-title, .lumina-hero-h1, .lumina-info-title'
  );
  const projectContent = document.querySelector<HTMLElement>(
    '.project-case-content, .editorial-container, .lumina-main-stream'
  );
  const projectHeader = document.querySelector<HTMLElement>('header, .lumina-nav-header, .site-header');
  const projectMonitor = document.querySelector<HTMLElement>(
    '.lumina-white-monitor, .lumina-hero-monitor-col, .lumina-hero-img-col, .lumina-hero-img-wrap, .lumina-stage-card'
  );
  const projectHeroMedia = document.querySelector<HTMLElement>('.project-detail-hero-media');

  let hasNavigated = false;
  const navigate = (): void => {
    if (!hasNavigated) {
      hasNavigated = true;
      window.location.href = safeDestination;
    }
  };

  const tl = gsap.timeline({
    onComplete: navigate
  });

  if (projectHeader) {
    tl.to(projectHeader, { opacity: 0, y: -20, duration: 0.22, ease: 'power2.in' }, 0);
  }
  if (projectMonitor) {
    tl.to(projectMonitor, { opacity: 0, scale: 0.95, y: 15, duration: 0.22, ease: 'power2.in' }, 0);
  } else if (projectHeroMedia) {
    tl.to(projectHeroMedia, { opacity: 0, scale: 0.96, duration: 0.22, ease: 'power2.in' }, 0);
  }
  if (projectContent) {
    tl.to(projectContent, { opacity: 0, y: 25, duration: 0.22, ease: 'power2.in' }, 0);
  }
  if (projectTitle) {
    tl.to(projectTitle, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0);
  }

  let overlay = document.querySelector<HTMLElement>('.transition-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'transition-overlay';
    document.body.appendChild(overlay);
  }

  const baseFinalTarget = safeDestination.replace(/^\/en(?=\/|#|$)/i, '') || '/';
  const isReturningToWorks =
    baseFinalTarget === '/' || baseFinalTarget.includes('/#') || baseFinalTarget.includes('/projects/all');
  overlay.style.backgroundColor = isReturningToWorks ? '#060608' : '#191920';
  overlay.classList.add('is-active');

  tl.to(
    overlay,
    {
      opacity: 1,
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
      duration: 0.28,
      ease: 'power2.inOut'
    },
    0.04
  );

  setTimeout(navigate, 400);
}

function handlePageReturn(): void {
  const clearReturnCover = (): void => {
    document.documentElement.classList.remove('is-returning-from-project');
  };

  const hashFromUrl = window.location.hash ? window.location.hash.replace('#', '') : null;
  const storedReturnHash = sessionStorage.getItem('amin_return_hash');
  if (storedReturnHash) {
    sessionStorage.removeItem('amin_return_hash');
  }
  const returnHash = storedReturnHash || hashFromUrl;

  const isArchive =
    window.location.pathname.includes('/projects/all') || Boolean(document.querySelector('.projects-archive-page'));

  if (!isArchive && returnHash && returnHash !== 'projects') {
    sessionStorage.removeItem('amin_project_origin');
    sessionStorage.removeItem('amin_trigger_reverse_transition');
    clearReturnCover();
    scrollToHomeSection(returnHash);
    return;
  }

  const originData = parseOriginData();
  const isReturning = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true';
  const navEntry =
    typeof performance !== 'undefined' && performance.getEntriesByType
      ? (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)
      : undefined;
  const isBackForward = navEntry ? navEntry.type === 'back_forward' : false;
  const shouldRestoreProjectScroll = isReturning && (storedReturnHash === 'projects' || isBackForward);

  if (!originData || !shouldRestoreProjectScroll) {
    sessionStorage.removeItem('amin_project_origin');
    sessionStorage.removeItem('amin_trigger_reverse_transition');
    clearReturnCover();
    if (!isArchive && storedReturnHash === 'projects') {
      scrollToHomeSection('projects');
    }
    return;
  }

  try {
    sessionStorage.removeItem('amin_trigger_reverse_transition');

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const escapedSlug = CSS.escape(originData.slug);
    let targetScrollY = originData.scrollY ?? 0;
    const cardEl = document.querySelector<HTMLElement>(`.work-grid-card[data-slug="${escapedSlug}"]`);
    const projectsSec = document.getElementById('projects');

    if (isArchive) {
      if (typeof targetScrollY === 'number' && targetScrollY > 0) {
        // use originData.scrollY
      } else if (cardEl) {
        targetScrollY = cardEl.getBoundingClientRect().top + window.scrollY - 140;
      } else {
        targetScrollY = 0;
      }
    } else if (returnHash === 'projects' || originData.source === 'works') {
      if (cardEl) {
        targetScrollY = cardEl.getBoundingClientRect().top + window.scrollY - 120;
      } else if (projectsSec) {
        targetScrollY = projectsSec.getBoundingClientRect().top + window.scrollY - 60;
      }
    } else if (typeof targetScrollY !== 'number' || targetScrollY <= 0) {
      if (cardEl) {
        targetScrollY = cardEl.getBoundingClientRect().top + window.scrollY - 140;
      } else if (projectsSec) {
        targetScrollY = projectsSec.getBoundingClientRect().top + window.scrollY - 60;
      } else {
        targetScrollY = 0;
      }
    }

    window.scrollTo({ top: targetScrollY, behavior: 'instant' });
    getLenis()?.scrollTo(targetScrollY, { immediate: true });

    document.querySelectorAll('.transition-clone-card').forEach((c) => c.remove());

    const returnClone = document.createElement('div');
    returnClone.className = 'transition-clone-card';
    returnClone.style.cssText = `
      position: fixed;
      top: 0px;
      left: 0px;
      width: 100vw;
      height: 100vh;
      border-radius: 0px;
      overflow: hidden;
      z-index: 99999;
      background: #060608;
      box-shadow: 0 35px 80px rgba(0,0,0,0.35);
      pointer-events: none;
      transform: translateZ(0);
      contain: strict;
    `;

    const inner = document.createElement('div');
    inner.style.cssText = 'width: 100%; height: 100%; position: relative; overflow: hidden; background: #060608;';

    if (originData.imageSrc) {
      const img = document.createElement('img');
      img.src = originData.imageSrc;
      img.alt = originData.title;
      img.style.cssText = 'width: 100%; height: 100%; object-fit: cover;';
      inner.appendChild(img);
    }

    const grad = document.createElement('div');
    grad.className = 'card-gradient-overlay';
    grad.style.cssText =
      'position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%); display: flex; align-items: flex-end; padding: 3rem;';

    const h2 = document.createElement('h2');
    h2.textContent = originData.title;
    h2.style.cssText =
      'color: #FFFFFF; font-size: clamp(2rem, 5vw, 4.5rem); font-weight: 900; font-family: var(--font-vazir);';

    grad.appendChild(h2);
    inner.appendChild(grad);
    returnClone.appendChild(inner);

    document.body.appendChild(returnClone);

    const safetyTimer = setTimeout(() => {
      clearReturnCover();
      if (returnClone.parentNode) {
        returnClone.remove();
      }
      document.querySelectorAll<HTMLElement>('.work-grid-card, .hero-project-card').forEach((c) => {
        c.style.visibility = '';
        gsap.set(c, { opacity: 1, y: 0, scale: 1 });
      });
      sessionStorage.removeItem('amin_project_origin');
      sessionStorage.removeItem('amin_trigger_reverse_transition');
    }, 2200);

    const overlay = document.querySelector<HTMLElement>('.transition-overlay');
    if (overlay) {
      overlay.classList.remove('is-active');
      gsap.set(overlay, { opacity: 0 });
    }

    clearReturnCover();

    requestAnimationFrame(() => {
      window.scrollTo({ top: targetScrollY, behavior: 'instant' });
      getLenis()?.scrollTo(targetScrollY, { immediate: true });

      requestAnimationFrame(() => {
        let targetCard: HTMLElement | null = null;
        if (originData.source === 'hero') {
          targetCard =
            document.querySelector<HTMLElement>(`.hero-project-card[data-slug="${escapedSlug}"]`) ||
            document.querySelector<HTMLElement>('.hero-project-card.is-active-card') ||
            document.querySelector<HTMLElement>('.hero-project-card');
        } else {
          targetCard =
            document.querySelector<HTMLElement>(`.work-grid-card[data-slug="${escapedSlug}"]`) ||
            document.querySelector<HTMLElement>(`.work-grid-card[data-href*="${escapedSlug}"]`);
        }

        if (!targetCard) {
          clearTimeout(safetyTimer);
          document.documentElement.classList.remove('is-returning-from-project');
          gsap.to(returnClone, {
            opacity: 0,
            duration: 0.35,
            onComplete: () => {
              returnClone.remove();
              sessionStorage.removeItem('amin_project_origin');
            }
          });
          return;
        }

        const targetRect = targetCard.getBoundingClientRect();

        if (targetRect.width <= 0 || targetRect.height <= 0) {
          clearTimeout(safetyTimer);
          clearReturnCover();
          returnClone.remove();
          targetCard.style.visibility = '';
          gsap.set(targetCard, { opacity: 1, y: 0, scale: 1 });
          sessionStorage.removeItem('amin_project_origin');
          return;
        }

        const activeTargetCard = targetCard;
        activeTargetCard.style.visibility = 'hidden';

        const reverseTl = gsap.timeline({
          onComplete: () => {
            clearTimeout(safetyTimer);
            activeTargetCard.style.visibility = '';
            gsap.set(activeTargetCard, { opacity: 1, y: 0, scale: 1 });
            clearReturnCover();
            gsap.fromTo(
              activeTargetCard,
              { scale: 0.96 },
              {
                scale: 1,
                duration: 0.45,
                ease: 'back.out(1.6)',
                onComplete: () => {
                  gsap.set(activeTargetCard, { clearProps: 'transform,scale' });
                }
              }
            );
            returnClone.remove();
            sessionStorage.removeItem('amin_project_origin');
            if (window.ScrollTrigger) {
              window.ScrollTrigger.refresh();
            }
          }
        });

        const gradientOverlay = returnClone.querySelector<HTMLElement>('.card-gradient-overlay');
        if (gradientOverlay) {
          reverseTl.to(gradientOverlay, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 0);
        }

        reverseTl.to(
          returnClone,
          {
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            borderRadius: '28px',
            duration: 0.85,
            ease: 'power4.inOut'
          },
          0
        );

        reverseTl.to(
          returnClone,
          {
            opacity: 0,
            duration: 0.18,
            ease: 'power2.out'
          },
          '-=0.15'
        );
      });
    });
  } catch (err) {
    console.error('[AMIN.EZ Transitions] handlePageReturn error:', err);
    clearReturnCover();
    document.querySelectorAll('.transition-clone-card').forEach((c) => c.remove());
    document.querySelectorAll<HTMLElement>('.work-grid-card, .hero-project-card').forEach((c) => {
      c.style.visibility = '';
      c.style.opacity = '1';
    });
  }
}

function handlePageEntrance(): void {
  const projectHeroImage = document.querySelector<HTMLImageElement>('.project-detail-hero-media img');
  const projectHeroTitle = document.querySelector<HTMLElement>('.project-detail-title');
  const projectMetaItems = document.querySelectorAll<HTMLElement>('.project-meta-item');
  const projectContent = document.querySelector<HTMLElement>('.project-case-content');

  if (projectHeroImage) {
    const isMobile = isMobileDevice();
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    const initImgProps: gsap.TweenVars = {
      scale: 1.08,
      opacity: 0.7
    };
    if (!isMobile) {
      initImgProps.filter = 'blur(12px)';
    }
    gsap.set(projectHeroImage, initImgProps);

    if (projectHeroTitle) {
      gsap.set(projectHeroTitle, {
        y: 35,
        opacity: 0
      });
    }

    if (projectMetaItems.length > 0) {
      gsap.set(projectMetaItems, {
        y: 20,
        opacity: 0
      });
    }

    if (projectContent) {
      gsap.set(projectContent, {
        opacity: 0,
        y: 25
      });
    }

    const targetImgProps: gsap.TweenVars = {
      scale: 1,
      opacity: 1,
      duration: 1.1,
      ease: 'power2.out'
    };
    if (!isMobile) {
      targetImgProps.filter = 'blur(0px)';
    }
    tl.to(projectHeroImage, targetImgProps, 0.1);

    if (projectHeroTitle) {
      tl.to(
        projectHeroTitle,
        {
          y: 0,
          opacity: 1,
          duration: 0.85
        },
        0.25
      );
    }

    if (projectMetaItems.length > 0) {
      tl.to(
        projectMetaItems,
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.75
        },
        0.45
      );
    }

    if (projectContent) {
      tl.to(
        projectContent,
        {
          opacity: 1,
          y: 0,
          duration: 0.8
        },
        0.6
      );
    }
  }

  sessionStorage.removeItem('amin_page_transition');
}

export function navigateWithTransition(url: string): void {
  executeProjectExit(url);
}

function scrollToHomeSection(sectionId: string): void {
  const scrollTarget = (): boolean => {
    const targetEl = document.getElementById(sectionId);
    if (!targetEl) return false;
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetEl, { offset: -60, duration: 1.1 });
    } else {
      const top = targetEl.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    return true;
  };

  let attempts = 0;
  const poll = (): void => {
    attempts++;
    if (scrollTarget()) {
      setTimeout(scrollTarget, 300);
      setTimeout(scrollTarget, 750);
    } else if (attempts < 60) {
      setTimeout(poll, 50);
    }
  };
  setTimeout(poll, 70);
}
