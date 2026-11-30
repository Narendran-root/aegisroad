"""Run a reproducible, CPU-only YOLO demo evaluation on Ultralytics COCO8.

COCO8 is a tiny smoke-check dataset. Its metrics are not AegisRoad or
road-incident performance measurements.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from ultralytics import YOLO, __version__ as ultralytics_version


ROOT = Path(__file__).resolve().parents[1]
EVALUATION_DIR = ROOT / "evaluation"
RUNS_DIR = EVALUATION_DIR / "runs"
RESULTS_DIR = EVALUATION_DIR / "results"
MODEL_NAME = "yolo26n.pt"
DATASET = "coco8.yaml"
SAMPLE_IMAGE = "https://ultralytics.com/images/bus.jpg"
IMAGE_SIZE = 640


def main() -> None:
    model = YOLO(MODEL_NAME)
    metrics = model.val(
        data=DATASET,
        imgsz=IMAGE_SIZE,
        batch=4,
        device="cpu",
        project=str(RUNS_DIR),
        name="coco8_yolo26n",
        exist_ok=True,
        plots=True,
        verbose=True,
    )

    predictions = model.predict(
        source=SAMPLE_IMAGE,
        imgsz=IMAGE_SIZE,
        conf=0.25,
        device="cpu",
        save=True,
        project=str(RUNS_DIR),
        name="bus_sample_yolo26n",
        exist_ok=True,
        verbose=True,
    )

    detections = []
    for result in predictions:
        for box in result.boxes:
            class_id = int(box.cls.item())
            detections.append(
                {
                    "class": model.names[class_id],
                    "confidence": round(float(box.conf.item()), 4),
                    "xyxy_pixels": [round(float(value), 1) for value in box.xyxy[0].tolist()],
                }
            )

    image_metrics = getattr(metrics.box, "image_metrics", None)
    report = {
        "status": "completed",
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "model": MODEL_NAME,
        "ultralytics_version": ultralytics_version,
        "weights": "Ultralytics pretrained COCO weights",
        "validation": {
            "dataset": DATASET,
            "split": "val",
            "image_size": IMAGE_SIZE,
            "device": "cpu",
            "precision": round(float(metrics.box.mp), 6),
            "recall": round(float(metrics.box.mr), 6),
            "map50": round(float(metrics.box.map50), 6),
            "map50_95": round(float(metrics.box.map), 6),
            "images": len(image_metrics) if image_metrics else None,
        },
        "qualitative_prediction": {
            "source": SAMPLE_IMAGE,
            "detections": detections,
        },
        "limitations": [
            "COCO8 is a tiny general-object smoke-check dataset, not a road-safety benchmark.",
            "The weights are pretrained on COCO; they were not trained or tuned for AegisRoad.",
            "The sample image prediction is qualitative and does not provide accuracy metrics.",
            "This evaluation does not measure accident, crash, or hazard detection.",
        ],
    }

    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    report_path = RESULTS_DIR / "coco8_yolo26n.json"
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"\nSaved report: {report_path}")
    print(f"Saved validation artifacts: {RUNS_DIR / 'coco8_yolo26n'}")
    print(f"Saved prediction image: {RUNS_DIR / 'bus_sample_yolo26n'}")


if __name__ == "__main__":
    main()
