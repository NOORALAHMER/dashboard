# =========================================
# Motion Feature Extraction Module
# From YOLO + ByteTrack tracking CSV
# =========================================

import os
import numpy as np
import pandas as pd

FPS = 30


def euclidean_distance(p1, p2):
    return float(np.sqrt((p1[0] - p2[0]) ** 2 + (p1[1] - p2[1]) ** 2))


def angle_between(p1, p2):
    dx = p2[0] - p1[0]
    dy = p2[1] - p1[1]
    angle = np.degrees(np.arctan2(dy, dx))
    return float((angle + 360) % 360)


def safe_ttc(distance, relative_speed):
    if pd.isna(relative_speed) or relative_speed <= 0:
        return np.nan
    return float(distance / relative_speed)


def _normalize_tracking_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Accepts common tracking column names and normalizes them for the pipeline."""
    rename_map = {
        "track_id": "vehicle_id",
        "tracker_id": "vehicle_id",
        "class_name": "class",
        "center_x": "x_center",
        "center_y": "y_center",
    }
    df = df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns})

    required = ["frame", "vehicle_id", "x1", "y1", "x2", "y2"]
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Tracking CSV is missing required columns: {missing}")

    if "x_center" not in df.columns:
        df["x_center"] = (df["x1"] + df["x2"]) / 2
    if "y_center" not in df.columns:
        df["y_center"] = (df["y1"] + df["y2"]) / 2
    if "video_name" not in df.columns:
        df["video_name"] = "uploaded_video"
    if "class" not in df.columns:
        df["class"] = "UNKNOWN"
    if "confidence" not in df.columns:
        df["confidence"] = 0.0

    return df


def extract_motion_features_from_tracking(
    tracking_csv="outputs/tracking_results.csv",
    output_csv="outputs/motion_features.csv",
    fps=FPS,
):
    """
    Builds speed, acceleration, direction, nearest-vehicle distance,
    relative speed, and TTC from the tracking output.
    """
    os.makedirs(os.path.dirname(output_csv), exist_ok=True)

    df = pd.read_csv(tracking_csv)
    df = _normalize_tracking_columns(df)
    df = df.sort_values(["video_name", "vehicle_id", "frame"]).reset_index(drop=True)

    rows = []
    for (video_name, vehicle_id), group in df.groupby(["video_name", "vehicle_id"]):
        previous_center = None
        previous_speed = 0.0
        previous_angle = 0.0

        for _, row in group.iterrows():
            center = (float(row["x_center"]), float(row["y_center"]))
            speed = 0.0
            acceleration = 0.0
            angle = 0.0
            angle_change = 0.0

            if previous_center is not None:
                distance_moved = euclidean_distance(previous_center, center)
                speed = distance_moved * fps
                acceleration = (speed - previous_speed) * fps
                angle = angle_between(previous_center, center)
                angle_change = abs(angle - previous_angle)
                if angle_change > 180:
                    angle_change = 360 - angle_change

            previous_center = center
            previous_speed = speed
            previous_angle = angle

            rows.append({
                "video_name": video_name,
                "frame": int(row["frame"]),
                "vehicle_id": int(row["vehicle_id"]),
                "class": row.get("class", "UNKNOWN"),
                "confidence": float(row.get("confidence", 0.0)),
                "x1": float(row["x1"]),
                "y1": float(row["y1"]),
                "x2": float(row["x2"]),
                "y2": float(row["y2"]),
                "x_center": center[0],
                "y_center": center[1],
                "speed": speed,
                "acceleration": acceleration,
                "angle": angle,
                "angle_change": angle_change,
            })

    out = pd.DataFrame(rows)
    if out.empty:
        out.to_csv(output_csv, index=False)
        return out

    out["distance_to_nearest"] = np.nan
    out["relative_speed"] = np.nan
    out["ttc"] = np.nan

    for (video_name, frame), group in out.groupby(["video_name", "frame"]):
        indices = group.index.tolist()
        for idx in indices:
            current = out.loc[idx]
            current_pos = (current["x_center"], current["y_center"])
            current_speed = current["speed"]

            min_distance = np.inf
            nearest_speed = np.nan

            for other_idx in indices:
                if other_idx == idx:
                    continue
                other = out.loc[other_idx]
                other_pos = (other["x_center"], other["y_center"])
                distance = euclidean_distance(current_pos, other_pos)
                if distance < min_distance:
                    min_distance = distance
                    nearest_speed = other["speed"]

            if min_distance != np.inf:
                relative_speed = current_speed - nearest_speed
                out.loc[idx, "distance_to_nearest"] = min_distance
                out.loc[idx, "relative_speed"] = relative_speed
                out.loc[idx, "ttc"] = safe_ttc(min_distance, relative_speed)

    out.to_csv(output_csv, index=False)
    print(f"Motion features saved to: {output_csv}")
    print(f"Total rows: {len(out)}")
    return out


# Backward-compatible alias used by older scripts.
def extract_motion_features(*args, **kwargs):
    return extract_motion_features_from_tracking(*args, **kwargs)


if __name__ == "__main__":
    extract_motion_features_from_tracking()
