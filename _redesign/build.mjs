// Run "node build.mjs" from this directory. No package installation required.
import { readFileSync } from 'node:fs';
import { highlightBibtex } from './bibtex.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { news, essays, invitation, abstract, lawEssays, courses, symphonies, bio, scholar, email, bibtex } from './content.mjs';
import {config, escape, owner, jekyll, baseurl} from './config.mjs';
import {renderAssets} from './render-assets.mjs';
import {withAnalytics} from './analytics.mjs';
const {site, links:profilesConfig, homepage, campus, footer}=config;
const river='<div class="river" aria-hidden="true"></div>';
const names = {
  about: 'about', cv: 'cv', publications: 'publications', teaching: 'teaching',
  news: 'news', voterdle: 'voterdle', blog: 'blog', law_blog: 'law blog', symphonies: 'symphonies'
};
export const paths = {
  about: '/', cv: profilesConfig.cv, publications: '/publications/',
  teaching: '/teaching/', news: '/news/', voterdle: '/voterdle/',
  blog: '/blog/index.html', law_blog: '/law_blog/index.html', symphonies: '/symphonies/'
};
const envelope = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/></svg>';
const cap = '<svg class="icon cap" viewBox="0 0 26 24" aria-hidden="true"><path d="m1 9 12-5 12 5-12 5zM6 11.3v6q7 5.1 14 0v-6M24 10v6"/><circle cx="24" cy="17" r=".9" /></svg>';
const theme = `<button class="theme" aria-label="Change theme" hidden type="button">
  <svg aria-hidden="true" viewBox="0 0 24 24" class="icon moon"><path d="M20.8 14.2A9 9 0 0 1 9.8 3.1a9 9 0 1 0 11 11.1Z"/></svg>
  <svg aria-hidden="true" viewBox="0 0 24 24" class="icon sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v2.4M12 20.6V23M1 12h2.4M20.6 12H23M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M19.8 4.2l-1.7 1.7M5.9 18.1l-1.7 1.7"/></svg>
</button>`;
const notes = `<svg class="notes" aria-hidden="true" viewBox="0 0 57 53" fill="currentColor">
  <path d="M10 34.8q-2-9.2-3.9-21.4c-.4-1.5 1.5-1.9 2.5-2.4L30 2q2.8-.9 2.9 1.2l4.4 22.3c.7 4.6-2.2 7.5-6.2 9-4.3 1.6-8.7-.8-6.1-5.1 1.8-2.6 6-4.5 9.9-3L31.4 9 9.6 18.1l3.2 17.2c.5 3.2-.9 5.6-4.6 7.7-3.9 2.2-9.3 1.4-8.1-3.2 1.1-3.9 6.8-6.5 9.9-5Z"/>
  <path d="M45.5 41.6 49.7 23c.1-1 .9-1.1 1.5-.1.1 4.2 7.6 8.2 3.5 14.1-.7.9-1.5.3-1-.8 1.2-3.3-2.6-5.2-3.6-6.7l-2.9 14.1c-1.4 7.3-13.6 8.2-11.8 2.3.9-3.1 5.9-5.5 10.1-4.3Z"/>
</svg>`;
const dateText = (date, month = 'short') => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month, day:'2-digit', year:'numeric', timeZone:'UTC' });
const newsList = items => `<ul class="timeline">${items.map(([d,item]) => `
  <li><time datetime="${d}">${dateText(d)}</time> <div>${item}</div></li>`).join('')}
</ul>`;

const paper = prefix => `<article class="paper">
  <h3>A General Theory of Liquidity Provisioning for Prediction Markets</h3>
  <p>Adithya Bhaskara, Rafael M. Frongillo, Elias Lindgren, and Maneesha Papireddygari</p>
  <p class="venue">In <em>Proceedings of the 27th ACM Conference on Economics and Computation</em>, to appear, Rome, Italy, 2026</p>
  <div class="resources">
    <button aria-controls="${prefix}-abs" aria-expanded="true" type="button">ABS</button>
    <a href="https://arxiv.org/abs/2311.08725">ARXIV</a>
    <button aria-controls="${prefix}-bib" aria-expanded="true" type="button">BIB</button>
    <a href="/assets/pdf/papers/bflp26_liquidity.pdf">PDF</a>
  </div>
  <div id="${prefix}-abs" class="expanded"><p>${abstract}</p></div>
  <div id="${prefix}-bib" class="expanded citation">
    <pre><code>${highlightBibtex(bibtex)}</code></pre>
    <button class="copy" type="button" title="Copy code to clipboard" aria-label="Copy code to clipboard" hidden>
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="14" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/></svg>
    </button>
    <span aria-live="polite" role="status"></span>
  </div>
</article>`;

