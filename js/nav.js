// Top menu: Home dropdown, solid background on scroll, active-section highlight.
(() => {
  // ---------- Menu ----------
  const nav = document.getElementById('nav');
  const menu = document.getElementById('menu');
  const hero = document.getElementById('hero');
  document.getElementById('year').textContent = new Date().getFullYear();

  // Home dropdown. Mouse users get it on hover (CSS). On touch screens on the home page,
  // the first tap on Home opens it and a second tap goes to Home; from other pages
  // (where Home links back to the home page) a tap goes straight home.
  const top = menu.querySelector('.menu-top');
  const sub = top.parentElement;
  const canHover = matchMedia('(hover: hover)');
  function setSub(open) {
    sub.classList.toggle('open', open);
    top.setAttribute('aria-expanded', String(open));
  }
  sub.addEventListener('mouseenter', () => { if (canHover.matches) setSub(true); });
  sub.addEventListener('mouseleave', () => { if (canHover.matches) setSub(false); });
  top.addEventListener('click', e => {
    const onHomePage = top.getAttribute('href').startsWith('#');
    if (onHomePage && !canHover.matches && !sub.classList.contains('open')) { e.preventDefault(); setSub(true); }
  });
  addEventListener('click', e => { if (!sub.contains(e.target) || e.target.closest('.submenu a')) setSub(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setSub(false); });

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
