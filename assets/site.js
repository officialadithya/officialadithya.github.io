(() => {
  const themeButton = document.querySelector('.theme');
  const page = document.documentElement;
  if (themeButton) {
    const updateButton = () => {
      const label = 'Change theme';
      themeButton.setAttribute('aria-pressed', String(page.dataset.theme === 'dark'));
      themeButton.setAttribute('aria-label', label);
      themeButton.title = label;
      themeButton.hidden = false;
    };
    themeButton.addEventListener('click', () => {
      const mode = page.dataset.theme === 'dark' ? 'light' : 'dark';
      page.dataset.theme = mode;
      try { localStorage.setItem('abh-theme', mode); } catch {}
      updateButton();
    });
    updateButton();

    window.addEventListener('pageshow', () => {
      try {
        page.dataset.theme = localStorage.getItem('abh-theme') || 'light';
      } catch {}
      updateButton();
    });
  }

  const panorama = document.querySelector('.panorama');
  if (panorama && typeof panorama.showModal === 'function') {
    for (const graphic of document.querySelectorAll('.river')) {
      const enlarge = document.createElement('button');
      enlarge.type = 'button';
      enlarge.className = 'river';
      enlarge.setAttribute('aria-label','Enlarge the view of MIT from the Charles River');
      enlarge.setAttribute('aria-haspopup','dialog');
      graphic.replaceWith(enlarge);
      enlarge.addEventListener('click', () => panorama.showModal());
    }
    panorama.addEventListener('click', () => panorama.close());
    window.addEventListener('hashchange', () => { if (panorama.open) panorama.close(); });
  }

  for (const toggle of document.querySelectorAll('.resources button[aria-controls]')) {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    panel.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    toggle.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    });
  }

  for (const button of document.querySelectorAll('.copy')) {
    const code = button.parentElement.querySelector('code');
    const status = button.parentElement.querySelector('[role="status"]');
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      let copied = false;
      try {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch {}
        if (copied) selection.removeAllRanges();
      }
      status.textContent = copied ? '✓' : '';
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    });
  }
})();
