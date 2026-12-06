const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobile = window.matchMedia('(max-width: 899px)');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.hidden = false;
navigation.classList.add('is-enhanced');
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true'
      && !document.querySelector('dialog[open]')) {
    setMenu(false);
    menu.focus();
  }
});

const money = new Intl.NumberFormat('cs-CZ');
const formatPrice = (value) => `${money.format(value)}\u00a0Kč`;
const pricing = document.querySelector('.membership');
const plans = new Map([...pricing.querySelectorAll('[data-plan]')].map((card) => [card.dataset.plan, card]));
const periodControl = pricing.querySelector('.period-control');
const periods = [...periodControl.querySelectorAll('input[type="radio"]')];
const selectedPeriod = () => periods.find((input) => input.checked);

function updatePricing(announce = true) {
  const period = selectedPeriod();
  for (const card of plans.values()) {
    card.querySelector('[data-amount]').textContent = formatPrice(card.getAttribute(`data-price-${period.value}`));
    card.querySelector('[data-period-label]').textContent = period.dataset.priceLabel;
  }
  if (announce) document.querySelector('#pricing-status').textContent = `Zobrazeny celkové ceny za ${period.labels[0].textContent.trim()}.`;
}

pricing.classList.add('is-enhanced');
periodControl.hidden = false;
periods[0].checked = true;
periodControl.addEventListener('change', () => updatePricing());
updatePricing(false);

const dayFilters = document.querySelector('.day-filters');
const schedule = document.querySelector('#tyden');
const days = [...schedule.querySelectorAll('[data-day]')];
const dayButtons = [...dayFilters.querySelectorAll('button')];

dayFilters.hidden = false;
dayFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const filter = button.dataset.filter;
  let count = 0;
  for (const day of days) {
    day.hidden = filter !== 'all' && day.dataset.day !== filter;
    if (!day.hidden) count += Number(day.dataset.count);
  }
  for (const control of dayButtons) control.setAttribute('aria-pressed', String(control === button));
  schedule.classList.toggle('is-filtered', filter !== 'all');
  const message = count === 1 ? 'Zobrazena 1 lekce.' : `Zobrazeny ${count} ${count >= 2 && count <= 4 ? 'lekce' : 'lekcí'}.`;
  document.querySelector('#schedule-status').textContent = count ? message : 'V neděli se skupinové lekce nekonají.';
});

setupMembership();
if (typeof window.HTMLDialogElement?.prototype.showModal === 'function') setupGallery();

function setupMembership() {
  const form = document.querySelector('#membership-form');
  const plan = form.querySelector('#request-plan');
  const period = form.querySelector('#request-period');
  const interest = form.querySelector('#interest');
  const total = form.querySelector('#form-price');
  const heading = document.querySelector('#formular');
  const summary = document.querySelector('#membership-summary');
  const errors = new Map([[plan, form.querySelector('#plan-error')], [period, form.querySelector('#period-error')]]);

  function setError(input, message = '') {
    errors.get(input).textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  function currentPrice() {
    return plans.get(plan.value)?.getAttribute(`data-price-${period.value}`);
  }

  function updateTotal() {
    const price = currentPrice();
    total.textContent = price ? formatPrice(price) : plan.value ? 'Vyber období' : 'Vyber plán';
  }

  function showEditor() {
    summary.hidden = true;
    form.hidden = false;
  }

  function reset() {
    form.reset();
    for (const field of errors.keys()) setError(field);
    updateTotal();
    showEditor();
  }

  for (const [id, card] of plans) {
    card.querySelector('[data-choose-plan]').addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showEditor();
      plan.value = id;
      period.value = selectedPeriod().value;
      setError(plan);
      setError(period);
      updateTotal();
      if (location.hash !== '#formular') history.pushState(null, '', '#formular');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    });
  }

  for (const field of errors.keys()) {
    field.addEventListener('change', () => {
      setError(field);
      updateTotal();
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const price = currentPrice();
    const missing = [
      [plan, plans.has(plan.value) ? '' : 'Vyber plán členství.'],
      [period, periods.some((option) => option.value === period.value) ? '' : 'Vyber období členství.'],
    ];
    for (const [input, message] of missing) setError(input, message);
    const first = missing.find(([, message]) => message);
    if (first) {
      first[0].focus();
      return;
    }

    summary.querySelector('#summary-plan').textContent = plan.selectedOptions[0].textContent;
    summary.querySelector('#summary-period').textContent = period.selectedOptions[0].textContent;
    summary.querySelector('#summary-price').textContent = formatPrice(price);
    summary.querySelector('#summary-interest').textContent = interest.value;
    summary.querySelector('#summary-interest-row').hidden = !interest.value;
    form.hidden = true;
    summary.hidden = false;
    summary.querySelector('h3').focus();
  });

  summary.querySelector('#edit-selection').addEventListener('click', () => {
    showEditor();
    plan.focus();
  });
  summary.querySelector('#reset-selection').addEventListener('click', () => {
    reset();
    plan.focus();
  });

  reset();
  form.querySelector('fieldset').disabled = false;
  document.querySelector('#form-fallback').hidden = true;
}

function setupGallery() {
  const gallery = [...document.querySelectorAll('[data-gallery]')];
  const dialog = document.querySelector('#photo-dialog');
  const heading = dialog.querySelector('#photo-heading');
  const close = dialog.querySelector('#close-photo');
  const previous = dialog.querySelector('#previous-photo');
  const next = dialog.querySelector('#next-photo');
  const caption = dialog.querySelector('#photo-caption');
  const counter = dialog.querySelector('#photo-count');
  const error = dialog.querySelector('#photo-error');
  const image = new Image(1440, 960);
  image.decoding = 'async';
  let opener = null;
  let current = 0;

  function showPhoto(index) {
    current = (index + gallery.length) % gallery.length;
    const link = gallery[current];
    caption.textContent = link.querySelector('[data-caption]').textContent;
    counter.textContent = `${current + 1} / ${gallery.length}`;
    image.alt = link.querySelector('img').alt;
    image.hidden = false;
    error.hidden = true;
    image.src = link.href;
    if (!image.isConnected) error.before(image);
  }

  gallery.forEach((link, index) => {
    link.setAttribute('role', 'button');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      document.documentElement.classList.add('dialog-open');
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    link.addEventListener('keydown', (event) => {
      if (event.key === ' ') event.preventDefault();
    });
    link.addEventListener('keyup', (event) => {
      if (event.key === ' ') link.click();
    });
  });

  image.addEventListener('error', () => {
    if (!image.hasAttribute('src')) return;
    image.hidden = true;
    error.hidden = false;
  });
  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => showPhoto(current - 1));
  next.addEventListener('click', () => showPhoto(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (event.key === 'Tab') {
      const active = document.activeElement;
      if (event.shiftKey && (active === close || active === heading)) {
        event.preventDefault();
        next.focus();
      } else if (!event.shiftKey && active === next) {
        event.preventDefault();
        close.focus();
      }
    }
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('dialog-open');
    image.remove();
    image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
    opener = null;
  });
}
