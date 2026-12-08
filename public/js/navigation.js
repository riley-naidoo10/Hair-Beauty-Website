/* Progressive global navigation: native details remains usable without JavaScript. */
(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('#nav-toggle');
  const nav = document.querySelector('#primary-nav');
  const dropdowns = [...document.querySelectorAll('.features-menu')];
  const mobile = window.matchMedia('(max-width: 1100px)');
  if (!header || !toggle || !nav) return;

  document.documentElement.classList.add('navigation-ready');
  const focusable = () => [toggle, ...nav.querySelectorAll('a[href], summary, button:not([disabled])')]
    .filter(element => element.getClientRects().length > 0);
  const closeDropdowns = () => dropdowns.forEach(menu => { menu.open = false; });
  const setOpen = (open, restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('nav-open', open && mobile.matches);
    if (!open) closeDropdowns();
    if (restoreFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a[href]') && mobile.matches) setOpen(false);
  });
  document.addEventListener('click', event => {
    dropdowns.forEach(menu => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    if (mobile.matches && nav.classList.contains('is-open') && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const activeMenu = dropdowns.find(menu => menu.open);
      if (activeMenu) {
        event.preventDefault();
        activeMenu.open = false;
        activeMenu.querySelector('summary')?.focus();
      } else if (nav.classList.contains('is-open')) {
        event.preventDefault();
        setOpen(false, true);
      }
    }
    if (event.key !== 'Tab' || !mobile.matches || !nav.classList.contains('is-open')) return;
    const elements = focusable();
    const first = elements[0];
    const last = elements[elements.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
  dropdowns.forEach(menu => {
    const summary = menu.querySelector('summary');
    summary?.setAttribute('aria-expanded', String(menu.open));
    menu.addEventListener('toggle', () => {
      summary?.setAttribute('aria-expanded', String(menu.open));
      if (menu.open) dropdowns.filter(other => other !== menu).forEach(other => { other.open = false; });
    });
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
  });
  mobile.addEventListener('change', () => {
    const focusWillBeHidden = mobile.matches && nav.contains(document.activeElement);
    setOpen(false, focusWillBeHidden);
  });
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
})();
