const tablist = document.querySelector("[data-section-tabs]");
const tabs = [...tablist.querySelectorAll("a")];
const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));

tablist.setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panels[index].id);
  panels[index].setAttribute("role", "tabpanel");
  panels[index].setAttribute("aria-labelledby", tab.id);
  panels[index].tabIndex = 0;
});

function selectTab(index) {
  tabs.forEach((tab, current) => {
    const selected = current === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[current].hidden = !selected;
  });
}

function selectFromHash() {
  const target = document.getElementById(window.location.hash.slice(1));
  selectTab(Math.max(0, panels.findIndex((panel) => target && panel.contains(target))));
}

function activate(index) {
  selectTab(index);
  history.replaceState(null, "", tabs[index].hash);
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", (event) => {
    event.preventDefault();
    activate(index);
  });
  tab.addEventListener("keydown", (event) => {
    const positions = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (event.key === " ") {
      event.preventDefault();
      activate(index);
    } else if (Object.hasOwn(positions, event.key)) {
      event.preventDefault();
      const next = positions[event.key];
      activate(next);
      tabs[next].focus();
    }
  });
});

window.addEventListener("hashchange", selectFromHash);
selectFromHash();
