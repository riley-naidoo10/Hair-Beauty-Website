// Tests the real browser form script with a small DOM and a fully mocked transport.
// No HTTP request, real service submission, email or persistent storage is used.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync('public/js/forms.js', 'utf8');
let scenarios = 0;
const response = (status = 200, data = { success: true }) => ({
  status, ok: status >= 200 && status < 300,
  async json() { if (data instanceof Error) throw data; return data; }
});
const headers = {
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  'image/webp': [0x52, 0x49, 0x46, 0x46, 0x04, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]
};
const file = (name = 'test.jpg', type = 'image/jpeg', size = 300, bytes = headers[type] || [1, 2, 3]) => ({
  name, type, size,
  slice() { return { async arrayBuffer() { return Uint8Array.from(bytes).buffer; } }; }
});

function setup(transport = async () => response()) {
  const errors = {};
  const events = {};
  const timers = new Map();
  const calls = [];
  let timerId = 0;
  let resetCount = 0;
  const element = (id, name = id, type = 'text') => ({
    id, name, type, value: '', checked: false, disabled: false, attributes: {}, handlers: {},
    minLength: id === 'message' ? 10 : -1, maxLength: -1,
    addEventListener(event, handler) { this.handlers[event] = handler; },
    setAttribute(key, value) { this.attributes[key] = value; },
    getAttribute(key) { return this.attributes[key]; },
    focus() { this.focused = true; }
  });
  const fields = Object.fromEntries(['fullName', 'email', 'phone', 'organisation', 'enquiryType', 'message', 'privacy'].map(id => [id, element(id, id === 'fullName' ? 'name' : id, id === 'privacy' ? 'checkbox' : 'text')]));
  Object.assign(fields.fullName, { value: '  Website Test  ' });
  Object.assign(fields.email, { value: ' test@example.invalid ' });
  Object.assign(fields.message, { value: 'A mocked enquiry used only by the offline test.' });
  fields.privacy.checked = true;
  const attachment = element('attachment', 'attachment', 'file');
  attachment.files = [];
  Object.defineProperty(attachment, 'value', { get() { return this.files[0]?.name || ''; }, set(value) { if (value === '') this.files = []; } });
  const submit = element('submit', 'submit', 'submit');
  submit.textContent = 'Send enquiry';
  submit.disabled = true;
  const remove = element('remove-attachment', '', 'button');
  remove.hidden = true;
  const accessKey = element('access-key', 'access_key', 'hidden');
  accessKey.value = '00000000-0000-0000-0000-000000000000';
  const botcheck = element('botcheck', 'botcheck', 'checkbox');
  const controls = [...Object.values(fields), attachment, submit, remove, accessKey, botcheck];
  controls.namedItem = name => controls.find(control => control.name === name || control.id === name);
  const status = { textContent: '', dataset: {}, focus() { this.focused = true; } };
  const attachmentInfo = { textContent: '' };
  const form = {
    elements: controls, attributes: {},
    addEventListener(event, handler) { events[event] = handler; },
    setAttribute(name, value) { this.attributes[name] = value; },
    querySelector(selector) {
      if (selector === '[data-remove-attachment]') return remove;
      if (selector.startsWith('#')) return controls.find(control => control.id === selector.slice(1));
      const key = selector.match(/data-error-for="([^"]+)"/)?.[1];
      if (key === 'fullName') return null; // Root markup uses data-error-for=name.
      return key ? (errors[key] ||= { id: key === 'name' ? 'fullName-error' : `${key}-error`, textContent: '' }) : null;
    },
    querySelectorAll() { return [submit]; },
    reset() {
      resetCount++;
      for (const field of Object.values(fields)) { field.value = ''; field.checked = false; }
      attachment.value = '';
    }
  };
  class MockFormData {
    constructor(target) {
      this.data = new Map();
      for (const control of target.elements) {
        if (!control.name || control.disabled || ['submit', 'button'].includes(control.type)) continue;
        if (control.type === 'checkbox' && !control.checked) continue;
        this.data.set(control.name, control.type === 'file' ? control.files[0] || { size: 0 } : control.value);
      }
    }
    set(key, value) { this.data.set(key, value); }
    delete(key) { this.data.delete(key); }
    get(key) { return this.data.get(key); }
    has(key) { return this.data.has(key); }
  }
  vm.runInNewContext(source, {
    document: { querySelector(selector) { return ({ '#enquiry-form': form, '#form-status': status, '#attachment-info': attachmentInfo })[selector]; } },
    window: {
      location: { search: '?enquiry=competition' },
      setTimeout(callback) { const id = ++timerId; timers.set(id, callback); return id; },
      clearTimeout(id) { timers.delete(id); }
    },
    FormData: MockFormData, URLSearchParams, AbortController,
    async fetch(url, options) { calls.push({ url, options }); return transport(url, options); }
  });
  return { fields, attachment, submit, remove, accessKey, botcheck, status, errors, attachmentInfo, form, timers, calls,
    send: () => events.submit({ preventDefault() {} }), get resetCount() { return resetCount; } };
}

