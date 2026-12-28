// When opening the unzipped files directly, the root of the site is the folder
// containing assets/. On GitHub Pages, all public hrefs work natively.
(() => {
  if (location.protocol !== 'file:') return;
  const root = new URL('../', document.currentScript.src);
  const localLink = path => {
    const prefix = '';
    if (prefix && path.startsWith(prefix+'/')) path=path.slice(prefix.length);
    if (path === '/assets/pdf/resume/cv.pdf') return 'https://officialadithya.github.io' + path;
    const file = path.match(/\.(pdf|html)$/) ? path : path.replace(/\/?$/, '/index.html');
    return new URL(file.slice(1),root).href;
  };
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const path = link.getAttribute('href');
    if (!path.startsWith('//')) link.href = localLink(path);
  }
  for (const view of document.querySelectorAll('object[data^="/"]')) {
    view.data = localLink(view.getAttribute('data'));
  }
})();
