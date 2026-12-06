import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const source = new URL('src/', root);
const output = new URL('dist/', root);
const read = (file) => readFile(new URL(file, source), 'utf8');

const [template, services, photographs] = await Promise.all([
  read('index.html'),
  read('services.json').then(JSON.parse),
  read('photographs.json').then(JSON.parse),
]);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const arrow = '<span class="arrow" aria-hidden="true">→</span>';
const imagePath = (file, width) => `./assets/images/${file}-${width}.webp`;
const requiredImages = new Set();

function photo({ file, alt }, { widths, sizes, ratio, priority = 'lazy' }) {
  const sources = widths.map((width) => {
    requiredImages.add(imagePath(file, width));
    return `${imagePath(file, width)} ${width}w`;
  });
  const width = widths.at(-1);
  const height = Math.round(width / ratio);
  const loading = priority === 'high' ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="${imagePath(file, widths[0])}" srcset="${sources.join(', ')}" sizes="${sizes}"
    width="${width}" height="${height}" alt="${escapeHtml(alt)}" ${loading}>`;
}

function serviceRow(service) {
  const { id, name, description, duration, price } = Object.fromEntries(
    Object.entries(service).map(([key, value]) => [key, escapeHtml(value)]),
  );
  return `<li class="service">
    <h3>${name}</h3>
    <p class="service-description">${description}</p>
    <span class="service-duration">${duration}</span>
    <span class="service-price">${price}</span>
    <a class="text-action service-action" href="#kontakt" data-booking="${id}" aria-label="Vybrat: ${name}">Vybrat ${arrow}</a>
  </li>`;
}

function bookingOption(service) {
  const { id, name, duration, price } = Object.fromEntries(
    Object.entries(service).map(([key, value]) => [key, escapeHtml(value)]),
  );
  return `<label class="booking-option">
    <input type="radio" name="service" value="${id}" data-price="${price}" data-duration="${duration}">
    <span>${name}</span>
  </label>`;
}

function galleryPhoto(photograph, index) {
  const { file, caption } = photograph;
  const full = imagePath(file, 1120);
  requiredImages.add(full);
  const sizes = index % 2 === 0
    ? '(max-width: 559px) calc(100vw - 40px), (max-width: 1360px) 52vw, 680px'
    : '(max-width: 559px) calc(100vw - 40px), (max-width: 1360px) 40vw, 510px';
  return `<li class="gallery-item gallery-item--${file}">
    <a class="gallery-link" href="${full}" data-gallery aria-label="Zvětšit: ${escapeHtml(caption)}">
      <span class="gallery-frame">${photo(photograph, { widths: [400, 720, 960], sizes, ratio: 4 / 5 })}</span>
      <span class="gallery-caption"><span data-caption>${escapeHtml(caption)}</span>${arrow}</span>
    </a>
  </li>`;
}

const content = new Map([
  ['HERO', photo(photographs.hero, {
    widths: [400, 760, 1120],
    sizes: '(max-width: 859px) calc(100vw - 2 * clamp(20px, 5.55vw, 80px)), (max-width: 1440px) 50vw, 720px',
    ratio: 4 / 5,
    priority: 'high',
  })],
  ['SERVICES', services.map(serviceRow).join('\n')],
  ['BOOKING_OPTIONS', services.map(bookingOption).join('\n')],
  ['GALLERY', photographs.gallery.map(galleryPhoto).join('\n')],
  ['SALON', photo(photographs.salon, {
    widths: [400, 720, 1128],
    sizes: '(max-width: 759px) calc(100vw - 2 * clamp(20px, 5.55vw, 80px)), (max-width: 1440px) 49vw, 665px',
    ratio: 3 / 2,
  })],
]);

await Promise.all([...requiredImages].map((path) => access(new URL(path, source))));
const html = template.replace(/<!-- ([A-Z_]+) -->/g, (marker, name) => content.get(name) ?? marker);

await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', output), html),
  ...['styles.css', 'app.js', 'assets', 'favicon.svg'].map((file) => (
    cp(new URL(file, source), new URL(file, output), { recursive: true })
  )),
]);

console.log('Produkční web je připravený v dist/.');
