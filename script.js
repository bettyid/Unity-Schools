const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Admission session auto-updates every September (no manual edit next year):
// Sep-Dec -> currentYear/(currentYear+1); Jan-Aug -> (currentYear-1)/currentYear.
(function () {
  var els = document.querySelectorAll('.admissionSession');
  if (!els.length) return;
  var now = new Date();
  var startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  els.forEach(function(el){ el.textContent = 'Admissions open for ' + startYear + '/' + (startYear + 1); });
})();

// Transparent menu over hero, solid on scroll
const navEl = document.getElementById('nav');
const setNav = () => navEl.classList.toggle('scrolled', window.scrollY > 40);
addEventListener('scroll', setNav, { passive: true }); setNav();

// Hero video: play once, then reveal the final-frame background image
// behind it (CSS .hero-media background = assets/hero-final.jpg).
// Android Chrome may reclaim the decoded frame of an ended/offscreen
// video, so the held frame must not depend on the <video> surface.
const heroVideo = document.getElementById('heroVideo');
if (heroVideo) {
  const heroMedia = heroVideo.closest('.hero-media');
  const showFinalFrame = () => { if (heroMedia) heroMedia.classList.add('video-ended'); };
  if (reduced) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); showFinalFrame(); }
  heroVideo.addEventListener('ended', () => { heroVideo.pause(); showFinalFrame(); });
  heroVideo.addEventListener('error', showFinalFrame, true);
  // If the browser dropped the frame while offscreen, re-assert the
  // final frame on return; if it never finished, resume playback.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || reduced) return;
      if (heroVideo.ended) { showFinalFrame(); }
      else if (heroVideo.paused && heroVideo.readyState >= 2) {
        heroVideo.play().catch(showFinalFrame);
      }
    }, { threshold: 0.1 }).observe(heroVideo);
  }
}

// Mobile menu
const btn = document.getElementById('menuBtn');
const panel = document.getElementById('mobileNav');
btn.addEventListener('click', () => {
  const open = panel.hidden;
  panel.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
});
panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
}));

// Enquiry -> WhatsApp
var enquiryFormEl=document.getElementById('enquiryForm'); if(enquiryFormEl) enquiryFormEl.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `Hello Unity Schools, I am ${f.get('parent')}. I want to enroll my child in ${f.get('level')}.${f.get('message') ? ' ' + f.get('message') : ''}`;
  window.open('https://wa.me/2348036561110?text=' + encodeURIComponent(text), '_blank', 'noopener');
});

// Cinematic scroll: Lenis + GSAP hero push-in / motto settle (one main effect)
if (!reduced && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
      });
    });
  }
  // Giant typography scrub (coffee-concept lesson: words move with scroll)
  gsap.fromTo('.giant-track',{xPercent:2},{xPercent:-46,ease:'none',
    scrollTrigger:{trigger:'.giant-band',start:'top bottom',end:'bottom top',scrub:0.7}});
  // Parallax on photography (transform only)
  document.querySelectorAll('.photo-tall img,.gallery-grid img').forEach(img=>{
    gsap.fromTo(img,{y:-18,scale:1.08},{y:18,scale:1.08,ease:'none',
      scrollTrigger:{trigger:img,start:'top bottom',end:'bottom top',scrub:0.8}});
  });
  // Staggered reveals: stages, steps, gallery, facts
  [['.welcome-copy > *',0.09],['.why-grid article',0.09],['.values-grid article',0.09],['.care-note',0.09],['.stages li',0.09],['.steps li',0.12],['.checklist li',0.08],['.gallery-grid figure',0.1],['details',0.07]].forEach(([sel,stag])=>{
    gsap.from(sel,{y:36,opacity:0,duration:0.85,stagger:stag,ease:'power3.out',
      scrollTrigger:{trigger:sel,start:'top 88%'}});
  });
  gsap.from('.enquiry',{y:44,opacity:0,rotate:-0.6,duration:1,ease:'power3.out',
    scrollTrigger:{trigger:'.enquiry',start:'top 86%'}});
  // Final motto bookend scale-in
  gsap.from('.final h2',{scale:0.92,opacity:0,duration:1.1,ease:'power3.out',
    scrollTrigger:{trigger:'.final',start:'top 72%'}});
}

// Mobile bottom bar appears after hero scrolls away
(function(){
  var bar=document.getElementById('mobileBottomBar'); var hero=document.querySelector('.hero');
  if(!bar||!hero||!('IntersectionObserver' in window)) return;
  new IntersectionObserver(function(entries){
    bar.classList.toggle('show', !entries[0].isIntersecting);
  },{threshold:0.05}).observe(hero);
})();
