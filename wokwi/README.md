# Wokwi ESP32 vehicle-node demo

This is the tangible hardware segment for the video: a virtual ESP32 reads a virtual MPU6050, sends a GPS-tagged telemetry record to Serial, and activates an incident LED + buzzer when the synthetic acceleration magnitude crosses a demo threshold. Wokwi supports the MPU6050's simulated I2C acceleration controls. The Pi gateway/dashboard is still a separate software simulation; do not imply this circuit is connected to it live.

## Put the files into Wokwi

1. Open [Wokwi ESP32](https://wokwi.com/esp32) and create an ESP32 Arduino project.
2. Replace `sketch.ino` with this folder's sketch.
3. Replace the project's `diagram.json` with this folder's diagram.
4. Add a file named `libraries.txt` containing the two lines from this folder's `libraries.txt`.
5. Start the simulation and open the Serial Monitor. The MPU6050 starts at rest and reports normal readings.
6. Click the MPU6050 component. Change its `accelX` control from `0` to `4.0` (g). The Serial Monitor should report a potential incident; the red LED lights and buzzer sounds.
7. Return `accelX` to `0` and restart the simulation to reset the latched alert.

The MPU6050 is configured for I2C at SDA 21 / SCL 22. Accelerometer threshold and buzzer are demo logic only, not validated crash detection.

## Filmable sequence (30–40 seconds)

Frame the circuit and Serial Monitor together. Show startup and steady normal samples, click the MPU6050 control and set `accelX = 4.0`, capture the alert JSON + LED/buzzer, then say: “This is a controlled sensor simulation. A real crash decision needs calibrated multi-sensor evidence and human verification.” For the full flow, follow with the separate browser dashboard demo. The two views are not live-connected.
