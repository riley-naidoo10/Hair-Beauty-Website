/* Web3Forms enquiry submission. No personal details are persisted by this script. */
(() => {
  'use strict';
  const form = document.querySelector('#enquiry-form');
  if (!form) return;
  const ENDPOINT = 'https://api.web3forms.com/submit';
  const MAX_IMAGE_BYTES = 5_000_000;
  const REQUEST_TIMEOUT_MS = 30_000;
  const categories = ['general', 'participation', 'sponsorship', 'exhibitor', 'competition', 'workshops', 'media'];
  const imageTypes = { 'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'image/webp': ['webp'] };
  const status = document.querySelector('#form-status');
  const attachment = form.querySelector('#attachment');
  const attachmentInfo = document.querySelector('#attachment-info');
  const removeAttachment = form.querySelector('[data-remove-attachment]');
  const fieldIds = ['fullName', 'email', 'phone', 'organisation', 'enquiryType', 'message', 'privacy'];
  const fields = fieldIds.map(id => form.querySelector(`#${id}`)).filter(Boolean);
  const submitButtons = [...form.querySelectorAll('button[type="submit"], input[type="submit"]')];
  const type = form.querySelector('#enquiryType');
  const queryType = new URLSearchParams(window.location.search).get('enquiry');
  if (type && categories.includes(queryType)) type.value = queryType;
  let attempted = false;
  let inFlight = false;
  let attachmentCheck = 0;

  const announce = (message, state = 'error') => {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  };
  const setError = (field, error) => {
    if (!field) return;
    const key = field.id || field.name;
    const output = form.querySelector(`[data-error-for="${key}"]`) || form.querySelector(`[data-error-for="${field.name}"]`);
    field.setAttribute('aria-invalid', String(Boolean(error)));
    if (output) {
      if (!output.id) output.id = `${key}-error`;
      const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
      describedBy.add(output.id);
      field.setAttribute('aria-describedby', [...describedBy].join(' '));
      output.textContent = error;
    }
  };
  const messageFor = field => {
    const value = field.value.trim();
    switch (field.id) {
      case 'fullName':
        if (value.length < 2) return 'Enter your full name (at least 2 characters).';
        if (value.length > 100) return 'Keep your name to 100 characters or fewer.';
        break;
      case 'email':
        if (!value) return 'Enter your email address.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value.length > 254) return 'Enter a valid email address, such as name@example.com.';
        break;
      case 'phone':
        if (value && (!/^[+\d\s()./\-]+$/.test(value) || value.replace(/\D/g, '').length < 7 || value.length > 30)) return 'Enter a telephone number with at least 7 digits, or leave this field blank.';
        break;
      case 'organisation':
        if (value.length > 150) return 'Keep the organisation name to 150 characters or fewer.';
        break;
      case 'enquiryType':
        if (!categories.includes(value)) return 'Choose an enquiry type.';
        break;
      case 'message': {
        const minimum = field.minLength > 0 ? field.minLength : 10;
        const maximum = field.maxLength > 0 ? field.maxLength : 3000;
        if (value.length < minimum) return `Add a little more detail (at least ${minimum} characters).`;
        if (value.length > maximum) return `Keep your message to ${maximum} characters or fewer.`;
        break;
      }
      case 'privacy':
        if (!field.checked) return 'Please acknowledge the privacy notice and the sending of your details and any selected image.';
        break;
    }
    return '';
  };
  const validate = field => {
    const error = messageFor(field);
    setError(field, error);
    return !error;
  };
  const selectedFile = () => attachment?.files?.[0];
  const fileMetadataError = file => {
    if (!file) return '';
    if (attachment.files.length > 1) return 'Choose one image only.';
    if (file.size === 0) return 'Choose an image that is not empty.';
    if (file.size > MAX_IMAGE_BYTES) return 'Choose an image no larger than 5 MB (5,000,000 bytes).';
    const extension = file.name.split('.').pop().toLowerCase();
    if (!Object.hasOwn(imageTypes, file.type) || !imageTypes[file.type].includes(extension)) return 'Choose a JPEG (.jpg or .jpeg), PNG (.png) or WebP (.webp) image.';
    return '';
  };
  const fileContentsError = async file => {
    if (!file) return '';
    try {
      const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
      const isPng = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value);
      const isWebp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
      if ((file.type === 'image/jpeg' && isJpeg) || (file.type === 'image/png' && isPng) || (file.type === 'image/webp' && isWebp)) return '';
      return 'This file does not match its image format. Choose an original JPEG, PNG or WebP image.';
    } catch {
      return 'We could not read this image. Choose the file again or select another image.';
    }
  };
  const updateAttachmentInfo = () => {
    const file = selectedFile();
    if (attachmentInfo) attachmentInfo.textContent = file ? `${file.name} · ${(file.size / 1_000_000).toFixed(2)} MB selected` : 'No image selected.';
    if (removeAttachment) removeAttachment.hidden = !file;
  };
  const checkSelectedAttachment = async () => {
    const check = ++attachmentCheck;
    const file = selectedFile();
    updateAttachmentInfo();
    const metadataError = fileMetadataError(file);
    setError(attachment, metadataError);
    if (metadataError || !file) return;
    if (attachmentInfo) attachmentInfo.textContent = `Checking ${file.name}…`;
    const contentError = await fileContentsError(file);
    if (check !== attachmentCheck || file !== selectedFile()) return;
    setError(attachment, contentError);
    updateAttachmentInfo();
  };
  attachment?.addEventListener('change', checkSelectedAttachment);
  removeAttachment?.addEventListener('click', () => {
    if (inFlight || !attachment) return;
    attachmentCheck++;
    attachment.value = '';
    setError(attachment, '');
    updateAttachmentInfo();
    attachment.focus();
  });
  updateAttachmentInfo();

  fields.forEach(field => {
    field.addEventListener('blur', () => { if (attempted && !inFlight) validate(field); });
    field.addEventListener('input', () => {
      if (attempted && field.getAttribute('aria-invalid') === 'true') validate(field);
      if (status?.dataset.state === 'success') announce('You are preparing a new enquiry.', 'edited');
    });
    field.addEventListener('change', () => { if (attempted && !inFlight) validate(field); });
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (inFlight) return;
    attempted = true;
    const invalid = fields.filter(field => !validate(field));
    const file = selectedFile();
    const metadataError = fileMetadataError(file);
    setError(attachment, metadataError);
    if (metadataError) invalid.push(attachment);
    if (invalid.length) {
      announce(`Please review ${invalid.length === 1 ? 'the highlighted field' : `the ${invalid.length} highlighted fields`}. Nothing has been sent.`);
      invalid[0]?.focus();
      return;
    }
    const honeypot = form.elements.namedItem('botcheck');
    if (honeypot && (honeypot.type === 'checkbox' ? honeypot.checked : honeypot.value.trim())) {
      announce('We could not process this enquiry. Please refresh the page and try again.');
      status?.focus();
      return;
    }
    const accessKey = form.elements.namedItem('access_key')?.value.trim();
    if (!accessKey || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(accessKey)) {
      announce('The enquiry service is not configured correctly. Nothing has been sent. Please try again later.');
      status?.focus();
      return;
    }
    let payload;
    try {
      payload = new FormData(form);
      fields.filter(field => field.type !== 'checkbox').forEach(field => payload.set(field.name, field.value.trim()));
      if (!file) payload.delete('attachment');
    } catch {
      announce('We could not prepare your enquiry in this browser. Nothing has been sent. Please refresh and try again.');
      status?.focus();
      return;
    }

    inFlight = true;
    const controls = [...form.elements].map(control => ({ control, disabled: control.disabled }));
    const labels = submitButtons.map(button => ({ button, text: button.textContent }));
    controls.forEach(({ control }) => { control.disabled = true; });
    form.setAttribute('aria-busy', 'true');
    const setPendingLabel = text => submitButtons.forEach(button => { button.textContent = text; });
    setPendingLabel(file ? 'Checking image…' : 'Sending…');
    announce(file ? 'Checking your image before sending…' : 'Sending your enquiry. Please keep this page open.', 'pending');
    let timer;
    let timedOut = false;
    let focusAfter = status;
    try {
      const contentError = await fileContentsError(file);
      if (contentError) {
        setError(attachment, contentError);
        announce('Please choose a supported image or remove the attachment. Nothing has been sent.');
        focusAfter = attachment;
        return;
      }
      setPendingLabel('Sending…');
      announce('Sending your enquiry. Please keep this page open.', 'pending');
      const controller = new AbortController();
      timer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, REQUEST_TIMEOUT_MS);
      const response = await fetch(ENDPOINT, { method: 'POST', body: payload, signal: controller.signal, credentials: 'omit' });
      let result;
      try { result = await response.json(); } catch { result = null; }
      if (timedOut) throw new Error('Submission confirmation timed out');
      if (response.ok && result?.success === true) {
        attachmentCheck++;
        form.reset();
        attempted = false;
        [...fields, attachment].filter(Boolean).forEach(field => setError(field, ''));
        updateAttachmentInfo();
        announce('Thank you. Your enquiry has been accepted by our form service. We will respond using the contact details you provided.', 'success');
      } else if (response.status === 429) {
        announce('The form service is receiving too many requests. Your enquiry has not been confirmed. Please wait before trying again. Your details and any image are still here.');
      } else if (file && (response.status === 413 || /\b(pro|paid|plan|subscription|attachment|uploads?)\b/i.test(result?.message || result?.body?.message || ''))) {
        announce('The form service rejected the image attachment. Your enquiry has not been confirmed. Your details and image are still here; remove the image to send a text-only enquiry, or try again later.');
      } else if (result?.success === false || !response.ok) {
        announce('The form service could not accept your enquiry. Your details and any image are still here. Please try again later.');
      } else {
        announce('We could not confirm delivery because the form service returned an unexpected response. It may have received your enquiry. Please wait before retrying to avoid sending it twice.');
      }
    } catch {
      announce(timedOut
        ? 'The request timed out before we could confirm delivery. Your enquiry may have been received. Please wait before retrying to avoid sending it twice. Your details and any image are still here.'
        : 'A connection problem prevented us from confirming delivery. Your enquiry may have been received. Please check your connection and wait before retrying to avoid sending it twice. Your details and any image are still here.');
    } finally {
      if (timer) window.clearTimeout(timer);
      controls.forEach(({ control, disabled }) => { control.disabled = disabled; });
      labels.forEach(({ button, text }) => { button.textContent = text; });
      form.setAttribute('aria-busy', 'false');
      inFlight = false;
      focusAfter?.focus();
    }
  });
  submitButtons.forEach(button => { button.disabled = false; });
})();
