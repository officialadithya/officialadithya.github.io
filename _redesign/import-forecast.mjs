// Import the original single-file export, keeping its application and JSON inline.
// Run only when replacing the snapshot, e.g. node import-forecast.mjs path/to/forecast.html
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {owner, baseurl} from './config.mjs';
import {withAnalytics} from './analytics.mjs';
import {strict as assert} from 'node:assert';

const src=process.argv[2];
assert(src, 'Pass the path to the original forecast HTML.');
const raw=readFileSync(src,'utf8');
assert(!raw.includes('forecast.css'), 'Use the unmodified HTML export.');
assert(raw.includes('<script type="module">') && raw.includes('<div id="root"></div>'));
for (const key of ['forecast','history','races','inputs','results']) {
  const start='<script type="application/json" id="data:'+key+'.json">';
  const data=raw.split(start)[1]?.split('</script>')[0];
  assert(data && JSON.parse(data), 'Expected inline '+key+' data');
}
const back=`<div class="edition">
      <nav aria-label="Site">
        <a href="${baseurl}/" class="signature">${owner}</a>
        <a href="${baseurl}/news/" class="news-link">news</a>
      </nav>
    </div>`;
const style=`<meta name="robots" content="noindex, nofollow" />
    <link rel="stylesheet" href="../assets/forecast.css" />
    <script defer src="../assets/local.js"></script>`;
const page=raw
  .replace(/^[ \t]*<meta name="claude:search" [^>]+>\s*/m, '    ')
  .replace('</head>',style+'\n  </head>')
  .replace('<body>', ()=>'<body>\n    '+back)
  .replaceAll('"electionforecast:theme"', '"abh-theme"');
assert(page.includes('class="edition"') && page.includes('name="robots"') && page.includes('"abh-theme"'));
mkdirSync('dist/election-forecast',{recursive:true});
writeFileSync('dist/election-forecast/index.html',withAnalytics(page));
