// Startup filter smoke tests for the real gallery script. No browser or network.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('public/js/gallery.js', 'utf8');
const setup = search => {
  const items = ['showcase', 'showcase', 'craft'].map(category => ({ dataset: { category }, hidden: false }));
  const filters = ['all', 'showcase', 'craft', 'film'].map(filter => ({
    dataset: { filter }, attributes: {},
    addEventListener(event, handler) { this.handler = handler; },
    setAttribute(key, value) { this.attributes[key] = value; },
    click() { this.handler(); }
  }));
  const count = { textContent: '' };
  const empty = { hidden: true };
  vm.runInNewContext(source, {
    document: {
      querySelectorAll(selector) { return selector === '.gallery-item' ? items : filters; },
      querySelector(selector) { return ({ '#gallery-count': count, '#gallery-empty': empty })[selector] || null; }
    },
    window: { location: { search } }, URLSearchParams
  });
  return { items, filters, count, empty };
};
const showcase = setup('?filter=showcase');
assert.equal(showcase.items.filter(item => !item.hidden).length, 2);
assert.equal(showcase.count.textContent, '2 images');
assert.equal(showcase.filters[1].attributes['aria-pressed'], 'true');
const craft = setup('?filter=craft');
assert.equal(craft.items.filter(item => !item.hidden).length, 1);
assert.equal(craft.count.textContent, '1 image');
const film = setup('?filter=film');
assert.equal(film.items.filter(item => !item.hidden).length, 0);
assert.equal(film.empty.hidden, false);
const unknown = setup('?filter=%3Cimg%20src=x%3E');
assert.equal(unknown.items.filter(item => !item.hidden).length, 3);
assert.equal(unknown.count.textContent, '3 images');
assert.equal(unknown.empty.hidden, true);
console.log('PASS: 4 gallery startup cases: known category deep links, singular count, empty film selection and ignored unknown filter value.');