const svgLink = (url, label, icon) => !url ? '' : `<a href="${url}" aria-label="${label}" title="${label}">${icon}</a>`;
const glyph = path => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">${path}</svg>`;
const extraProfiles = [['github','GitHub'],['orcid','ORCID']].filter(([id])=>profilesConfig[id])
  .map(([id,title])=>svgLink(escape(profilesConfig[id]),title,title)).join(' ');
const profiles = `<div class="profiles">
  ${extraProfiles ? extraProfiles+' ' : ''}${svgLink('mailto:'+email,'email',envelope)}
  ${svgLink(scholar,'Google Scholar',cap)}
  ${svgLink(escape(profilesConfig.linkedin),'LinkedIn',glyph('<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7m0-10v.1M11 10v7m0-4q0-3 3.1-3t3.1 3v4"/>'))}
  ${svgLink(escape(profilesConfig.x),'X',glyph('<path d="M3 3h5l13 18h-5zM3 21l7.5-8.5M21 3l-7.5 8.5"/>'))}
  ${svgLink(escape(profilesConfig.instagram),'Instagram',glyph('<rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/><circle cx="18" cy="6.4" r=".6"/>'))}
  ${svgLink(escape(profilesConfig.bluesky),'Bluesky',glyph('<path d="M12 11C9 5 1 0 1 5c0 2 .3 5 .8 6 1 2 4.4 2.2 5.7 2-4 1-5 4-2 6.7 4 3.6 6-1.8 6.5-4.4.5 2.6 2.5 8 6.5 4.4 3-2.7 2-5.7-2-6.7 1.3.2 4.7 0 5.7-2 .5-1 .8-4 .8-6 0-5-8 0-11 6Z"/>'))}
</div>`;

function archive(isLaw) {
  const data = isLaw ? lawEssays : essays;
  const base = isLaw ? '/law_blog' : '/blog';
  const section = isLaw ? config.law_blog : config.blog;
  const tag = (label,kind) => {
    const slug = label.trim().toLowerCase().replace(/\s+/g,'-');
    return `<a href="${base}/${kind || (label.includes('technical') ? 'category' : 'tag')}/${encodeURIComponent(slug)}">${escape(label)}</a>`;
  };
  const topics = [...section.tags.map(t=>tag(t,'tag')),...section.categories.map(t=>tag(t,'category'))];
  const heading=escape(section.name);
  return `<h1>${isLaw ? '<i>'+heading+'</i>' : heading}</h1>
    ${section.description ? '<p class="intro-line">'+escape(section.description)+'</p>' : ''}
    ${topics.length ? '<p class="topics">'+topics.join(' • ')+'</p>' : ''}
    <ul class="writing">${data.map(([d,title,url,desc,minutes,labels,kind])=>{
      const year = d.slice(0,4);
      return `<li>
        <h2><a href="${base}/${year}/${url}/">${title}</a></h2>
        ${desc ? '<p>'+desc+'</p>' : ''}
        <div class="metadata">${minutes} min read   ·   <time datetime="${d}">${dateText(d,'long')}</time></div>
        <div class="metadata"><a href="${base}/${year}">${year}</a>   ·   ${labels.map((t,i) => tag(t).replace('</a>', (!isLaw && i < labels.length-1 ? ',' : '')+'</a>')).join('   ')}   ·   ${tag(kind)}</div>
      </li>`;
    }).join('\n')}
    </ul>`;
}

// As in Jekyll, the author's footer and contact note may contain HTML.
// Link the address in the original plain-text note to the configured email.
const contact = site.contact_note.includes('<') ? site.contact_note : escape(site.contact_note)
  .replace(/(?:abhaskara@mit\.edu|[\w.+%-]+@[\w.-]+\.[a-z]{2,})/gi, address=>{
    const value=address==='abhaskara@mit.edu' ? email : address;
    return '<a href="mailto:'+value+'">'+value+'</a>';
  });
