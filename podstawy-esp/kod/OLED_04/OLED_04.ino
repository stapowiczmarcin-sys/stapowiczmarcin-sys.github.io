// 04. Potencjometr na OLED | ESP32 Dev Module
// Potencjometr 10 kΩ między 3V3 i GND. Suwak → GPIO 34.
// OLED 128×64 I²C. VCC → 3V3, GND → GND, SDA → 21, SCL → 22.
// Biblioteki Adafruit SSD1306, Adafruit GFX Library i Adafruit BusIO.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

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
}

void loop() {
  // Średnia z 16 pomiarów ogranicza skakanie wskazania.
  int sum = 0;
  for (int i = 0; i < 16; i++) {
    sum += analogRead(POT_PIN);
  }
  int value = sum / 16;
  int percent = map(value, 0, 4095, 0, 100);
  int barWidth = map(percent, 0, 100, 0, 124);

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("POTENCJOMETR");
  display.setTextSize(3);
  display.setCursor(0, 16);
  display.print(percent);
  display.print(" %");

  // Wewnątrz ramki jest 124 × 8 pikseli.
  display.drawRect(0, 48, 128, 12, SSD1306_WHITE);
  display.fillRect(2, 50, barWidth, 8, SSD1306_WHITE);
  display.display();
  delay(50);
}
