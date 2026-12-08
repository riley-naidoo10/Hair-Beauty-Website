/* Optional motion enhancements. Reading and navigation never depend on animation. */
(() => {
  'use strict';
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine) and (min-width: 960px)');
  const toggle = document.querySelector('#motion-toggle');
  const progress = document.querySelector('#reading-progress');
  const hero = document.querySelector('.awards-hero');
  const marqueeRegions = [...document.querySelectorAll('[data-marquee]')];
  const activeEntrances = new Set();
  const pausedAmbient = new Set();
  const preferenceKey = 'ahaba_motion_paused';
  let userPaused = null;
  try {
    const savedPreference = window.sessionStorage.getItem(preferenceKey);
    if (savedPreference === 'true' || savedPreference === 'false') userPaused = savedPreference === 'true';
  } catch {
    // An unavailable preference store leaves the system setting in control.
  }
  let paused = false;
  let pointerFrame = 0;
  let progressFrame = 0;
  let ambientFrame = 0;
  let lastPointer;

  const resetDepth = () => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    lastPointer = undefined;
    hero?.style.setProperty('--pointer-x', '0px');
    hero?.style.setProperty('--pointer-y', '0px');
  };

  const syncAmbient = () => {
    ambientFrame = 0;
    marqueeRegions.forEach(region => {
      if (typeof region.getAnimations !== 'function') return;
      const shouldPause = paused || region.hasAttribute('data-motion-offscreen');
      region.getAnimations({ subtree: true }).forEach(animation => {
        if (shouldPause && animation.playState === 'running') {
          animation.pause();
          pausedAmbient.add(animation);
        } else if (!shouldPause && pausedAmbient.has(animation)) {
          pausedAmbient.delete(animation);
          animation.play();
        }
      });
    });
  };
  const queueAmbientSync = () => {
    if (!ambientFrame) ambientFrame = requestAnimationFrame(syncAmbient);
  };

  const applyMotionPreference = () => {
    paused = (userPaused ?? reducedMotion.matches) || document.hidden;
    root.classList.toggle('motion-paused', paused);
    root.classList.toggle('motion-reduced', reducedMotion.matches && userPaused !== false);
    if (toggle) {
      const label = paused ? 'Resume motion' : 'Pause motion';
      toggle.type = 'button';
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', label);
      const visibleLabel = toggle.querySelector('[data-motion-label]');
      if (visibleLabel) visibleLabel.textContent = label;
      else toggle.textContent = label;
    }
    if (paused || reducedMotion.matches) {
      activeEntrances.forEach(animation => animation.cancel());
      activeEntrances.clear();
      resetDepth();
    }
    queueAmbientSync();
  };
  toggle?.addEventListener('click', () => {
    userPaused = !paused;
    try {
      window.sessionStorage.setItem(preferenceKey, String(userPaused));
    } catch {
      // The control continues to work for this page when storage is blocked.
    }
    applyMotionPreference();
  });
  reducedMotion.addEventListener('change', applyMotionPreference);
  document.addEventListener('visibilitychange', applyMotionPreference);
  finePointer.addEventListener('change', () => {
    if (!finePointer.matches) resetDepth();
  });
  applyMotionPreference();
  if (toggle) {
    toggle.hidden = false;
    root.classList.add('motion-ready');
  }

  const entrance = (element, { delay = 0, heroLine = false } = {}) => {
    if (paused || reducedMotion.matches || typeof element.animate !== 'function') return;
    const animation = element.animate([
      { opacity: heroLine ? 0.76 : 0.4, transform: `translateY(${heroLine ? 8 : 18}px)` },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: heroLine ? 520 : 660,
      delay,
      easing: 'cubic-bezier(0.18, 0.65, 0.28, 1)',
      fill: 'none'
    });
    animation.id = heroLine ? 'ahaba-hero-entrance' : 'ahaba-scroll-reveal';
    activeEntrances.add(animation);
    const clear = () => activeEntrances.delete(animation);
    animation.addEventListener('finish', clear, { once: true });
    animation.addEventListener('cancel', clear, { once: true });
  };

  // Above-the-fold content stays immediately legible; entrances add no loader.
  [...document.querySelectorAll('.hero-line')].forEach((line, index) => {
    entrance(line, { delay: Math.min(index * 65, 130), heroLine: true });
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      let stagger = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        entrance(entry.target, { delay: Math.min(stagger++ * 60, 180) });
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal, [data-reveal]').forEach(element => {
      if (element.parentElement?.closest('.reveal, [data-reveal]')) return;
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      revealObserver.observe(element);
    });
    const marqueeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.toggleAttribute('data-motion-offscreen', !entry.isIntersecting);
      });
      queueAmbientSync();
    }, { rootMargin: '80px 0px', threshold: 0 });
    marqueeRegions.forEach(region => marqueeObserver.observe(region));
  }

  if (hero && hero.querySelector('[data-depth]')) {
    const updateDepth = () => {
      pointerFrame = 0;
      if (paused || reducedMotion.matches || !finePointer.matches || !lastPointer) return;
      const bounds = hero.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const clamp = value => Math.max(-8, Math.min(8, value));
      const x = clamp(((lastPointer.x - bounds.left) / bounds.width - 0.5) * 16);
      const y = clamp(((lastPointer.y - bounds.top) / bounds.height - 0.5) * 16);
      hero.style.setProperty('--pointer-x', `${x.toFixed(2)}px`);
      hero.style.setProperty('--pointer-y', `${y.toFixed(2)}px`);
    };
    hero.addEventListener('pointermove', event => {
      if (paused || reducedMotion.matches || !finePointer.matches || event.pointerType === 'touch') return;
      lastPointer = { x: event.clientX, y: event.clientY };
      if (!pointerFrame) pointerFrame = requestAnimationFrame(updateDepth);
    }, { passive: true });
    hero.addEventListener('pointerleave', resetDepth, { passive: true });
    window.addEventListener('resize', resetDepth, { passive: true });
  }

  if (progress) {
    const updateProgress = () => {
      progressFrame = 0;
      const scrollable = root.scrollHeight - root.clientHeight;
      const fraction = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
      progress.style.transform = `scaleX(${fraction.toFixed(4)})`;
    };
    const queueProgress = () => {
      if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
    };
    window.addEventListener('scroll', queueProgress, { passive: true });
    window.addEventListener('resize', queueProgress, { passive: true });
    window.addEventListener('load', queueProgress, { once: true });
    queueProgress();
  }
})();
