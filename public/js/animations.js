/* Content is visible by default; a short enhancement never blocks reading. */
(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const elements = [...document.querySelectorAll('.reveal')];
  if (!elements.length || motion.matches || !('IntersectionObserver' in window)) return;
  const reveal = element => {
    if (!element.animate) return;
    element.animate([
      { opacity: 0.4, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 600, easing: 'cubic-bezier(0.2, 0.6, 0.3, 1)', fill: 'none' });
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      if (!motion.matches) reveal(entry.target);
    });
  }, { threshold: 0.08 });
  elements.forEach(element => observer.observe(element));
  motion.addEventListener('change', () => {
    if (motion.matches) {
      observer.disconnect();
      document.getAnimations().forEach(animation => animation.cancel());
    }
  });
})();
