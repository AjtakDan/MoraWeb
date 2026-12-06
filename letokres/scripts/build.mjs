import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const read = (file) => readFile(new URL(file, source), 'utf8');
const [template, catalogue] = await Promise.all([
  read('index.html'),
  read('catalogue.json').then(JSON.parse),
]);

const photos = new Set();

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function imagePath(file, width) {
  const relative = `./assets/images/${file}-${width}.webp`;
  photos.add(relative);
  return relative;
}

function sourceSet(file, widths) {
  return widths.map((width) => `${imagePath(file, width)} ${width}w`).join(', ');
}

function photo(file, alt, { widths, sizes, ratio = 1.5, hero = false }) {
  const width = widths.at(-1);
  const height = Math.round(width / ratio);
  const loading = hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="${imagePath(file, widths[0])}" srcset="${sourceSet(file, widths)}" sizes="${sizes}"
    width="${width}" height="${height}" alt="${escapeHtml(alt)}" ${loading}>`;
}

function hero() {
  const mobile = sourceSet('hero-mobile', [480, 800, 960]);
  const desktop = photo('hero', 'Zaoblená dubová hrana kuchyňského ostrůvku před matně zelenými skříněmi', {
    widths: [720, 1080, 1536],
    sizes: '(max-width: 1440px) 60vw, 880px',
    hero: true,
  });
  return `<picture class="hero-picture">
    <source media="(max-width: 849px)" srcset="${mobile}"
      sizes="calc(100vw - 2 * clamp(20px, 5.55vw, 80px))" width="960" height="768">
    ${desktop}
  </picture>`;
}

function projectCard(project, group) {
  const { id, name, material, description, alt } = project;
  const key = escapeHtml(id);
  const detailPhoto = imagePath(id, 1440);
  const thumbnail = photo(id, alt, {
    widths: [360, 720, 1080],
    sizes: '(max-width: 679px) calc(100vw - 2 * clamp(20px, 5.55vw, 80px)), (max-width: 1440px) 51vw, 750px',
  });
  return `<article class="project" data-project data-type="${escapeHtml(group.id)}" data-detail-image="${detailPhoto}">
    <div class="project-picture">${thumbnail}</div>
    <div class="project-heading">
      <div>
        <h3 id="navrh-${key}" tabindex="-1"><a class="project-link" href="#navrh-${key}">${escapeHtml(name)}</a></h3>
        <p class="project-material">${escapeHtml(material)}</p>
      </div>
      <span class="project-arrow arrow" aria-hidden="true">↗</span>
    </div>
    <p class="project-description">${escapeHtml(description)}</p>
  </article>`;
}

function filter({ id, label }) {
  return `<button class="filter" type="button" data-filter="${escapeHtml(id)}" aria-pressed="${id === 'all'}" aria-controls="projekty">${escapeHtml(label)}</button>`;
}

const markup = new Map([
  ['HERO', hero()],
  ['FILTERS', [{ id: 'all', label: 'Vše' }, ...catalogue].map(filter).join('\n')],
  ['PROJECTS', catalogue.flatMap((group) => group.projects.map((project) => projectCard(project, group))).join('\n')],
  ['REQUEST_TYPES', [...catalogue, { id: 'jina', requestLabel: 'Jiná zakázka' }].map(({ id, requestLabel }) => (
    `<option value="${escapeHtml(id)}">${escapeHtml(requestLabel)}</option>`
  )).join('\n')],
  ['WORKSHOP', photo('dilna', 'Hobliny na pracovním stole a svěrka u nedokončeného rohu dubové zásuvky', {
    widths: [360, 720, 1080, 1440],
    sizes: '(max-width: 1440px) 89vw, 1280px',
  })],
  ['SHARE_IMAGE', imagePath('hero-share', 1200)],
]);

const html = template.replace(/<!-- ([A-Z_]+) -->/g, (marker, name) => markup.get(name) ?? marker);
await Promise.all([...photos].map((path) => access(new URL(path, source))));
await mkdir(dist, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', dist), html),
  ...['styles.css', 'app.js', 'favicon.svg', 'assets'].map((file) => (
    cp(new URL(file, source), new URL(file, dist), { recursive: true })
  )),
]);

console.log('Produkční web Letokres je připravený v dist/.');
