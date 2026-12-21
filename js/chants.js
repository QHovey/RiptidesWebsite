// Chants page: click or tap a chant (or press Enter on it) to show it full screen.
(() => {
  const dialog = document.getElementById('chant-dialog');
  const title = dialog.querySelector('h3');
  const lyrics = dialog.querySelector('p');

  function open(card) {
    title.textContent = card.querySelector('h3').textContent;
    lyrics.innerHTML = card.querySelector('p').innerHTML;
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const card of document.querySelectorAll('.chants .chant')) {
    card.addEventListener('click', () => open(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
    });
  }

  // Close with the × button, Escape (built in), or a click on the darkened background.
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    const r = dialog.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (e.target === dialog && outside) dialog.close();
  });
})();
