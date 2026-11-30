# AegisRoad

**AI Road Incident Intelligence Network — BUILD 2036 prototype**

AegisRoad is a decision-support prototype that demonstrates how vehicle telemetry and location context can be combined to flag a possible road incident for human review.

## Prototype brief

This repository has two separate simulations:

1. **ESP32 vehicle node (Wokwi):** virtual ESP32 + MPU6050 + incident LED and buzzer. The firmware reports GPS-tagged telemetry to Serial and raises a potential incident when simulated acceleration crosses a demonstration threshold.
2. **Incident dashboard (browser):** local GPS/IMU/speed scenarios, a route view, evidence breakdown, connectivity-loss handling, and operator verify/dismiss controls.

The simulations are not live-connected. The Raspberry Pi gateway in the dashboard is a software role, not a virtual Raspberry Pi computer. The dashboard runs its own sample scenarios.

## Challenges

- **Ambiguous signals:** an acceleration spike can come from routine motion, and GPS loss alone does not prove a crash.
- **Disconnected evidence:** useful incident review needs movement, sensor and location context together; the current Wokwi node and browser dashboard are separate demos with no live data link.
- **Unproven safety performance:** the 3.0 g trigger is a demonstration threshold, and the pretrained YOLO check is a general-object smoke test. Neither validates crash or road-hazard detection.

## Tech stack used in the solution

- **Virtual vehicle node:** ESP32 DevKit in Wokwi; Arduino C++; MPU6050 over I²C (SDA 21 / SCL 22); Adafruit MPU6050 and Unified Sensor libraries; red LED with 220 Ω resistor and piezo buzzer.
- **Dashboard:** static HTML, CSS and JavaScript in a modern browser; no server or database.
- **Separate YOLO evaluation:** Ultralytics 8.4.223, pretrained `yolo26n.pt`, PyTorch 2.15.0 CPU, and COCO8 validation.
- **Not part of the implemented stack:** Raspberry Pi deployment, wireless/API transport, real GPS receiver, crash/hazard-trained model, YOLO dashboard integration or emergency-service connection.

## Run the dashboard

No package installation or backend is required.

1. Download or clone the repository.
2. Open `index.html` in Chrome or Edge.
3. Select **Normal ride**, **Crash-like event**, or **Signal interruption**.
4. Click **Run scenario**. In the crash scenario, review the evidence and try **Verify incident** or **Dismiss alert**.

The dashboard is static HTML, CSS, and JavaScript. The Google Fonts import is optional; system fallback fonts are used offline.

## Run the ESP32 simulation

See [`wokwi/README.md`](wokwi/README.md) for the circuit setup. In brief, create an ESP32 Arduino project at [Wokwi](https://wokwi.com/esp32), copy in `wokwi/sketch.ino`, `wokwi/diagram.json`, and the dependencies in `wokwi/libraries.txt`, then start the simulation. Open the MPU6050 controls and change `accelX` from `0` to `4.0` to trigger the LED, buzzer, and Serial alert.

## Optional YOLO evaluation

An optional pretrained YOLO26n evaluation was run on Ultralytics COCO8 (4 validation images, 17 instances). It completed with precision 0.551, recall 0.962, mAP50 0.948 and mAP50–95 0.675. These results are a tiny general-object smoke check; they do not measure AegisRoad crash or hazard detection. The weights are pretrained on COCO and are not integrated into the dashboard. See [`evaluation/README.md`](evaluation/README.md) and the [saved evaluation report](evaluation/results/coco8_yolo26n.json).

To rerun:

```powershell
python -m pip install -r evaluation\requirements-yolo.txt
python evaluation\run_yolo_eval.py
```

## Record the demo

Follow [`demo-script.md`](demo-script.md) for a 90-second walkthrough. The recommended video shows the Wokwi circuit first, then the separate dashboard simulation. State clearly that the two are not live-connected.

## Architecture and data

[`architecture.md`](architecture.md) describes the prototype boundary, event payload shape, and a plan for evaluating a later implementation. The intended system flow is:

```text
Vehicle GPS + IMU → gateway validation/buffering → incident evidence fusion → human review
```

## Current scope and limitations

- All dashboard coordinates, telemetry, and incident scenarios are synthetic.
- The Wokwi GPS coordinates are hard-coded demo values; no GPS receiver or live location is simulated.
- Dashboard incident scores are illustrative rule-based scenario values, not calibrated probabilities or machine-learning output.
- No crash/hazard-trained model, YOLO integration in the dashboard, production API/database, real ESP32-to-dashboard transport, or emergency-service integration is included.
- The prototype is not a safety system. An incident indication requires human assessment; it must not be used for real emergency decisions.
- No AegisRoad-specific accuracy, latency, false-alert, or localization benchmarks have been measured.

## Repository layout

```text
.
├── index.html          # Dashboard interface
├── style.css           # Dashboard styling
├── app.js              # Scenario simulation and review controls
├── architecture.md     # System flow and future evaluation plan
├── demo-script.md      # Video narration and capture plan
└── wokwi/
    ├── diagram.json    # ESP32, MPU6050, LED, resistor, and buzzer
    ├── sketch.ino      # ESP32 telemetry and demo alert logic
    ├── libraries.txt   # Wokwi Arduino library dependencies
    └── README.md       # Wokwi setup instructions
```

## License

This project is provided under the MIT License. See [`LICENSE`](LICENSE).
