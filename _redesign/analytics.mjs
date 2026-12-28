// One GA4 initialization per document. The imported forecast also serves
// as the next build's input, so first remove any previous generated tag.
import {jekyll} from './config.mjs';

export function withoutAnalytics(html) {
  return html.replace(/\n<script id="site-analytics">[\s\S]*?<\/script>/g, '');
}

export function withAnalytics(html) {
  const clean = withoutAnalytics(html);
  if (!jekyll.enable_google_analytics) return clean;
  const origin = new URL(jekyll.url).origin;
  const id = jekyll.google_analytics;
  const snippet = `
<script id="site-analytics">
(() => {
  if (window.location.origin !== ${JSON.stringify(origin)} || window.top !== window) return;
  if (document.getElementById('site-google-tag')) return;
  const id = ${JSON.stringify(id)};
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  const tag = document.createElement('script');
  tag.id = 'site-google-tag';
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(tag);
})();
</script>`;
  if (!clean.includes('</title>')) throw new Error('Expected a page title before installing Google Analytics.');
  return clean.replace('</title>', () => '</title>' + snippet);
}
