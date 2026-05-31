# =========================================
# Vehicle Tracking Module
# YOLO + ByteTrack
# =========================================

import os
import pandas as pd
from ultralytics import YOLO


CLASS_NAMES = {
    0: "CAR",
    1: "TRUCK",
    2: "BUS",
    3: "MOTORCYCLE"
}


def run_tracking(
    video_path: str,
    model_path: str = "models/detection/detection_model.pt",
    output_csv: str = "outputs/tracking_results.csv",
    confidence: float = 0.25,
    iou: float = 0.5,
    device: str = "cpu"
):
    """
    Runs YOLO object tracking using ByteTrack and saves tracking results as CSV.

    Args:
        video_path: Path to the input video.
        model_path: Path to the trained YOLO detection model.
        output_csv: Path where tracking results will be saved.
        confidence: Detection confidence threshold.
        iou: IoU threshold for detection.
        device: Device used for inference, e.g. 'cpu' or 'cuda'.

    Returns:
        pandas.DataFrame: Tracking results.
    """

    os.makedirs(os.path.dirname(output_csv), exist_ok=True)

    model = YOLO(model_path)

    results = model.track(
        source=video_path,
        tracker="bytetrack.yaml",
        conf=confidence,
        iou=iou,
        persist=True,
        stream=True,
        save=True,
        device=device
    )

    tracking_data = []
    frame_id = 0

    for result in results:
        frame_id += 1

        if result.boxes is None:
            continue

        for box in result.boxes:
            if box.id is None:
                continue

            x1, y1, x2, y2 = box.xyxy[0].tolist()
            class_id = int(box.cls.item())

            tracking_data.append({
                "frame": frame_id,
                "track_id": int(box.id.item()),
                "class_id": class_id,
                "class_name": CLASS_NAMES.get(class_id, "UNKNOWN"),
                "confidence": float(box.conf.item()),
                "x1": float(x1),
                "y1": float(y1),
                "x2": float(x2),
                "y2": float(y2),
                "center_x": float((x1 + x2) / 2),
                "center_y": float((y1 + y2) / 2),
                "bbox_width": float(x2 - x1),
                "bbox_height": float(y2 - y1)
            })

    tracking_df = pd.DataFrame(tracking_data)

    if tracking_df.empty:
        print("No tracking data found. Check video/model paths or lower confidence threshold.")
    else:
        tracking_df.to_csv(output_csv, index=False)
        print(f"Tracking results saved to: {output_csv}")
        print(f"Total rows: {len(tracking_df)}")

    return tracking_df


if __name__ == "__main__":
    run_tracking(
        video_path="sample_videos/test.mp4",
        model_path="models/detection_model.pt",
        output_csv="outputs/tracking_results.csv"
    )