const view = {
  about: `<section class="intro" aria-labelledby="name">
    <div class="identity">
      <h1 id="name">${owner}</h1>
      <p class="affiliation">${escape(site.affiliation)}; <a href="https://lids.mit.edu/">LIDS</a>${scholar ? ', <a href="'+scholar+'">Google Scholar</a>' : ''}</p>
      <a class="contact" href="mailto:${email}">${envelope}${email}</a>
    </div>
    ${campus.show_on_homepage ? river : ''}
    <div class="bio">${bio.map(p => '<p>'+p+'</p>').join('\n      ')}</div>
    ${homepage.show_music_note ? `<aside class="music">${notes}<span>${invitation}</span></aside>` : ''}
  </section>
  ${homepage.news_count ? `<section class="home-news">
    <div class="section-head"><h2><a href="/news/">news</a></h2></div>
    ${newsList(news.slice(0,homepage.news_count))}
  </section>` : ''}
  ${homepage.show_selected_publications ? `<section class="home-research">
    <div class="section-head"><h2><a href="/publications/">selected publications</a></h2></div>
    ${paper('selected')}
  </section>` : ''}
  <section class="outro">
    ${homepage.show_profile_links ? profiles : ''}
    ${contact ? '<p>'+contact+'</p>' : ''}
  </section>`,
  news: `<h1>news</h1>
  ${newsList(news)}`,
  blog: archive(false),
  law_blog: archive(true),
  teaching: `<h1>teaching</h1>
    <p class="intro-line">courses I've taught or assisted with.</p>
    <section><div class="section-head"><h2>Teaching Experience</h2></div>
    <h3>University of Colorado Boulder</h3>
    <ul class="courses">${courses.map(item=>'<li>'+item+'</li>').join('\n')}</ul></section>
    <section><div class="section-head"><h2>Course Materials</h2></div>
    <ul class="courses"><li><a href="/assets/pdf/course_materials/linearalgebra.pdf">Scribed Course Notes for MATH 2135: Linear Algebra for Mathematics Majors at CU Boulder, Taught by Robin Deeley</a></li></ul></section>`,
  symphonies: `<h1>symphonies</h1>
    <p class="intro-line">I love classical music, especially symphonic works. I have a preference towards works composed in the late-classical or romantic eras, but really I enjoy anything! Here, I provide a loose ranking of symphonies of which I have a good familiarity with. Please feel free to email me any recommendations, at ${site.music_email}!</p>
    <ol class="rankings">${symphonies.map(([composer, work])=>`
      <li><span>${composer}.</span> <i>${typeof work === 'number' ? 'Symphony No. '+work : work}</i></li>`).join('')}
    </ol>
    <p>While not a symphony, I’ve sung Carl Orff’s <i>Carmina Burana</i> as a Bass with the MIT Concert Choir and the MIT Symphony Orchestra. See the recording <a href="https://youtu.be/1PUM8MurbG4">here</a>!</p>`,
  publications: `<h1>publications</h1>
    <p class="intro-line">publications or preprints by categories in reversed chronological order. generated by jekyll-scholar.<br>
    unless otherwise stated, author order is alphabetical, as is conventional in theoretical computer science.</p>
    <section><div class="section-head"><h2>2026</h2></div>
    ${paper('publications')}</section>`
};



// A route records the public link independently of its on-disk index.html.
const diskPath = href => href === '/' ? '' : href.endsWith('index.html') ? href.slice(1,-10) : href.slice(1).replace(/\/?$/, '/');
export const routes = [];
for (const [key,title] of Object.entries(names)) {
  if (key !== 'cv') routes.push({key, title, path: diskPath(paths[key]), href: paths[key], section:key, independent:key==='voterdle', html:view[key]});
}

function collectJournal(section, posts) {
  const law=section==='law_blog';
  const prefix='/'+section;
  const groups=new Map();
  function addGroup(path, name, kind, item) {
    if (!groups.has(path)) groups.set(path, {name, kind, items:[]});
    groups.get(path).items.push(item);
    return path;
  }
  function addPage(href, title, html, layout) {
    const path=diskPath(href);
    const key=path.slice(0,-1).replaceAll('/','--').replaceAll("'","");
    routes.push({key,title,href,path,section,html,layout});
  }
  for (const post of posts) {
    const [date,title,slug,,,labels,category]=post;
    const year=date.slice(0,4);
    const yearPage=addGroup(prefix+'/'+year,year,'from this year',post);
    const tags=labels.map((tag,i)=>{
      const visible=tag+(!law && i<labels.length-1 ? ',' : '');
      const dest=addGroup(prefix+'/tag/'+tag,visible,'with this tag',post);
      return law ? visible : `<a href="${dest}">${visible}</a>`;
    });
    const categoryPage=addGroup(prefix+'/category/'+category,category,'in this category',post);
    const contents=readFileSync('articles/'+slug+'.html','utf8').trim();
    addPage(prefix+'/'+year+'/'+slug+'/',title,`<article class="post">
      <h1>${title}</h1>
      <p class="metadata">Created on <time datetime="${date}">${dateText(date,'long')}</time></p>
      <p class="metadata">${law?year:'<a href="'+yearPage+'">'+year+'</a>'}   ·   ${tags.join('   ')}   ·   ${law?category:'<a href="'+categoryPage+'">'+category+'</a>'}</p>
      <div class="prose">${contents}</div>
    </article>`,'article-page');
  }
  for (const [href,{name,kind,items}] of groups) {
    const list=items.map(([date,title,slug])=>`
      <li><time datetime="${date}">${dateText(date)}</time> <div><a href="${prefix}/${date.slice(0,4)}/${slug}/">${title}</a></div></li>`).join('');
    addPage(href,name,`<h1>${name}</h1>
    <p class="intro-line">an archive of posts ${kind}</p>
    <ul class="timeline archive">${list}
    </ul>`,'archive-page');
  }
}
collectJournal('blog',essays);
collectJournal('law_blog',lawEssays);

