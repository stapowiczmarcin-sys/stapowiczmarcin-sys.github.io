// Podstawy ESP32 - lekcja 7: pilot na podczerwien (TSOP38238)
// ESP32 Basics - lesson 7: IR remote (TSOP38238)
//
// Odbiornik TSOP38238: OUT -> GPIO 32, GND -> GND, Vs -> 3V3.
// Kondensator 100 nF miedzy Vs a GND, tuz przy odbiorniku.
// TSOP38238 receiver: OUT -> GPIO 32, GND -> GND, Vs -> 3V3.
// 100 nF capacitor between Vs and GND, right at the receiver.
//
// Buzzer gra, galka ustawia ton 100-5000 Hz. Pierwszy klik pilota
// po starcie zapamietuje klawisz MUTE. Ten sam klawisz wycisza
// i przywraca dzwiek. Przytrzymanie pilota (ramki-powtorki NEC)
// nie przelacza w kolko. Przycisk z lekcji 6 dziala jak dawniej.
// The buzzer plays, the knob sets 100-5000 Hz. The first remote
// click after power-up teaches the MUTE key. The same key toggles
// mute. Holding the remote (NEC repeat frames) does not re-toggle.
// The lesson 6 button still works.
//
// Biblioteka / Library: IRremote (wersja 4.x) - Menedzer bibliotek.
// OLED: Adafruit SSD1306 + Adafruit GFX.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <IRremote.hpp>

#define PIN_POT     34
#define PIN_BUZZER  25
#define PIN_BUTTON  27
#define PIN_IR      32

#define BUZZER_CH   0
#define BUZZER_RES  8

Adafruit_SSD1306 display(128, 64, &Wire, -1);

bool muted = false;
bool keyLearned = false;
uint32_t muteCode = 0;

int readFreq() {
  long sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(PIN_POT);
  }
  int raw = sum / 16;
  int f = map(raw, 0, 4095, 100, 5000);
  return (f / 10) * 10;
}

void showFreq(int f) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(8, 10);
  display.print(f);
  display.print(" Hz");
  display.setTextSize(1);
  display.setCursor(8, 42);
  display.print(keyLearned ? "Pilot: MUTE gotowy" : "Kliknij pilot!");
  display.display();
}

void showMute() {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(4);
  display.setCursor(14, 18);
  display.print("MUTE");
  display.display();
}

void stopWithError() {
  Serial.println("Blad OLED / OLED error");
  while (true) {
    delay(100);
  }
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  ledcSetup(BUZZER_CH, 2000, BUZZER_RES);
  ledcAttachPin(PIN_BUZZER, BUZZER_CH);

  IrReceiver.begin(PIN_IR);

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    stopWithError();
  }
  showFreq(readFreq());
}

void loop() {
  static int lastFreq = -1;
  static int lastBtn = HIGH;
  static unsigned long btnChange = 0;

  // --- pilot / remote ---
  if (IrReceiver.decode()) {
    bool isRepeat = (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT);
    uint32_t code = IrReceiver.decodedIRData.decodedRawData;
    if (!isRepeat && code != 0) {
      if (!keyLearned) {
        muteCode = code;
        keyLearned = true;
        muted = true;              // pierwszy klik od razu wycisza
      } else if (code == muteCode) {
        muted = !muted;
      }
      if (muted) {
        ledcWriteTone(BUZZER_CH, 0);
        showMute();
      } else {
        lastFreq = -1;             // odswiez ekran i ton
      }
    }
    IrReceiver.resume();
  }

  // --- przycisk z lekcji 6 / the lesson 6 button ---
  int btn = digitalRead(PIN_BUTTON);
  if (btn != lastBtn) {
    btnChange = millis();
    lastBtn = btn;
  }
  static bool btnArmed = true;
  if (btn == LOW && btnArmed && millis() - btnChange >= 30) {
    muted = !muted;
    btnArmed = false;
    if (muted) {
      ledcWriteTone(BUZZER_CH, 0);
      showMute();
    } else {
      lastFreq = -1;
    }
  }
  if (btn == HIGH) {
    btnArmed = true;
  }

  // --- galka i dzwiek / knob and sound ---
  if (!muted) {
    int f = readFreq();
    if (f != lastFreq) {
      ledcWriteTone(BUZZER_CH, f);
      showFreq(f);
      lastFreq = f;
    }
  }
  delay(5);
}
