/* Filters and native dialog gallery. No content or personal data is persisted. */
(() => {
  'use strict';
  const items = [...document.querySelectorAll('.gallery-item')];
  if (!items.length) return;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('#gallery-count');
  const empty = document.querySelector('#gallery-empty');
  const dialog = document.querySelector('#lightbox');
  const image = document.querySelector('#lightbox-image');
  const caption = document.querySelector('#lightbox-caption');
  const position = document.querySelector('#lightbox-position');
  let visibleItems = [...items];
  let activeIndex = 0;
  let opener;
  let touchStart;

  const updateCount = () => {
    if (count) count.textContent = `${visibleItems.length} ${visibleItems.length === 1 ? 'image' : 'images'}`;
    if (empty) empty.hidden = visibleItems.length > 0;
  };
  filters.forEach(filter => {
    filter.addEventListener('click', () => {
      const category = filter.dataset.filter;
      filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
      visibleItems = items.filter(item => category === 'all' || item.dataset.category === category);
      items.forEach(item => { item.hidden = !visibleItems.includes(item); });
      updateCount();
    });
  });
  const requestedFilter = new URLSearchParams(window.location.search).get('filter');
  const initialFilter = filters.find(button => button.dataset.filter === requestedFilter);
  if (initialFilter) initialFilter.click();
  else updateCount();
  if (!dialog || !image || typeof dialog.showModal !== 'function') return;

  const showImage = index => {
    if (!visibleItems.length) return;
    activeIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[activeIndex];
    const thumbnail = item.querySelector('img');
    image.src = item.dataset.full || thumbnail?.currentSrc || thumbnail?.src || '';
    image.alt = thumbnail?.alt || item.dataset.caption || 'Editorial gallery image';
    if (caption) caption.textContent = item.dataset.caption || thumbnail?.alt || '';
    if (position) position.textContent = `${activeIndex + 1} of ${visibleItems.length}`;
    dialog.querySelectorAll('[data-lightbox-prev], [data-lightbox-next]').forEach(button => {
      button.disabled = visibleItems.length < 2;
    });
  };
  const close = () => { if (dialog.open) dialog.close(); };
  items.forEach(item => item.addEventListener('click', () => {
    opener = item;
    showImage(visibleItems.indexOf(item));
    dialog.showModal();
    document.body.classList.add('lightbox-open');
    dialog.querySelector('[data-lightbox-close]')?.focus();
  }));
  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', close);
  dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => showImage(activeIndex - 1));
  dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => showImage(activeIndex + 1));
  dialog.addEventListener('close', () => {
    document.body.classList.remove('lightbox-open');
    opener?.focus();
    image.removeAttribute('src');
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const buttons = [...dialog.querySelectorAll('button:not([disabled])')]
        .filter(button => button.getClientRects().length > 0);
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      if (first && event.shiftKey && (active === first || !buttons.includes(active))) {
        event.preventDefault();
        last.focus();
      } else if (first && !event.shiftKey && (active === last || !buttons.includes(active))) {
        event.preventDefault();
        first.focus();
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(activeIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = touch ? { x: touch.clientX, y: touch.clientY } : undefined;
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    const touch = event.changedTouches[0];
    if (!touch || !touchStart) return;
    const x = touch.clientX - touchStart.x;
    const y = touch.clientY - touchStart.y;
    if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.5) showImage(activeIndex + (x < 0 ? 1 : -1));
    touchStart = undefined;
  }, { passive: true });
})();
