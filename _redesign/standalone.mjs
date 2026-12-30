// Build a one-file preview. The files to publish are the separate pages in dist/.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {routes} from './build.mjs';
import {withoutAnalytics} from './analytics.mjs';

import {config, owner, imageMime, baseurl} from './config.mjs';
const root=config.site.url;
const read=path=>{
  let data=readFileSync('dist/'+path,'utf8');
  // The preview has a single browser tab. Only its outer document needs the icon.
  if (path.endsWith('.html')) {
    data=data.replace(/<link rel="icon" href="(?:\.\.\/)*(assets\/img\/[\w.-]+)">/,(_,file)=>
      path==='index.html' ? '<link rel="icon" href="data:'+imageMime(file)+';base64,'+base64(file)+'">' : '');
  }
  if(!baseurl || !path.endsWith('.html')) return data;
  return data.replaceAll('href="'+baseurl+'/', 'href="/').replaceAll('data="'+baseurl+'/', 'data="/');
};
const base64=path=>readFileSync('dist/'+path).toString('base64');
const asAttr=markup=>markup.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const embedCSS=name=>read('assets/'+name).replace(/url\("(?:\.\.\/assets\/)?(fonts\/[-\w]+\.woff|[\w.-]+\.(?:webp|png|jpe?g|avif))"\)/gi,(_,file)=>
   'url("data:'+(file.endsWith('.woff')?'font/woff':imageMime(file))+';base64,'+base64('assets/'+file)+'")');
const fontsNotice='/*\n'+read('assets/fonts/OFL.txt')+'\n'+read('assets/fonts/Inconsolata-OFL.txt')+'\n*/\n';
const css=fontsNotice+embedCSS('site.css')+'\n.sheet:focus{outline:none} .app-portal{border:0;display:block;width:100%;height:100vh;height:100dvh} body.app-open{display:block} .app-open>.masthead,.app-open>.reading{display:none}';
const pageByPath=new Map(routes.map(page=>[page.href,page.key]));
const home=read('index.html');
function links(s) {
  return s.replace(/href="(\/[^"]*)"/g,(_,url)=>{
    const key=pageByPath.get(url);
    // Keep the original public destinations for copying and opening in a new tab.
    return 'href="'+root+url+'"'+(key?' data-page="'+key+'"':'');
  });
}
const pages=routes.filter(r=>!r.independent).map(({path,key,section})=>{
  const raw=read(path+'index.html');
  const title=raw.match(/<title>(.*?)<\/title>/)[1];
  const [,classes,body]=raw.match(/<main id="main" class="([^"]+)">([^]*?)<\/main>/);
  const content=links(body)
    .replace(/<h2 id="([^"]+)"/g,(_,id)=>'<h2 id="'+key+'--'+id+'"')
    .replace(/<object data="(\/assets\/pdf\/[^"]+)"/g, (_,url)=>
      '<object data-public="'+root+url+'" data-pdf="'+base64(url.slice(1))+'"');
  return '<section id="'+key+'" class="sheet '+classes+'" tabindex="-1" data-section="'+section+'" data-title="'+title.replaceAll('"','&quot;')+'"'+(key==='about'?'':' hidden')+'>'+content+'</section>';
}).join('\n');

const start=links(home.slice(0,home.indexOf('<main id="main"')))
  .replace('</a>',()=>'<span class="owner" hidden>'+owner+'</span></a>')
  .replace('src="assets/'+config.site.portrait+'"',()=> 'src="data:'+imageMime(config.site.portrait)+';base64,'+base64('assets/'+config.site.portrait)+'"')
  .replace('<link rel="stylesheet" href="assets/site.css">',()=>'<style>\n'+css+'\n</style>')
  .replace('<script defer src="assets/local.js"></script>','')
  .replace('<script defer src="assets/site.js"></script>','');
const tail=home.slice(home.indexOf('<footer>'),home.indexOf('</body>'));
// Only the outer document owns analytics. Embedded apps must never double-count.
const game=withoutAnalytics(read('voterdle/index.html'))
  .replace('<script defer src="../assets/local.js"></script>','')
  .replace('<link rel="stylesheet" href="../assets/voterdle.css">',()=>'<style>'+embedCSS('voterdle.css')+'</style>')
  .replace('class="backlink" href="/"','class="backlink" href="'+root+'/" target="_parent"')
  .replace('</body>',()=>'<script>document.querySelector(".backlink").addEventListener("click",function(e){if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();parent.postMessage("voterdle:home","*")}});</script></body>');
const portal='<iframe id="voterdle" class="app-portal" title="Voterdle" hidden data-source="'+asAttr(game)+'"></iframe>';
// The deployed site fetches the forecast only on a visit to its URL.
// The portable version unpacks the snapshot on its first visit.
const forecast=withoutAnalytics(read('election-forecast/index.html'))
  .replace('<script defer src="../assets/local.js"></script>','')
  .replace('<link rel="stylesheet" href="../assets/forecast.css" />',()=>'<style>'+embedCSS('forecast.css')+'</style>')
  .replace('href="/" class="signature"','href="'+root+'/" target="_parent" data-return="about" class="signature"')
  .replace('href="/news/" class="news-link"','href="'+root+'/news/" target="_parent" data-return="news" class="news-link"')
  .replace('</body>',()=>`<script>
    document.addEventListener('click', event=>{
      const a=event.target.closest('a[data-return]');
      if(!a || event.metaKey || event.shiftKey || event.altKey || event.ctrlKey || event.button) return;
      event.preventDefault();
      parent.postMessage('forecast:'+a.dataset.return,'*');
    });
    window.addEventListener('message', e=>{
      if(e.source!==parent || !['page:theme:dark','page:theme:light'].includes(e.data)) return;
      const mode=e.data.slice('page:theme:'.length);
      if(document.documentElement.dataset.theme===mode) return;
      const buttons=document.querySelectorAll('.theme-toggle button');
      buttons[mode==='dark'?1:0]?.click();
    });
    new MutationObserver(()=>parent.postMessage('forecast:theme:'+document.documentElement.dataset.theme,'*'))
      .observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    </script></body>`);
const snapshot=gzipSync(forecast,{level:9}).toString('base64');
const archive='<iframe id="forecast" class="app-portal" title="2026 Midterm Forecast" data-gzip="'+snapshot+'" hidden></iframe>';
const output=start+'<main id="main">'+pages+'</main>\n'+tail+portal+archive+
   '\n<script>\n'+read('assets/site.js')+'\n</script>\n<script>\n'+readFileSync('preview-navigation.js','utf8')+'\n</script>\n</body>\n</html>\n';
writeFileSync(process.argv[2] || 'Adithya-Bhaskara.html',output);
