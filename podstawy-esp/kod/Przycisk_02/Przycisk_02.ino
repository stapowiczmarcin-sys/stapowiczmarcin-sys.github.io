// 02. Przycisk | ESP32 Dev Module
// Przycisk między GPIO 4 i GND. Monitor portu szeregowego: 115200.

const int BUTTON_PIN = 4;
int lastReading = HIGH;
int stableState = HIGH;
unsigned long lastChange = 0;
unsigned long lastReport = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);  // Wewnętrzny rezystor do 3,3 V.
}

void loop() {
  unsigned long now = millis();
  int reading = digitalRead(BUTTON_PIN);

  if (reading != lastReading) {
    lastReading = reading;
    lastChange = now;
  }

  // Poczekaj 25 ms, aż styki przestaną drgać.
  bool changed = reading != stableState && now - lastChange >= 25;
  if (changed) {
    stableState = reading;
  }

  // Wyświetl zmianę od razu. Powtarzaj stan co sekundę.
  if (changed || now - lastReport >= 1000) {
    if (stableState == LOW) {
      Serial.println("LOW - wcisniety");
    } else {
      Serial.println("HIGH - puszczony");
    }
    lastReport = now;
  }
  delay(5);
}
