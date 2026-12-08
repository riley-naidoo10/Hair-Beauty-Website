/* Optional first-visit identity reveal and bounded multi-page transitions.
   Both decorative layers are hidden in HTML. Content never depends on this file. */
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('main');
  const splash = document.querySelector('#brand-splash');
  const curtain = document.querySelector('#page-curtain');
  const replay = document.querySelector('#replay-intro');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const nativePageTransitions = 'onpagereveal' in window;
  const introKey = 'brand_intro_seen';
  const exitDuration = 180;
  const introAnimations = new Set();
  let introTimer = 0;
  let introActive = false;
  let pendingNavigation = null;

  const motionAllowed = () => !reducedMotion.matches && !document.hidden &&
    !root.classList.contains('motion-paused') && !root.classList.contains('motion-reduced');

  const updateReplay = () => {
    if (!replay) return;
    replay.disabled = !motionAllowed();
    replay.title = reducedMotion.matches
      ? 'The brand intro respects your reduced-motion preference.'
      : replay.disabled ? 'Resume motion to replay the brand intro.' : 'Replay the short AHABA brand introduction.';
  };

  const finishIntro = () => {
    window.clearTimeout(introTimer);
    introTimer = 0;
    introActive = false;
    introAnimations.forEach(animation => animation.cancel());
    introAnimations.clear();
    if (splash) splash.hidden = true;
    root.classList.remove('intro-active');
  };

  const clearExit = () => {
    const pending = pendingNavigation;
    pendingNavigation = null;
    if (pending) {
      window.clearTimeout(pending.departureTimer);
      window.clearTimeout(pending.recoveryTimer);
      pending.animations.forEach(animation => animation.cancel());
    }
    if (curtain) curtain.hidden = true;
    root.classList.remove('page-leaving');
  };

  const depart = () => {
    const pending = pendingNavigation;
    if (!pending || pending.committed) return;
    pending.committed = true;
    window.clearTimeout(pending.departureTimer);
    // Restore the current page if navigation is cancelled, rejected or slow.
    // This timer does not retry navigation or hold any user interaction.
    pending.recoveryTimer = window.setTimeout(clearExit, 650);
    try {
      window.location.assign(pending.href);
    } catch {
      clearExit();
    }
  };

  const skipMotion = () => {
    updateReplay();
    if (motionAllowed()) return;
    if (introActive) finishIntro();
    if (pendingNavigation && !pendingNavigation.motionSkipped) {
      pendingNavigation.motionSkipped = true;
      pendingNavigation.animations.forEach(animation => animation.cancel());
      if (curtain) curtain.hidden = true;
      if (root.classList.contains('page-leaving')) root.classList.remove('page-leaving');
      depart();
    }
  };

  const firstVisit = () => {
    try {
      if (window.sessionStorage.getItem(introKey)) return false;
      window.sessionStorage.setItem(introKey, '1');
      return true;
    } catch {
      // Storage restrictions must never turn an intro into a repeating loader.
      return false;
    }
  };

  const startIntro = (force = false) => {
    if (!splash || !motionAllowed() || typeof splash.animate !== 'function') return;
    // Missing styles/assets should leave the page immediately usable.
    if (window.getComputedStyle(splash).position !== 'fixed') return;
    const logo = splash.querySelector('.splash-logo');
    if (!logo || (logo.tagName === 'IMG' && logo.complete && !logo.naturalWidth)) return;
    if (force !== true && !firstVisit()) return;
    introActive = true;
    // Arm the fail-open deadline before making the decorative layer visible.
    introTimer = window.setTimeout(finishIntro, 1100);
    splash.style.pointerEvents = 'none';
    splash.hidden = false;
    root.classList.add('intro-active');
    try {
      const play = (element, keyframes, options) => {
        if (!element) return null;
        const animation = element.animate(keyframes, options);
        introAnimations.add(animation);
        return animation;
      };
      play(logo, [
        { opacity: 0.15, transform: 'scale(.9) translateY(12px)' },
        { opacity: 1, transform: 'scale(1) translateY(0)' }
      ], { duration: 440, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
      play(splash.querySelector('.splash-word'), [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 340, delay: 100, easing: 'ease-out', fill: 'both' });
      play(splash.querySelector('.splash-progress'), [
        { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }
      ], { duration: 680, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
      const fade = play(splash, [{ opacity: 1 }, { opacity: 0 }], {
        delay: 780, duration: 220, easing: 'ease-out', fill: 'forwards'
      });
      fade?.addEventListener('finish', finishIntro, { once: true });
    } catch {
      finishIntro();
    }
  };

  const internalPage = link => {
    if (!link || link.hasAttribute('download') ||
      (link.target && link.target.toLowerCase() !== '_self') ||
      link.closest('dialog, [role="dialog"], [data-no-transition]') ||
      link.isContentEditable) return null;
    const href = link.getAttribute('href');
    if (!href || href.trim().startsWith('#')) return null;
    let destination;
    try { destination = new URL(href, document.baseURI); } catch { return null; }
    const current = new URL(window.location.href);
    const directory = url => url.pathname.slice(0, url.pathname.lastIndexOf('/') + 1);
    if (!['http:', 'https:'].includes(destination.protocol) ||
      destination.origin !== current.origin ||
      directory(destination) !== directory(current) ||
      !/\.html$/i.test(destination.pathname)) return null;
    // Same-document anchors and query-only actions retain native behaviour.
    // Cross-page enquiry links keep their query and section anchor intact.
    if (destination.pathname === current.pathname) return null;
    return destination;
  };

  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (introActive) finishIntro();
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
    // A second link choice must supersede the first without waiting for a wipe.
    if (pendingNavigation && link) {
      clearExit();
      return;
    }
    const destination = internalPage(link);
    if (!destination || nativePageTransitions || !motionAllowed() ||
      !main || typeof main.animate !== 'function') return;
    const animations = [];
    try {
      animations.push(main.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0.15, transform: 'translateY(-12px)' }
      ], { duration: exitDuration, easing: 'ease-in', fill: 'forwards' }));
      if (curtain) {
        curtain.style.pointerEvents = 'none';
        curtain.hidden = false;
        animations.push(curtain.animate([
          { transform: 'translateY(100%)' }, { transform: 'translateY(0)' }
        ], { duration: exitDuration, easing: 'cubic-bezier(.4,0,.8,.2)', fill: 'forwards' }));
      }
    } catch {
      animations.forEach(animation => animation.cancel());
      if (curtain) curtain.hidden = true;
      return;
    }
    // Only take over after the animation API has succeeded. Never await it:
    // a fixed short timer bounds the extra navigation latency.
    pendingNavigation = { href: destination.href, animations, committed: false,
      departureTimer: 0, recoveryTimer: 0 };
    root.classList.add('page-leaving');
    pendingNavigation.departureTimer = window.setTimeout(depart, exitDuration);
    event.preventDefault();
  });

  document.addEventListener('pointerdown', () => {
    if (introActive) finishIntro();
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (introActive) finishIntro();
    if (event.key === 'Escape' && pendingNavigation) {
      pendingNavigation.animations.forEach(animation => animation.cancel());
      if (curtain) curtain.hidden = true;
      if (root.classList.contains('page-leaving')) root.classList.remove('page-leaving');
      depart();
    }
  });
  document.addEventListener('focusin', () => {
    if (introActive) finishIntro();
  });
  document.querySelector('#splash-skip')?.addEventListener('click', finishIntro);
  if (replay && splash && typeof splash.animate === 'function') {
    replay.addEventListener('click', event => {
      // Keep the global interaction-dismissal listener from closing this replay.
      event.stopPropagation();
      finishIntro();
      startIntro(true);
    });
    updateReplay();
    replay.hidden = false;
  }
  reducedMotion.addEventListener('change', skipMotion);
  document.addEventListener('visibilitychange', skipMotion);
  if ('MutationObserver' in window) {
    new MutationObserver(skipMotion).observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  window.addEventListener('pageswap', event => {
    if (!motionAllowed()) event.viewTransition?.skipTransition();
    finishIntro();
  });
  window.addEventListener('pagehide', () => {
    finishIntro();
    clearExit();
  });
  window.addEventListener('pageshow', event => {
    clearExit();
    if (event.persisted) finishIntro();
  });

  // A defer script runs after parsing; this guard also supports later inclusion.
  root.classList.add('transitions-ready');
  if (curtain) curtain.hidden = true;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startIntro, { once: true });
  } else {
    startIntro();
  }
})();
