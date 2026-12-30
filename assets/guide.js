(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Scroll reveal
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.rise').forEach((el, i) => {
    el.style.setProperty('--n', i % 4);
    io.observe(el);
  });

  // Active page highlight in jump nav + floating download button visibility
  const sheets = $$('.sheet');
  const navLinks = $$('.page-nav a');
  const navMap = new Map(navLinks.map(a => [a.getAttribute('href'), a]));
  const floatDl = $('.float-dl');
  const hero = $('.guide-hero');
  const cta = $('.guide-cta');

  const pageIo = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const link = navMap.get('#' + e.target.id);
      if (!link) return;
      navLinks.forEach(a => a.classList.remove('active'));
      link.classList.add('active');
      link.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
  sheets.forEach(s => pageIo.observe(s));

  if (floatDl && hero && cta) {
    let heroVisible = true;
    let ctaVisible = false;
    const syncFloat = () => floatDl.classList.toggle('show', !heroVisible && !ctaVisible);
    new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; syncFloat(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(es => { ctaVisible = es[0].isIntersecting; syncFloat(); }, { threshold: 0.1 }).observe(cta);
  }

  // Native OS Share Sheet (navigator.share) with clipboard fallback
  const shareUrl = $('link[rel="canonical"]')?.href || location.href.split('#')[0];
  const shareTitle = $('meta[property="og:title"]')?.content || document.title;
  const shareText = $('meta[property="og:description"]')?.content || 'Free 8-page AI prompt guide from BROW Industries.';
  $$('[data-share-page], [data-copy-link]').forEach(btn => {
    const label = btn.querySelector('span');
    const orig = label ? label.textContent : btn.textContent;
    let timer;
    const flash = msg => {
      if (label) label.textContent = msg;
      else btn.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (label) label.textContent = orig;
        else btn.textContent = orig;
      }, 2000);
    };
    btn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        flash('Link copied');
      } catch {
        prompt('Copy this link:', shareUrl);
      }
    });
  });

  // Lightbox viewer
  const lb = $('#lightbox');
  if (!lb) return;
  const lbImg = $('.lb-img', lb);
  const lbCount = $('.lb-count', lb);
  const lbTitle = $('.lb-title', lb);
  const lbStage = $('.lb-stage', lb);
  const prevBtn = $('[data-lb-prev]', lb);
  const nextBtn = $('[data-lb-next]', lb);
  const closeBtn = $('[data-lb-close]', lb);

  const pages = sheets.map((sheet, idx) => {
    const img = $('img', sheet);
    const title = $('.sheet-title', sheet)?.textContent || `Page ${idx + 1}`;
    return {
      index: idx,
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || title,
      title
    };
  });

  let current = 0;
  let lastTrigger = null;

  function render(idx) {
    current = Math.max(0, Math.min(pages.length - 1, idx));
    const p = pages[current];
    lbImg.src = p.src;
    lbImg.alt = p.alt;
    lbCount.textContent = `${String(current + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`;
    lbTitle.textContent = p.title;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === pages.length - 1;
    lbStage.classList.remove('zoomed');
    lbStage.scrollTop = 0;
  }

  function open(idx, trigger) {
    lastTrigger = trigger || document.activeElement;
    render(idx);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  sheets.forEach((sheet, idx) => {
    $$('[data-open-page]', sheet).forEach(el => {
      el.addEventListener('click', () => open(idx, el));
    });
  });

  prevBtn.addEventListener('click', () => render(current - 1));
  nextBtn.addEventListener('click', () => render(current + 1));
  closeBtn.addEventListener('click', close);
  lbImg.addEventListener('click', () => lbStage.classList.toggle('zoomed'));
  lbStage.addEventListener('click', e => { if (e.target === lbStage) close(); });

  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') render(current - 1);
    else if (e.key === 'ArrowRight') render(current + 1);
  });

  // Desktop 1-up / 2-up spread view toggle
  const sheetsEl = $('.sheets');
  const viewBtns = $$('[data-view]');
  if (sheetsEl && viewBtns.length) {
    const applyView = mode => {
      const spread = mode === 'spread';
      sheetsEl.classList.toggle('is-spread', spread);
      viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === mode)));
      try { sessionStorage.setItem('guide-view', mode); } catch {}
    };
    let saved = 'single';
    try { saved = sessionStorage.getItem('guide-view') || 'single'; } catch {}
    if (saved === 'spread') applyView('spread');
    viewBtns.forEach(b => b.addEventListener('click', () => applyView(b.dataset.view)));
  }
})();
