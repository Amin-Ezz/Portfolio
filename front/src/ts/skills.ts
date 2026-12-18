/**
 * Lightweight Skills Marquee («مهارت‌ها»)
 * Zero GSAP scroll-pinning — frameless left-to-right marquee with viewport, tab & touch pause.
 */
export function initSkillsSection(): void {
  const skillsSection = document.querySelector<HTMLElement>('#skills');
  if (!skillsSection) return;

  const viewport = skillsSection.querySelector<HTMLElement>('.skills-marquee-viewport');
  const groups = skillsSection.querySelectorAll<HTMLElement>('.skills-marquee-group');
  if (!viewport || groups.length === 0) return;

  let isInViewport = false;
  const syncPlayState = (): void => {
    const state = isInViewport && !document.hidden ? 'running' : 'paused';
    groups.forEach((g) => {
      g.style.animationPlayState = state;
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isInViewport = entry.isIntersecting;
          syncPlayState();
        });
      },
      { rootMargin: '150px 0px 150px 0px' }
    );
    observer.observe(skillsSection);
    document.addEventListener('visibilitychange', syncPlayState);
  }

  viewport.addEventListener(
    'touchstart',
    () => {
      groups.forEach((g) => {
        g.style.animationPlayState = 'paused';
      });
    },
    { passive: true }
  );

  viewport.addEventListener(
    'touchend',
    () => {
      syncPlayState();
    },
    { passive: true }
  );
}
