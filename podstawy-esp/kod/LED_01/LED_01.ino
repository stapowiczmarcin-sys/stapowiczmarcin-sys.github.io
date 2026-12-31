// 01. Dioda LED | ESP32 Dev Module
// GPIO 25 → 330 Ω → anoda (+). Katoda (−) → GND.

const int LED_PIN = 25;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);  // Świeci przez pół sekundy.
  delay(500);
  digitalWrite(LED_PIN, LOW);   // Gaśnie na pół sekundy.
  delay(500);
}
