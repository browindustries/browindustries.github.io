(() => {
  const header = document.querySelector('.site-header');
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (!header || !btn || !nav) return;

  const setOpen = open => {
    header.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  btn.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!header.classList.contains('nav-open'));
  });

  nav.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('click', e => {
    if (header.classList.contains('nav-open') && !header.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) {
      setOpen(false);
      btn.focus();
    }
  });

  matchMedia('(min-width: 781px)').addEventListener('change', e => {
    if (e.matches) setOpen(false);
  });
})();
