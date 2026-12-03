const intro = document.querySelector(".intro");
const introMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!introMotion.matches && window.scrollY < 4 && !window.location.hash) {
  const root = document.documentElement;
  const controls = new AbortController();
  const { signal } = controls;
  const scrollKeys = new Set(["ArrowDown", "PageDown", "End", " "]);
  let touchStartY;
  let isLeaving = false;

  intro.classList.add("is-cover");
  root.classList.add("intro-scroll-lock");

  async function revealPage() {
    if (isLeaving) return;
    isLeaving = true;
    intro.classList.add("is-leaving");
    intro.inert = true;

    const animations = intro.getAnimations();
    await Promise.allSettled(animations.map((animation) => animation.finished));
    intro.hidden = true;
    intro.classList.remove("is-cover", "is-leaving");
    controls.abort();
    root.classList.remove("intro-scroll-lock");
  }

  window.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.deltaY <= 0) return;
    event.preventDefault();
    revealPage();
  }, { passive: false, signal });

  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !scrollKeys.has(event.key)) return;
    event.preventDefault();
    revealPage();
  }, { signal });

  window.addEventListener("touchstart", (event) => {
    touchStartY = event.touches.length === 1 ? event.touches[0].clientY : undefined;
  }, { passive: true, signal });

  window.addEventListener("touchmove", (event) => {
    if (event.touches.length !== 1 || touchStartY === undefined || touchStartY - event.touches[0].clientY < 8) return;
    event.preventDefault();
    revealPage();
  }, { passive: false, signal });

  document.addEventListener("focusin", revealPage, { signal });
}
