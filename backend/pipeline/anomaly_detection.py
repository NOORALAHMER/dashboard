# =========================================
# Hybrid Accident Risk Module
# Isolation Forest + Safer Rule-Based Risk Score
# Optional Classification Confirmation
# =========================================

import os
from pathlib import Path
import joblib
import numpy as np
import pandas as pd


FEATURES = [
    "speed",
    "acceleration",
    "angle_change",
    "distance_to_nearest",
    "relative_speed",
    "ttc",
]


def assign_risk_level(row):
    """
    Collision Alert is intentionally strict:
    - A single close distance or noisy TTC value is NOT enough.
    - Collision Alert needs multiple risk signals and persistence.
    - If a classification result exists, it can confirm/boost the final alert.
    """
    if bool(row.get("collision_confirmed", False)):
        return "Collision Alert"
    if row["risk_score"] >= 4:
        return "Warning"
    return "Normal"


def _safe_load_optional_classification(classification_results_path):
    """
    Optional input format:
    CSV containing at least one of:
      - frame + classification_label + classification_confidence
      - frame + predicted_class + confidence
      - video_name + classification_label + classification_confidence

    The module is optional because motion_features.csv alone does not contain images.
    """
    if not classification_results_path:
        return None

    path = Path(classification_results_path)
    if not path.exists():
        print(f"Classification results not found, skipping classifier confirmation: {path}")
        return None

    cls = pd.read_csv(path)
    rename_map = {
        "predicted_class": "classification_label",
        "label": "classification_label",
        "confidence": "classification_confidence",
        "probability": "classification_confidence",
    }
    cls = cls.rename(columns={k: v for k, v in rename_map.items() if k in cls.columns})

    if "classification_label" not in cls.columns:
        print("Classification CSV has no classification_label/predicted_class column; skipping.")
        return None

    if "classification_confidence" not in cls.columns:
        cls["classification_confidence"] = 1.0

    cls["classification_label"] = cls["classification_label"].astype(str).str.lower()
    return cls


def _merge_classification(df, cls):
    if cls is None:
        df["classification_label"] = "not_available"
        df["classification_confidence"] = 0.0
        df["classifier_accident"] = 0
        return df

    merge_keys = []
    if "video_name" in cls.columns and "video_name" in df.columns:
        merge_keys.append("video_name")
    if "frame" in cls.columns and "frame" in df.columns:
        merge_keys.append("frame")

    if merge_keys:
        keep_cols = merge_keys + ["classification_label", "classification_confidence"]
        cls_small = cls[keep_cols].drop_duplicates(subset=merge_keys)
        df = df.merge(cls_small, on=merge_keys, how="left")
    else:
        # Video-level classification: use the highest-confidence row for the whole file.
        best = cls.sort_values("classification_confidence", ascending=False).iloc[0]
        df["classification_label"] = best["classification_label"]
        df["classification_confidence"] = float(best["classification_confidence"])

    df["classification_label"] = df["classification_label"].fillna("not_available")
    df["classification_confidence"] = df["classification_confidence"].fillna(0.0)

    accident_words = ("accident", "crash", "collision", "hit")
    df["classifier_accident"] = (
        df["classification_label"].str.contains("|".join(accident_words), case=False, na=False)
        & (df["classification_confidence"] >= 0.60)
    ).astype(int)

    return df


