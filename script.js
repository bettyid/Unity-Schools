// Unity Schools Sango Ota — site interactions
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('#site-nav');

navToggle?.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

siteNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    siteNav.classList.remove('open');
    navToggle?.setAttribute('aria-expanded', 'false');
  });
});

// Header turns solid after scrolling past the hero top
const header = document.querySelector('.site-header');
const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal sections as they scroll into view
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  }),
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Admission enquiry -> WhatsApp message to the school office
const form = document.querySelector('#enquiry-form');
const note = document.querySelector('#form-note');

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const parent = String(data.get('parent') || '').trim();
  const phone = String(data.get('phone') || '').trim();

  if (!parent || !phone) {
    note.textContent = 'Please add your name and phone number so the school can reach you.';
    return;
  }

  const lines = [
    'Hello Unity Schools Sango Ota, I would like to make an admission enquiry.',
    `Parent/Guardian: ${parent}`,
    `Phone: ${phone}`,
  ];
  const age = String(data.get('age') || '').trim();
  const level = String(data.get('level') || '').trim();
  const message = String(data.get('message') || '').trim();
  if (age) lines.push(`Child's age: ${age}`);
  if (level) lines.push(`Class applying for: ${level}`);
  if (message) lines.push(`Message: ${message}`);

  note.textContent = 'Opening WhatsApp with your enquiry…';
  window.open(`https://wa.me/2348036561110?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
});

document.querySelector('#year').textContent = new Date().getFullYear();

// Hero slider (arrows + progress bars)
const slides = [...document.querySelectorAll('.hero-slide')];
const bars = [...document.querySelectorAll('.hero-bar')];
let current = 0, timer;
function showSlide(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('active', k === current));
  bars.forEach((b, k) => b.classList.toggle('active', k === current));
}
function autoSlide() {
  clearInterval(timer);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(() => showSlide(current + 1), 6500);
  }
}
document.querySelector('#hero-next')?.addEventListener('click', () => { showSlide(current + 1); autoSlide(); });
document.querySelector('#hero-prev')?.addEventListener('click', () => { showSlide(current - 1); autoSlide(); });
bars.forEach((b, k) => b.addEventListener('click', () => { showSlide(k); autoSlide(); }));
autoSlide();
