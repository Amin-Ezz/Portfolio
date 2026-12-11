/**
 * Lightweight Skills Marquee («مهارت‌ها»)
 * Zero GSAP scroll-pinning — frameless left-to-right marquee with viewport & touch pause.
 */
export function initSkillsSection() {
  const skillsSection = document.querySelector('#skills');
  if (!skillsSection) return;

  const viewport = skillsSection.querySelector('.skills-marquee-viewport');
  const groups = skillsSection.querySelectorAll('.skills-marquee-group');
  if (!viewport || groups.length === 0) return;

  // Auto-pause when offscreen to save GPU/CPU
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const state = entry.isIntersecting ? 'running' : 'paused';
        groups.forEach(g => { g.style.animationPlayState = state; });
      });
    }, { rootMargin: '150px 0px 150px 0px' });
    observer.observe(skillsSection);
  }

  // Touch pause support on mobile
  viewport.addEventListener('touchstart', () => {
    groups.forEach(g => { g.style.animationPlayState = 'paused'; });
  }, { passive: true });

  viewport.addEventListener('touchend', () => {
    groups.forEach(g => { g.style.animationPlayState = 'running'; });
  }, { passive: true });
}
