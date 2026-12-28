// Only for the portable document. GitHub Pages always uses ordinary links.
(() => {
  const pages = [...document.querySelectorAll('main > .sheet')];
  const navigation = [...document.querySelectorAll('.masthead nav a')];
  const marker = document.querySelector('nav .visually-hidden') || document.createElement('span');
  marker.className = 'visually-hidden';
  marker.textContent = '(current)';
  const name = document.querySelector('.owner');
  const game = document.getElementById('voterdle');
  const forecast = document.getElementById('forecast');
  const valid = new Set(pages.map(page => page.id).concat('voterdle','forecast'));
  let pending;
  function loadForecast() {
    if (forecast.hasAttribute('srcdoc')) {
      const theme=document.documentElement.dataset.theme==='dark' ? 'dark' : 'light';
      forecast.contentWindow.postMessage('page:theme:'+theme,'*');
      return;
    }
    if (pending) return;
    const compressed = Uint8Array.from(atob(forecast.dataset.gzip), c => c.charCodeAt(0));
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    pending = new Response(stream).text().then(html => {
      const mode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      forecast.srcdoc = html.replace('localStorage.getItem("abh-theme")', JSON.stringify(mode));
      forecast.removeAttribute('data-gzip');
    });
  }
  const withPdf = page => {
    for (const view of page.querySelectorAll('object[data-pdf]')) {
      if (view.hasAttribute('data')) continue;
      try {
        const content = Uint8Array.from(atob(view.dataset.pdf), c=>c.charCodeAt(0));
        view.data = URL.createObjectURL(new Blob([content], {type:'application/pdf'}));
      } catch { view.data = view.dataset.public; }
    }
  };
  function display(id, jump = true) {
    const app = id === 'voterdle' ? game : id === 'forecast' ? forecast : null;
    const page = pages.find(part=>part.id === id) || pages[0];
    const section = app === game ? 'voterdle' : app === forecast ? 'news' : page.dataset.section;
    for (const part of pages) part.hidden = !!app || part !== page;
    for (const link of navigation) {
      if (link.dataset.page === section) {
        link.setAttribute('aria-current','page');
        link.append(marker);
      } else link.removeAttribute('aria-current');
    }
    name.hidden = section === 'about';
    document.body.classList.toggle('app-open', !!app);
    game.hidden = app !== game;
    forecast.hidden = app !== forecast;
    if (app === forecast) loadForecast();
    if (app === game && !game.hasAttribute('srcdoc')) {
      game.srcdoc = game.dataset.source;
      game.removeAttribute('data-source');
    }
    document.title = app ? app.title + ' · ' + name.textContent : page.dataset.title;
    if (!app) withPdf(page);
    if (jump) {
      (app || page).focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  function visit(key) {
    if (!valid.has(key)) return;
    if (location.hash !== '#'+key) {
      try { history.pushState(null,'','#'+key); }
      catch { try { location.hash = key; } catch {} }
    }
    display(key);
  }
  document.addEventListener('click',event=>{
    const link = event.target.closest('a[data-page]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!valid.has(link.dataset.page)) return;
    event.preventDefault();
    visit(link.dataset.page);
  });
  window.addEventListener('message',e=>{
    if(e.source===game.contentWindow && e.data==='voterdle:home') visit('about');
    if(e.source!==forecast.contentWindow) return;
    if(e.data==='forecast:news') visit('news');
    if(e.data==='forecast:about') visit('about');
    if(document.querySelector('.theme') && (e.data==='forecast:theme:dark' || e.data==='forecast:theme:light')) {
      const mode=e.data.slice('forecast:theme:'.length);
      document.documentElement.dataset.theme=mode;
      document.querySelector('.theme').setAttribute('aria-pressed',String(mode==='dark'));
    }
  });
  window.addEventListener('popstate',()=>display(location.hash.slice(1)));
  window.addEventListener('hashchange',()=>display(location.hash.slice(1)));
  display(location.hash.slice(1),false);
})();
