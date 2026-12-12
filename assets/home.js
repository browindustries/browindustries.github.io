(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hero = $('.hero'), mega = $('.mega');

  /* Headline: split into fixed lines, fit to width, expand on load */
  const text = mega.textContent.trim();
  mega.setAttribute('aria-label', text);
  let megaLines = [];
  function buildMega() {
    const lines = innerWidth < 760
      ? ['Ideas', 'into', 'industry.']
      : ['Ideas into', 'industry.'];
    mega.innerHTML = lines.map((l, n) => `<span class="line" aria-hidden="true"><span class="line-in" style="--n:${n}">${l}</span></span>`).join('');
    megaLines = $$('.line-in', mega);
    fitMega();
  }
  function fitMega() {
    const avail = mega.parentElement.clientWidth - 48;
    mega.style.fontSize = '100px';
    megaLines.forEach(l => { l.style.transition = 'none'; l.style.fontStretch = '122%'; });
    const widest = Math.max(...megaLines.map(l => l.getBoundingClientRect().width));
    const cap = Math.min(230, innerHeight * (megaLines.length > 2 ? .15 : .24));
    mega.style.fontSize = Math.min(cap, avail * 100 / widest * .985) + 'px';
    megaLines.forEach(l => { l.style.transition = ''; l.style.fontStretch = ''; });
  }
  let megaLive = false;
  const fontsReady = document.fonts ? document.fonts.load('800 100px Archivo').then(() => document.fonts.ready) : Promise.resolve();
  fontsReady.catch(() => {}).then(() => {
    buildMega();
    mega.classList.add('split');
    mega.getBoundingClientRect();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      mega.classList.add('go'); hero.classList.add('ready');
      setTimeout(() => { mega.classList.add('live'); megaLive = true; onScroll(); }, reduce ? 0 : 2100);
    }));
    fitWordmark();
  });

  /* Dot field */
  const cv = $('.field'), ctx = cv.getContext('2d');
  let W = 0, H = 0, gap = 26, dpr = 1, px = -999, py = -999, tx = 0, ty = 0, lastTouch = 0, fieldOn = true;
  function sizeField() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight; gap = W < 700 ? 21 : 27;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawField(t) {
    t *= .001;
    if (performance.now() - lastTouch > 2600) { tx = W * (.5 + .36 * Math.sin(t * .42)); ty = H * (.42 + .27 * Math.sin(t * .63 + 1.1)); }
    if (px < -900) { px = tx; py = ty; }
    px += (tx - px) * .07; py += (ty - py) * .07;
    ctx.clearRect(0, 0, W, H);
    const R = W < 700 ? 150 : 230, R2 = R * R;
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) {
      const w = (Math.sin(x * .011 + t * .9) * Math.cos(y * .014 - t * .6) + Math.sin((x + y) * .007 + t * 1.2)) * .25 + .5;
      const dx = x - px, dy = y - py, f = Math.exp(-(dx * dx + dy * dy) / R2);
      const r = .7 + 1.7 * w + 5.5 * f;
      ctx.globalAlpha = clamp(.1 + .34 * w + .75 * f, 0, 1);
      ctx.fillStyle = f > .08 ? `rgb(${Math.round(160 - 72 * f)},${Math.round(172 - 48 * f)},${Math.round(192 + 63 * f)})` : '#A0ACC0';
      ctx.beginPath(); ctx.arc(x - dx * f * .09, y - dy * f * .09, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) { if (fieldOn && !document.hidden) drawField(t); requestAnimationFrame(loop); }
  sizeField();
  if (reduce) drawField(0); else requestAnimationFrame(loop);
  const point = e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; lastTouch = performance.now(); };
  hero.addEventListener('pointermove', point, { passive: true });
  hero.addEventListener('pointerdown', point, { passive: true });
  new IntersectionObserver(e => fieldOn = e[0].isIntersecting).observe(hero);

  /* Reveal on enter */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (!e.target.classList.contains('card')) io.unobserve(e.target); } }), { threshold: .3 });
  const cards = $$('.card'); cards.forEach(c => io.observe(c));
  $$('.rise').forEach((el, n) => { el.style.setProperty('--n', n); io.observe(el); });

  /* Scroll: headline squeeze, stack depth, ticker, wordmark */
  const steps = $('.steps'), stepEls = $$('.steps li');
  if (reduce) stepEls.forEach(li => li.classList.add('on'));
  const track = $('.ticker-track'), word = $('.wordmark span'), wordBox = $('.wordmark');
  let ticking = false, lastY = scrollY, tickX = 0;
  function onScroll() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    document.body.classList.toggle('scrolled', y > 8);
    if (megaLive && !reduce && y < vh * 1.1) {
      const p = clamp(y / (vh * .75), 0, 1);
      megaLines.forEach((l, i) => { l.style.fontStretch = (122 - 60 * p) + '%'; l.style.transform = `translateX(${p * i * 14}px)`; l.style.opacity = 1 - p * .55; });
    }
    if (!reduce) {
      const top = parseFloat(getComputedStyle(cards[0]).top) || 76;
      cards.forEach((c, i) => {
        const n = cards[i + 1], inner = c.firstElementChild;
        if (!n || getComputedStyle(c).position !== 'sticky') { inner.style.transform = inner.style.filter = ''; return; }
        const p = clamp(1 - (n.getBoundingClientRect().top - top) / (vh - top), 0, 1);
        inner.style.transform = p ? `scale(${1 - .06 * p}) translateY(${-10 * p}px)` : '';
        inner.style.filter = p ? `brightness(${1 - .42 * p})` : '';
      });
      tickX += (y - lastY) * .45; lastY = y;
      track.style.marginLeft = (-(((tickX % 600) + 600) % 600)) + 'px';
      if (steps) { const sr = steps.getBoundingClientRect(); if (sr.top < vh && sr.bottom > 0) { const p = clamp((vh * .78 - sr.top) / (innerWidth >= 860 ? vh * .5 : sr.height), 0, 1); steps.style.setProperty('--p', p); stepEls.forEach((li, i) => li.classList.toggle('on', p >= i / (stepEls.length - 1) - .02)); } }
      const r = wordBox.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) word.style.fontStretch = (62 + 63 * clamp((vh - r.top) / (r.height + vh * .25), 0, 1)) + '%';
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  function fitWordmark() {
    word.style.fontSize = '100px'; const keep = word.style.fontStretch; word.style.fontStretch = '125%';
    const w = word.getBoundingClientRect().width;
    word.style.fontSize = ((wordBox.clientWidth - 32) * 100 / w * .99) + 'px'; word.style.fontStretch = keep;
  }
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { sizeField(); if (megaLines.length) { const live = megaLive; buildMega(); } fitWordmark(); onScroll(); if (reduce) drawField(0); }, 120); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !reduce) { const r = wordBox.getBoundingClientRect(); if (r.top < innerHeight) word.style.fontStretch = (62 + 63 * e.clientX / innerWidth) + '%'; } }, { passive: true });

  /* Don't Let Go: the button drifts and shrinks; slide off or lift and the run ends */
  const hold = $('.hold'), zone = $('.hold-zone'), timeEl = $('.hold-time'), bestEl = $('.hold-best');
  let t0 = 0, held = false, best = 0, raf = 0, fx = null, fy = 0, ax = 0, ay = 0;
  function frame() {
    if (!held) return;
    const s = (performance.now() - t0) / 1000;
    timeEl.textContent = s.toFixed(2);
    if (!reduce) {
      const k = clamp((s - 2.5) / 14, 0, 1), sp = 1 + k * 1.4;
      const x = ax * k * Math.sin(s * 1.15 * sp) + (Math.random() - .5) * k * 5;
      const y = ay * k * Math.sin(s * 1.9 * sp + .8) + (Math.random() - .5) * k * 5;
      hold.style.setProperty('--s', Math.max(.55, 1 - s * .02));
      hold.style.setProperty('--jx', x + 'px'); hold.style.setProperty('--jy', y + 'px');
    }
    if (fx !== null) {
      const r = hold.getBoundingClientRect();
      if (Math.hypot(fx - (r.left + r.width / 2), fy - (r.top + r.height / 2)) > r.width / 2 + 14) return letGo();
    }
    raf = requestAnimationFrame(frame);
  }
  function press(e) {
    if (held) return; held = true; t0 = performance.now(); hold.classList.add('down');
    const z = zone.getBoundingClientRect(), r = hold.getBoundingClientRect();
    ax = Math.max(0, (z.width - r.width) / 2); ay = Math.max(0, (z.height - r.height) / 2);
    if (e && e.pointerId != null) { fx = e.clientX; fy = e.clientY; try { hold.setPointerCapture(e.pointerId); } catch (_) {} } else fx = null;
    frame();
  }
  function letGo() {
    if (!held) return; held = false; cancelAnimationFrame(raf);
    const s = (performance.now() - t0) / 1000; best = Math.max(best, s);
    timeEl.textContent = s.toFixed(2); bestEl.textContent = 'Best ' + best.toFixed(2);
    hold.classList.remove('down'); ['--s', '--jx', '--jy'].forEach(p => hold.style.removeProperty(p));
  }
  hold.addEventListener('pointerdown', e => { e.preventDefault(); press(e); });
  hold.addEventListener('pointermove', e => { if (held) { fx = e.clientX; fy = e.clientY; } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => hold.addEventListener(n, letGo));
  hold.addEventListener('contextmenu', e => e.preventDefault());
  hold.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
  hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') letGo(); });
  hold.addEventListener('blur', letGo);

  /* RealtyCalc */
  const inP = $('.calc-in-price'), inR = $('.calc-in-rate'), outPay = $('.calc-pay'), outP = $('.calc-price'), outR = $('.calc-rate');
  const usd = n => '$' + Math.round(n).toLocaleString('en-US');
  let shown = 0, target = 0, calcRaf = 0;
  function calc() {
    const price = +inP.value, rate = +inR.value, r = rate / 1200, loan = price * .8;
    target = loan * r / (1 - Math.pow(1 + r, -360));
    outP.textContent = usd(price); outR.textContent = (+rate.toFixed(3)) + '%';
    [inP, inR].forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'));
    if (reduce || !shown) { shown = target; outPay.textContent = usd(shown); return; }
    cancelAnimationFrame(calcRaf);
    (function step() { shown += (target - shown) * .22; if (Math.abs(target - shown) < 1) shown = target; outPay.textContent = usd(shown); if (shown !== target) calcRaf = requestAnimationFrame(step); })();
  }
  inP.addEventListener('input', calc); inR.addEventListener('input', calc); calc();

  /* TurfTrace: area counts up as the outline closes */
  const tline = $('.turf-line'), sq = $('.turf-sqft'), ac = $('.turf-acres'), AREA = 18295;
  let turfRaf = 0;
  function countArea() {
    cancelAnimationFrame(turfRaf); const s0 = performance.now();
    (function step(t) { const p = clamp((t - s0) / 3300, 0, 1), e = p * p * (3 - 2 * p), v = AREA * e;
      sq.textContent = Math.round(v).toLocaleString('en-US') + ' sq ft'; ac.textContent = (v / 43560).toFixed(2) + ' acres';
      if (p < 1) turfRaf = requestAnimationFrame(step); })(s0);
  }
  if (reduce) { sq.textContent = AREA.toLocaleString('en-US') + ' sq ft'; ac.textContent = '0.42 acres'; }
  else { tline.addEventListener('animationstart', countArea); tline.addEventListener('animationiteration', countArea); }

  onScroll();
})();
