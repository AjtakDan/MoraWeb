const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const mobile = window.matchMedia('(max-width: 849px)');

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

const grid = document.querySelector('.project-grid');
const projects = [...grid.querySelectorAll('[data-project]')];
const filterBar = document.querySelector('.filter-bar');
const filters = [...filterBar.querySelectorAll('button')];
const catalogueStatus = document.querySelector('#catalogue-status');

filterBar.hidden = false;
grid.classList.add('is-enhanced');
filterBar.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  const active = button.dataset.filter;
  let visible = 0;
  for (const project of projects) {
    project.hidden = active !== 'all' && project.dataset.type !== active;
    if (!project.hidden) visible++;
  }
  for (const filter of filters) filter.setAttribute('aria-pressed', String(filter === button));
  grid.classList.toggle('is-filtered', active !== 'all');
  catalogueStatus.textContent = `Zobrazeno ${visible} z ${projects.length} návrhů.`;
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-entering');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  for (const project of projects) observer.observe(project);
}

const receiveProject = setupInquiry();
if (typeof window.HTMLDialogElement?.prototype.showModal === 'function') {
  setupProjectDialog(receiveProject);
}

function setupInquiry() {
  const form = document.querySelector('#inquiry-form');
  const summary = document.querySelector('#inquiry-summary');
  const heading = document.querySelector('#poptavka');
  const type = form.querySelector('#request-type');
  const dimensions = form.querySelector('#dimensions');
  const stage = form.querySelector('#request-stage');
  const description = form.querySelector('#description');
  const inspiration = form.querySelector('#inspiration');
  const inspirationName = inspiration.querySelector('#inspiration-name');
  const inspirationStatus = form.querySelector('#inspiration-status');
  const feedback = new Map([
    [type, form.querySelector('#type-error')],
    [dimensions, form.querySelector('#dimensions-error')],
    [description, form.querySelector('#description-error')],
  ]);

  function setError(input, message = '') {
    feedback.get(input).textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  function showEditor() {
    summary.hidden = true;
    form.hidden = false;
  }

  function updateInspiration(name) {
    inspirationName.textContent = name;
    inspiration.hidden = !name;
  }

  function writeEntry(id, content) {
    const field = summary.querySelector(`#summary-${id}`);
    field.textContent = content;
    field.parentElement.hidden = !content;
  }

  function reset() {
    form.reset();
    for (const field of feedback.keys()) setError(field);
    updateInspiration('');
    inspirationStatus.textContent = '';
    for (const entry of summary.querySelectorAll('dd')) entry.textContent = '';
    showEditor();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = description.value.trim();
    const measure = dimensions.value.trim();
    const length = [...text].length;
    let descriptionError = '';
    if (length === 0) descriptionError = 'Popište, co potřebujete.';
    else if (length < 10) descriptionError = 'Napište alespoň 10 znaků.';
    if (length > 600) descriptionError = 'Zkraťte popis na nejvýše 600 znaků.';

    const errors = [
      [type, type.value ? '' : 'Vyberte typ zakázky.'],
      [dimensions, measure.length > 80 ? 'Rozměry zkraťte na nejvýše 80 znaků.' : ''],
      [description, descriptionError],
    ];
    for (const [field, message] of errors) setError(field, message);
    const firstError = errors.find(([, message]) => message);
    if (firstError) {
      firstError[0].focus();
      return;
    }

    writeEntry('type', type.selectedOptions[0].textContent);
    writeEntry('dimensions', measure);
    writeEntry('stage', stage.value);
    writeEntry('inspiration', inspirationName.textContent);
    writeEntry('description', text);
    form.hidden = true;
    summary.hidden = false;
    summary.querySelector('h3').focus();
  });

  for (const field of feedback.keys()) {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) setError(field);
    });
  }

  form.querySelector('#remove-inspiration').addEventListener('click', () => {
    updateInspiration('');
    inspirationStatus.textContent = 'Inspirace byla odebrána.';
    type.focus();
  });

  summary.querySelector('#edit-inquiry').addEventListener('click', () => {
    showEditor();
    type.focus();
  });

  summary.querySelector('#reset-inquiry').addEventListener('click', () => {
    reset();
    type.focus();
  });

  reset();
  form.querySelector('fieldset').disabled = false;
  document.querySelector('#form-fallback').hidden = true;

  return (project) => {
    showEditor();
    if (!type.value) {
      type.value = project.dataset.type;
      setError(type);
    }
    const name = project.querySelector('.project-link').textContent;
    updateInspiration(name);
    inspirationStatus.textContent = '';
    if (location.hash !== '#poptavka') history.pushState(null, '', '#poptavka');
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  };
}

function setupProjectDialog(sendToInquiry) {
  const dialog = document.querySelector('#project-detail');
  const title = dialog.querySelector('#detail-heading');
  const material = dialog.querySelector('#detail-material');
  const description = dialog.querySelector('#detail-description');
  const closeButton = dialog.querySelector('#close-detail');
  const inquiryLink = dialog.querySelector('#inquire-from-detail');
  const error = dialog.querySelector('#image-error');
  const image = new Image(1440, 960);
  image.decoding = 'async';
  let opener = null;
  let selected = null;

  function open(project, link) {
    selected = project;
    opener = link;
    dialog.returnValue = '';
    title.textContent = link.textContent;
    material.textContent = project.querySelector('.project-material').textContent;
    description.textContent = project.querySelector('.project-description').textContent;
    image.alt = project.querySelector('img').alt;
    image.hidden = false;
    error.hidden = true;
    image.src = project.dataset.detailImage;
    error.before(image);
    document.documentElement.classList.add('dialog-open');
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  for (const project of projects) {
    const link = project.querySelector('.project-link');
    project.dataset.interactive = '';
    link.setAttribute('role', 'button');
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-label', `Zobrazit návrh: ${link.textContent}`);
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      open(project, link);
    });
    link.addEventListener('keydown', (event) => {
      if (event.key === ' ') event.preventDefault();
    });
    link.addEventListener('keyup', (event) => {
      if (event.key === ' ') link.click();
    });
  }

  closeButton.addEventListener('click', () => dialog.close());
  inquiryLink.addEventListener('click', (event) => {
    event.preventDefault();
    dialog.close('inquire');
  });
  image.addEventListener('error', () => {
    if (!image.hasAttribute('src')) return;
    image.hidden = true;
    error.hidden = false;
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const active = document.activeElement;
    if (event.shiftKey && (active === closeButton || active === title)) {
      event.preventDefault();
      inquiryLink.focus();
    } else if (!event.shiftKey && active === inquiryLink) {
      event.preventDefault();
      closeButton.focus();
    }
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('dialog-open');
    image.remove();
    image.removeAttribute('src');
    if (dialog.returnValue === 'inquire' && selected) {
      sendToInquiry(selected);
    } else {
      opener?.focus({ preventScroll: true });
    }
    selected = null;
    opener = null;
  });
}
