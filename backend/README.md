# Traffic Accident Detection Backend

This backend connects the trained models and pipeline to the frontend dashboard using one API endpoint.

## Models

Required files:

```text
models/detection/detection_model.pt
models/classification/classification_model.pt
models/anomaly_detection/isolation_forest_model.pkl
models/anomaly_detection/scaler.pkl
```

## Run Backend

```bash
pip install -r requirements.txt
uvicorn api:app --reload --host 0.0.0.0 --port 8000
```

Open:

```text
http://localhost:8000/docs
```

## Main Endpoint

```http
POST /api/analyze-video
```

Request type: `multipart/form-data`

Field name:

```text
video
```

## Frontend Fetch Example

```ts
const formData = new FormData();
formData.append("video", selectedFile);

const response = await fetch("http://localhost:8000/api/analyze-video", {
  method: "POST",
  body: formData,
});

const result = await response.json();
```

## Returned JSON

```json
{
  "video_name": "uploaded.mp4",
  "accident_detected": true,
  "accident_start_frame": 222,
  "accident_end_frame": 245,
  "accident_start_time": "00:07.4",
  "accident_end_time": "00:08.1",
  "risk_level": "Collision Alert",
  "risk_score": 9,
  "classification_confidence": 0.94,
  "processed_video_url": "outputs/<run_id>/processed_video/processed_uploaded.mp4",
  "detected_objects": [],
  "frames": [],
  "summary": {}
}
```

## Notes

- The frontend should call only `POST /api/analyze-video`.
- Model paths are configurable through environment variables.
- Outputs are saved under `outputs/<run_id>/`.
