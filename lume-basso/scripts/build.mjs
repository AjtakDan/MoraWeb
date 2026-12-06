import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { displayTime } from '../src/reservation-time.js';

const source = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const read = (file) => readFile(new URL(file, source), 'utf8');
const readData = (file) => read(file).then(JSON.parse);
const [template, menu, hours, photos] = await Promise.all([
  read('index.html'), readData('menu.json'), readData('hours.json'), readData('photographs.json'),
]);

const prices = new Intl.NumberFormat('cs-CZ');
const dishes = new Map(menu.flatMap((group) => group.dishes).map((dish) => [dish.id, dish]));
const photoFiles = new Set();
const arrow = '<span class="arrow" aria-hidden="true">→</span>';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function imagePath(file, width) {
  const relative = `./assets/images/${file}-${width}.webp`;
  photoFiles.add(relative);
  return relative;
}

function sourceSet(file, widths) {
  return widths.map((width) => `${imagePath(file, width)} ${width}w`).join(', ');
}

function image({ file, alt }, { widths, ratio, sizes, priority = false }) {
  const max = widths.at(-1);
  const loading = priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="${imagePath(file, widths[0])}" srcset="${sourceSet(file, widths)}" sizes="${sizes}"
    width="${max}" height="${Math.round(max / ratio)}" alt="${escapeHtml(alt)}" ${loading}>`;
}

function hero() {
  const desktop = image(photos.hero, { widths: [768, 1152, 1536], ratio: 3 / 2, sizes: '100vw', priority: true });
  const mobile = sourceSet('hero-mobile', [480, 800, 960]);
  return `<picture class="hero-photo">
    <source media="(max-width: 699px)" srcset="${mobile}" sizes="100vw" width="960" height="750">
    ${desktop}
  </picture>`;
}

function dishContent({ name, description, price }, heading = 'h4') {
  return `<${heading} class="dish-name">${escapeHtml(name)}</${heading}>
    <p class="dish-description">${escapeHtml(description)}</p>
    <span class="price">${prices.format(price)}&nbsp;Kč</span>`;
}

function menuSection({ id, name, dishes }) {
  const key = escapeHtml(id);
  return `<section class="menu-category" data-category="${key}" aria-labelledby="menu-${key}">
    <h3 id="menu-${key}">${escapeHtml(name)}</h3>
    <ul class="dish-list" role="list">
      ${dishes.map((dish) => `<li class="dish">${dishContent(dish)}</li>`).join('\n      ')}
    </ul>
  </section>`;
}

function filter({ id, name }) {
  return `<button type="button" class="filter" data-filter="${escapeHtml(id)}" aria-pressed="${id === 'all'}" aria-controls="menu-categories">${escapeHtml(name)}</button>`;
}

function specialty(photo) {
  return `<li class="specialty">
    <div class="specialty-photo">${image(photo, {
      widths: [360, 640, 960], ratio: 4 / 5,
      sizes: '(max-width: 679px) calc(100vw - 2 * clamp(20px, 5.55vw, 80px)), (max-width: 1440px) 29vw, 410px',
    })}</div>
    <div class="dish">${dishContent(dishes.get(photo.dish), 'h3')}</div>
  </li>`;
}

function thumbnail(photo) {
  const caption = photo.caption ?? dishes.get(photo.dish).name;
  const portrait = photo.file === 'tajarin';
  const fullWidth = portrait ? 1120 : 1440;
  const fullHeight = portrait ? 1400 : 960;
  return `<li>
    <a class="gallery-link" data-gallery data-width="${fullWidth}" data-height="${fullHeight}"
      href="${imagePath(photo.file, fullWidth)}" aria-label="Zvětšit: ${escapeHtml(caption)}">
      <span class="gallery-frame">${image(photo, {
        widths: portrait ? [360, 640, 960] : [360, 720, 1080],
        ratio: portrait ? 4 / 5 : 3 / 2,
        sizes: '(max-width: 759px) 43vw, (max-width: 1440px) 21vw, 305px',
      })}</span>
      <span class="gallery-caption"><span data-caption>${escapeHtml(caption)}</span>${arrow}</span>
    </a>
  </li>`;
}

function hoursRow({ days, open, close, name }) {
  const interval = open ? `${displayTime(open)}–${displayTime(close)}` : 'Zavřeno';
  return `<div data-days="${days.join(',')}" data-open="${escapeHtml(open ?? '')}" data-close="${escapeHtml(close ?? '')}">
    <dt>${escapeHtml(name)}</dt><dd>${interval}</dd>
  </div>`;
}

const markup = new Map([
  ['HERO', hero()],
  ['FILTERS', [{ id: 'all', name: 'Vše' }, ...menu].map(filter).join('\n')],
  ['MENU_GROUPS', menu.map(menuSection).join('\n')],
  ['SPECIALTIES', [photos.tajarin, photos.veal, photos.dessert].map(specialty).join('\n')],
  ['INTERIOR', image(photos.interior, {
    widths: [360, 720, 1080, 1440], ratio: 3 / 2,
    sizes: '(max-width: 759px) calc(100vw - 2 * clamp(20px, 5.55vw, 80px)), (max-width: 1440px) 49vw, 690px',
  })],
  ['GALLERY', [photos.tajarin, photos.interior, photos.kitchen, photos.table].map(thumbnail).join('\n')],
  ['HOURS', hours.map(hoursRow).join('\n')],
  ['SHARE_IMAGE', imagePath('hero-share', 1200)],
]);

const html = template.replace(/<!-- ([A-Z_]+) -->/g, (marker, name) => markup.get(name) ?? marker);
await Promise.all([...photoFiles].map((file) => access(new URL(file, source))));
await mkdir(dist, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', dist), html),
  ...['styles.css', 'app.js', 'reservation-time.js', 'favicon.svg', 'assets'].map((file) => (
    cp(new URL(file, source), new URL(file, dist), { recursive: true })
  )),
]);

console.log('Produkční web Lume Basso je připravený v dist/.');
