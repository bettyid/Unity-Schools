// Enroll form -> WhatsApp DM to proprietor (0803 656 1110), prefilled, parent presses send
const SCHOOL_WHATSAPP = '2348036561110';
const MAX_CHILDREN = 6;
const form = document.getElementById('enrollForm');
const list = document.getElementById('childrenList');
const template = document.getElementById('childTemplate');
const countInput = document.getElementById('childCount');
const minus = document.getElementById('countMinus');
const plus = document.getElementById('countPlus');
const review = document.getElementById('reviewText');
const formError = document.getElementById('formError');

function childCards() { return [...list.querySelectorAll('.child-card')]; }

function buildChild(index) {
  const node = template.content.firstElementChild.cloneNode(true);
  const n = index + 1;
  node.querySelector('.child-badge').textContent = n;
  node.querySelector('.child-title').textContent = 'Child ' + n;
  node.querySelectorAll('[data-field]').forEach(el => {
    const field = el.dataset.field;
    const id = `child${n}-${field}`;
    el.id = id;
    el.name = id;
    const label = el.closest('.field').querySelector('label');
    label.htmlFor = id;
    const err = el.closest('.field').querySelector('.field-error');
    if (err) { err.id = `err-${id}`; el.setAttribute('aria-describedby', err.id); }
  });
  return node;
}

function readChildren() {
  return childCards().map(card => ({
    name: card.querySelector('[data-field="name"]').value.trim(),
    age: card.querySelector('[data-field="age"]').value.trim(),
    klass: card.querySelector('[data-field="class"]').value,
    previous: card.querySelector('[data-field="previous"]').value.trim()
  }));
}

function restoreChildren(saved) {
  childCards().forEach((card, i) => {
    const s = saved[i]; if (!s) return;
    card.querySelector('[data-field="name"]').value = s.name;
    card.querySelector('[data-field="age"]').value = s.age;
    card.querySelector('[data-field="class"]').value = s.klass;
    card.querySelector('[data-field="previous"]').value = s.previous;
  });
}

function setCount(raw) {
  let count = parseInt(raw, 10);
  if (Number.isNaN(count)) count = 1;
  count = Math.min(MAX_CHILDREN, Math.max(1, count));
  const saved = readChildren();
  list.innerHTML = '';
  for (let i = 0; i < count; i++) list.appendChild(buildChild(i));
  restoreChildren(saved);
  countInput.value = count;
  minus.disabled = count <= 1;
  plus.disabled = count >= MAX_CHILDREN;
  updateReview();
}

function composeMessage() {
  const parent = document.getElementById('parentName').value.trim();
  const phone = document.getElementById('parentPhone').value.trim();
  const address = document.getElementById('homeAddress').value.trim();
  const message = document.getElementById('message').value.trim();
  const children = readChildren();
  const lines = [
    'Hello Unity Schools, I want to enroll my ' + (children.length > 1 ? 'children' : 'child') + '.',
    '',
    '*Parent / guardian:* ' + (parent || '—'),
    '*Phone:* ' + (phone || '—'),
    '*Number of children:* ' + children.length
  ];
  children.forEach((c, i) => {
    lines.push('', `*Child ${i + 1}*`);
    lines.push('Name: ' + (c.name || '—'));
    lines.push('Age: ' + (c.age || '—'));
    lines.push('Class applying for: ' + (c.klass || '—'));
    if (c.previous) lines.push('Previous school: ' + c.previous);
  });
  lines.push('', '*Home address:* ' + (address || '—'));
  if (message) lines.push('', '*Message:* ' + message);
  lines.push('', 'Thank you.');
  return lines.join('\n');
}

function updateReview() { review.textContent = composeMessage(); }

function setError(input, show) {
  input.setAttribute('aria-invalid', show ? 'true' : 'false');
  const errId = input.getAttribute('aria-describedby');
  const err = errId && document.getElementById(errId);
  if (err && err.classList.contains('field-error')) err.hidden = !show;
  return !show;
}

function validate() {
  let firstBad = null;
  const check = (input, ok) => { if (!setError(input, !ok) && !firstBad) firstBad = input; };
  check(document.getElementById('parentName'), document.getElementById('parentName').value.trim().length > 1);
  const phone = document.getElementById('parentPhone');
  check(phone, phone.value.replace(/\D/g, '').length >= 10);
  childCards().forEach(card => {
    const name = card.querySelector('[data-field="name"]');
    const age = card.querySelector('[data-field="age"]');
    const klass = card.querySelector('[data-field="class"]');
    check(name, name.value.trim().length > 1);
    const a = parseInt(age.value, 10);
    check(age, a >= 1 && a <= 20);
    check(klass, klass.value !== '');
  });
  check(document.getElementById('homeAddress'), document.getElementById('homeAddress').value.trim().length > 5);
  return firstBad;
}

minus.addEventListener('click', () => setCount(parseInt(countInput.value, 10) - 1));
plus.addEventListener('click', () => setCount(parseInt(countInput.value, 10) + 1));
countInput.addEventListener('change', () => setCount(countInput.value));
form.addEventListener('input', e => {
  if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target, false);
  formError.hidden = true;
  updateReview();
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = validate();
  if (bad) {
    formError.textContent = 'Almost there — please complete the highlighted fields, then tap Send to WhatsApp again.';
    formError.hidden = false;
    bad.focus({ preventScroll: true });
    if (bad.scrollIntoView) bad.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    return;
  }
  const url = `https://wa.me/${SCHOOL_WHATSAPP}?text=${encodeURIComponent(composeMessage())}`;
  window.open(url, '_blank', 'noopener');
});

// Preselect class when arriving from a stage link, e.g. enroll.html?class=Primary%203
setCount(1);
const preset = new URLSearchParams(location.search).get('class');
if (preset) {
  const select = list.querySelector('[data-field="class"]');
  if ([...select.options].some(o => o.value === preset)) { select.value = preset; updateReview(); }
}
