const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('public/js/transitions.js', 'utf8');
function setup(options = {}) {
  let clock = 0, nextTimer = 0;
  const timers = new Map(), documentEvents = new Map(), windowEvents = new Map();
  const animationList = [], assigned = [], storage = options.storage || new Map();
  let observed;
  class Element {
    constructor(kind, attrs = {}) { this.kind = kind; this.attrs = attrs; this.hidden = true; this.style = {}; this.target = attrs.target || ''; this.isContentEditable = false; this.tagName = kind === 'logo' ? 'IMG' : 'DIV'; this.complete = true; this.naturalWidth = 100; }
    getAttribute(name) { return this.attrs[name] ?? null; }
    hasAttribute(name) { return Object.hasOwn(this.attrs, name); }
    closest(selector) { if (selector === 'a[href]') return this.kind === 'link' ? this : null; return this.attrs.excluded ? this : null; }
    querySelector(selector) { return children[selector] || null; }
    addEventListener(event, callback) { this.events ||= new Map(); this.events.set(event, callback); }
    animate() {
      if (options.animationFailure) throw new Error('Animation unavailable');
      const animation = { cancelled: false, cancel() { this.cancelled = true; }, addEventListener() {} };
      animationList.push(animation); return animation;
    }
  }
  const classes = new Set(options.paused ? ['motion-paused'] : []);
  const root = { classList: { add: (...v) => v.forEach(x => classes.add(x)), remove: (...v) => v.forEach(x => classes.delete(x)), contains: v => classes.has(v) } };
  const main = new Element('main'), splash = new Element('splash'), curtain = new Element('curtain'), replay = new Element('button');
  const children = { '.splash-logo': new Element('logo'), '.splash-word': new Element('word'), '.splash-progress': new Element('progress') };
  const media = { matches: !!options.reduced, addEventListener(event, callback) { this.callback = callback; } };
  const document = { documentElement: root, readyState: 'interactive', hidden: false, baseURI: 'https://ahabawards.com/index.html', querySelector: selector => ({ main, '#brand-splash': splash, '#page-curtain': curtain, '#replay-intro': options.replay ? replay : null }[selector] || null), addEventListener: (event, callback) => { documentEvents.set(event, callback); } };
  const window = { location: { href: document.baseURI, assign: url => assigned.push(url) }, matchMedia: () => media, getComputedStyle: () => ({ position: 'fixed' }), sessionStorage: { getItem: key => { if (options.storageFailure) throw new Error('blocked'); return storage.get(key); }, setItem: (key, value) => storage.set(key, value) }, setTimeout: (callback, delay) => { const id = ++nextTimer; timers.set(id, { callback, at: clock + delay }); return id; }, clearTimeout: id => timers.delete(id), addEventListener: (event, callback) => windowEvents.set(event, callback) };
  if (options.native) window.onpagereveal = null;
  const context = { window, document, URL, Element, MutationObserver: class { constructor(callback) { observed = callback; } observe() {} } };
  window.MutationObserver = context.MutationObserver;
  vm.runInNewContext(source, context);
  function advance(ms) {
    const end = clock + ms;
    while (true) {
      const ready = [...timers.entries()].filter(([, v]) => v.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!ready) break;
      clock = ready[1].at; timers.delete(ready[0]); ready[1].callback();
    }
    clock = end;
  }
  function click(href, attrs = {}, modifications = {}) {
    const event = { target: new Element('link', { href, ...attrs }), defaultPrevented: false, button: 0, ...modifications, preventDefault() { this.defaultPrevented = true; } };
    documentEvents.get('click')(event); return event;
  }
  return { click, advance, assigned, classes, splash, curtain, replay, animationList, storage, media, documentEvents, windowEvents, observed };
}
let passed = 0;
function check(name, run) { run(); passed++; }
check('first-tab intro and deadline', () => { const s = setup(); assert.equal(s.splash.hidden, false); assert.equal(s.storage.get('brand_intro_seen'), '1'); s.advance(1100); assert.equal(s.splash.hidden, true); });
check('same-tab intro not repeated', () => { const s = setup({ storage: new Map([['brand_intro_seen', '1']]) }); assert.equal(s.splash.hidden, true); });
check('reduced motion bypass', () => { const s = setup({ reduced: true }); assert.equal(s.splash.hidden, true); assert.equal(s.click('about.html').defaultPrevented, false); });
check('blocked storage bypass', () => assert.equal(setup({ storageFailure: true }).splash.hidden, true));
check('pointer dismisses without blocking', () => { const s = setup(); s.documentEvents.get('pointerdown')(); assert.equal(s.splash.hidden, true); });
check('fallback timing and enquiry query/anchor', () => { const s = setup(); assert.equal(s.click('contact.html?enquiry=media#enquiry').defaultPrevented, true); s.advance(179); assert.equal(s.assigned.length, 0); s.advance(1); assert.deepEqual(s.assigned, ['https://ahabawards.com/contact.html?enquiry=media#enquiry']); });
check('native view-transition navigation left alone', () => { const s = setup({ native: true }); assert.equal(s.click('about.html').defaultPrevented, false); s.advance(500); assert.equal(s.assigned.length, 0); });
check('excluded links remain native', () => { const s = setup(); ['#main', 'index.html#main', 'index.html?x=1', 'https://elsewhere.test/about.html', 'mailto:hello@example.com', 'assets/file.pdf', '/other/about.html'].forEach(href => assert.equal(s.click(href).defaultPrevented, false, href)); assert.equal(s.click('about.html', { download: '' }).defaultPrevented, false); assert.equal(s.click('about.html', { target: '_blank' }).defaultPrevented, false); assert.equal(s.click('about.html', { excluded: true }).defaultPrevented, false); });
check('modified clicks remain native', () => { const s = setup(); ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'].forEach(key => assert.equal(s.click('about.html', {}, { [key]: true }).defaultPrevented, false)); assert.equal(s.click('about.html', {}, { button: 1 }).defaultPrevented, false); });
check('failed animations retain native navigation', () => { const s = setup({ animationFailure: true }); assert.equal(s.splash.hidden, true); assert.equal(s.click('about.html').defaultPrevented, false); });
check('rapid second choice cancels scheduled first destination', () => { const s = setup(); s.click('about.html'); assert.equal(s.click('gallery.html').defaultPrevented, false); s.advance(1000); assert.equal(s.assigned.length, 0); assert.equal(s.curtain.hidden, true); });
check('cancelled or slow navigation restores page visuals', () => { const s = setup(); s.click('about.html'); s.advance(830); assert.equal(s.curtain.hidden, true); assert.equal(s.classes.has('page-leaving'), false); });
check('bfcache restore clears animation state', () => { const s = setup(); s.click('about.html'); s.windowEvents.get('pageshow')({ persisted: true }); s.advance(500); assert.equal(s.assigned.length, 0); assert.equal(s.curtain.hidden, true); assert.equal(s.splash.hidden, true); assert.equal(s.classes.has('page-leaving'), false); });
check('pause cancels delay without recursive observer effects', () => { const s = setup(); s.click('about.html'); s.classes.add('motion-paused'); s.observed(); s.observed(); assert.equal(s.assigned.length, 1); assert.equal(s.classes.has('page-leaving'), false); });
check('native transition skipped for reduced motion', () => { const s = setup({ native: true, reduced: true }); let skipped = 0; s.windowEvents.get('pageswap')({ viewTransition: { skipTransition: () => skipped++ } }); assert.equal(skipped, 1); });
check('explicit replay bypasses first-visit flag only', () => { const storage = new Map([['brand_intro_seen', '1']]); const s = setup({ replay: true, storage }); assert.equal(s.splash.hidden, true); assert.equal(s.replay.hidden, false); assert.equal(s.replay.disabled, false); let stopped = false; s.replay.events.get('click')({ stopPropagation() { stopped = true; } }); assert.equal(stopped, true); assert.equal(s.splash.hidden, false); assert.equal(storage.get('brand_intro_seen'), '1'); s.advance(1100); assert.equal(s.splash.hidden, true); });
check('replay follows reduced and paused motion state', () => { const s = setup({ replay: true, reduced: true }); assert.equal(s.replay.disabled, true); s.replay.events.get('click')({ stopPropagation() {} }); assert.equal(s.splash.hidden, true); assert.match(s.replay.title, /reduced-motion/); s.media.matches = false; s.media.callback(); assert.equal(s.replay.disabled, false); s.classes.add('motion-paused'); s.observed(); assert.equal(s.replay.disabled, true); assert.match(s.replay.title, /Resume motion/); });
console.log(`PASS: ${passed} intro/navigation guard, recovery, replay and motion cases.`);
