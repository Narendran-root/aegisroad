# YOLO evaluation demo

`run_yolo_eval.py` runs the pretrained Ultralytics YOLO26n detector on the COCO8 validation sample and makes one qualitative prediction on Ultralytics' public bus example image. It writes metrics to `results/coco8_yolo26n.json` and images/plots to `runs/`.

## Run

From the repository root, create an environment and install the optional evaluation dependencies:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r evaluation\requirements-yolo.txt
python evaluation\run_yolo_eval.py
```

The first run downloads the YOLO26n weights, COCO8 sample dataset and bus example image. The script runs on CPU and can take several minutes.

## Evaluation meaning

The validation report includes precision, recall, mAP50 and mAP50–95 for the COCO8 validation split. COCO8 is a tiny general-object smoke check. These figures do **not** measure AegisRoad's crash or road-hazard detection. The bus-image inference is qualitative only. AegisRoad has no trained or fine-tuned YOLO model and no labeled road-safety dataset yet.

## Recorded run

The included [`results/coco8_yolo26n.json`](results/coco8_yolo26n.json) records a completed CPU run using Ultralytics 8.4.223 and `yolo26n.pt` at 640 pixels. Validation covered 4 images and 17 instances. Results: precision 0.551, recall 0.962, mAP50 0.948, mAP50–95 0.675. The separate public bus-image inference detected one bus and four people; this is not a validation metric.
