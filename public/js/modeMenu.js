import { DEFAULT_MODE, findMode, MODES } from "./modes.js";

const grid = document.getElementById("modeGrid");
const description = document.getElementById("modeDesc");
const badge = document.getElementById("modeBadge");
const badgeIcon = document.getElementById("modeBadgeIcon");
const modeName = document.getElementById("modeName");

function iconSvg(mode) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${mode.icon}</svg>`;
}

// Shows a mode everywhere: highlighted button, description, and the badge beside the mic
function showMode(mode) {
  grid.querySelectorAll("button").forEach((button) => {
    const isActive = button.dataset.mode === mode.name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  description.textContent = mode.description;
  modeName.textContent = `${mode.label} mode`;
  badgeIcon.innerHTML = mode.icon;
  badge.title = `${mode.label} mode`;

  // Replay the pop animation: remove the class, force a reflow, add it back
  badge.classList.remove("pop");
  void badge.offsetWidth;
  badge.classList.add("pop");
}

// Builds the 8 mode buttons. onChange(mode) runs at start-up and on every switch.
export function initModeMenu(onChange) {
  for (const mode of MODES) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.mode = mode.name;
    button.title = mode.label;
    button.setAttribute("aria-label", `${mode.label} mode`);
    button.innerHTML = iconSvg(mode);
    button.addEventListener("click", () => {
      if (button.classList.contains("active")) return;
      localStorage.setItem("mode", mode.name);
      showMode(mode);
      onChange(mode);
    });
    grid.appendChild(button);
  }

  const saved = findMode(localStorage.getItem("mode")) || findMode(DEFAULT_MODE);
  showMode(saved);
  onChange(saved);
}
