# =========================================
# Main Pipeline Orchestrator
# Detection + Tracking + Motion + Classification + Risk JSON
# =========================================

import json
import os
import shutil
from pathlib import Path

import cv2
import pandas as pd

from .tracking import run_tracking
from .motion_extraction import extract_motion_features_from_tracking
from .classification import run_classification_on_video
from .anomaly_detection import run_anomaly_detection

BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = Path(os.getenv("MODELS_DIR", BASE_DIR / "models"))
OUTPUTS_DIR = Path(os.getenv("OUTPUTS_DIR", BASE_DIR / "outputs"))

DETECTION_MODEL_PATH = Path(os.getenv("DETECTION_MODEL_PATH", MODELS_DIR / "detection" / "detection_model.pt"))
CLASSIFICATION_MODEL_PATH = Path(os.getenv("CLASSIFICATION_MODEL_PATH", MODELS_DIR / "classification" / "classification_model.pt"))
SCALER_PATH = Path(os.getenv("SCALER_PATH", MODELS_DIR / "anomaly_detection" / "scaler.pkl"))
IFOREST_MODEL_PATH = Path(os.getenv("IFOREST_MODEL_PATH", MODELS_DIR / "anomaly_detection" / "isolation_forest_model.pkl"))


def _ensure_exists(path: Path, label: str):
    if not Path(path).exists():
        raise FileNotFoundError(f"{label} not found: {path}")


def _video_duration_info(video_path: str):
    cap = cv2.VideoCapture(str(video_path))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    frames = cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0
    cap.release()
    return float(fps), int(frames)


def _format_time(seconds: float) -> str:
    seconds = max(0.0, float(seconds))
    minutes = int(seconds // 60)
    sec = seconds - minutes * 60
    return f"{minutes:02d}:{sec:04.1f}"


def _copy_processed_video(video_path: str, run_dir: Path) -> str:
    """
    Ultralytics saves annotated videos in runs/detect/track*/.
    If it is found, copy it to outputs/<run_id>/processed_video/.
    Otherwise, copy the original video so the frontend still has a playable file.
    """
    processed_dir = run_dir / "processed_video"
    processed_dir.mkdir(parents=True, exist_ok=True)

    source_video = Path(video_path)
    candidates = sorted((BASE_DIR / "runs" / "detect").glob("track*/**/*"), key=lambda p: p.stat().st_mtime if p.exists() else 0, reverse=True) if (BASE_DIR / "runs" / "detect").exists() else []
    video_candidates = [p for p in candidates if p.suffix.lower() in {".mp4", ".avi", ".mov", ".mkv"}]
    selected = video_candidates[0] if video_candidates else source_video

    dest = processed_dir / f"processed_{source_video.stem}.mp4"
    try:
        shutil.copy2(selected, dest)
    except Exception:
        shutil.copy2(source_video, dest)
    return str(dest.relative_to(BASE_DIR)).replace("\\", "/")


def _extract_candidate_frames(video_path: str, frames, run_dir: Path, max_frames: int = 8):
    frames_dir = run_dir / "accident_frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    frame_numbers = sorted({int(f) for f in frames if pd.notna(f)})[:max_frames]
    if not frame_numbers:
        return []

    cap = cv2.VideoCapture(str(video_path))
    saved = []
    for frame_number in frame_numbers:
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_number)
        ok, frame = cap.read()
        if not ok:
            continue
        out_path = frames_dir / f"frame_{frame_number}.jpg"
        cv2.imwrite(str(out_path), frame)
        saved.append({
            "frame_number": frame_number,
            "image_path": str(out_path.relative_to(BASE_DIR)).replace("\\", "/"),
        })
    cap.release()
    return saved



def _confirmed_alert_rows(alert_rows: pd.DataFrame, classification_df: pd.DataFrame, frame_window: int = 10, min_confidence: float = 0.75) -> pd.DataFrame:
    """Confirm Collision Alert rows using nearby supervised accident-classifier frames.

    This keeps the original pipeline order but prevents a single motion-risk spike from
    becoming a final accident unless the visual classifier supports it nearby.
    """
    if alert_rows is None or alert_rows.empty:
        return pd.DataFrame()
    if classification_df is None or classification_df.empty or "frame" not in classification_df.columns:
        return alert_rows
    if "classification_label" not in classification_df.columns:
        return alert_rows

    confirmed_indices = []
    cls = classification_df.copy()
    cls["_label"] = cls["classification_label"].astype(str).str.lower()
    cls["_conf"] = pd.to_numeric(cls.get("classification_confidence", 0), errors="coerce").fillna(0)

    for idx, row in alert_rows.iterrows():
        if "frame" not in row:
            continue
        frame = int(row["frame"])
        nearby = cls[
            (cls["frame"] >= frame - frame_window)
            & (cls["frame"] <= frame + frame_window)
            & (cls["_label"].str.contains("accident"))
            & (~cls["_label"].str.contains("non"))
            & (cls["_conf"] >= min_confidence)
        ]
        if not nearby.empty:
            confirmed_indices.append(idx)

    return alert_rows.loc[confirmed_indices] if confirmed_indices else pd.DataFrame()

