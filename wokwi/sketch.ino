// AegisRoad virtual vehicle node: ESP32 + MPU6050 + alert LED + buzzer.
// In Wokwi, click MPU6050 and change accelX from 0 to 4.0 to stage an
// impact-like input. This is a controlled simulation, not a safety model.
#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

Adafruit_MPU6050 mpu;
constexpr int LED_PIN = 18;
constexpr int BUZZER_PIN = 19;
constexpr float IMPACT_THRESHOLD_G = 3.0f;
unsigned long sequenceNo = 0;
bool incidentLatched = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
  Wire.begin(21, 22); // SDA, SCL
  Serial.println("AEGISROAD | ESP32 vehicle node booting");
  if (!mpu.begin()) {
    Serial.println("ERROR: MPU6050 not found; check I2C wiring");
    while (true) delay(100);
  }
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setFilterBandwidth(MPU6050_BAND_21_HZ);
  Serial.println("GPS: simulated fix 12.9716,77.5946 | IMU: MPU6050 ready");
  Serial.println("Change MPU6050 accelX control above 3.0 g to demo impact alert.");
}

void loop() {
  sensors_event_t accel, gyro, temp;
  mpu.getEvent(&accel, &gyro, &temp);
  const float ax = accel.acceleration.x / 9.80665f;
  const float ay = accel.acceleration.y / 9.80665f;
  const float az = accel.acceleration.z / 9.80665f;
  const float magnitudeG = sqrtf(ax * ax + ay * ay + az * az);
  const bool impactLike = magnitudeG >= IMPACT_THRESHOLD_G;

  if (impactLike && !incidentLatched) {
    incidentLatched = true;
    digitalWrite(LED_PIN, HIGH);
    tone(BUZZER_PIN, 1800, 900);
    Serial.println("*** POTENTIAL INCIDENT: impact-like acceleration ***");
  }

  Serial.printf("{\"device_id\":\"V-07\",\"seq\":%lu,\"gps\":\"12.9716,77.5946\",\"ax_g\":%.2f,\"ay_g\":%.2f,\"az_g\":%.2f,\"magnitude_g\":%.2f,\"status\":\"%s\",\"human_review\":true}\n",
                sequenceNo++, ax, ay, az, magnitudeG,
                incidentLatched ? "POTENTIAL_INCIDENT" : "NORMAL");
  delay(500);
}
