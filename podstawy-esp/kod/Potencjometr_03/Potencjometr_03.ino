// 03. Potencjometr i PWM | ESP32 Dev Module, pakiet esp32 3.x
// Potencjometr 10 kΩ między 3V3 i GND. Suwak → GPIO 34.
// GPIO 25 → 330 Ω → anoda LED (+). Katoda (−) → GND.

const int POT_PIN = 34;
const int LED_PIN = 25;

void setup() {
  analogReadResolution(12);       // Odczyty od 0 do 4095.
  ledcAttach(LED_PIN, 5000, 8);   // PWM 5 kHz, jasność od 0 do 255.
}

void loop() {
  int value = analogRead(POT_PIN);
  int brightness = map(value, 0, 4095, 0, 255);
  ledcWrite(LED_PIN, brightness);
  delay(10);
}
