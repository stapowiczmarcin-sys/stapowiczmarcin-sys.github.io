// 06. Przycisk MUTE do buzzera | ESP32 Dev Module, pakiet esp32 3.x
// Zostaje uklad z lekcji 5. Przycisk chwilowy 6 x 6 mm po przekatnej:
// GPIO 27 -> A23, druga nozka -> J25 -> GND. Bez rezystora: INPUT_PULLUP.
// Program czeka 30 ms po zmianie stanu (debounce) i przelacza tylko
// przy zboczu opadajacym 1 -> 0. Galka ustawia ton 100-5000 Hz.
// Biblioteki Adafruit SSD1306, Adafruit GFX Library i Adafruit BusIO.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const int BUZZER_PIN = 25;
const int POT_PIN = 34;
const int BUTTON_PIN = 27;
const unsigned long DEBOUNCE_MS = 30;
const uint8_t OLED_ADDR = 0x3C;
Adafruit_SSD1306 display(128, 64, &Wire, -1);

int frequency = 0;
bool muted = false;
int lastReading = HIGH;
int stableState = HIGH;
unsigned long lastChange = 0;

void stopWithError(const char *message) {
  // Po poprawieniu połączeń zrestartuj płytkę przyciskiem EN.
  while (true) {
    Serial.println(message);
    delay(2000);
  }
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  Wire.begin(21, 22);  // SDA, SCL

  // Sprawdź, czy ekran odpowiada pod wybranym adresem.
  Wire.beginTransmission(OLED_ADDR);
  if (Wire.endTransmission() != 0) {
    stopWithError("Brak OLED. Sprawdz zasilanie, SDA, SCL i OLED_ADDR.");
  }

  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR, false, false)) {
    stopWithError("Nie udalo sie uruchomic OLED.");
  }
  display.setTextColor(SSD1306_WHITE);

  pinMode(BUTTON_PIN, INPUT_PULLUP);

  if (!ledcAttach(BUZZER_PIN, 1000, 10)) {
    stopWithError("Blad LEDC. Sprawdz BUZZER_PIN.");
  }
}

void loop() {
  // Przycisk z debounce: stan liczy sie dopiero po 30 ms stabilnosci.
  int reading = digitalRead(BUTTON_PIN);
  if (reading != lastReading) {
    lastChange = millis();
    lastReading = reading;
  }
  if ((millis() - lastChange) > DEBOUNCE_MS && reading != stableState) {
    stableState = reading;
    if (stableState == LOW) {  // zbocze opadajace 1 -> 0
      muted = !muted;
      if (muted) {
        ledcWriteTone(BUZZER_PIN, 0);
      } else {
        frequency = 0;  // wymus ponowne ustawienie tonu
      }
    }
  }

  // Średnia z 16 pomiarów ogranicza skakanie wskazania.
  int sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(POT_PIN);
  }
  int value = sum / 16;

  // Ton 100-5000 Hz krokami po 10 Hz. W ciszy nie ruszamy buzzera.
  int newFrequency = 100 + 10 * map(value, 0, 4095, 0, 490);
  if (!muted && newFrequency != frequency) {
    if (!ledcWriteTone(BUZZER_PIN, newFrequency)) {
      stopWithError("Blad ustawiania tonu.");
    }
    frequency = newFrequency;
  }

  display.clearDisplay();
  if (muted) {
    display.setTextSize(3);
    display.setCursor(28, 20);
    display.print("MUTE");
  } else {
    display.setTextSize(1);
    display.setCursor(0, 0);
    display.print("PIEZO");
    display.setTextSize(2);
    display.setCursor(0, 18);
    display.print(newFrequency);
    display.print(" Hz");
    display.drawRect(0, 48, 128, 12, SSD1306_WHITE);
    display.fillRect(2, 50, map(newFrequency, 100, 5000, 0, 124), 8, SSD1306_WHITE);
  }
  display.display();
  delay(20);
}
