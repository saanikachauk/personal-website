const editorialReader = document.querySelector(".editorial-reader");

if (editorialReader) {
  const book = editorialReader.querySelector(".editorial-book");
  const leaves = [...editorialReader.querySelectorAll(".editorial-leaf")];
  const buttons = [...editorialReader.querySelectorAll("[data-turn]")];
  const status = editorialReader.querySelector(".editorial-page-status");
  const totalPages = leaves.length * 2;
  let turned = 0;
  let turning = false;

  function render() {
    book.dataset.position = turned === 0 ? "cover" : turned === leaves.length ? "back" : "spread";
    buttons[0].setAttribute("aria-disabled", String(turned === 0));
    buttons[1].setAttribute("aria-disabled", String(turned === leaves.length));
    status.textContent = turned === 0 ? `Cover · 1 of ${totalPages}`
      : turned === leaves.length ? `Back cover · ${totalPages} of ${totalPages}`
      : `Pages ${turned * 2}–${turned * 2 + 1} of ${totalPages}`;

    leaves.forEach((leaf, index) => {
      const isTurned = index < turned;
      leaf.classList.toggle("is-turned", isTurned);
      leaf.style.zIndex = isTurned ? String(index + 1) : String(totalPages - index);
      leaf.children[0].setAttribute("aria-hidden", String(index !== turned));
      leaf.children[1].setAttribute("aria-hidden", String(index !== turned - 1));
    });
  }

  async function turn(direction) {
    const next = turned + direction;
    if (turning || next < 0 || next > leaves.length) return;
    turning = true;
    const leaf = leaves[Math.min(next, turned)];
    turned = next;
    render();
    leaf.style.zIndex = String(totalPages + 1);
    await Promise.allSettled(leaf.getAnimations().map((animation) => animation.finished));
    render();
    turning = false;
  }

  editorialReader.hidden = false;
  buttons.forEach((button) => {
    button.addEventListener("click", () => turn(Number(button.dataset.turn)));
  });
  editorialReader.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    turn(event.key === "ArrowRight" ? 1 : -1);
  });
  render();
}
