import gsap from 'gsap';

export function initHero3D() {
  const heroSection = document.getElementById('hero');

  if (!heroSection) return null;

  const circle = document.querySelector('.hero-brand-circle');
  const allowMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!allowMotion || !circle) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const setX = gsap.quickTo(circle, 'x', { duration: 1.8, ease: 'power2.out' });
  const setY = gsap.quickTo(circle, 'y', { duration: 1.8, ease: 'power2.out' });

  let rect = heroSection.getBoundingClientRect();
  const refreshRect = () => {
    rect = heroSection.getBoundingClientRect();
  };
  window.addEventListener('resize', refreshRect, { passive: true });
  heroSection.addEventListener('mouseenter', () => {
    circle.style.willChange = 'transform';
    refreshRect();
  }, { passive: true });
  heroSection.addEventListener('mouseleave', () => {
    circle.style.willChange = 'auto';
  }, { passive: true });

  const onMouseMove = (e) => {
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    setX(normX * 26);
    setY(normY * 18);
  };

  heroSection.addEventListener('mousemove', onMouseMove, { passive: true });
}
