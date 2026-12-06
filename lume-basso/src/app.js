import { addCalendarDays, availableSlots, displayDate, displayTime, pragueNow } from './reservation-time.js';

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobile = window.matchMedia('(max-width: 859px)');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.hidden = false;
navigation.classList.add('is-enhanced');
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true'
      && !document.querySelector('dialog[open]')) {
    setMenu(false);
    menuToggle.focus();
  }
});

const filterBar = document.querySelector('.filter-bar');
const menuCategories = document.querySelector('#menu-categories');
const menuStatus = document.querySelector('#menu-status');
const filters = [...filterBar.querySelectorAll('button')];
const categories = [...menuCategories.querySelectorAll('[data-category]')];
const totalDishes = menuCategories.querySelectorAll('.dish').length;

function filterMenu(active) {
  let visibleDishes = 0;
  for (const category of categories) {
    category.hidden = active !== 'all' && category.dataset.category !== active;
    if (!category.hidden) visibleDishes += category.querySelectorAll('.dish').length;
  }

  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === active));
  menuCategories.classList.toggle('is-filtered', active !== 'all');
  menuStatus.textContent = `Zobrazuje se ${visibleDishes} z ${totalDishes} jídel.`;
}

filterBar.hidden = false;
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) filterMenu(button.dataset.filter);
});

document.querySelector('#whole-menu').addEventListener('click', () => filterMenu('all'));

if (typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
  enhanceDialogs();
}

function enhanceDialogs() {
  const root = document.documentElement;
  const booking = document.querySelector('#rezervace');
  const lightbox = document.querySelector('#fotografie');
  const openers = new WeakMap();

  function openDialog(dialog, opener) {
    root.classList.add('dialog-open');
    openers.set(dialog, opener);
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const dialog of [booking, lightbox]) {
    dialog.addEventListener('close', () => {
      if (document.querySelector('dialog[open]')) return;
      root.classList.remove('dialog-open');
      const opener = openers.get(dialog);
      // The mobile navigation closes when its booking action is activated.
      const returnTarget = opener?.getClientRects().length ? opener : menuToggle;
      returnTarget.focus({ preventScroll: true });
      openers.delete(dialog);
    });

    for (const button of dialog.querySelectorAll('[data-close]')) {
      button.addEventListener('click', () => dialog.close());
    }
  }

  function enhanceTrigger(link, action) {
    link.setAttribute('role', 'button');
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      action();
    });
    link.addEventListener('keydown', (event) => {
      if (event.key === ' ') event.preventDefault();
    });
    link.addEventListener('keyup', (event) => {
      if (event.key === ' ') link.click();
    });
  }

  setupBooking(booking, openDialog, enhanceTrigger);
  setupGallery(lightbox, openDialog, enhanceTrigger);
}

const dateMessages = {
  empty: 'Zadejte datum.',
  range: 'Vyberte datum od dneška do 30 dní dopředu.',
  closed: 'V tento den je podle ukázkové otevírací doby zavřeno.',
  elapsed: 'Pro dnešek už nejsou ukázkové časy. Vyberte jiný den.',
};

