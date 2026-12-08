// Smoke-check the real motion script against a small DOM surface.
// Browser rendering, real media queries and native animation timelines are separate QA.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('public/js/motion.js', 'utf8');

function setup(systemReduced = false, { stored = null, storageThrows = false } = {}) {
  const classes = new Set();
  const rootStyle = {};
  const heroStyle = {};
  const listeners = {};
  const frames = new Map();
  const attributes = {};
  const storedValues = new Map(stored === null ? [] : [['ahaba_motion_paused', stored]]);
  const preferenceWrites = [];
  let frameId = 0;
  let entranceCount = 0;
  let cancelled = 0;
  const preference = { matches: systemReduced, addEventListener(name, handler) { listeners.preference = handler; } };
  const pointer = { matches: true, addEventListener(name, handler) { listeners.pointerPreference = handler; } };
  const root = {
    scrollHeight: 4000, clientHeight: 1000,
    style: { setProperty(name, value) { rootStyle[name] = value; } },
    classList: { add(name) { classes.add(name); }, toggle(name, present) { if (present) classes.add(name); else classes.delete(name); } }
  };
  const label = { textContent: '' };
  const toggle = {
    hidden: true,
    setAttribute(name, value) { attributes[name] = value; },
    querySelector() { return label; },
    addEventListener(name, handler) { listeners.button = handler; }
  };
  const progress = { style: {} };
  const hero = {
    style: { setProperty(name, value) { heroStyle[name] = value; } },
    querySelector() { return {}; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 800 }; },
    addEventListener(name, handler) { listeners[name] = handler; }
  };
  const line = {
    animate() {
      entranceCount++;
      return { addEventListener() {}, cancel() { cancelled++; } };
    }
  };
  const document = {
    documentElement: root, hidden: false,
    querySelector(selector) { return ({ '#motion-toggle': toggle, '#reading-progress': progress, '.awards-hero': hero })[selector]; },
    querySelectorAll(selector) { return selector === '.hero-line' ? [line] : []; },
    addEventListener(name, handler) { listeners[name] = handler; }
  };
  const window = {
    scrollY: 750, innerHeight: 1000,
    sessionStorage: {
      getItem(key) { if (storageThrows) throw new Error('Storage blocked'); return storedValues.get(key) ?? null; },
      setItem(key, value) {
        if (storageThrows) throw new Error('Storage blocked');
        storedValues.set(key, value);
        preferenceWrites.push([key, value]);
      }
    },
    matchMedia(query) { return query.includes('reduced') ? preference : pointer; },
    addEventListener(name, handler) { listeners[name] = handler; }
  };
  vm.runInNewContext(source, {
    document, window,
    requestAnimationFrame(callback) { const id = ++frameId; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); }
  });
  const flush = () => { for (const [id, callback] of [...frames]) { frames.delete(id); callback(); } };
  return { classes, heroStyle, listeners, attributes, toggle, label, progress, preference, document, flush, storedValues, preferenceWrites,
    get entranceCount() { return entranceCount; }, get cancelled() { return cancelled; } };
}

const normal = setup();
normal.flush();
assert.equal(normal.toggle.hidden, false);
assert(normal.classes.has('motion-ready'));
assert.equal(normal.attributes['aria-pressed'], 'false');
assert.equal(normal.label.textContent, 'Pause motion');
assert.equal(normal.entranceCount, 1);
assert.equal(normal.progress.style.transform, 'scaleX(0.2500)');
normal.listeners.pointermove({ clientX: 4000, clientY: 5000, pointerType: 'mouse' });
normal.flush();
assert.equal(normal.heroStyle['--pointer-x'], '8.00px');
assert.equal(normal.heroStyle['--pointer-y'], '8.00px');
normal.listeners.button();
assert(normal.classes.has('motion-paused'));
assert.equal(normal.attributes['aria-pressed'], 'true');
assert.equal(normal.label.textContent, 'Resume motion');
assert.equal(normal.cancelled, 1);
assert.equal(normal.heroStyle['--pointer-x'], '0px');
normal.listeners.button();
assert(!normal.classes.has('motion-paused'));
normal.document.hidden = true;
normal.listeners.visibilitychange();
assert(normal.classes.has('motion-paused'));
normal.document.hidden = false;
normal.listeners.visibilitychange();
assert(!normal.classes.has('motion-paused'));

const reduced = setup(true);
reduced.flush();
assert(reduced.classes.has('motion-paused'));
assert(reduced.classes.has('motion-reduced'));
assert.equal(reduced.entranceCount, 0);
reduced.listeners.button();
assert.equal(reduced.attributes['aria-pressed'], 'false');
assert(!reduced.classes.has('motion-reduced'));
reduced.listeners.pointermove({ clientX: 1000, clientY: 800, pointerType: 'mouse' });
reduced.flush();
assert.equal(reduced.heroStyle['--pointer-x'], '0px');
// Preference case 1: restore across page loads, store only deliberate changes.
const restored = setup(false, { stored: 'true' });
assert(restored.classes.has('motion-paused'));
assert.equal(restored.attributes['aria-pressed'], 'true');
assert.equal(restored.entranceCount, 0);
assert.equal(restored.preferenceWrites.length, 0);
restored.listeners.button();
assert.deepEqual(restored.preferenceWrites, [['ahaba_motion_paused', 'false']]);
restored.document.hidden = true;
restored.listeners.visibilitychange();
assert.equal(restored.preferenceWrites.length, 1);
const nextPage = setup(true, { stored: restored.storedValues.get('ahaba_motion_paused') });
assert(!nextPage.classes.has('motion-paused'));
assert.equal(nextPage.attributes['aria-pressed'], 'false');

// Preference case 2: blocked/invalid storage falls back safely to system choice.
const blocked = setup(true, { storageThrows: true });
assert(blocked.classes.has('motion-paused'));
blocked.listeners.button();
assert(!blocked.classes.has('motion-paused'));
assert.equal(blocked.preferenceWrites.length, 0);
const malformed = setup(true, { stored: 'not-a-preference' });
assert(malformed.classes.has('motion-paused'));
assert.equal(malformed.preferenceWrites.length, 0);
console.log('PASS: motion controls, reduced motion, depth cap, progress, hidden-tab pause and entrances; plus 2 preference cases covering cross-page restore/save, no writes on visibility changes, blocked storage and malformed values.');
