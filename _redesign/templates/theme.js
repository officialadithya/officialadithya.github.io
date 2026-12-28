// This script runs in the head of both the reading pages and Voterdle.
(() => {
  const key = "abh-theme";
  const root = document.documentElement;
  // The one-file preview embeds Voterdle in a same-origin srcdoc. Its parent
  // owns the preference even when the browser blocks storage for local files.
  const preview = location.href === "about:srcdoc" && window.frameElement?.id === "voterdle";
  const host = preview ? parent.document.documentElement : null;
  let button;

  function apply(value) {
    const dark = value === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    button?.setAttribute("aria-pressed", String(dark));
  }

  function sync() {
    if (host) return apply(host.dataset.theme);
    try {
      apply(localStorage.getItem(key));
    } catch {
      apply(root.dataset.theme);
    }
  }

  sync();
  if (host) {
    new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ["data-theme"] });
  } else {
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) sync();
    });
  }
  window.addEventListener("pageshow", sync);

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector("button.theme");
    if (!button) return;
    apply(root.dataset.theme);
    button.title = button.getAttribute("aria-label");
    button.hidden = false;
    button.addEventListener("click", () => {
      if (host) return parent.document.querySelector("button.theme")?.click();
      apply(root.dataset.theme === "dark" ? "light" : "dark");
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch {}
    });
  });
})();
