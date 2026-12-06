const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobile = window.matchMedia('(max-width: 859px)');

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

if (typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
  enhanceDialogs();
}

function enhanceDialogs() {
  const root = document.documentElement;
  const booking = document.querySelector('#rezervace');
  const lightbox = document.querySelector('#fotografie');
  const openers = new WeakMap();

  function openDialog(dialog, opener) {
    openers.set(dialog, opener);
    root.classList.add('dialog-open');
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const dialog of [booking, lightbox]) {
    dialog.addEventListener('close', () => {
      if (document.querySelector('dialog[open]')) return;
      root.classList.remove('dialog-open');
      const opener = openers.get(dialog);
      // A booking link inside the mobile menu is hidden as soon as the menu closes.
      const returnTarget = opener?.getClientRects().length ? opener : menu;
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

  const form = document.querySelector('#booking-form');
  const radios = [...form.querySelectorAll('input[type="radio"]')];
  const selection = document.querySelector('#booking-selection');
  const error = document.querySelector('#booking-error');
  const confirmation = document.querySelector('#booking-confirmation');
  const confirmationHeading = confirmation.querySelector('h3');
  const confirmedName = document.querySelector('#confirmed-name');
  const confirmedDuration = document.querySelector('#confirmed-duration');
  const confirmedPrice = document.querySelector('#confirmed-price');

  function updateSelection() {
    const selected = radios.find((radio) => radio.checked);
    error.textContent = '';
    selection.textContent = selected ? `Cena ${selected.dataset.price} · Délka ${selected.dataset.duration}` : '';
  }

  function resetBooking() {
    form.reset();
    form.hidden = false;
    confirmation.hidden = true;
    confirmedName.textContent = '';
    confirmedPrice.textContent = '';
    confirmedDuration.textContent = '';
    updateSelection();
  }

  for (const link of document.querySelectorAll('[data-booking]')) {
    enhanceTrigger(link, () => {
      resetBooking();
      const requested = radios.find((radio) => radio.value === link.dataset.booking);
      if (requested) requested.checked = true;
      updateSelection();
      openDialog(booking, link);
    });
  }

  booking.addEventListener('close', () => {
    if (!booking.open) resetBooking();
  });
  form.addEventListener('change', updateSelection);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = radios.find((radio) => radio.checked);
    if (!selected) {
      error.textContent = 'Vyberte službu.';
      radios[0]?.focus();
      return;
    }

    confirmedName.textContent = selected.labels[0].textContent.trim();
    confirmedDuration.textContent = selected.dataset.duration;
    confirmedPrice.textContent = selected.dataset.price;
    form.hidden = true;
    confirmation.hidden = false;
    booking.scrollTop = 0;
    confirmationHeading.focus();
  });

  document.querySelector('#booking-edit').addEventListener('click', () => {
    confirmation.hidden = true;
    form.hidden = false;
    radios.find((radio) => radio.checked)?.focus();
  });

  const gallery = [...document.querySelectorAll('[data-gallery]')];
  const picture = new Image(1120, 1400);
  picture.id = 'lightbox-image';
  picture.decoding = 'async';
  const caption = document.querySelector('#lightbox-caption');
  const counter = document.querySelector('#lightbox-count');
  const imageError = document.querySelector('#lightbox-error');
  let current = 0;

  function showPhoto(index) {
    current = (index + gallery.length) % gallery.length;
    const link = gallery[current];
    caption.textContent = link.querySelector('[data-caption]').textContent;
    counter.textContent = `${current + 1} / ${gallery.length}`;
    picture.alt = link.querySelector('img').alt;
    picture.hidden = false;
    imageError.hidden = true;
    picture.src = link.href;
    if (!picture.isConnected) imageError.before(picture);
  }

  gallery.forEach((link, index) => {
    enhanceTrigger(link, () => {
      showPhoto(index);
      openDialog(lightbox, link);
    });
  });

  picture.addEventListener('error', () => {
    if (!picture.hasAttribute('src')) return;
    picture.hidden = true;
    imageError.hidden = false;
  });

  lightbox.addEventListener('close', () => {
    if (lightbox.open) return;
    picture.remove();
    picture.removeAttribute('src');
  });

  document.querySelector('#lightbox-prev').addEventListener('click', () => showPhoto(current - 1));
  document.querySelector('#lightbox-next').addEventListener('click', () => showPhoto(current + 1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
}
