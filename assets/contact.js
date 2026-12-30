// Opens the visitor's mail app. The address is put together on click so it is never printed on the page.
document.querySelectorAll('[data-mail]').forEach(el => el.addEventListener('click', e => {
  e.preventDefault();
  const to = ['info', ['onvergehq', 'com'].join('.')].join(String.fromCharCode(64));
  location.href = 'mail' + 'to:' + to + '?subject=' + encodeURIComponent(el.dataset.mail);
}));
