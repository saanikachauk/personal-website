import { createElement, useEffect, useSyncExternalStore } from "https://esm.sh/react@19.1.1";
import { createRoot } from "https://esm.sh/react-dom@19.1.1/client?deps=react@19.1.1";
import RotatingText from "./react-bits/rotating-text.mjs";

const mount = document.querySelector("#about-role-react");
const roles = [...mount.nextElementSibling.querySelector(".about-role-track").children]
  .slice(0, -1)
  .map((role) => role.textContent);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribe(callback) {
  reducedMotion.addEventListener("change", callback);
  return () => reducedMotion.removeEventListener("change", callback);
}

function AboutRoles() {
  const reduce = useSyncExternalStore(subscribe, () => reducedMotion.matches);

  useEffect(() => {
    mount.dataset.ready = "";
    return () => { delete mount.dataset.ready; };
  }, []);

  return createElement(RotatingText, {
    texts: roles,
    auto: !reduce,
    rotationInterval: 2500,
    splitBy: "words",
    effect: "slide"
  });
}

createRoot(mount).render(createElement(AboutRoles));
