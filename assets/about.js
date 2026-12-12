(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('.rise').forEach((el, n) => { el.style.setProperty('--n', n % 3); io.observe(el); });
  const steps = $('.steps'), stepEls = $$('.steps li'), word = $('.wordmark span'), wordBox = $('.wordmark');
  if (reduce) stepEls.forEach(li => li.classList.add('on'));
  function fitWordmark() {
    word.style.fontSize = '100px'; const keep = word.style.fontStretch; word.style.fontStretch = '125%';
    const w = word.getBoundingClientRect().width;
    word.style.fontSize = ((wordBox.clientWidth - 32) * 100 / w * .99) + 'px'; word.style.fontStretch = keep;
  }
  let ticking = false;
  function onScroll() {
    ticking = false; const vh = innerHeight;
    document.body.classList.toggle('scrolled', scrollY > 8);
    if (reduce) return;
    const sr = steps.getBoundingClientRect();
    if (sr.top < vh && sr.bottom > 0) {
      const p = clamp((vh * .8 - sr.top) / (innerWidth >= 860 ? vh * .45 : sr.height), 0, 1);
      steps.style.setProperty('--p', p);
      stepEls.forEach((li, i) => li.classList.toggle('on', p >= i / (stepEls.length - 1) - .02));
    }
    const r = wordBox.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) word.style.fontStretch = (62 + 63 * clamp((vh - r.top) / (r.height + vh * .25), 0, 1)) + '%';
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', () => { fitWordmark(); onScroll(); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { fitWordmark(); onScroll(); });
})();
