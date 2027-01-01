// Podstawy ESP32 - lekcja 8: gra "Oko na ciastka"
// ESP32 Basics - lesson 8: the "Eye on the Biscuits" game
//
// Uklad bez zmian z lekcji 7 / Same circuit as lesson 7:
// OLED SSD1306 (I2C), buzzer GPIO 25, galka GPIO 34,
// przycisk GPIO 27, odbiornik TSOP38238 GPIO 32.
//
// Zasady / Rules:
// Oczy na OLED-zie patrza i mrugaja. Gdy zamkna sie OBA - klikaj
// pilota (albo przycisk), zanim sie otworza: masz ciastko!
// Jedno zamkniete oko to PULAPKA - klik = alarm. Klik za wczesnie
// albo za pozno tez konczy gre. Z kazdym ciastkiem okno na klik
// jest krotsze o 200 ms. Galka ustawia poziom trudnosci:
// 1 = 1200 ms, 2 = 1000 ms, 3 = 800 ms (okno startowe).
// Rekord zapisuje sie w pamieci ESP32 (Preferences).
// The OLED eyes watch and blink. When BOTH close - click the remote
// (or the button) before they open: biscuit! One closed eye is a
// TRAP - clicking sounds the alarm. Too early or too late also ends
// the game. Each biscuit shortens the click window by 200 ms. The
// knob sets the difficulty level: 1 = 1200 ms, 2 = 1000 ms,
// 3 = 800 ms starting window. Best score is stored
// in the ESP32 memory (Preferences).
//
// Biblioteki / Libraries: Adafruit SSD1306 + GFX, IRremote 4.x.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <IRremote.hpp>
#include <Preferences.h>

#define PIN_POT     34
#define PIN_BUZZER  25
#define PIN_BUTTON  27
#define PIN_IR      32

#define BUZZER_CH   0
#define BUZZER_RES  8

Adafruit_SSD1306 display(128, 64, &Wire, -1);
Preferences prefs;

int score = 0;
int best = 0;

enum GameState { WAIT_OPEN, WINK, BOTH_CLOSED, ALARM, GAME_OVER };
GameState state = WAIT_OPEN;
unsigned long stateStart = 0;
unsigned long stateLen = 2000;
unsigned long closedAt = 0;
int winkEye = 0;              // 0 = lewe / left, 1 = prawe / right
int pupilX = 0, pupilY = 0;   // rozgladanie / looking around
unsigned long nextLook = 0;

int level() {
  long sum = 0;
  for (int i = 0; i < 16; i++) sum += analogRead(PIN_POT);
  int l = map(sum / 16, 0, 4095, 1, 3);
  return l < 1 ? 1 : (l > 3 ? 3 : l);        // galka = poziom 1-3
}

int startWindow() {
  int l = level();
  return l == 1 ? 1200 : (l == 2 ? 1000 : 800);
}

int clickWindow() {
  int w = startWindow() - score * 200;
  return w < 300 ? 300 : w;
}

void beep(int freq, int ms) {
  ledcWriteTone(BUZZER_CH, freq);
  delay(ms);
  ledcWriteTone(BUZZER_CH, 0);
}

void drawEyes(bool leftClosed, bool rightClosed) {
  display.clearDisplay();
  // ramki oczu / eye outlines
  display.drawRoundRect(8, 8, 48, 40, 10, SSD1306_WHITE);
  display.drawRoundRect(72, 8, 48, 40, 10, SSD1306_WHITE);
  if (leftClosed) {
    display.drawLine(14, 28, 50, 28, SSD1306_WHITE);
  } else {
    display.fillCircle(32 + pupilX, 28 + pupilY, 8, SSD1306_WHITE);
    display.fillCircle(32 + pupilX, 28 + pupilY, 3, SSD1306_BLACK);
  }
  if (rightClosed) {
    display.drawLine(78, 28, 114, 28, SSD1306_WHITE);
  } else {
    display.fillCircle(96 + pupilX, 28 + pupilY, 8, SSD1306_WHITE);
    display.fillCircle(96 + pupilX, 28 + pupilY, 3, SSD1306_BLACK);
  }
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 54);
  display.print("Ciastka: ");
  display.print(score);
  display.setCursor(84, 54);
  display.print("Rek: ");
  display.print(best);
  display.display();
}

void drawText(const char* l1, const char* l2) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(6, 12);
  display.print(l1);
  display.setTextSize(1);
  display.setCursor(6, 42);
  display.print(l2);
  display.display();
}