// Only the November 3 news entry links to this full-width application.
// Keep it separate from the set of names used to build the navigation.
routes.push({ key:'forecast', title:'2026 Midterm Forecast', section:'news',
  path:'election-forecast/', href:'/election-forecast/', independent:true });

renderAssets();
for (const {key, title:label, path, section, html:contents, layout, independent} of routes) {
  // Keep the two self-contained applications intact.
  if (independent) continue;
  const isHome=key==='about';
  const root='../'.repeat(path.split('/').filter(Boolean).length);
  const makeLink = ([slug, title]) => {
    const url=paths[slug];
    const active=slug===section;
    return `<a href="${escape(url)}"${active?' aria-current="page"':''}>${title}${active?' <span class="visually-hidden">(current)</span>':''}</a>`;
  };
  const items = config.navigation.map(id=>[id,names[id]]);
  const split = Math.ceil(items.length/2);
  const links = [items.slice(0,split),items.slice(split)].filter(group=>group.length).map(group => '<span>'+group.map(makeLink).join('\n        ')+'</span>').join('\n      ');
  const html = `<!doctype html>
<html lang="${site.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${site.keywords ? '<meta name="keywords" content="'+escape(site.keywords)+'">\n  ' : ''}${site.description ? '<meta name="description" content="'+escape(site.description)+'">\n  ' : ''}<title>${isHome ? '' : label + ' | '}${owner}</title>
  ${jekyll.enable_darkmode ? `<script>try{if(localStorage.getItem('abh-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>` : ''}
  <link rel="stylesheet" href="${root}assets/site.css">
  <script defer src="${root}assets/local.js"></script>
  <script defer src="${root}assets/site.js"></script>
</head>
<body>
  <header class="masthead"${jekyll.navbar_fixed ? '' : ' style="position:static"'}>
    <a class="frontispiece" href="/" aria-label="${owner}">
      <img class="portrait" src="${root}assets/${site.portrait}" width="771" height="1000" alt="${escape(site.portrait_alt)}" fetchpriority="high">
      ${isHome ? '' : '<span class="owner">'+owner+'</span>'}
    </a>
    <nav aria-label="Main">
      ${links}
    </nav>
  </header>
  <div class="reading">
  ${jekyll.enable_darkmode ? theme : ''}
  <main id="main" class="${isHome ? 'home' : 'subpage ' + section + (layout ? ' '+layout : '')}">
    ${contents}
    ${!isHome && campus.show_on_subpages ? river : ''}
  </main>
  <footer>
    <div class="signoff">© Copyright ${footer.copyright_year} ${escape(site.fullName)}.${footer.text ? ' '+footer.text : ''}${footer.last_updated ? ' Last updated: '+escape(footer.last_updated)+'.' : ''}</div>
  </footer>
  </div>
  ${jekyll.enable_medium_zoom ? `<dialog class="panorama" aria-label="MIT from the Charles River">
    <button type="button" aria-label="Close" class="close-view" autofocus>${glyph('<path d="m5 5 14 14M19 5 5 19"/>')}</button>
    <div class="landscape" role="img" aria-label="${escape(campus.description)}"></div>
  </dialog>` : ''}
</body>
</html>`;
  mkdirSync('dist/' + path, {recursive: true});
  const page = baseurl ? html.replace(/\b(href|data)="\/(?!\/)/g,(_,attr)=>attr+'="'+baseurl+'/') : html;
  writeFileSync('dist/' + path + 'index.html', withAnalytics(page) + '\n');
}
