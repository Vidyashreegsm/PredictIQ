import json
from pathlib import Path

import joblib
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent.parent
MODEL_PATH = ROOT / "app" / "models" / "failure_model.joblib"
METRICS_PATH = ROOT / "app" / "models" / "model_metrics.json"

FEATURES = ["temperature", "vibration", "pressure", "rpm"]

model = joblib.load(MODEL_PATH)


def predict_machine_health(sensor_data: dict) -> dict:
    missing = [feature for feature in FEATURES if feature not in sensor_data]
    if missing:
        raise ValueError(f"Missing sensor values: {', '.join(missing)}")

    try:
        values = {feature: float(sensor_data[feature]) for feature in FEATURES}
    except (TypeError, ValueError):
        raise ValueError("All sensor values must be numeric.")

    if not all(pd.notna(value) for value in values.values()):
        raise ValueError("Sensor values must be finite numbers.")

    input_data = pd.DataFrame([values], columns=FEATURES)

    prediction = int(model.predict(input_data)[0])
    probabilities = model.predict_proba(input_data)[0]
    failure_probability = float(probabilities[1])

    risk_score = round(failure_probability * 100, 2)

    if risk_score >= 70:
        risk_level = "CRITICAL"
        recommendation = "Stop the machine and inspect it immediately."
    elif risk_score >= 40:
        risk_level = "HIGH"
        recommendation = "Schedule maintenance as soon as possible."
    elif risk_score >= 20:
        risk_level = "MODERATE"
        recommendation = "Monitor sensor readings closely."
    else:
        risk_level = "LOW"
        recommendation = "Machine operating within predicted safe conditions."

    return {
        "prediction": "FAILURE" if prediction else "NORMAL",
        "failure_probability": risk_score,
        "risk_level": risk_level,
        "machine_health": round(100 - risk_score, 2),
        "recommendation": recommendation,
        "sensor_readings": values,
    }


if __name__ == "__main__":
    sample = {
        "temperature": 105,
        "vibration": 8.5,
        "pressure": 58,
        "rpm": 2100,
    }

    print(json.dumps(predict_machine_health(sample), indent=2))
