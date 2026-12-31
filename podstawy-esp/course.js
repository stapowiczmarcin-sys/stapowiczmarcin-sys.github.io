const lessons = [...document.querySelectorAll('article')];
const links = [...document.querySelectorAll('#lessons a')];
const language = document.querySelector('#language');
const viewer = document.querySelector('dialog');
const largeImage = viewer.querySelector('img');
const figureTools = document.querySelector('#figure-tools');

for (const figure of document.querySelectorAll('figure')) {
  const diagram = figure.querySelector('.diagram');
  const img = diagram.querySelector('img');
  const openViewer = () => {
    largeImage.src = img.src;
    largeImage.alt = img.alt;
    viewer.querySelector('strong').textContent = figure.querySelector('strong').textContent;
    viewer.showModal();
    viewer.querySelector('.pan').scrollLeft = 0;
  };
  figure.prepend(figureTools.content.cloneNode(true));
  if (figure.dataset.pl) {
    const title = figure.querySelector('strong');
    title.textContent = figure.dataset.pl;
    Object.assign(title.dataset, figure.dataset);
  }
  figure.querySelector('.save').href = img.src;
  figure.querySelector('.zoom').addEventListener('click', openViewer);
  diagram.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openViewer();
  });
}

viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

const messages = document.querySelectorAll('[data-en]:not(figure)');
for (const node of messages) node.dataset.pl = node.textContent;

function translate(lang) {
  language.value = lang;
  document.documentElement.lang = lang;
  for (const node of messages) node.textContent = node.dataset[lang];
  document.querySelector('.pot + .name span').dataset.mini = { pl: 'Pokrętło', en: 'Knob', de: 'Poti' }[lang];
  document.title = document.querySelector('h1').textContent + ' · Marcin Stapowicz';
  document.querySelector('#lessons').ariaLabel = { pl: 'Lekcje', en: 'Lessons', de: 'Lektionen' }[lang];
  for (const link of document.querySelectorAll('.home')) link.href = '../?lang=' + lang;
  for (const link of document.querySelectorAll('.zoom, .save')) link.title = link.textContent.trim();
  for (const diagram of document.querySelectorAll('.diagram')) {
    diagram.title = diagram.closest('figure').querySelector('.zoom').title;
  }
}

function showLesson(hash) {
  const active = links.find(link => link.hash === hash) || links[0];
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  for (const article of lessons) article.hidden = '#' + article.id !== active.hash;
}

for (const link of links) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    showLesson(link.hash);
  });
}

function syncPage() {
  const requested = new URL(location.href).searchParams.get('lang');
  translate(['en', 'de'].includes(requested) ? requested : 'pl');
  showLesson(location.hash);
}

language.addEventListener('change', () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', language.value);
  history.replaceState(null, '', url);
  translate(language.value);
});
window.addEventListener('popstate', syncPage);
window.addEventListener('hashchange', () => showLesson(location.hash));
syncPage();
