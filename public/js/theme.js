// Theme regulator: a fan-style knob that turns between dark (moon), light (sun) and pink (cherry blossom).

const THEMES = ["dark", "light", "pink"];
const KNOB_ANGLES = { dark: -55, light: 0, pink: 55 };

const regulator = document.getElementById("regulator");
const knob = document.getElementById("themeKnob");
const options = document.querySelectorAll("[data-theme-option]");

function currentTheme() {
  return document.documentElement.dataset.theme || "dark";
}

function updateDial(theme) {
  regulator.style.setProperty("--knob-angle", `${KNOB_ANGLES[theme]}deg`);
  options.forEach((option) => {
    const isActive = option.dataset.themeOption === theme;
    option.classList.toggle("active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  });
}

function setTheme(theme, originElement) {
  if (theme === currentTheme()) return;
  localStorage.setItem("theme", theme);
  updateDial(theme);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) {
    document.documentElement.dataset.theme = theme;
    return;
  }

  // New theme grows as a circle out of the clicked dial
  const rect = originElement.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  document.documentElement.classList.add("theme-switching");
  const transition = document.startViewTransition(() => {
    document.documentElement.dataset.theme = theme;
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
  transition.finished.finally(() => {
    document.documentElement.classList.remove("theme-switching");
  });
}

export function initThemeRegulator() {
  updateDial(currentTheme());

  // Turning the knob moves to the next theme, like clicking a fan regulator
  knob.addEventListener("click", () => {
    const nextIndex = (THEMES.indexOf(currentTheme()) + 1) % THEMES.length;
    setTheme(THEMES[nextIndex], knob);
  });

  options.forEach((option) => {
    option.addEventListener("click", () => setTheme(option.dataset.themeOption, option));
  });
}
