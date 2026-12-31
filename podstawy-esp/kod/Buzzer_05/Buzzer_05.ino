// 05. Pasywny buzzer piezo | ESP32 Dev Module, pakiet esp32 3.x
// Odłącz LED. GPIO 25 → 470 Ω → Murata PKM13EPYH4000-A0 → GND.
// Potencjometr 10 kΩ między 3V3 i GND. Suwak → GPIO 34.
// OLED 128×64 I²C. VCC → 3V3, GND → GND, SDA → 21, SCL → 22.
// Biblioteki Adafruit SSD1306, Adafruit GFX Library i Adafruit BusIO.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const int BUZZER_PIN = 25;
int frequency = 0;
const int POT_PIN = 34;
const uint8_t OLED_ADDR = 0x3C;
Adafruit_SSD1306 display(128, 64, &Wire, -1);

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

  if (!ledcAttach(BUZZER_PIN, 1000, 10)) {
    stopWithError("Blad LEDC. Sprawdz BUZZER_PIN.");
  }
}

void loop() {
  // Średnia z 16 pomiarów ogranicza skakanie wskazania.
  int sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(POT_PIN);
  }
  int value = sum / 16;

  // Zmieniaj ton krokami po 10 Hz. Nie restartuj go bez potrzeby.
  int newFrequency = 1000 + 10 * map(value, 0, 4095, 0, 200);
  if (newFrequency != frequency) {
    if (!ledcWriteTone(BUZZER_PIN, newFrequency)) {
      stopWithError("Blad ustawiania tonu.");
    }
    frequency = newFrequency;
  }
  int barWidth = map(frequency, 1000, 3000, 0, 124);

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("PIEZO");
  display.setTextSize(2);
  display.setCursor(0, 18);
  display.print(frequency);
  display.print(" Hz");

  // Wewnątrz ramki jest 124 × 8 pikseli.
  display.drawRect(0, 48, 128, 12, SSD1306_WHITE);
  display.fillRect(2, 50, barWidth, 8, SSD1306_WHITE);
  display.display();
  delay(50);
}