async function run() {
  const invalid = setup();
  invalid.fields.fullName.value = '';
  invalid.fields.email.value = 'bad@';
  invalid.fields.privacy.checked = false;
  await invalid.send();
  assert.equal(invalid.calls.length, 0);
  assert.equal(invalid.fields.enquiryType.value, 'competition');
  assert.equal(invalid.fields.fullName.attributes['aria-invalid'], 'true');
  assert.match(invalid.errors.name.textContent, /full name/);
  assert(invalid.fields.fullName.focused);
  assert.match(invalid.errors.privacy.textContent, /sending/);
  scenarios++;

  const success = setup();
  await success.send();
  assert.equal(success.calls.length, 1);
  assert.equal(success.calls[0].url, 'https://api.web3forms.com/submit');
  assert.equal(success.calls[0].options.method, 'POST');
  assert.equal(success.calls[0].options.headers, undefined);
  assert.equal(success.calls[0].options.body.get('name'), 'Website Test');
  assert.equal(success.calls[0].options.body.has('attachment'), false);
  assert.equal(success.status.dataset.state, 'success');
  assert.equal(success.resetCount, 1);
  assert.equal(success.form.attributes['aria-busy'], 'false');
  assert.equal(success.submit.disabled, false);
  scenarios++;

  let finish;
  const pending = setup(() => new Promise(resolve => { finish = resolve; }));
  const firstSend = pending.send();
  await Promise.resolve();
  assert.equal(pending.form.attributes['aria-busy'], 'true');
  assert(pending.submit.disabled && pending.fields.email.disabled);
  assert.equal(pending.status.dataset.state, 'pending');
  await pending.send();
  assert.equal(pending.calls.length, 1);
  finish(response(400, { success: false }));
  await firstSend;
  assert.equal(pending.resetCount, 0);
  assert.match(pending.fields.email.value, /example.invalid/);
  assert.equal(pending.fields.email.disabled, false);
  scenarios++;

  for (const [status, data, pattern] of [
    [200, { success: false }, /could not accept/],
    [503, { success: true }, /could not accept/],
    [429, { success: false }, /wait/],
    [200, new Error('invalid JSON'), /unexpected response/]
  ]) {
    const failed = setup(async () => response(status, data));
    await failed.send();
    assert.equal(failed.resetCount, 0);
    assert.equal(failed.status.dataset.state, 'error');
    assert.match(failed.status.textContent, pattern);
    assert.equal(failed.calls.length, 1);
    scenarios++;
  }

  const network = setup(async () => { throw new Error('mock network failure'); });
  await network.send();
  assert.match(network.status.textContent, /may have been received/);
  assert.equal(network.resetCount, 0);
  assert.equal(network.calls.length, 1);
  scenarios++;

  const timeout = setup((url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener('abort', () => reject(new Error('mock abort')));
  }));
  const timeoutSend = timeout.send();
  await Promise.resolve();
  for (const callback of [...timeout.timers.values()]) callback();
  await timeoutSend;
  assert.match(timeout.status.textContent, /timed out/);
  assert.match(timeout.status.textContent, /avoid sending it twice/);
  assert.equal(timeout.resetCount, 0);
  assert.equal(timeout.calls.length, 1);
  assert.equal(timeout.submit.disabled, false);
  scenarios++;

  for (const [image, pattern] of [
    [file('too-big.jpg', 'image/jpeg', 5_000_001), /5,000,000/],
    [file('empty.jpg', 'image/jpeg', 0), /not empty/],
    [file('drawing.svg', 'image/svg+xml'), /JPEG/],
    [file('mismatch.jpg', 'image/png'), /JPEG/],
    [file('disguised.jpg', 'image/jpeg', 30, [60, 115, 99, 114]), /does not match/]
  ]) {
    const rejected = setup();
    rejected.attachment.files = [image];
    await rejected.send();
    assert.equal(rejected.calls.length, 0);
    assert.match(rejected.errors.attachment.textContent, pattern);
    assert.equal(rejected.attachment.files[0], image);
    assert.equal(rejected.resetCount, 0);
    scenarios++;
  }

  for (const image of [file('max.jpg', 'image/jpeg', 5_000_000), file('sample.png', 'image/png'), file('sample.webp', 'image/webp')]) {
    const upload = setup();
    upload.attachment.files = [image];
    await upload.attachment.handlers.change();
    assert.equal(upload.attachment.attributes['aria-invalid'], 'false');
    assert.equal(upload.remove.hidden, false);
    await upload.send();
    assert.equal(upload.calls[0].options.body.get('attachment'), image);
    assert.equal(upload.status.dataset.state, 'success');
    assert.equal(upload.attachment.files.length, 0);
    assert.equal(upload.remove.hidden, true);
    scenarios++;
  }

  const remove = setup();
  remove.attachment.files = [file()];
  await remove.attachment.handlers.change();
  remove.remove.handlers.click();
  assert.equal(remove.attachment.files.length, 0);
  assert.equal(remove.remove.hidden, true);
  assert.equal(remove.attachmentInfo.textContent, 'No image selected.');
  scenarios++;

  const rejectedUpload = setup(async () => response(400, { success: false, message: 'Attachment feature rejected by service' }));
  const keptImage = file();
  rejectedUpload.attachment.files = [keptImage];
  await rejectedUpload.send();
  assert.equal(rejectedUpload.attachment.files[0], keptImage);
  assert.equal(rejectedUpload.resetCount, 0);
  assert.match(rejectedUpload.status.textContent, /text-only enquiry/);
  scenarios++;

  const spam = setup();
  spam.botcheck.checked = true;
  await spam.send();
  assert.equal(spam.calls.length, 0);
  scenarios++;

  const unconfigured = setup();
  unconfigured.accessKey.value = '';
  await unconfigured.send();
  assert.equal(unconfigured.calls.length, 0);
  assert.match(unconfigured.status.textContent, /not configured/);
  scenarios++;

  const multiple = setup();
  multiple.attachment.files = [file(), file('second.jpg')];
  await multiple.send();
  assert.equal(multiple.calls.length, 0);
  assert.match(multiple.errors.attachment.textContent, /one image/);
  scenarios++;

  const unreadable = setup();
  unreadable.attachment.files = [{ ...file(), slice() { throw new Error('mock read failure'); } }];
  await unreadable.send();
  assert.equal(unreadable.calls.length, 0);
  assert.match(unreadable.errors.attachment.textContent, /could not read/);
  scenarios++;
  console.log(`PASS: ${scenarios} offline form scenarios covering validation, image size/type/signatures/removal, multipart payload, pending locks, duplicate-submit guard, strict success, resets, preserved failures, 429, network errors and timeout uncertainty. No live requests sent.`);
}
run().catch(error => { console.error(error); process.exitCode = 1; });
