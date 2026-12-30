// Read configuration once per build, using the YAML library included with Ruby.
// Only static HTML, CSS, JavaScript, and assets go into the deployed site.
import {spawnSync} from 'node:child_process';
import {readFileSync, statSync, existsSync} from 'node:fs';

// In the GitHub Pages checkout Jekyll and this generator share the root file.
// In the portable package use the included config.yaml.
const directory = new URL('.', import.meta.url);
const parent = new URL('../_config.yml', directory);
const installed = directory.pathname.endsWith('/_redesign/') && existsSync(parent);
const filename = installed ? '../_config.yml' : 'config.yaml';
const readYaml = `
begin
  text = STDIN.read
  docs = YAML.parse_stream(text)
  abort "expected one YAML document" unless docs.children.size == 1
  docs.each do |node|
    next unless node.is_a?(Psych::Nodes::Mapping)
    seen = {}
    node.children.each_slice(2) do |key, _|
      abort "use simple keys on line #{key.start_line + 1}" unless key.scalar?
      abort "duplicate key #{key.value} on line #{key.start_line + 1}" if seen.key?(key.value)
      seen[key.value] = true
    end
  end
  puts JSON.generate(YAML.safe_load(text))
rescue Psych::Exception => e
  abort e.message
end
`;
function fail(path, message) {
  throw new Error(filename + (path ? ' → '+path : '') + ': ' + message);
}

