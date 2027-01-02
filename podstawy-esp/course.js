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
  const needsDisplay = program.closest('#oled, #buzzer, #mute, #pilot, #gra, #radar');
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

// The ESP32 sits next to the breadboard. One common ground and one 3V3
// feed are shared on the breadboard, so count both types of jumper.
const courseParts = {
  board: ['esp32-wroom-usbc', 'ESP32-WROOM-32 · USB-C · 38 wlutowanych pinów', 'ESP32-WROOM-32 · USB-C · 38 soldered pins', 'ESP32-WROOM-32 · USB-C · 38 eingelötete Pins'],
  cable: ['esp-usb-data', 'Kabel USB-C z transmisją danych', 'USB-C data cable', 'USB-C-Datenkabel'],
  breadboard: ['esp-breadboard', 'Płytka stykowa 400 pól', '400-point breadboard', 'Steckbrett mit 400 Kontakten'],
  fm: ['dupont', 'Dupont żeńsko–męski (F–M)', 'Female–male jumper (F–M)', 'Dupont Buchse–Stift (F–M)'],
  mm: ['dupont', 'Dupont męsko–męski (M–M)', 'Male–male jumper (M–M)', 'Dupont Stift–Stift (M–M)'],
  led: ['esp-led-red', 'Czerwona dioda LED 5 mm', 'Red 5 mm LED', 'Rote 5-mm-LED'],
  r330: ['esp-r330', 'Rezystor 330 Ω · 0,25 W', '330 Ω resistor · ¼ W', 'Widerstand 330 Ω · 0,25 W'],
  button: ['esp-button', 'Przycisk chwilowy 6 × 6 mm · NO', 'Momentary button 6 × 6 mm · NO', 'Taster 6 × 6 mm · Schließer'],
  pot: ['esp-pot10k', 'Potencjometr liniowy 10 kΩ', '10 kΩ linear potentiometer', 'Lineares Potentiometer 10 kΩ'],
  oled: ['oled12864', 'OLED SSD1306 · 128 × 64 · I²C · 4 piny', 'SSD1306 OLED · 128 × 64 · I²C · 4 pins', 'OLED SSD1306 · 128 × 64 · I²C · 4 Pins'],
  piezo: ['esp-piezo', 'Pasywny buzzer piezo · Murata PKM13EPYH4000-A0', 'Passive piezo · Murata PKM13EPYH4000-A0', 'Passiver Piezo-Summer · Murata PKM13EPYH4000-A0'],
  r470: ['esp-r470', 'Rezystor 470 Ω · 0,25 W', '470 Ω resistor · ¼ W', 'Widerstand 470 Ω · 0,25 W'],
  ir: ['esp-tsop', 'Odbiornik podczerwieni TSOP38238 · 38 kHz', 'TSOP38238 infrared receiver · 38 kHz', 'TSOP38238 Infrarot-Empfänger · 38 kHz'],
  cap100n: ['esp-cap-100n', 'Kondensator ceramiczny 100 nF', '100 nF ceramic capacitor', 'Keramikkondensator 100 nF'],
  hcsr04: ['esp-hcsr04', 'Czujnik odległości HC-SR04 · ultradźwiękowy', 'HC-SR04 ultrasonic distance sensor', 'HC-SR04 Ultraschall-Abstandssensor'],
  r2200: ['esp-r2200', 'Rezystor 2,2 kΩ · 0,25 W', '2.2 kΩ resistor · ¼ W', 'Widerstand 2,2 kΩ · 0,25 W'],
  r3300: ['esp-r3300', 'Rezystor 3,3 kΩ · 0,25 W', '3.3 kΩ resistor · ¼ W', 'Widerstand 3,3 kΩ · 0,25 W']
};
const basicKit = {board: 1, cable: 1, breadboard: 1};
const kits = {
  led: { ...basicKit, fm: 2, led: 1, r330: 1 },
  przycisk: { ...basicKit, fm: 2, button: 1 },
  potencjometr: { ...basicKit, fm: 4, mm: 1, led: 1, r330: 1, pot: 1 },
  oled: { ...basicKit, fm: 5, mm: 2, pot: 1, oled: 1 },
  buzzer: { ...basicKit, fm: 6, mm: 3, pot: 1, oled: 1, piezo: 1, r470: 1 },
  mute: { ...basicKit, fm: 7, mm: 4, pot: 1, oled: 1, piezo: 1, r470: 1, button: 1 },
  pilot: { ...basicKit, fm: 9, mm: 5, pot: 1, oled: 1, piezo: 1, r470: 1, button: 1, ir: 1, cap100n: 1 },
  gra: { ...basicKit, fm: 9, mm: 5, pot: 1, oled: 1, piezo: 1, r470: 1, button: 1, ir: 1, cap100n: 1 },
  radar: { ...basicKit, fm: 12, mm: 6, pot: 1, oled: 1, piezo: 1, r470: 1, button: 1, ir: 1, cap100n: 1, hcsr04: 1, r2200: 1, r3300: 1 }
};
const fullKit = {};
for (const key of Object.keys(courseParts)) {
  fullKit[key] = Math.max(...Object.values(kits).map(kit => kit[key] || 0));
}
const kitNotes = {
  led: ['Liczby oznaczają sztuki potrzebne do montażu. Kliknij nazwę, żeby otworzyć część w katalogu.', 'Quantities are for one build. Select any part to see it in the catalogue.', 'Die Mengen gelten für einen Aufbau. Klicke auf ein Teil, um es im Katalog zu öffnen.'],
  przycisk: ['Do zestawu z lekcji 1 dodaj przycisk. Odłóż diodę i rezystor do lekcji 3.', 'Add a button to the kit from lesson 1. Set the LED and resistor aside for lesson 3.', 'Ergänze den Taster. Lege LED und Widerstand aus Lektion 1 für Lektion 3 zur Seite.'],
  potencjometr: ['Wykorzystaj diodę i rezystor 330 Ω z lekcji 1. Dołóż potencjometr i przewody.', 'Reuse the LED and 330 Ω resistor from lesson 1. Add the potentiometer and jumpers.', 'Verwende LED und 330-Ω-Widerstand aus Lektion 1. Ergänze Poti und Kabel.'],
  oled: ['Z lekcji 3 zostaw potencjometr. Dołóż OLED z wlutowanymi pinami i przewody. Odłącz LED i rezystor.', 'Keep the potentiometer from lesson 3. Add an OLED with soldered header pins and jumpers. Remove the LED and resistor.', 'Behalte das Poti aus Lektion 3. Ergänze ein OLED mit eingelöteter Stiftleiste und Kabel. Entferne LED und Widerstand.'],
  mute: ['Zostaw układ z lekcji 5. Dołóż przycisk chwilowy i po jednym przewodzie każdego typu.', 'Keep the circuit from lesson 5. Add a momentary button and one more jumper of each type.', 'Behalte die Schaltung aus Lektion 5. Ergänze einen Taster und je ein Kabel beider Typen.'],
  pilot: ['Zostaw układ z lekcji 6. Dołóż odbiornik TSOP38238, kondensator 100 nF i trzy przewody.', 'Keep the circuit from lesson 6. Add a TSOP38238 receiver, a 100 nF capacitor and three jumpers.', 'Behalte die Schaltung aus Lektion 6. Ergänze einen TSOP38238-Empfänger, einen 100-nF-Kondensator und drei Kabel.'],
  gra: ['Zostaw układ z lekcji 7 w całości. Nie dokładamy nic — zmienia się tylko program.', 'Keep the whole lesson 7 circuit. Add nothing — only the code changes.', 'Behalte die komplette Schaltung aus Lektion 7. Nichts dazustecken — nur der Code ändert sich.'],
  radar: ['Zostaw układ z lekcji 7. Dołóż czujnik HC-SR04, rezystory 2,2 kΩ i 3,3 kΩ oraz przewody.', 'Keep the lesson 7 circuit. Add an HC-SR04 sensor, 2.2 kΩ and 3.3 kΩ resistors and jumpers.', 'Behalte die Schaltung aus Lektion 7. Ergänze einen HC-SR04-Sensor, Widerstände 2,2 kΩ und 3,3 kΩ und Kabel.'],
  buzzer: ['Zostaw układ z lekcji 4. Dołóż pasywne piezo, rezystor 470 Ω i po jednym przewodzie każdego typu.', 'Keep the circuit from lesson 4. Add a passive piezo, a 470 Ω resistor and one more jumper of each type.', 'Behalte den Aufbau aus Lektion 4. Ergänze einen passiven Piezo-Summer, 470 Ω und je ein Kabel beider Typen.'],
  all: ['Jeden zestaw na dziewięć lekcji wykonywanych po kolei. Liczby oznaczają pojedyncze elementy, nawet jeśli sklep sprzedaje je w paczkach.', 'One kit for all nine lessons done in sequence. Quantities are individual pieces even when sold in packs.', 'Ein Satz für alle neun Lektionen nacheinander. Die Zahlen sind Stückzahlen, auch wenn der Shop Sets anbietet.']
};
const bridges = {
  potencjometr: ['Każdą nóżkę potencjometru włóż w rząd o innym numerze. Przewodem M–M połącz katodę diody z rzędem GND potencjometru.', 'Put each pin of the potentiometer in a different numbered row. Use the M–M jumper to connect the LED cathode to the GND row of the potentiometer.', 'Stecke die drei Pins des Potis in Reihen mit unterschiedlichen Nummern. Verbinde die LED-Kathode per Stift–Stift-Kabel mit der GND-Reihe des Potis.'],
  oled: ['Jednym przewodem M–M połącz GND ekranu z GND potencjometru, drugim VCC ekranu z 3V3 potencjometru.', 'Run one M–M jumper from OLED GND to potentiometer GND and one from OLED VCC to the 3V3 end of the potentiometer.', 'Verbinde per Stift–Stift-Kabel GND am OLED mit GND am Poti und über ein zweites Kabel VCC am OLED mit 3V3 am Poti.'],
  mute: ['Przewodem M–M połącz J25 z rzędem GND. Przycisk wpinaj po przekątnej: nóżki w E23 i F25.', 'Use an M–M jumper from J25 to the GND row. Fit the button diagonally: legs in E23 and F25.', 'Verbinde J25 per Stift–Stift-Kabel mit der GND-Reihe. Stecke den Taster diagonal: Beine in E23 und F25.'],
  pilot: ['Odbiornik wpinaj soczewką do siebie: OUT w J26, GND w J27, Vs w J28. Kondensator 100 nF wepnij między J27 a J28, tuż przy odbiorniku.', 'Fit the receiver with its lens facing you: OUT in J26, GND in J27, Vs in J28. Put the 100 nF capacitor between J27 and J28, right at the receiver.', 'Stecke den Empfänger mit der Linse zu dir: OUT in J26, GND in J27, Vs in J28. Den 100-nF-Kondensator zwischen J27 und J28, direkt am Empfänger.'],
  gra: ['Nic nie przepinaj: gra działa na układzie z lekcji 7. Poziom ustaw gałką, zanim klikniesz start.', 'Rewire nothing: the game runs on the lesson 7 circuit. Set the level with the knob before you click start.', 'Nichts umstecken: Das Spiel läuft auf der Schaltung aus Lektion 7. Stufe mit dem Knopf einstellen, bevor du Start klickst.'],
  radar: ['ECHO daje 5 V, a GPIO ESP32 znosi maks. 3,3 V — dzielnik 2,2 kΩ / 3,3 kΩ to nie opcja, tylko obowiązek. Przewód do GPIO 19 podepnij za rezystorem 2,2 kΩ, tam jest ok. 3 V.', 'ECHO outputs 5 V while an ESP32 GPIO tolerates 3.3 V max — the 2.2 kΩ / 3.3 kΩ divider is not optional. Connect the GPIO 19 wire after the 2.2 kΩ resistor, where the signal is about 3 V.', 'ECHO liefert 5 V, ein ESP32-GPIO verträgt aber max. 3,3 V — der Teiler 2,2 kΩ / 3,3 kΩ ist Pflicht. Das Kabel an GPIO 19 kommt hinter den 2,2-kΩ-Widerstand, dort liegen ca. 3 V an.'],
  buzzer: ['Dwa przewody M–M zostają przy ekranie jak w lekcji 4. Trzecim połącz A17 z GND.', 'Keep both M–M jumpers on the OLED from lesson 4. Connect A17 to GND with the third jumper.', 'Behalte die beiden Stift–Stift-Kabel am OLED aus Lektion 4. Verbinde A17 über das dritte Kabel mit GND.'],
  all: ['Przewody M–M łączą rzędy na płytce stykowej. Nigdy nie łącz 3V3 bezpośrednio z GND.', 'Use M–M jumpers between breadboard rows. Never connect 3V3 directly to GND.', 'Stift–Stift-Kabel verbinden Reihen auf dem Steckbrett. Verbinde 3V3 nie direkt mit GND.']
};
const photos = { board: 'esp32-wroom-usbc.png', fm: 'dupont.webp', mm: 'dupont.webp', oled: 'oled12864.webp', hcsr04: 'hcsr04.jpg' };