function setupBooking(dialog, openDialog, enhanceTrigger) {
  const form = dialog.querySelector('#booking-form');
  const guests = form.querySelector('#guests');
  const date = form.querySelector('#date');
  const time = form.querySelector('#time');
  const timeHint = form.querySelector('#time-hint');
  const intro = dialog.querySelector('.dialog-intro');
  const confirmation = dialog.querySelector('#booking-confirmation');
  const confirmedDate = confirmation.querySelector('#confirmed-date');
  const confirmedTime = confirmation.querySelector('#confirmed-time');
  const confirmedGuests = confirmation.querySelector('#confirmed-guests');

  const schedule = [...document.querySelectorAll('.hours-list [data-days]')].map(({ dataset }) => ({
    days: dataset.days.split(',').map(Number),
    open: dataset.open,
    close: dataset.close,
  }));

  function showForm(show) {
    form.hidden = !show;
    intro.hidden = !show;
    confirmation.hidden = show;
  }

  function setError(input, message = '') {
    const feedback = form.querySelector(`#${input.id}-error`);
    if (feedback.textContent !== message) feedback.textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  function populateSlots(result, previous = '') {
    time.replaceChildren(
      new Option('Vyberte čas', ''),
      ...result.times.map((slot) => new Option(displayTime(slot), slot)),
    );
    time.disabled = result.times.length === 0;
    time.value = result.times.includes(previous) ? previous : '';
    timeHint.textContent = time.disabled ? 'Časy se zobrazí po výběru dne.' : 'Časy jsou součástí ukázky.';
  }

  function updateDateLimits(now) {
    const max = addCalendarDays(now.day, 30);
    // Updating native date constraints can interrupt the segment being typed.
    if (date.min !== now.day) date.min = now.day;
    if (date.max !== max) date.max = max;
  }

  function reset() {
    showForm(true);
    form.reset();
    updateDateLimits(pragueNow());
    populateSlots({ times: [] });
    for (const field of [guests, date, time]) setError(field);
    for (const field of [confirmedDate, confirmedTime, confirmedGuests]) field.textContent = '';
  }

  for (const link of document.querySelectorAll('[data-booking]')) {
    enhanceTrigger(link, () => {
      reset();
      openDialog(dialog, link);
    });
  }

  date.addEventListener('input', () => {
    const now = pragueNow();
    updateDateLimits(now);
    const result = availableSlots(date.value, schedule, now);
    populateSlots(result);
    // An unfinished year can temporarily look like an out-of-range date.
    const unavailable = result.state === 'closed' || result.state === 'elapsed';
    setError(date, unavailable ? dateMessages[result.state] : '');
    setError(time);
  });

  guests.addEventListener('change', () => setError(guests));
  time.addEventListener('change', () => setError(time));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const now = pragueNow();
    updateDateLimits(now);
    const result = availableSlots(date.value, schedule, now);
    populateSlots(result, time.value);

    const errors = [
      [guests, /^[1-6]$/.test(guests.value) ? '' : 'Vyberte počet hostů.'],
      [date, dateMessages[result.state]],
      [time, result.state === 'open' && !time.value ? 'Vyberte ukázkový čas.' : ''],
    ];
    for (const [field, message] of errors) setError(field, message);
    const firstError = errors.find(([, message]) => message);
    if (firstError) {
      firstError[0].focus();
      return;
    }

    confirmedDate.textContent = displayDate(date.value);
    confirmedTime.textContent = displayTime(time.value);
    confirmedGuests.textContent = guests.value;
    showForm(false);
    dialog.scrollTop = 0;
    confirmation.querySelector('h3').focus();
  });

  dialog.querySelector('#booking-edit').addEventListener('click', () => {
    showForm(true);
    guests.focus();
  });

  dialog.addEventListener('close', () => {
    if (!dialog.open) reset();
  });
}

function setupGallery(dialog, openDialog, enhanceTrigger) {
  const gallery = [...document.querySelectorAll('[data-gallery]')];
  const picture = new Image();
  picture.id = 'lightbox-image';
  picture.decoding = 'async';
  const caption = dialog.querySelector('#lightbox-caption');
  const counter = dialog.querySelector('#lightbox-count');
  const error = dialog.querySelector('#lightbox-error');
  let current = 0;

  function showPhoto(index) {
    current = (index + gallery.length) % gallery.length;
    const link = gallery[current];
    caption.textContent = link.querySelector('[data-caption]').textContent;
    counter.textContent = `${current + 1} / ${gallery.length}`;
    picture.alt = link.querySelector('img').alt;
    picture.width = Number(link.dataset.width);
    picture.height = Number(link.dataset.height);
    picture.hidden = false;
    error.hidden = true;
    picture.src = link.href;
    if (!picture.isConnected) error.before(picture);
  }

  gallery.forEach((link, index) => {
    enhanceTrigger(link, () => {
      showPhoto(index);
      openDialog(dialog, link);
    });
  });

  picture.addEventListener('error', () => {
    if (!picture.hasAttribute('src')) return;
    picture.hidden = true;
    error.hidden = false;
  });

  dialog.querySelector('#lightbox-prev').addEventListener('click', () => showPhoto(current - 1));
  dialog.querySelector('#lightbox-next').addEventListener('click', () => showPhoto(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    picture.remove();
    picture.removeAttribute('src');
  });
}
