// Gallery carousel: the arrow buttons scroll the photo row; swiping and scrolling work on their own.
(() => {
  const track = document.getElementById('carousel-track');
  const prev = track.parentElement.querySelector('.prev');
  const next = track.parentElement.querySelector('.next');

  const step = dir => track.scrollBy({ left: dir * track.clientWidth * 0.8 });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  // Hide an arrow when there's nothing more in that direction.
  function update() {
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