def build_final_json(video_path: str, run_dir: Path, tracking_df: pd.DataFrame, classification_df: pd.DataFrame, risk_df: pd.DataFrame) -> dict:
    fps, total_frames = _video_duration_info(video_path)

    if risk_df is None or risk_df.empty:
        risk_df = pd.DataFrame()

    alert_rows = risk_df[risk_df.get("risk_level", pd.Series(dtype=str)).eq("Collision Alert")] if not risk_df.empty else pd.DataFrame()
    warning_rows = risk_df[risk_df.get("risk_level", pd.Series(dtype=str)).eq("Warning")] if not risk_df.empty else pd.DataFrame()
    confirmed_alert_rows = _confirmed_alert_rows(alert_rows, classification_df)

    accident_detected = not confirmed_alert_rows.empty
    selected_rows = confirmed_alert_rows if accident_detected else (alert_rows if not alert_rows.empty else warning_rows)

    if not selected_rows.empty and "frame" in selected_rows.columns:
        start_frame = int(selected_rows["frame"].min())
        end_frame = int(selected_rows["frame"].max())
    else:
        start_frame = None
        end_frame = None

    max_risk = int(risk_df["risk_score"].max()) if not risk_df.empty and "risk_score" in risk_df.columns else 0
    risk_level = "Collision Alert" if accident_detected else ("Warning" if not warning_rows.empty else "Normal")

    confidence = 0.0
    if classification_df is not None and not classification_df.empty and "classification_confidence" in classification_df.columns:
        confidence = float(classification_df["classification_confidence"].max())

    detected_objects = []
    if tracking_df is not None and not tracking_df.empty:
        for _, row in tracking_df.head(30).iterrows():
            detected_objects.append({
                "vehicle_id": int(row.get("track_id", row.get("vehicle_id", 0))),
                "class": str(row.get("class_name", row.get("class", "UNKNOWN"))),
                "confidence": float(row.get("confidence", 0.0)),
                "bbox": [float(row.get("x1", 0)), float(row.get("y1", 0)), float(row.get("x2", 0)), float(row.get("y2", 0))],
            })

    candidate_frames = selected_rows["frame"].tolist() if not selected_rows.empty and "frame" in selected_rows.columns else []
    frames = _extract_candidate_frames(video_path, candidate_frames, run_dir)

    for item in frames:
        frame_no = item["frame_number"]
        cls_match = classification_df[classification_df["frame"].eq(frame_no)] if classification_df is not None and not classification_df.empty and "frame" in classification_df.columns else pd.DataFrame()
        if not cls_match.empty:
            best = cls_match.sort_values("classification_confidence", ascending=False).iloc[0]
            item["classification_result"] = str(best.get("classification_label", "unknown"))
            item["classification_confidence"] = float(best.get("classification_confidence", 0.0))
        else:
            item["classification_result"] = "not_available"
            item["classification_confidence"] = confidence

    result = {
        "video_name": Path(video_path).name,
        "accident_detected": bool(accident_detected),
        "accident_start_frame": start_frame,
        "accident_end_frame": end_frame,
        "accident_start_time": _format_time(start_frame / fps) if start_frame is not None else None,
        "accident_end_time": _format_time(end_frame / fps) if end_frame is not None else None,
        "risk_level": risk_level,
        "risk_score": max_risk,
        "classification_confidence": confidence,
        "processed_video_url": _copy_processed_video(video_path, run_dir),
        "detected_objects": detected_objects,
        "frames": frames,
        "summary": {
            "total_frames": total_frames,
            "fps": fps,
            "vehicles_detected": int(tracking_df["track_id"].nunique()) if tracking_df is not None and not tracking_df.empty and "track_id" in tracking_df.columns else 0,
            "total_detections": int(len(tracking_df)) if tracking_df is not None else 0,
            "risk_rows": int(len(risk_df)) if risk_df is not None else 0,
        },
    }
    return result


def run_full_pipeline(video_path: str, run_id: str | None = None, device: str = "cpu") -> dict:
    """Runs the full accident detection pipeline and returns frontend-ready JSON."""
    video_path = str(video_path)
    _ensure_exists(Path(video_path), "Input video")
    _ensure_exists(DETECTION_MODEL_PATH, "Detection model")
    _ensure_exists(CLASSIFICATION_MODEL_PATH, "Classification model")
    _ensure_exists(SCALER_PATH, "Scaler")
    _ensure_exists(IFOREST_MODEL_PATH, "Isolation Forest model")

    run_id = run_id or Path(video_path).stem
    run_dir = OUTPUTS_DIR / run_id
    run_dir.mkdir(parents=True, exist_ok=True)

    tracking_output = run_dir / "tracking_results.csv"
    motion_output = run_dir / "motion_features.csv"
    classification_output = run_dir / "classification_results.csv"
    anomaly_output = run_dir / "hybrid_risk_results.csv"
    json_output = run_dir / "result.json"

    print("Starting accident detection pipeline...")

    print("Step 1: Vehicle Detection + Tracking")
    tracking_df = run_tracking(
        video_path=video_path,
        model_path=str(DETECTION_MODEL_PATH),
        output_csv=str(tracking_output),
        device=device,
    )

    print("Step 2: Motion Feature Extraction")
    motion_df = extract_motion_features_from_tracking(
        tracking_csv=str(tracking_output),
        output_csv=str(motion_output),
    )

    print("Step 3: Accident Classification")
    classification_df = run_classification_on_video(
        video_path=video_path,
        model_path=str(CLASSIFICATION_MODEL_PATH),
        output_csv=str(classification_output),
        every_n_frames=5,
        confidence_threshold=0.60,
        device=device,
    )

    print("Step 4: Hybrid Risk Detection")
    anomaly_df = run_anomaly_detection(
        motion_features_path=str(motion_output),
        scaler_path=str(SCALER_PATH),
        model_path=str(IFOREST_MODEL_PATH),
        output_path=str(anomaly_output),
        classification_results_path=str(classification_output),
    )

    result = build_final_json(video_path, run_dir, tracking_df, classification_df, anomaly_df)
    json_output.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"Pipeline completed. Result saved to: {json_output}")
    return result


if __name__ == "__main__":
    sample = BASE_DIR / "sample_videos" / "test.mp4"
    print(json.dumps(run_full_pipeline(str(sample)), indent=2))