void alarm() {
  state = ALARM;
  for (int i = 0; i < 6; i++) {
    ledcWriteTone(BUZZER_CH, (i % 2) ? 1400 : 900);
    delay(120);
  }
  ledcWriteTone(BUZZER_CH, 0);
  if (score > best) {
    best = score;
    prefs.putInt("best", best);
  }
  char buf[24];
  snprintf(buf, sizeof(buf), "Wynik: %d  Rekord: %d", score, best);
  drawText("ALARM!", buf);
  state = GAME_OVER;
  stateStart = millis();
}

void goodClick() {
  unsigned long reaction = millis() - closedAt;
  score++;
  beep(1568, 90);
  beep(2093, 140);
  char buf[24];
  snprintf(buf, sizeof(buf), "Reakcja: %lu ms", reaction);
  drawText("CIASTKO!", buf);
  delay(900);
  state = WAIT_OPEN;
  stateStart = millis();
  stateLen = random(1500, 4000);
}

bool clicked() {
  static int lastBtn = HIGH;
  static unsigned long btnChange = 0;
  int btn = digitalRead(PIN_BUTTON);
  if (btn != lastBtn) { btnChange = millis(); lastBtn = btn; }
  if (btn == LOW && millis() - btnChange >= 30) {
    // czekaj na zwolnienie, zeby nie liczyc wielokrotnie
    while (digitalRead(PIN_BUTTON) == LOW) delay(5);
    return true;
  }
  if (IrReceiver.decode()) {
    bool rep = (IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT);
    IrReceiver.resume();
    if (!rep) return true;
  }
  return false;
}

void stopWithError() {
  Serial.println("Blad OLED / OLED error");
  while (true) delay(100);
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(PIN_BUTTON, INPUT_PULLUP);
  ledcSetup(BUZZER_CH, 2000, BUZZER_RES);
  ledcAttachPin(PIN_BUZZER, BUZZER_CH);
  IrReceiver.begin(PIN_IR);
  prefs.begin("oko-ciastka", false);
  best = prefs.getInt("best", 0);
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) stopWithError();
  randomSeed(esp_random());
  drawText("OKO NA", "CIASTKA!");
  delay(1200);
  char lvl[24];
  snprintf(lvl, sizeof(lvl), "Okno: %d ms", startWindow());
  char lv1[12];
  snprintf(lv1, sizeof(lv1), "POZIOM %d", level());
  drawText(lv1, lvl);
  while (!clicked()) delay(10);
  score = 0;
  state = WAIT_OPEN;
  stateStart = millis();
  stateLen = random(1500, 3500);
}

void loop() {
  unsigned long now = millis();

  if (state == GAME_OVER) {
    if (now - stateStart > 1500 && clicked()) {
      score = 0;
      state = WAIT_OPEN;
      stateStart = millis();
      stateLen = random(1500, 3500);
    }
    return;
  }

  // rozgladanie sie oczu / eyes looking around
  if (now > nextLook && state == WAIT_OPEN) {
    pupilX = random(-8, 9);
    pupilY = random(-4, 5);
    nextLook = now + random(500, 1400);
  }

  if (clicked()) {
    if (state == BOTH_CLOSED) goodClick();
    else alarm();                    // za wczesnie / pulapka / za pozno
    return;
  }

  switch (state) {
    case WAIT_OPEN:
      drawEyes(false, false);
      if (now - stateStart >= stateLen) {
        if (random(0, 3) == 0) {     // 1 na 3 razy pulapka / trap
          state = WINK;
          winkEye = random(0, 2);
          stateLen = random(600, 1000);
        } else {
          state = BOTH_CLOSED;
          closedAt = now;
          stateLen = clickWindow();
        }
        stateStart = now;
      }
      break;
    case WINK:
      drawEyes(winkEye == 0, winkEye == 1);
      if (now - stateStart >= stateLen) {
        state = WAIT_OPEN;
        stateStart = now;
        stateLen = random(1200, 3000);
      }
      break;
    case BOTH_CLOSED:
      drawEyes(true, true);
      if (now - stateStart >= stateLen) {
        // nie kliknal - oczy sie otwieraja, gramy dalej
        // no click - eyes reopen, game goes on
        state = WAIT_OPEN;
        stateStart = now;
        stateLen = random(1500, 3500);
      }
      break;
    default:
      break;
  }
  delay(10);
}
