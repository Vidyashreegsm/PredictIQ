import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "sensor_data.csv"
MODEL_PATH = ROOT / "app" / "models" / "failure_model.joblib"
METRICS_PATH = ROOT / "app" / "models" / "model_metrics.json"

FEATURES = ["temperature", "vibration", "pressure", "rpm"]
TARGET = "machine_failure"


def main():
    data = pd.read_csv(DATA_PATH)

    X = data[FEATURES]
    y = data[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    model = RandomForestClassifier(
        n_estimators=150,
        max_depth=8,
        class_weight="balanced",
        random_state=42,
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    metrics = {
        "dataset": "synthetic_sensor_data",
        "test_samples": int(len(y_test)),
        "accuracy": round(accuracy_score(y_test, predictions), 4),
        "failure_precision": round(
            precision_score(y_test, predictions, zero_division=0), 4
        ),
        "failure_recall": round(
            recall_score(y_test, predictions, zero_division=0), 4
        ),
        "failure_f1": round(
            f1_score(y_test, predictions, zero_division=0), 4
        ),
        "confusion_matrix": confusion_matrix(
            y_test, predictions
        ).tolist(),
        "classification_report": classification_report(
            y_test,
            predictions,
            target_names=["normal", "failure"],
            zero_division=0,
            output_dict=True,
        ),
        "feature_importance": {
            feature: round(float(importance), 4)
            for feature, importance in zip(
                FEATURES, model.feature_importances_
            )
        },
    }

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)

    METRICS_PATH.write_text(
        json.dumps(metrics, indent=2),
        encoding="utf-8",
    )

    print("Model training completed!")
    print(f"Training samples: {len(X_train)}")
    print(f"Test samples: {len(X_test)}")
    print(f"Accuracy: {metrics['accuracy']}")
    print(f"Failure precision: {metrics['failure_precision']}")
    print(f"Failure recall: {metrics['failure_recall']}")
    print(f"Failure F1-score: {metrics['failure_f1']}")
    print(f"Confusion matrix: {metrics['confusion_matrix']}")
    print(f"Model saved: {MODEL_PATH}")
    print(f"Metrics saved: {METRICS_PATH}")
    print("\nFeature importance:")
    for feature, importance in metrics["feature_importance"].items():
        print(f"  {feature}: {importance}")


if __name__ == "__main__":
    main()