def run_anomaly_detection(
    motion_features_path="outputs/motion_features.csv",
    scaler_path="models/anomaly_detection/scaler.pkl",
    model_path="models/anomaly_detection/isolation_forest_model.pkl",
    output_path="outputs/hybrid_risk_results.csv",
    classification_results_path=None,
):
    """
    Runs Isolation Forest + rule-based accident risk scoring.

    Why the old version gave too many Collision Alerts:
    - It treated pixel distance <= 80 as dangerous by itself.
    - TTC was calculated from relative speed only, without checking direction.
    - Small tracking jitter created big angle/acceleration spikes.
    - One abnormal row could instantly become Collision Alert.

    This version reduces false alerts by requiring:
    - stronger thresholds,
    - multiple risk signals,
    - persistence across nearby frames,
    - optional accident classifier confirmation.
    """

    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    df = pd.read_csv(motion_features_path)
    df_model = df.copy()

    missing = [c for c in FEATURES if c not in df_model.columns]
    if missing:
        raise ValueError(f"Missing required motion feature columns: {missing}")

    df_model[FEATURES] = df_model[FEATURES].replace([np.inf, -np.inf], np.nan)
    df_model = df_model.dropna(subset=["speed", "acceleration", "angle_change", "distance_to_nearest", "relative_speed"]).reset_index(drop=True)
    df_model["ttc"] = df_model["ttc"].fillna(9999).clip(lower=0, upper=9999)

    scaler = joblib.load(scaler_path)
    iso_model = joblib.load(model_path)

    X = df_model[FEATURES].copy()
    X["ttc"] = X["ttc"].clip(lower=0, upper=20)
    X_scaled = scaler.transform(X)

    df_model["iforest_pred"] = iso_model.predict(X_scaled)
    df_model["iforest_anomaly"] = df_model["iforest_pred"].map({1: 0, -1: 1})
    df_model["iforest_score"] = iso_model.decision_function(X_scaled)

    cls = _safe_load_optional_classification(classification_results_path)
    df_model = _merge_classification(df_model, cls)

    # Safer rule-based scoring. These thresholds are stricter than the old version.
    df_model["risk_score"] = 0
    df_model["evidence_count"] = 0

    def add_points(condition, points):
        df_model.loc[condition, "risk_score"] += points
        df_model.loc[condition, "evidence_count"] += 1

    ttc = df_model["ttc"]
    rel = df_model["relative_speed"]

    # TTC only counts when the relative speed is meaningful.
    add_points((ttc <= 1.5) & (rel > 20), 4)
    add_points((ttc > 1.5) & (ttc <= 3.0) & (rel > 20), 2)

    # Close distance alone is not enough; it must be combined with relative speed.
    add_points((df_model["distance_to_nearest"] <= 25) & (rel > 40), 2)
    add_points((df_model["distance_to_nearest"] <= 45) & (rel > 80), 1)

    # Motion behavior signals.
    add_points(df_model["acceleration"] < -400, 2)   # hard braking
    add_points(df_model["acceleration"] > 500, 1)    # sudden jump/acceleration
    add_points((df_model["angle_change"] > 90) & (df_model["speed"] > 30), 1)
    add_points(rel > 150, 1)

    # Isolation Forest is supporting evidence only, not enough by itself.
    add_points(df_model["iforest_anomaly"] == 1, 1)

    # Classifier confirmation boosts the alert if available.
    add_points(df_model["classifier_accident"] == 1, 3)

    df_model["collision_candidate"] = (
        (df_model["risk_score"] >= 7)
        & (df_model["evidence_count"] >= 2)
    )

    # Persistence filter: prevents one noisy frame from becoming an accident.
    sort_cols = [c for c in ["video_name", "vehicle_id", "frame"] if c in df_model.columns]
    if sort_cols:
        df_model = df_model.sort_values(sort_cols).reset_index(drop=True)

    group_cols = [c for c in ["video_name", "vehicle_id"] if c in df_model.columns]
    if group_cols:
        df_model["candidate_persistence"] = (
            df_model.groupby(group_cols)["collision_candidate"]
            .transform(lambda s: s.rolling(window=5, min_periods=1).sum())
        )
    else:
        df_model["candidate_persistence"] = df_model["collision_candidate"].rolling(window=5, min_periods=1).sum()

    df_model["collision_confirmed"] = (
        (
            df_model["collision_candidate"]
            & (df_model["candidate_persistence"] >= 3)
        )
        | (
            (df_model["classifier_accident"] == 1)
            & (df_model["risk_score"] >= 6)
            & (df_model["evidence_count"] >= 2)
        )
    )

    df_model["risk_level"] = df_model.apply(assign_risk_level, axis=1)
    df_model["final_anomaly"] = df_model["risk_level"].isin(["Warning", "Collision Alert"]).astype(int)

    df_model.to_csv(output_path, index=False)

    print(f"Hybrid risk results saved to: {output_path}")
    print("Risk level counts:")
    print(df_model["risk_level"].value_counts())

    return df_model


if __name__ == "__main__":
    run_anomaly_detection()
