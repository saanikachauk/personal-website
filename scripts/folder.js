const folder = document.querySelector(".portfolio-folder");
const summary = folder.querySelector("summary");
const items = folder.querySelector(".folder-items");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

summary.addEventListener("click", async (event) => {
  if (!folder.open || typeof items.getAnimations !== "function") return;

  event.preventDefault();
  if (folder.hasAttribute("data-closing")) return;

  if (!reducedMotion.matches) {
    folder.setAttribute("data-closing", "");
    items.inert = true;
    const closingAnimations = [...items.querySelectorAll("a")]
      .flatMap((link) => link.getAnimations())
      .filter((animation) => animation.animationName === "folder-return");
    await Promise.allSettled(closingAnimations.map((animation) => animation.finished));
  }

  folder.open = false;
  folder.removeAttribute("data-closing");
  items.inert = false;
});
