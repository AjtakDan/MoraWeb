import { access, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../src/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const read = (file) => readFile(new URL(file, source), 'utf8');
const readData = (file) => read(file).then(JSON.parse);
const [template, membership, schedule, photos] = await Promise.all([
  read('index.html'), readData('membership.json'), readData('schedule.json'), readData('photographs.json'),
]);
const requiredImages = new Set();
const number = new Intl.NumberFormat('cs-CZ');
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function pathFor(id, width) {
  const relative = `./assets/images/${id}-${width}.webp`;
  requiredImages.add(relative);
  return relative;
}

function sourceSet(id, widths) {
  return widths.map((width) => `${pathFor(id, width)} ${width}w`).join(', ');
}

function photo(id, { widths, sizes, priority = false }) {
  const max = widths.at(-1);
  return `<img src="${pathFor(id, widths[0])}" srcset="${sourceSet(id, widths)}" sizes="${sizes}"
    width="${max}" height="${Math.round(max / 1.5)}" alt="${escapeHtml(photos[id].alt)}"
    ${priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

function hero() {
  return `<picture class="hero-picture">
    <source media="(max-width: 759px)" srcset="${sourceSet('hero-mobile', [480, 800, 960])}"
      sizes="calc(100vw - 2 * clamp(20px, 5.55vw, 80px))" width="960" height="768">
    ${photo('hero', { widths: [720, 1080, 1536], sizes: '(max-width: 1440px) 48vw, 700px', priority: true })}
  </picture>`;
}

function period({ id, label, priceLabel }) {
  return `<label class="period"><input type="radio" name="pricing-period" value="${id}" data-price-label="${escapeHtml(priceLabel)}" ${id === '1' ? 'checked' : ''}><span>${escapeHtml(label)}</span></label>`;
}

function price(value) {
  return `${number.format(value)}&nbsp;Kč`;
}

function planCard(plan) {
  return `<article class="plan" data-plan="${escapeHtml(plan.id)}"
      ${membership.periods.map(({ id }) => `data-price-${id}="${plan.prices[id]}"`).join(' ')}>
    <h3>${escapeHtml(plan.name)}</h3>
    <div class="plan-price"><strong data-amount>${price(plan.prices['1'])}</strong><span data-period-label>${membership.periods[0].priceLabel}</span></div>
    <p class="price-fallback">Celkem za 3 měsíce <strong>${price(plan.prices['3'])}</strong></p>
    <ul class="plan-benefits" role="list">
      <li><span>Trénink</span>${escapeHtml(membership.training)}</li>
      <li><span>Lekce</span>${escapeHtml(plan.classes)}</li>
    </ul>
    <a class="button plan-cta" href="#formular" data-choose-plan aria-label="Vybrat plán ${escapeHtml(plan.name)}">Vybrat plán ${arrow}</a>
  </article>`;
}

function zone(id) {
  const data = photos[id];
  const sizes = id === 'strength'
    ? '(max-width: 759px) 89vw, (max-width: 1440px) 52vw, 735px'
    : '(max-width: 759px) 89vw, (max-width: 1440px) 37vw, 520px';
  return `<article class="zone zone--${id}">
    <div class="zone-image">${photo(id, { widths: [360, 720, 1080], sizes })}</div>
    <div class="zone-copy"><h3>${escapeHtml(data.zone ?? data.name)}</h3><p>${escapeHtml(data.intro)}</p></div>
  </article>`;
}

const displayTime = (time) => time.replace(/^0/, '').replace(':', '.');
const asMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

function dayGroup(day) {
  const hours = schedule.hours.find((row) => row.days.includes(day.id));
  const slots = day.slots.map(([time, id]) => {
    const event = schedule.classes[id];
    if (!hours || !event || asMinutes(time) < asMinutes(hours.open)
        || asMinutes(time) + event.duration > asMinutes(hours.close)) {
      throw new Error(`Lekce ${id} v den ${day.name} je mimo otevírací dobu nebo chybí v katalogu.`);
    }
    return `<li class="lesson"><time datetime="${time}">${displayTime(time)}</time>
      <details class="lesson-info"><summary><span>${escapeHtml(event.name)}</span><span class="lesson-length">${event.duration} min</span></summary>
        <p>${escapeHtml(event.description)}</p>
      </details></li>`;
  });
  const body = slots.length ? `<ul role="list">${slots.join('\n')}</ul>`
    : '<p class="no-lessons">V neděli nejsou v ukázkovém rozvrhu skupinové lekce. Pro vlastní trénink platí víkendová otevírací doba.</p>';
  return `<section class="day" data-day="${day.id}" data-count="${day.slots.length}" aria-labelledby="day-${day.id}">
    <h3 id="day-${day.id}">${escapeHtml(day.name)}</h3>${body}
  </section>`;
}

function dayFilter({ id, label, name }) {
  return `<button class="day-filter" type="button" data-filter="${id}" ${name ? `aria-label="${escapeHtml(name)}"` : ''}
    aria-pressed="${id === 'all'}" aria-controls="tyden">${escapeHtml(label)}</button>`;
}

function galleryPhoto(id) {
  return `<li><a class="gallery-link" data-gallery href="${pathFor(id, 1440)}" aria-label="Zvětšit ${escapeHtml(photos[id].name)}">
    <span class="gallery-image">${photo(id, { widths: [360, 720, 1080], sizes: '(max-width: 599px) 43vw, (max-width: 1440px) 28vw, 410px' })}</span>
    <span class="gallery-caption"><span data-caption>${escapeHtml(photos[id].name)}</span>${arrow}</span>
  </a></li>`;
}

const markup = new Map([
  ['HERO', hero()],
  ['PERIODS', membership.periods.map(period).join('\n')],
  ['PLANS', membership.plans.map(planCard).join('\n')],
  ['PLAN_OPTIONS', membership.plans.map(({ id, name }) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`).join('\n')],
  ['PERIOD_OPTIONS', membership.periods.map(({ id, label }) => `<option value="${id}">${escapeHtml(label)}</option>`).join('\n')],
  ['ZONES', ['strength', 'cardio', 'class'].map(zone).join('\n')],
  ['DAY_FILTERS', [{ id: 'all', label: 'Celý týden' }, ...schedule.days].map(dayFilter).join('\n')],
  ['SCHEDULE', schedule.days.map(dayGroup).join('\n')],
  ['HOURS', schedule.hours.map(({ label, open, close }) => `<div><dt>${escapeHtml(label)}</dt><dd>${displayTime(open)}–${displayTime(close)}</dd></div>`).join('\n')],
  ['GALLERY', ['strength', 'class', 'plates', 'dumbbell', 'entry', 'floor'].map(galleryPhoto).join('\n')],
  ['SHARE_IMAGE', pathFor('hero-share', 1200)],
]);

const html = template.replace(/<!-- ([A-Z_]+) -->/g, (marker, name) => markup.get(name) ?? marker);
await Promise.all([...requiredImages].map((path) => access(new URL(path, source))));
await mkdir(dist, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', dist), html),
  ...['styles.css', 'fonts.css', 'app.js', 'favicon.svg', 'assets'].map((file) => (
    cp(new URL(file, source), new URL(file, dist), { recursive: true })
  )),
]);

console.log('Produkční web PROTITAH je připravený v dist/.');
