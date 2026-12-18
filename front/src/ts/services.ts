import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isMobileDevice, onWidthResize, prefersReducedMotion } from './utils.ts';

gsap.registerPlugin(ScrollTrigger);

/**
 * Services & Collaboration Section Engine («راه‌های همکاری با من»)
 */
export function initServicesSection(): void {
  const section = document.querySelector<HTMLElement>('.services-section');
  if (!section) return;

  const tabsWrap = section.querySelector<HTMLElement>('.services-tabs');
  const tabs = Array.from(section.querySelectorAll<HTMLButtonElement>('.services-tab'));
  const thumb = section.querySelector<HTMLElement>('.services-tabs-thumb');
  const panels = Array.from(section.querySelectorAll<HTMLElement>('.services-panel'));
  if (!tabsWrap || tabs.length === 0 || panels.length === 0) return;

  const reducedMotion = prefersReducedMotion();
  const isMobile = isMobileDevice();

  function moveThumb(activeTab: HTMLButtonElement, animate = true): void {
    if (!thumb || !tabsWrap) return;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    const w = tabRect.width;
    const x = tabRect.left - wrapRect.left;

    if (!animate || reducedMotion) {
      gsap.set(thumb, { x, width: w });
      return;
    }
    gsap.to(thumb, {
      x,
      width: w,
      duration: 0.5,
      ease: 'power3.out',
      overwrite: true
    });
  }

  function animateCards(panel: HTMLElement, { immediate = false }: { immediate?: boolean } = {}): void {
    const cards = panel.querySelectorAll<HTMLElement>('.service-card');
    if (cards.length === 0) return;

    if (reducedMotion) {
      gsap.set(cards, { clearProps: 'all' });
      return;
    }

    gsap.killTweensOf(cards);
    cards.forEach((card) => card.classList.add('is-entering'));

    gsap.fromTo(
      cards,
      {
        y: isMobile ? 20 : 26,
        opacity: 0,
        scale: 0.985,
        force3D: true
      },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        force3D: true,
        duration: 0.6,
        ease: 'power3.out',
        stagger: immediate ? 0.09 : 0.1,
        overwrite: true,
        onComplete: () => {
          cards.forEach((card) => card.classList.remove('is-entering'));
          gsap.set(cards, { clearProps: 'all' });
        }
      }
    );
  }

  let currentIndex = tabs.findIndex((t) => t.classList.contains('is-active'));
  if (currentIndex < 0) currentIndex = 0;

  function activate(index: number, { animate = true }: { animate?: boolean } = {}): void {
    if (index === currentIndex && animate) return;

    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
    });

    const activeTab = tabs[index];
    moveThumb(activeTab, animate);

    const targetId = activeTab.getAttribute('aria-controls');
    panels.forEach((panel) => {
      const active = panel.id === targetId;
      panel.classList.toggle('is-active', active);
      if (active) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });

    currentIndex = index;

    const activePanel = targetId ? document.getElementById(targetId) : null;
    if (activePanel) animateCards(activePanel, { immediate: true });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(i));
    tab.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const isLtr = document.documentElement.dir === 'ltr';
      const dir = isLtr ? (e.key === 'ArrowRight' ? 1 : -1) : e.key === 'ArrowLeft' ? 1 : -1;
      const next = (i + dir + tabs.length) % tabs.length;
      tabs[next].focus();
      activate(next);
    });
  });

  const settleThumb = (): void => moveThumb(tabs[currentIndex], false);
  if (document.fonts?.ready) {
    document.fonts.ready.then(settleThumb);
  }
  requestAnimationFrame(settleThumb);

  onWidthResize(() => moveThumb(tabs[currentIndex], false), 120);

  window.addEventListener('amin:langchange', () => {
    requestAnimationFrame(() => moveThumb(tabs[currentIndex], false));
  });

  if (reducedMotion) return;

  const activePanel = panels[currentIndex];
  ScrollTrigger.create({
    trigger: section,
    start: 'top 78%',
    once: true,
    fastScrollEnd: true,
    onEnter: () => animateCards(activePanel)
  });
}