function renderMaterials(article, lang) {
  const panel = article.querySelector('.materials');
  const all = panel.querySelector('.scope button:last-child').getAttribute('aria-pressed') === 'true';
  const langIndex = {pl: 0, en: 1, de: 2}[lang];
  const catalogueLang = lang === 'pl' ? 'pl' : 'en';
  const topic = all ? 'all' : article.id;
  panel.querySelector('.kit-note').textContent = kitNotes[topic][langIndex];
  panel.querySelector('.bridges').textContent = bridges[topic]?.[langIndex] || '';
  panel.querySelector('.catalogue').href = '../parts/?project=Podstawy%20ESP32&lang=' + catalogueLang + '#partsGrid';
  const rows = Object.entries(all ? fullKit : kits[article.id]).map(([key, count]) => {
    const [id, ...names] = courseParts[key];
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = '../parts/?part=' + id + '&lang=' + catalogueLang + '#partsGrid';
    link.target = '_blank';
    link.rel = 'noopener';
    const photo = document.createElement('img');
    photo.alt = '';
    photo.loading = 'lazy';
    photo.src = '../parts/assets/catalog/' + (photos[key] || id + '.svg');
    const qty = document.createElement('b');
    qty.textContent = count + ' ×';
    const label = document.createElement('span');
    // Keep connector names and units together on small screens.
    label.textContent = names[langIndex].replace('USB-C', 'USB‑C').replace(/ (Ω|kΩ|W|mm)(?= |$)/g, '\u00a0$1');
    const arrow = document.createElement('i');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    link.append(photo, qty, label, arrow);
    row.append(link);
    return row;
  });
  panel.querySelector('ul').replaceChildren(...rows);
}

