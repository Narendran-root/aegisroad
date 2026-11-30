# AegisRoad prototype architecture

## Demo that exists today

```text
Browser simulator
  └─ virtual ESP32 telemetry: GPS + IMU acceleration + speed
       └─ simulated Pi gateway: validate + add location context + buffer state
            └─ browser fusion rules: explain signals + illustrative score
                 └─ operator queue: verify or dismiss
```

The map is an illustrative route in Bengaluru; coordinates and sensor readings are generated locally and are not live. The gateway and incident engine run in the browser for a zero-install demo.

## Hardware mapping for a later build

| Role | Demonstration | Physical implementation path |
|---|---|---|
| Vehicle node | JavaScript sample stream; optional ESP32 Wokwi sketch | ESP32 + GNSS receiver + IMU over I2C |
| Roadside/gateway | Browser state | Raspberry Pi running a small Python API, local queue and network client |
| Incident scoring | Explainable threshold rules | Calibrated model after collecting labelled data; threshold/rule fallback |
| Visual context | Not implemented | Curated camera/image inference after evaluation |
| Review | Browser verify/dismiss controls | Authenticated operator dashboard and authorised escalation process |

## Event payload shape

```json
{
  "device_id": "V-07",
  "timestamp": "2026-11-30T12:00:00Z",
  "gps": {"lat": 12.9716, "lon": 77.5946, "fix": true},
  "imu": {"accel_g": 1.0},
  "speed_kmh": 42.0,
  "sequence": 17
}
```

## Honest evaluation plan

Before reporting performance, create labelled normal, hard-braking, pothole-like, crash-like and GPS-loss cases. Split by trip/device, record sample counts and test conditions, and calculate precision, recall, F1, false alerts per simulated trip, event-to-dashboard latency and localization error. The current demo has no measured benchmark and no trained model.
