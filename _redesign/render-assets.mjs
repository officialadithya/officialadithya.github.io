// Compile the shared appearance and contact details into the static pages.
import {cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {config,owner,baseurl,jekyll} from './config.mjs';
import {withAnalytics} from './analytics.mjs';

// Use Jekyll's icon setting in the static build, including the two standalone apps.
const iconPath = /^[\w-][\w.-]*\.(png|ico|svg|jpe?g|webp)$/i.test(jekyll.icon)
  ? 'assets/img/' + jekyll.icon : '';
export const favicon = root => iconPath ? `<link rel="icon" href="${root}${iconPath}">` : '';

export const themeScript = jekyll.enable_darkmode
  ? '<script>' + readFileSync('templates/theme.js', 'utf8') + '</script>'
  : '';
export const themeButton = jekyll.enable_darkmode ? `<button class="theme" aria-label="Change theme" hidden type="button">
  <svg aria-hidden="true" viewBox="0 0 24 24" class="icon moon"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.1a9 9 0 1 0 11 11.1Z"/></svg>
  <svg aria-hidden="true" viewBox="0 0 24 24" class="icon sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v2.4M12 20.6V23M1 12h2.4M20.6 12H23M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M19.8 4.2l-1.7 1.7M5.9 18.1l-1.7 1.7"/></svg>
</button>` : '';

export function renderAssets() {
  // Keep one copy of the PDFs shared by Jekyll and the static build.
  mkdirSync('dist/voterdle',{recursive:true});
  mkdirSync('dist/election-forecast',{recursive:true});
  cpSync('assets','dist/assets',{recursive:true});
  if (iconPath) cpSync('../'+iconPath, 'dist/'+iconPath);
  cpSync('../assets/pdf','dist/assets/pdf',{recursive:true});
  const {site,appearance,links,campus}=config;
  const values = {
    theme_script:themeScript, theme_button:themeButton,
    ...appearance, owner, baseurl, email:site.email, url:site.url, image:campus.image,
    cv:links.cv, rgb:appearance.accent.slice(1).match(/../g).map(s=>parseInt(s,16)).join(',')
  };
  const outputs = new Map();
  for(const file of ['site.css','voterdle.css','forecast.css','local.js','voterdle.html']) {
    const source=readFileSync('templates/'+file, 'utf8');
    const path=file==='voterdle.html' ? 'dist/voterdle/index.html' : 'dist/assets/'+file;
    outputs.set(path,source.replace(/@@([a-z_]+)@@/g, (_,key)=>{
      if(!Object.hasOwn(values,key)) throw new Error(file+': no setting for '+key);
      return values[key];
    }));
  }

  // Leave the embedded forecast data and application logic intact.
  const path='dist/election-forecast/index.html';
  const current=readFileSync('templates/forecast.html','utf8');
  const signature=/<a href="[^"]*" class="signature">[^<]*<\/a>/;
  if(!signature.test(current)) throw new Error('Missing forecast signature. Run import-forecast.mjs on the original export.');
  const next=current.replace(signature, ()=>'<a href="'+baseurl+'/" class="signature">'+owner+'</a>')
    .replace(/<a href="[^"]*" class="news-link">/,()=>'<a href="'+baseurl+'/news/" class="news-link">');
  outputs.set(path,next);
  for(const [dest,body] of outputs) {
    const result=dest.endsWith('.html')
      ? withAnalytics(body.replace('</title>', '</title>\n  '+favicon('../')))
      : body;
    writeFileSync(dest,result);
  }
}
