import {readFile, writeFile, cp, mkdir, rm} from 'node:fs/promises';
import {resolve,dirname,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(resolve(root,p),'utf8');
const data=async name=>JSON.parse(await read('data/'+name+'.json'));
const projects=await data('projects');
const publishedUrl = 'https://ajtakdan.github.io/MoraWeb/';
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav=['Portfolio','Jak weby vznikly'].map((n,i)=>'<a href="#'+['portfolio','postup'][i]+'">'+n+'</a>').join('');
const logo='<a class="logo" href="#nahoru" aria-label="MoraWeb, zpět nahoru">Mora<span class="w">W</span>eb</a>';
const entries=Object.entries;
function previewPath(project, mode, width) {
  const { stem = mode } = project.previews[mode];
  return `assets/${project.id}-${stem}-${width}.webp`;
}

function shot(project, mode) {
  const { widths, height, alt } = project.previews[mode];
  const maxWidth = widths.at(-1);
  const narrowWidth = 'calc(100vw - 40px)';
  let desktopWidth = 'min(92vw, 1320px)';
  if (mode === 'mobil') desktopWidth = '390px';
  if (mode === 'desktop' && project.id === 'tichy-strih') desktopWidth = 'min(38vw, 550px)';
  if (mode === 'desktop' && project.id === 'letokres') desktopWidth = 'min(54vw, 770px)';
  const sizes = `(max-width: 700px) ${narrowWidth}, ${desktopWidth}`;
  const srcset = widths.map(width => `${previewPath(project, mode, width)} ${width}w`).join(', ');
  return `<img src="${previewPath(project, mode, widths[0])}" srcset="${srcset}" sizes="${sizes}"
    width="${maxWidth}" height="${height}" alt="${e(alt)}" loading="lazy" decoding="async">`;
}

function full(project, mode) {
  return previewPath(project, mode, project.previews[mode].widths.at(-1));
}
function block(p){
 const modes=Object.keys(p.previews);const first=modes[0];
 return '<article class="project" id="'+p.id+'" tabindex="-1"><div class="project-title"><p class="meta">'+e(p.field)+'</p><h3>'+e(p.name)+'</h3></div><div class="preview">'+(first?'<div class="stage" data-mode="'+first+'">'+modes.map((m,j)=>'<a href="'+full(p,m)+'" data-shot="'+m+'" '+(j?'hidden':'')+' aria-label="Zvětšit náhled '+e(p.name)+' – '+m+'">'+shot(p,m)+'</a>').join('')+'</div>':'<p>Náhled zatím není k dispozici</p>')+(modes.length>1?'<div class="switch" hidden>'+modes.map((m,j)=>'<button data-mode="'+m+'" aria-pressed="'+(!j)+'">'+(m==='desktop'?'Počítač':'Mobil')+'</button>').join('')+'</div>':'')+'</div><div class="desc"><p>'+e(p.description)+'</p>'+(p.url?'<a class="link" href="'+e(p.url)+'">Otevřít '+e(p.name)+' ↗</a>':first?'<a href="'+full(p,first)+'">Zobrazit náhled</a>':'')+'</div></article>'
}
const steps = {
  'Strategie': 'Pro každý fiktivní podnik jsme určili návštěvníky webu a hlavní úkol, který mají zvládnout.',
  'Prompt engineering': 'Záměr se rozpracoval do zadání pro vzhled, obsah, interakce a kritéria pro kontrolu.',
  'Vývoj': 'AI agent podle zadání vytvořil a upravoval šablony, styly, skripty a statický build.',
  'Kontrola': 'Ukázky se kontrolovaly v prohlížeči na mobilu i počítači, včetně odkazů a hlavních interakcí.',
};
const faq = {
  'Co je MoraWeb?': 'Nekomerční portfolio pěti webů vytvořených s výraznou pomocí AI.',
  'Jak se zapojila AI?': 'AI pomáhala se zadáním, generováním kódu a ilustračních snímků i s ověřováním výsledku.',
  'Co se stane při vyzkoušení rezervace nebo poptávky?': 'Interakce probíhají jen v prohlížeči. Ukázky neposílají poptávky ani nevytvářejí rezervace nebo členství.',
};
const hero = `<a class="signature" href="#tichy-strih" aria-label="Tichý střih – prohlédnout projekt">
  <div class="hero-art">
    <picture class="hero-screen">
      <source media="(max-width:700px)" srcset="assets/tichy-strih-mobil-390.webp">
      <img src="assets/tichy-strih-desktop-880.webp" srcset="assets/tichy-strih-desktop-880.webp 880w, assets/tichy-strih-desktop-1440.webp 1440w" sizes="52vw" width="1440" height="900" fetchpriority="high" alt="Tichý střih – web kadeřnictví s portrétem v úvodu">
    </picture>
    <img class="hero-phone" src="assets/tichy-strih-mobil-240.webp" width="240" height="519" alt="">
  </div>
  <span class="art-caption">Tichý střih <span aria-hidden="true">↗</span></span>
</a>`;
const t={NAV:nav,LOGO:logo,HERO:hero,INTRO:(projects.length===4?'Čtyři demonstrační weby pro čtyři různé obory.':'Demonstrační weby pro různé obory.'),
INDEX:projects.map((p,i)=>'<a href="#'+p.id+'"><small>'+String(i+1).padStart(2,'0')+'</small>'+e(p.name)+' <span aria-hidden="true">↓</span></a>').join(''),PROJECTS:projects.map(block).join(''),
STEPS:entries(steps).map(([k,v],i)=>'<li><small>0'+(i+1)+'</small><h3>'+k+'</h3><p>'+v+'</p></li>').join(''),
FAQ:entries(faq).map(([k,v])=>'<details><summary>'+k+'</summary><p>'+v+'</p></details>').join(''),
ROBOTS:'noindex, follow',CANONICAL:'<link rel="canonical" href="'+e(publishedUrl)+'">',SHARE:new URL('assets/share.jpg',publishedUrl).href};
await rm(resolve(root,'dist'),{recursive:true,force:true});
await mkdir(resolve(root,'dist'),{recursive:true});await cp(resolve(root,'src'),resolve(root,'dist'),{recursive:true});
await writeFile(resolve(root,'dist/index.html'),(await read('src/index.html')).replace(/{{([A-Z]+)}}/g,(_,k)=>t[k]));
const output = resolve(root, 'dist');
for (const project of projects) {
  if (!project.source || !project.url) continue;
  const destination = resolve(output, project.url);
  await cp(resolve(root, project.source), destination, { recursive: true });
  const page = resolve(destination, 'index.html');
  const html = await readFile(page, 'utf8');
  // Keep the link portable when the full portfolio is hosted under a prefix.
  const homepage = relative(destination, output).split(sep).join('/');
  const withReturn = html.replace(
    /data-portfolio-return hidden href="[^"]*"/,
    `data-portfolio-return href="${e(homepage)}/#${e(project.id)}"`,
  );
  if (withReturn !== html) await writeFile(page, withReturn);
}
