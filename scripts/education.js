const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

for (const section of document.querySelectorAll("[data-education-motion]")) {
  const track = section.querySelector(".education-motion-track");
  const group = track.firstElementChild;
  const copy = group.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("a").forEach((link) => { link.tabIndex = -1; });

  let frame = 0;
  let lastTime;
  let engaged = false;
  let visible = false;
  let offset = 0;

  function tick(now) {
    const distance = group.getBoundingClientRect().width;
    if (lastTime !== undefined && distance) {
      offset = (offset + Math.min(now - lastTime, 50) * .035) % distance;
      track.scrollLeft = offset;
    }
    lastTime = now;
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    const needsMotion = !reducedMotion.matches;
    if (!needsMotion) {
      copy.remove();
      track.scrollLeft = 0;
      offset = 0;
      return;
    }
    if (!copy.isConnected) {
      // Keep a full second lap inline so the scroll position can wrap cleanly.
      group.after(copy);
    }
    offset = track.scrollLeft;
    if (visible && !engaged) frame = requestAnimationFrame(tick);
  }

  function updateEngagement() {
    engaged = track.matches(":hover, :focus-within");
    update();
  }

  track.addEventListener("pointerenter", updateEngagement);
  track.addEventListener("pointerleave", updateEngagement);
  track.addEventListener("focusin", updateEngagement);
  track.addEventListener("focusout", () => queueMicrotask(updateEngagement));
  reducedMotion.addEventListener("change", update);
  new ResizeObserver(update).observe(track);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(track);
  update();
}
