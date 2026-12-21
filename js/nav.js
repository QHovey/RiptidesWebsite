// Top menu: mobile toggle, solid background on scroll, active-section highlight.
(() => {
  // ---------- Menu ----------
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const hero = document.getElementById('hero');
  document.getElementById('year').textContent = new Date().getFullYear();

  function setOpen(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // Pages without the ocean hero (e.g. chants.html) keep the solid menu and set the active link in their HTML.
  if (!hero) return;

  // Solid menu background once we scroll past the top of the hero.
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the menu item for the section in view.
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section.page').forEach(s => spy.observe(s));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && e.intersectionRatio > 0.5) links.forEach(a => a.classList.remove('active'));
  }, { threshold: [0.5] }).observe(hero);
})();
