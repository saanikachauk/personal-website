const carouselMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

for (const carousel of document.querySelectorAll("[data-project-carousel]")) {
  const frame = carousel.querySelector(".project-carousel-frame");
  const slides = [...frame.children];
  if (slides.length < 2) continue;

  const controls = carousel.querySelector(".project-carousel-controls");
  const count = carousel.querySelector("[data-slide-count]");
  const playback = carousel.querySelector("[data-playback]");
  const storageKey = carousel.dataset.projectCarousel
    ? `${location.pathname}:${carousel.dataset.projectCarousel}`
    : null;
  let selected = 0;
  if (storageKey) {
    try {
      const saved = Number(sessionStorage.getItem(storageKey));
      if (Number.isInteger(saved) && saved >= 0 && saved < slides.length) selected = saved;
    } catch {
      // Some local or private browsers disable session storage.
    }
  }
  let timer;
  let paused = false;
  let visible = false;

  function show(index, announce = false) {
    selected = (index + slides.length) % slides.length;
    count.setAttribute("aria-live", announce ? "polite" : "off");
    slides.forEach((slide, position) => { slide.hidden = position !== selected; });
    count.textContent = `${selected + 1} / ${slides.length}`;
    if (storageKey) {
      try {
        sessionStorage.setItem(storageKey, String(selected));
      } catch {
        // Slide navigation still works when storage is unavailable.
      }
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || carouselMotion.matches || frame.matches(":hover, :focus-within")) return;
    timer = setTimeout(() => {
      show(selected + 1);
      schedule();
    }, 4500);
  }

  carousel.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      show(selected + Number(button.dataset.step), true);
      schedule();
    });
  });

  playback.addEventListener("click", () => {
    paused = !paused;
    playback.textContent = paused ? "Play" : "Pause";
    schedule();
  });
  function updateMotion() {
    playback.hidden = carouselMotion.matches;
    schedule();
  }
  carouselMotion.addEventListener("change", updateMotion);

  for (const event of ["pointerenter", "pointerleave", "focusin", "focusout"]) {
    frame.addEventListener(event, () => queueMicrotask(schedule));
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: .15 }).observe(frame);

  controls.hidden = false;
  show(selected);
  updateMotion();
}
