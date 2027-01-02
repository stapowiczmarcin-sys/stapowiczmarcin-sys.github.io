// Podstawy ESP32 - lekcja 9: czujnik odleglosci HC-SR04
// ESP32 Basics - lesson 9: the HC-SR04 distance sensor
//
// Podlaczenie / Wiring:
// HC-SR04 VCC  -> 5V
// HC-SR04 TRIG -> GPIO 18
// HC-SR04 ECHO -> dzielnik 2,2 kOhm (od czujnika) / 3,3 kOhm (do masy)
//                 -> GPIO 19   (ECHO daje 5 V, a ESP32 lubi maks. 3,3 V,
//                 wiec dzielnik zostawia na wejsciu ok. 3 V)
// HC-SR04 GND  -> GND
// OLED SSD1306 (I2C) jak w poprzednich lekcjach, buzzer GPIO 25.
//
// The HC-SR04 sends a short sound pulse and measures how long
// the echo takes to come back. From that time the ESP32 works
// out the distance - exactly like a parking sensor in a car.
// The OLED shows the distance in centimetres. At 15 cm and
// closer the alarm goes off (the neighbour is reaching
// for the biscuits!).
//
// Biblioteki / Libraries: Adafruit SSD1306 + GFX.

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define PIN_TRIG    18
#define PIN_ECHO    19
#define PIN_BUZZER  25

#define BUZZER_RES  8
#define ALARM_CM    15

Adafruit_SSD1306 display(128, 64, &Wire, -1);

float zmierzCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  // dlugosc echa w mikrosekundach; timeout 30 ms = brak przeszkody
  unsigned long us = pulseIn(PIN_ECHO, HIGH, 30000);
  if (us == 0) return -1;
  // dzwiek leci tam i z powrotem: 0,0343 cm/us, stad dzielenie przez 2
  return us * 0.0343f / 2.0f;
}

void beep(int freq, int ms) {
  ledcWriteTone(PIN_BUZZER, freq);
  delay(ms);
  ledcWriteTone(PIN_BUZZER, 0);
}

void pokaz(float cm, bool alarm) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("Odleglosc / Distance");
  display.setTextSize(3);
  display.setCursor(0, 18);
  if (cm < 0) {
    display.print("----");
  } else {
    display.print(cm, 0);
    display.setTextSize(2);
    display.print(" cm");
  }
  display.setTextSize(1);
  display.setCursor(0, 52);
  display.print(alarm ? "** ALARM! **" : "OK");
  display.display();
}

void stopWithError() {
  Serial.println("Blad OLED / OLED error");
  while (true) delay(100);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  ledcAttach(PIN_BUZZER, 2000, BUZZER_RES);
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) stopWithError();
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(6, 12);
  display.print("RADAR");
  display.setTextSize(1);
  display.setCursor(6, 42);
  display.print("na sasiada :)");
  display.display();
  delay(1200);
}

void loop() {
  float cm = zmierzCm();
  bool alarm = (cm >= 0 && cm <= ALARM_CM);
  pokaz(cm, alarm);
  Serial.print("cm: ");
  Serial.println(cm, 0);
  if (alarm) {
    // alarm jak w filmie: dwa tony na zmiane
    beep(900, 120);
    beep(1400, 120);
  }
  delay(150);
}
