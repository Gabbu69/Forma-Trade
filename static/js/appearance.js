(() => {
  const storageKey = "forma.appearance";
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentChoice, reveal;
  let selection = 0;

  function resolveTheme(choice) {
    return choice === "system" ? (system.matches ? "dark" : "light") : choice;
  }

  function read() {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return "system";
    }
  }
  function apply(value) {
    const choice = ["light", "dark"].includes(value) ? value : "system";
    currentChoice = choice;
    root.dataset.appearance = choice;
    root.dataset.bsTheme = resolveTheme(choice);
    for (const option of document.querySelectorAll("[data-theme-choice]")) {
      option.checked = option.value === choice;
    }
    const control = document.getElementById("appearance");
    if (control) {
      const dark = root.dataset.bsTheme === "dark";
      control.title = dark ? "Switch to light mode" : "Switch to dark mode";
      control.setAttribute("aria-label", control.title);
    }
    window.dispatchEvent(new Event("forma:appearance"));
  }
  function applyImmediately(choice) {
    ++selection;
    reveal?.skipTransition();
    apply(choice);
  }

  function select(choice, control) {
    const request = ++selection;
    currentChoice = choice;
    reveal?.skipTransition();
    const feedback = document.getElementById("themeFeedback");
    if (feedback) feedback.textContent = "";
    try {
      localStorage.setItem(storageKey, choice);
    } catch {
      if (feedback) feedback.textContent = "This browser couldn't save your theme.";
    }
    if (
      !document.startViewTransition ||
      reducedMotion.matches ||
      document.hidden ||
      root.dataset.bsTheme === resolveTheme(choice)
    ) {
      apply(choice);
      return;
    }

    const { left, top, width, height } = control.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    root.style.setProperty("--theme-reveal-x", x + "px");
    root.style.setProperty("--theme-reveal-y", y + "px");
    root.style.setProperty("--theme-reveal-radius", radius + "px");
    root.dataset.themeTransition = "";
    const transition = document.startViewTransition(() => {
      if (request === selection) apply(choice);
    });
    reveal = transition;
    const cleanup = () => {
      if (reveal !== transition) return;
      reveal = null;
      delete root.dataset.themeTransition;
      for (const part of ["x", "y", "radius"])
        root.style.removeProperty("--theme-reveal-" + part);
    };
    transition.finished.then(cleanup, cleanup);
  }
  apply(read());
  system.addEventListener("change", () =>
    applyImmediately(currentChoice),
  );
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) reveal?.skipTransition();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) applyImmediately(read());
  });
  document.addEventListener("DOMContentLoaded", () => {
    const control = document.getElementById("appearance");
    apply(currentChoice);
    control?.addEventListener("click", () => {
      select(resolveTheme(currentChoice) === "dark" ? "light" : "dark", control);
    });
    for (const option of document.querySelectorAll("[data-theme-choice]")) {
      option.addEventListener("change", () => select(option.value, option.closest("label") || option));
    }
  });
})();
