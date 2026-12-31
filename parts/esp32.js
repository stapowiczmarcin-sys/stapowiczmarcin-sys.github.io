"use strict";

// Examples for the course. These are not purchase records.
(() => {
  const project = "Podstawy ESP32";
  const labels = window.CATALOG_I18N;
  labels.projects[project] = "ESP32 Basics";
  labels.statuses["Do ćwiczeń"] = "Course example";
  for (const part of window.PARTS_CATALOG) {
    if (["esp32-wroom-usbc", "dupont", "oled12864"].includes(part.id)) {
      part.alsoFor = project;
    }
  }

  const items = [
    {
      id: "esp-breadboard", category: "Połączenia", accent: "slate", supplier: "The Pi Hut",
      url: "https://thepihut.com/products/raspberry-pi-breadboard-half-size",
      pl: {
        name: "Płytka stykowa 400 pól",
        short: "Jedna płytka wystarczy do wszystkich pięciu ćwiczeń. ESP32 połóż obok i podłącz przewodami.",
        spec: "Bez lutowania • raster 2,54 mm • po pięć połączonych pól w rzędzie po każdej stronie szczeliny"
      },
      en: {
        name: "400-point solderless breadboard",
        short: "Reuse one board for all five lessons. Place the ESP32 beside it and connect it with jumper wires.",
        spec: "2.54 mm pitch • five connected holes per row on each side of the centre gap"
      }
    },
    {
      id: "esp-usb-data", category: "Połączenia", accent: "slate", supplier: "The Pi Hut",
      url: "https://thepihut.com/products/usb-a-to-usb-c-cable-1m",
      pl: {
        name: "Kabel USB do przesyłania danych",
        short: "Do wgrywania programu w Arduino IDE. Dobierz wtyki do komputera i płytki.",
        spec: "Przykład USB-A → USB-C • transmisja danych i zasilanie • kabel wyłącznie do ładowania nie wystarczy"
      },
      en: {
        name: "USB data cable",
        short: "For uploading sketches in Arduino IDE. Match both plugs to your computer and board.",
        spec: "Example USB-A to USB-C • power and data • a charge-only cable cannot upload sketches"
      }
    },
    {
      id: "esp-led-red", category: "Światło", accent: "red", supplier: "Kitronik",
      url: "https://kitronik.co.uk/products/3504-red-5mm-diffused-led-275mcd",
      pl: {
        name: "Czerwona dioda LED 5 mm",
        short: "Ta sama dioda służy do migania w lekcji 1 i regulacji jasności w lekcji 3.",
        spec: "Dwie nóżki • anoda (+) przez 330 Ω do GPIO 25 • katoda (−) do GND"
      },
      en: {
        name: "Red 5 mm LED",
        short: "Use the same LED to blink in lesson 1 and dim in lesson 3.",
        spec: "Two leads • anode (+) through 330 Ω to GPIO 25 • cathode (−) to GND"
      }
    },
    {
      id: "esp-r330", category: "Elementy pasywne", accent: "amber", supplier: "Farnell UK",
      url: "https://uk.farnell.com/yageo/cfr-25jr-52-330r/res-330r-0-25w-axial-carbon/dp/3951835",
      pl: {
        name: "Rezystor 330 Ω do LED",
        short: "Ogranicza prąd diody w lekcjach 1 i 3. W układzie wystarczy jedna sztuka.",
        spec: "330R • 0,25 W • przewlekany • paski przy ±5%: pomarańczowy, pomarańczowy, brązowy, złoty"
      },
      en: {
        name: "330 Ω LED resistor",
        short: "Limits LED current in lessons 1 and 3. Only one resistor is needed for the circuit.",
        spec: "330R • ¼ W • through-hole • ±5% bands: orange, orange, brown, gold"
      }
    },
    {
      id: "esp-button", category: "Sterowanie", accent: "amber", supplier: "Kitronik",
      url: "https://kitronik.co.uk/products/3420-flat-profile-tact-switch",
      pl: {
        name: "Przycisk chwilowy 6 × 6 mm",
        short: "W lekcji 2 zwiera GPIO 4 z GND tylko podczas naciśnięcia. Wystarczy jedna sztuka z zestawu.",
        spec: "Tact switch • normalnie otwarty (NO) • cztery nóżki • montaż przewlekany"
      },
      en: {
        name: "6 × 6 mm momentary push button",
        short: "In lesson 2 it connects GPIO 4 to GND only when pressed. Use one switch from the pack.",
        spec: "Tactile switch • normally open (NO) • four pins • through-hole"
      }
    },
    {
      id: "esp-pot10k", category: "Elementy pasywne", accent: "green", supplier: "The Pi Hut",
      url: "https://thepihut.com/products/panel-mount-10k-potentiometer-breadboard-friendly",
      pl: {
        name: "Potencjometr liniowy 10 kΩ",
        short: "Jednym pokrętłem sterujesz kolejno jasnością LED, wskazaniem OLED i tonem piezo.",
        spec: "10 kΩ • do płytki stykowej • skrajne nóżki do 3V3 i GND • środkowa do GPIO 34"
      },
      en: {
        name: "10 kΩ linear potentiometer",
        short: "Use the same knob for LED brightness, the OLED reading and piezo pitch.",
        spec: "10 kΩ • breadboard compatible • outer pins to 3V3 and GND • centre pin to GPIO 34"
      }
    },
    {
      id: "esp-r470", category: "Elementy pasywne", accent: "violet", supplier: "The Pi Hut",
      url: "https://thepihut.com/products/through-hole-resistors-470-ohm-5-1-4w-pack-of-25",
      pl: {
        name: "Rezystor 470 Ω do piezo",
        short: "W lekcji 5 włóż jeden rezystor między B10 i B15. Zastępuje rezystor 330 Ω używany z LED.",
        spec: "470R • 0,25 W • przewlekany • paski przy ±5%: żółty, fioletowy, brązowy, złoty"
      },
      en: {
        name: "470 Ω piezo resistor",
        short: "In lesson 5 place one resistor between B10 and B15. It replaces the 330 Ω resistor used with the LED.",
        spec: "470R • ¼ W • through-hole • ±5% bands: yellow, violet, brown, gold"
      }
    },
    {
      id: "esp-piezo", category: "Audio", accent: "violet", supplier: "Farnell UK",
      url: "https://uk.farnell.com/murata/pkm13epyh4000-a0/sounder-4khz-12-6mm/dp/1192513",
      pl: {
        name: "Pasywny buzzer piezo Murata",
        short: "W lekcji 5 dźwięk generuje ESP32. Wybierz pasywne piezo bez wbudowanego generatora.",
        spec: "PKM13EPYH4000-A0 • dwa wyprowadzenia • GPIO 25 przez 470 Ω • zakres programu 1000–3000 Hz"
      },
      en: {
        name: "Murata passive piezo sounder",
        short: "In lesson 5 the ESP32 generates the tone. Choose a passive piezo without a built-in oscillator.",
        spec: "PKM13EPYH4000-A0 • two pins • GPIO 25 through 470 Ω • sketch range 1000–3000 Hz"
      }
    }
  ];
  labels.categories["Elementy pasywne"] = "Passive components";
  for (const { pl, en, ...item } of items) {
    window.PARTS_CATALOG.push({
      ...item, ...pl, project, status: "Do ćwiczeń", youtubePl: pl.short, youtubeEn: en.short
    });
    labels.parts[item.id] = en;
    window.PART_IMAGES[item.id] = "assets/catalog/" + item.id + ".svg";
  }
})();