const yaml = spawnSync('ruby', ['-rjson','-ryaml','-e',readYaml], {
  input:readFileSync(new URL(filename,directory)), encoding:'utf8'
});
if (yaml.error) fail('', 'Ruby is required to read YAML. '+yaml.error.message);
if (yaml.status !== 0) fail('', yaml.stderr.trim());
export const jekyll = JSON.parse(yaml.stdout);
if (!jekyll || typeof jekyll !== 'object' || Array.isArray(jekyll)) fail('', 'expected a Jekyll configuration');
const str = x => typeof x==='string' && !/[\u0000-\u001f]/u.test(x);
const nonempty = x => str(x) && Boolean(x.trim());
const bool = x => typeof x==='boolean';
const color = x => str(x) && /^#[\da-f]{6}$/i.test(x);
const mail = x => str(x) && /^[\w.+%-]+@[\w.-]+\.[a-z]{2,}$/i.test(x);
const url = x => {
  if(!str(x) || !/^https?:\/\/[^\s"'<>\\]+$/i.test(x)) return false;
  try {
    const parsed=new URL(x);
    return !parsed.username && !parsed.password;
  } catch { return false; }
};
const origin = x => url(x) && x.replace(/\/$/,'')===new URL(x).origin;
const cv = x => url(x) || (str(x) && /^\/(?!\/)[a-zA-Z0-9_./%+-]+$/.test(x) && !x.split('/').includes('..'));
const image = x => str(x) && /^[\w-][\w.-]*\.(?:webp|png|avif|jpe?g)$/i.test(x) &&
  statSync(new URL('./assets/'+x, import.meta.url), {throwIfNoEntry:false})?.isFile();
const font = x => str(x) && /^[\p{L}\p{N}][\p{L}\p{N} -]*$/u.test(x);
const count = x => Number.isSafeInteger(x) && x >= 0;
const year = x => Number.isInteger(x) && x >= 1000 && x <= 9999;
const menuIds = new Set(['about','cv','publications','teaching','news','voterdle','blog','law_blog','symphonies']);
const menu = x => Array.isArray(x) && x.length > 0 && x.every(k=>menuIds.has(k)) && x.length===new Set(x).size;

const messages = {
  nonempty:'use nonempty text', str:'use quoted text', bool:'use true or false',
  mail:'use an email address', url:'use a full HTTP or HTTPS URL', origin:'use a site origin such as https://example.org',
  cv:'use a path beginning with / or a full URL',
  count:'use a whole number of 0 or more', year:'use a four-digit year',
  font:'use a font family name', color:'use a quoted six-digit hex color such as "#750014"',
  image:'choose an existing JPG, PNG, AVIF, or WebP filename in assets/',
  menu:'list one or more unique page IDs from '+[...menuIds].join(', ')
};
function validate(value, schema, path='') {
  if(typeof schema==='function') {
    if(!schema(value)) fail(path,messages[schema.name]);
    return;
  }
  if(!value || typeof value!=='object' || Array.isArray(value)) fail(path,'expected a group of settings');
  if(path.startsWith('redesign.')) for(const k of Object.keys(value)) if(!Object.hasOwn(schema,k)) fail(path+k,'unknown setting');
  for(const [k,rule] of Object.entries(schema)) {
    if(!Object.hasOwn(value,k)) fail(path+k,'missing setting');
    validate(value[k],rule,path+k+(typeof rule==='function'?'':'.'));
  }
}

// Leave settings for Jekyll and its plugins intact. A blank field in the
// original _config.yml is a YAML null, including a blank announcements limit.
const optional = check => x => x==null || x==='' || check(x);
function setting(key, check, message) {
  if(!check(jekyll[key])) fail(key,message || messages[check.name]);
}
const handle = x => str(x) && /^[A-Za-z0-9_.-]+$/.test(x);
const text = x => x == null ? '' : String(x).trim();
const fullName = ['first_name','middle_name','last_name'].map(k=>text(jekyll[k])).filter(Boolean).join(' ');
const title = text(jekyll.title);
const displayName = title && title!=='blank' ? title : fullName;
if(!displayName) fail('title','set a title or a name');
setting('url',origin);
setting('baseurl',optional(x=>str(x) && /^\/(?:[\w-]+\/?)*$/.test(x)), 'leave blank or use a path such as /personal');
setting('email',mail);
if (jekyll.enable_google_analytics != null) setting('enable_google_analytics',bool);
if (jekyll.enable_google_analytics) {
  setting('google_analytics',v => str(v) && /^G-[A-Z0-9]+$/.test(v),
    'enter the GA4 measurement ID beginning with G- or disable enable_google_analytics');
}
setting('lang',x=>str(x) && /^[a-zA-Z0-9-]+$/.test(x),'use a language code');
for(const k of ['last_updated','enable_darkmode','enable_medium_zoom','navbar_fixed']) setting(k,bool);
for(const k of ['scholar_userid','linkedin_username','instagram_id','x_username','bluesky_url','github_username','orcid_id'])
  setting(k,optional(x=>handle(String(x)) || (k==='bluesky_url' && url(x))),'enter a profile ID or leave blank');
for(const k of ['display_tags','display_categories','law_blog_display_tags','law_blog_display_categories'])
  setting(k,optional(xs=>Array.isArray(xs) && xs.every(nonempty)),'enter a list of labels or leave blank');
if(!bool(jekyll.announcements?.enabled)) fail('announcements.enabled',messages.bool);
if(!optional(count)(jekyll.announcements.limit)) fail('announcements.limit',messages.count+' or leave blank');

// These are also the fallbacks when reading the original Jekyll file without
// the optional redesign section. Page text and published URLs stay stable.
const defaults={
  profile:{image:'adithya.jpg',alt:'adithya.jpg'},
  affiliation:'MIT EECS',music_email:'mahler@mit.edu',
  show_music_note:true,selected_papers:true,social:true,navigation:[...menuIds],cv_path:'/assets/pdf/resume/cv.pdf',
  law_blog_name:'animus curiae',law_blog_description:"adithya's blog on topics in law, politics, and democracy.",
  campus:{image:'charles.webp',show_on_homepage:true,show_on_subpages:true,
    description:'Sailboats on the Charles River in front of MIT’s Great Dome and Stata Center'},
  font:'EB Garamond',accent:'#750014',background:'#fffdf9',
  dark_accent:'#ffa8b3',dark_navigation:'#540010',dark_background:'#191617',
  footer_timezone:'America/Denver',copyright_year:null,last_updated_date:null
};
const d={...defaults,...jekyll.redesign};
// Earlier packages exposed two lab fields. Ignore stale copies in installed repositories.
delete d.lab;
delete d.lab_url;
for(const key of ['profile','campus']) d[key]={...defaults[key],...d[key]};
const today=new Date();
const calendar = {timeZone:d.footer_timezone};
d.copyright_year ??= Number(today.toLocaleDateString('en-US',{...calendar,year:'numeric'}));
d.last_updated_date ||= today.toLocaleDateString('en-US',{...calendar,month:'long',day:'2-digit',year:'numeric'});
validate(d,{
  profile:{image,alt:str}, affiliation:nonempty,music_email:mail,
  show_music_note:bool,selected_papers:bool,social:bool,navigation:menu,cv_path:cv,
  law_blog_name:nonempty,law_blog_description:str,
  campus:{image, show_on_homepage:bool, show_on_subpages:bool, description:nonempty},
  font,accent:color,background:color,dark_accent:color,dark_navigation:color,dark_background:color,
  footer_timezone:nonempty,copyright_year:year,last_updated_date:str
},'redesign.');

const link=(key,prefix)=>text(jekyll[key]) ? prefix+text(jekyll[key]) : '';
export const baseurl=text(jekyll.baseurl).replace(/\/$/,'');
export const config={
  site:{
    name:displayName, fullName:fullName||displayName, url:jekyll.url.replace(/\/$/,'')+baseurl,
    lang:jekyll.lang, description:text(jekyll.description), keywords:text(jekyll.keywords),
    email:jekyll.email, music_email:d.music_email, affiliation:d.affiliation,
    portrait:d.profile.image,portrait_alt:d.profile.alt,contact_note:text(jekyll.contact_note)
  },
  links:{
    cv:d.cv_path,
    google_scholar:link('scholar_userid','https://scholar.google.com/citations?user='),
    linkedin:link('linkedin_username','https://www.linkedin.com/in/'),
    x:link('x_username','https://twitter.com/'),
    instagram:link('instagram_id','https://instagram.com/'),
    bluesky:url(jekyll.bluesky_url) ? jekyll.bluesky_url : link('bluesky_url','https://bsky.app/profile/'),
    github:link('github_username','https://github.com/'), orcid:link('orcid_id','https://orcid.org/')
  },
  navigation:d.navigation,
  homepage:{
    news_count:jekyll.announcements.enabled ? (jekyll.announcements.limit ?? Infinity) : 0,
    show_music_note:d.show_music_note, show_selected_publications:d.selected_papers, show_profile_links:d.social
  },
  campus:d.campus, appearance:d,
  blog:{name:text(jekyll.blog_name),description:text(jekyll.blog_description),
    tags:jekyll.display_tags||[],categories:jekyll.display_categories||[]},
  law_blog:{name:d.law_blog_name,description:d.law_blog_description,
    tags:jekyll.law_blog_display_tags||[],categories:jekyll.law_blog_display_categories||[]},
  footer:{copyright_year:d.copyright_year,last_updated:jekyll.last_updated ? d.last_updated_date : '',
    // Also respect the removed credit if importing the unedited al-folio file.
    text:text(jekyll.footer_text).replace(/Powered by <a href="https:\/\/jekyllrb\.com\/"[^>]*>Jekyll<\/a> with <a [^>]*>al-folio<\/a> theme\.\s*/,'')}
};
export const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const owner = escape(config.site.name);
export const imageMime = path => 'image/'+path.split('.').at(-1).toLowerCase().replace(/^jpg$/,"jpeg").replace(/^ico$/,"x-icon").replace(/^svg$/,"svg+xml");
