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

// Use the very same .ino file for the preview, clipboard and download.
function showCode(container, source) {
  const tokens = /\/\/[^\n]*|"[^"\n]*"|#include|\b(?:bool|int|uint8_t|unsigned|long|char|void|const|for|if|else|while|true|false)\b|\b(?:0x[\dA-F]+|\d+|HIGH|LOW|OUTPUT|INPUT_PULLUP)\b/g;
  let start = 0;
  for (const match of source.matchAll(tokens)) {
    const word = match[0];
    const mark = document.createElement('span');
    mark.className = word.startsWith('//') ? 'comment' : word.startsWith('"') ? 'literal'
      : /^[0-9A-Z]/.test(word) ? 'value' : 'keyword';
    mark.textContent = word;
    container.append(source.slice(start, match.index), mark);
    start = match.index + word.length;
  }
  container.append(source.slice(start));
}

function enableCopy(button, target, status) {
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(target.textContent);
      status.textContent = { pl: 'Skopiowano', en: 'Copied', de: 'Kopiert' }[language.value];
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = {
        pl: 'Tekst zaznaczony. Wybierz „Kopiuj” lub użyj Ctrl+C.',
        en: 'Text selected. Choose Copy or press Ctrl+C.',
        de: 'Text markiert. Wähle Kopieren oder drücke Strg+C.'
      }[language.value];
    }
    timer = setTimeout(() => { status.textContent = ''; }, 4500);
  });
}

const sketchTools = document.querySelector('#sketch-tools');
for (const program of document.querySelectorAll('.program')) {
  program.prepend(sketchTools.content.cloneNode(true));
  const download = program.querySelector('.ino');
  const name = download.pathname.split('/').pop();
  for (const label of program.querySelectorAll('.filename')) label.textContent = name;
  program.querySelector('.actions').append(download);
  program.querySelector('.help').before(program.querySelector('.result'));
  program.querySelector('.help').append(program.querySelector('.fix'));
  const needsDisplay = program.closest('#oled, #buzzer');
  program.querySelector(needsDisplay ? '.libraries:not(.oled-libs)' : '.oled-libs').remove();
  enableCopy(program.querySelector('.copy-url'), program.querySelector('.index-url'),
    program.querySelector('.setup .feedback'));
}

async function loadSketch(article) {
  const code = article.querySelector('pre code');
  if (code.textContent || code.hasAttribute('aria-busy')) return;
  const warning = article.querySelector('.load-error');
  const button = article.querySelector('.copy-code');
  warning.hidden = true;
  code.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(article.querySelector('.ino').href);
    if (!response.ok) throw new Error('Sketch unavailable');
    const source = await response.text();
    if (!source.includes('void setup()') || !source.includes('void loop()')) throw new Error('Invalid sketch');
    showCode(code, source);
    enableCopy(button, code, article.querySelector('.source .feedback'));
    button.disabled = false;
  } catch {
    warning.hidden = false;
  } finally {
    code.removeAttribute('aria-busy');
  }
}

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
  const lessonHash = hash.replace(/^#kod-/, '#');
  const active = links.find(link => link.hash === lessonHash) || links[0];
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  for (const article of lessons) article.hidden = '#' + article.id !== active.hash;
  loadSketch(document.getElementById(active.hash.slice(1)));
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

// A direct link can target a sketch that was hidden during the first layout.
if (location.hash.startsWith('#kod-')) {
  const target = document.getElementById(location.hash.slice(1));
  requestAnimationFrame(() => target?.scrollIntoView({ block: 'start' }));
}