for (const article of lessons) {
  const fragment = document.querySelector('#materials-template').content.cloneNode(true);
  const title = fragment.querySelector('.lesson-heading');
  const counter = article.querySelector('small');
  counter.before(title);
  title.prepend(counter);
  const panel = fragment.querySelector('.materials');
  panel.id = 'czesci-' + article.id;
  title.querySelector('a').href = '#' + panel.id;
  const sketch = article.querySelector('.ino');
  const download = panel.querySelector('.kit-download');
  download.href = sketch.href;
  download.querySelector('span').textContent = sketch.pathname.split('/').pop();
  article.querySelector('figure').after(panel);
  const options = panel.querySelectorAll('.scope button');
  for (const option of options) {
    option.addEventListener('click', () => {
      for (const item of options) item.setAttribute('aria-pressed', String(item === option));
      renderMaterials(article, language.value);
    });
  }
}

const messages = document.querySelectorAll('[data-en]:not(figure)');
for (const node of messages) node.dataset.pl = node.textContent;

function translate(lang) {
  language.value = lang;
  document.documentElement.lang = lang;
  for (const article of lessons) renderMaterials(article, lang);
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
  const lessonHash = hash.replace(/^#(?:kod|czesci)-/, '#');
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
if (/^#(?:kod|czesci)-/.test(location.hash)) {
  const target = document.getElementById(location.hash.slice(1));
  requestAnimationFrame(() => target?.scrollIntoView({ block: 'start' }));
}
