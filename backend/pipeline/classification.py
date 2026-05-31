# =========================================
# Accident Classification Module
# Frame/Video Classification using YOLO Classify
# =========================================

import os
from pathlib import Path
import cv2
import pandas as pd
from ultralytics import YOLO


def _top1_from_result(result):
    """
    Supports Ultralytics classification results.
    Returns (label, confidence).
    """
    if not hasattr(result, "probs") or result.probs is None:
        return "unknown", 0.0

    class_id = int(result.probs.top1)
    confidence = float(result.probs.top1conf)
    label = result.names.get(class_id, str(class_id)) if hasattr(result, "names") else str(class_id)
    return label, confidence


def run_classification_on_frames(
    frames_dir,
    model_path="models/classification/classification_model.pt",
    output_csv="outputs/classification_results.csv",
    every_n_frames=1,
    confidence_threshold=0.60,
    device="cpu",
):
    """
    Runs the classification model on image frames and saves per-frame results.

    Expected usage:
      - frames_dir contains jpg/png frames.
      - classification_model.pt is a YOLO classification model trained on labels
        like accident / non_accident.

    Output columns:
      frame, image_path, classification_label, classification_confidence,
      classifier_accident
    """

    os.makedirs(os.path.dirname(output_csv), exist_ok=True)

    model = YOLO(model_path)
    frames_dir = Path(frames_dir)

    image_paths = sorted(
        list(frames_dir.glob("*.jpg"))
        + list(frames_dir.glob("*.jpeg"))
        + list(frames_dir.glob("*.png"))
    )

    rows = []
    for idx, image_path in enumerate(image_paths):
        if idx % every_n_frames != 0:
            continue

        result = model(str(image_path), verbose=False, device=device)[0]
        label, confidence = _top1_from_result(result)
        label_lower = str(label).lower()

        classifier_accident = int(
            confidence >= confidence_threshold
            and any(word in label_lower for word in ["accident", "crash", "collision", "hit"])
        )

        rows.append({
            "frame": idx,
            "image_path": str(image_path),
            "classification_label": label,
            "classification_confidence": confidence,
            "classifier_accident": classifier_accident,
        })

    df = pd.DataFrame(rows)
    df.to_csv(output_csv, index=False)

    print(f"Classification results saved to: {output_csv}")
    print(df["classification_label"].value_counts() if not df.empty else "No frames classified.")

    return df


def run_classification_on_video(
    video_path,
    model_path="models/classification/classification_model.pt",
    output_csv="outputs/classification_results.csv",
    every_n_frames=5,
    confidence_threshold=0.60,
    device="cpu",
):
    """
    Runs the classification model directly on a video by sampling frames.
    """

    os.makedirs(os.path.dirname(output_csv), exist_ok=True)

    model = YOLO(model_path)
    cap = cv2.VideoCapture(str(video_path))

    if not cap.isOpened():
        raise FileNotFoundError(f"Could not open video: {video_path}")

    rows = []
    frame_idx = 0

    while True:
        ok, frame = cap.read()
        if not ok:
            break

        if frame_idx % every_n_frames == 0:
            result = model(frame, verbose=False, device=device)[0]
            label, confidence = _top1_from_result(result)
            label_lower = str(label).lower()

            classifier_accident = int(
                confidence >= confidence_threshold
                and any(word in label_lower for word in ["accident", "crash", "collision", "hit"])
            )

            rows.append({
                "frame": frame_idx,
                "video_name": Path(video_path).stem,
                "classification_label": label,
                "classification_confidence": confidence,
                "classifier_accident": classifier_accident,
            })

        frame_idx += 1

    cap.release()

    df = pd.DataFrame(rows)
    df.to_csv(output_csv, index=False)

    print(f"Classification results saved to: {output_csv}")
    print(df["classification_label"].value_counts() if not df.empty else "No frames classified.")

    return df


if __name__ == "__main__":
    run_classification_on_video(
        video_path="sample_videos/test.mp4",
        model_path="models/classification/classification_model.pt",
        output_csv="outputs/classification_results.csv",
    )
