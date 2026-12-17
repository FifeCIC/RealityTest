document.querySelectorAll('[data-card-carousel]').forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll('[data-card-slide]'));
  const previous = carousel.querySelector('[data-slide-previous]');
  const next = carousel.querySelector('[data-slide-next]');
  const status = carousel.querySelector('[data-slide-status]');
  const dots = Array.from(carousel.querySelectorAll('[data-slide-to]'));

  if (slides.length !== 3 || !previous || !next || !status || dots.length !== slides.length) {
    throw new Error('Card carousel markup must contain exactly three slides and matching controls.');
  }

  let current = 0;
  let pointerStartX = null;
  const labels = slides.map((slide) => slide.querySelector('.eyebrow')?.textContent.split('·').pop().trim() || '');

  function showSlide(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== current;
      dots[slideIndex].setAttribute('aria-current', slideIndex === current ? 'true' : 'false');
    });
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    status.textContent = `Slide ${current + 1} of ${slides.length}: ${labels[current]}`;
  }

  previous.addEventListener('click', () => showSlide(current - 1));
  next.addEventListener('click', () => showSlide(current + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
  carousel.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button, a') || (event.button !== 0 && event.pointerType === 'mouse')) return;
    pointerStartX = event.clientX;
    carousel.setPointerCapture(event.pointerId);
  });
  carousel.addEventListener('pointerup', (event) => {
    if (pointerStartX === null) return;
    const distance = event.clientX - pointerStartX;
    pointerStartX = null;
    if (distance < -50) showSlide(current + 1);
    else if (distance > 50) showSlide(current - 1);
  });
  carousel.addEventListener('pointercancel', () => {
    pointerStartX = null;
  });
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' && current < slides.length - 1) {
      event.preventDefault();
      showSlide(current + 1);
    } else if (event.key === 'ArrowLeft' && current > 0) {
      event.preventDefault();
      showSlide(current - 1);
    }
  });
});
