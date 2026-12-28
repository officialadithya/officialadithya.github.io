// Compile the shared appearance and contact details into the static pages.
import {cpSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {config,owner,baseurl} from './config.mjs';
import {withAnalytics} from './analytics.mjs';

export function renderAssets() {
  // Keep one copy of the PDFs shared by Jekyll and the static build.
  mkdirSync('dist/voterdle',{recursive:true});
  mkdirSync('dist/election-forecast',{recursive:true});
  cpSync('assets','dist/assets',{recursive:true});
  cpSync('../assets/pdf','dist/assets/pdf',{recursive:true});
  const {site,appearance,links,campus}=config;
  const values = {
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
    const result=dest.endsWith('.html') ? withAnalytics(body) : body;
    writeFileSync(dest,result);
  }
}
