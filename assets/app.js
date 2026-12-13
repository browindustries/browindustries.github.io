(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* Open the hero, then reveal sections as they arrive */
  const hero = $('.app-hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero && hero.classList.add('in')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
  $$('.rise').forEach(el => io.observe(el));

  /* Don't Let Go: the button drifts and shrinks; slide off or lift and the run ends */
  const hold = $('.hold');
  if (hold) {
    const zone = $('.hold-zone'), timeEl = $('.hold-time'), bestEl = $('.hold-best');
    let t0 = 0, held = false, best = 0, raf = 0, fx = null, fy = 0, ax = 0, ay = 0;
    try { best = +localStorage.getItem('dlg-best') || 0; } catch (_) {}
    if (best) bestEl.textContent = 'Best ' + best.toFixed(2);
    const frame = () => {
      if (!held) return;
      const s = (performance.now() - t0) / 1000;
      timeEl.textContent = s.toFixed(2);
      if (!reduce) {
        const k = clamp((s - 2.5) / 14, 0, 1), sp = 1 + k * 1.4;
        const x = ax * k * Math.sin(s * 1.15 * sp) + (Math.random() - .5) * k * 5;
        const y = ay * k * Math.sin(s * 1.9 * sp + .8) + (Math.random() - .5) * k * 5;
        hold.style.setProperty('--s', Math.max(.5, 1 - s * .02));
        hold.style.setProperty('--jx', x + 'px'); hold.style.setProperty('--jy', y + 'px');
      }
      if (fx !== null) {
        const r = hold.getBoundingClientRect();
        if (Math.hypot(fx - (r.left + r.width / 2), fy - (r.top + r.height / 2)) > r.width / 2 + 14) return letGo();
      }
      raf = requestAnimationFrame(frame);
    };
    const press = e => {
      if (held) return; held = true; t0 = performance.now(); hold.classList.add('down');
      const z = zone.getBoundingClientRect(), r = hold.getBoundingClientRect();
      ax = Math.max(0, (z.width - r.width) / 2); ay = Math.max(0, (z.height - r.height) / 2);
      if (e && e.pointerId != null) { fx = e.clientX; fy = e.clientY; try { hold.setPointerCapture(e.pointerId); } catch (_) {} } else fx = null;
      frame();
    };
    function letGo() {
      if (!held) return; held = false; cancelAnimationFrame(raf);
      const s = (performance.now() - t0) / 1000; best = Math.max(best, s);
      try { localStorage.setItem('dlg-best', best); } catch (_) {}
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
  }

  /* RealtyCalc */
  const inP = $('.calc-in-price');
  if (inP) {
    const inR = $('.calc-in-rate'), inD = $('.calc-in-down'), outPay = $('.calc-pay'), note = $('.calc-note');
    const usd = n => '$' + Math.round(n).toLocaleString('en-US');
    let shown = 0, target = 0, raf = 0;
    const calc = () => {
      const price = +inP.value, rate = +inR.value, down = inD ? +inD.value : 20;
      const yrs = +(($('.calc-term input:checked') || {}).value || 30), n = yrs * 12, r = rate / 1200, loan = price * (1 - down / 100);
      target = r ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
      $('.calc-price').textContent = usd(price); $('.calc-rate').textContent = (+rate.toFixed(3)) + '%';
      if (inD) $('.calc-down').textContent = down + '% (' + usd(price * down / 100) + ')';
      if (note) note.textContent = yrs + '-year fixed, ' + usd(loan) + ' loan';
      $$('.viz-calc input[type=range]').forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min) * 100) + '%'));
      if (reduce || !shown) { shown = target; outPay.textContent = usd(shown); return; }
      cancelAnimationFrame(raf);
      (function step() { shown += (target - shown) * .22; if (Math.abs(target - shown) < 1) shown = target; outPay.textContent = usd(shown); if (shown !== target) raf = requestAnimationFrame(step); })();
    };
    $$('.viz-calc input').forEach(i => i.addEventListener('input', calc)); calc();
  }

  /* TurfTrace: area counts up as the outline closes */
  const tline = $('.turf-line');
  if (tline) {
    const sq = $('.turf-sqft'), ac = $('.turf-acres'), AREA = 18295;
    let raf = 0;
    const count = () => {
      cancelAnimationFrame(raf); const s0 = performance.now();
      (function step(t) { const p = clamp((t - s0) / 3300, 0, 1), e = p * p * (3 - 2 * p), v = AREA * e;
        sq.textContent = Math.round(v).toLocaleString('en-US') + ' sq ft'; ac.textContent = (v / 43560).toFixed(2) + ' acres';
        if (p < 1) raf = requestAnimationFrame(step); })(s0);
    };
    if (reduce) { sq.textContent = AREA.toLocaleString('en-US') + ' sq ft'; ac.textContent = '0.42 acres'; }
    else { tline.addEventListener('animationstart', count); tline.addEventListener('animationiteration', count); }
  }

  /* Spurgle: a few real puzzles, playable */
  const sp = $('.sp-live'), data = $('#sp-data');
  if (sp && data) {
    const P = JSON.parse(data.textContent);
    const clue = $('.sp-clue', sp), ans = $('.sp-answer', sp), bank = $('.sp-bank', sp), word = $('.sp-word', sp), miss = $('.sp-miss', sp), count = $('.sp-count', sp), next = $('.sp-next', sp), clear = $('.sp-clear', sp);
    let k = 0, cells = [], slots = [], solved = false;
    const status = $('.sp-status', sp);
    const say = t => { status.textContent = ''; setTimeout(() => status.textContent = t, 30); };
    function load(i) {
      const p = P[i]; k = i; solved = false;
      sp.classList.remove('solved'); ans.classList.remove('ok', 'bad'); miss.textContent = '';
      clue.textContent = p.clue; word.textContent = p.target; count.textContent = (i + 1) + ' of ' + P.length;
      next.textContent = i + 1 < P.length ? 'Next' : 'Start over'; next.classList.remove('go');
      ans.innerHTML = p.groups.map(n => '<span class="sp-group">' + '<b></b>'.repeat(n) + '</span>').join('<i></i>');
      cells = $$('b', ans); slots = cells.map(() => null);
      cells.forEach((c, j) => { c.setAttribute('role', 'button'); c.tabIndex = -1; c.addEventListener('click', () => back(j)); });
      bank.style.setProperty('--cols', Math.min(7, p.bank.length));
      bank.innerHTML = [...p.bank].map(ch => `<button type="button" aria-label="${ch}"><b>${ch}</b></button>`).join('');
      $$('button', bank).forEach((b, j) => b.addEventListener('click', () => put(j)));
      mark();
      say('Clue: ' + p.clue + ' ' + cells.length + ' letters.');
    }
    function mark() {
      const n = slots.indexOf(null);
      cells.forEach((c, j) => { c.classList.toggle('on', slots[j] !== null); c.classList.toggle('next', j === n && !solved); c.textContent = slots[j] === null ? '' : P[k].bank[slots[j]]; c.tabIndex = slots[j] === null || solved ? -1 : 0; c.setAttribute('aria-label', slots[j] === null ? 'Empty' : 'Remove ' + P[k].bank[slots[j]]); });
      $$('button', bank).forEach((b, j) => { const used = slots.includes(j); b.classList.toggle('used', used); b.disabled = used || solved; });
    }
    function put(j) {
      if (solved) return; const n = slots.indexOf(null); if (n < 0) return;
      slots[n] = j; ans.classList.remove('bad'); miss.textContent = ''; mark();
      if (!slots.includes(null)) check();
    }
    function back(j) { if (solved || slots[j] === null) return; slots[j] = null; ans.classList.remove('bad'); miss.textContent = ''; mark(); }
    function check() {
      const p = P[k], letters = slots.map(j => p.bank[j]).join('');
      let at = 0; const got = p.groups.map(n => { const g = letters.slice(at, at + n); at += n; return g; });
      if (p.accepted.some(a => a.join('|') === got.join('|'))) {
        solved = true; sp.classList.add('solved'); ans.classList.add('ok'); next.classList.add('go'); mark();
        say('Spurgled! ' + got.join(' ') + ' is ' + p.target + '.');
      } else {
        ans.classList.remove('bad'); void ans.offsetWidth; ans.classList.add('bad');
        miss.textContent = 'Not quite. Sound it out.'; say('Not quite. Sound it out.');
      }
    }
    clear.addEventListener('click', () => { if (!solved) { slots = slots.map(() => null); miss.textContent = ''; ans.classList.remove('bad'); mark(); } });
    next.addEventListener('click', () => load((k + 1) % P.length));
    load(0);
  }
})();
