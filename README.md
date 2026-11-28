# PredictIQ - AI-Powered Predictive Maintenance Platform

PredictIQ is a machine learning-powered predictive maintenance application that analyzes machine sensor readings and estimates equipment failure probability.

It combines a Random Forest model, FastAPI backend, React dashboard, and SQLite database to provide machine health assessments, risk classifications, maintenance recommendations, and prediction history.

## Features

- Machine failure prediction using Random Forest.
- Sensor analysis: temperature, vibration, pressure, and RPM.
- Four risk levels: LOW, MODERATE, HIGH, and CRITICAL.
- Automated maintenance recommendations.
- Interactive React dashboard with charts.
- Persistent prediction history using SQLite.
- Individual prediction details.
- REST API with FastAPI.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| HTTP Client | Axios |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn |
| Data Processing | Pandas, NumPy |
| Model Storage | Joblib |
| Database | SQLite, SQLAlchemy |
| Package Management | uv, npm |

## Architecture

1. Machine sensor readings are entered through the React dashboard.
2. The dashboard sends readings to the FastAPI backend.
3. The prediction service processes the sensor values.
4. The trained Random Forest model estimates failure probability.
5. The backend calculates risk level and maintenance recommendations.
6. Prediction results are stored in SQLite.
7. The dashboard displays results and historical records.

## Machine Learning Model

The project uses a Random Forest classifier trained on synthetic machine sensor data.

### Input Features

| Feature | Description |
|---|---|
| Temperature | Machine operating temperature |
| Vibration | Machine vibration measurement |
| Pressure | Machine pressure measurement |
| RPM | Motor rotational speed |

### Model Configuration

- Algorithm: Random Forest Classifier
- Estimators: 150
- Maximum depth: 8
- Class weighting: Balanced
- Random state: 42
- Total synthetic samples: 2,000
- Training samples: 1,600
- Testing samples: 400

### Evaluation Results

| Metric | Result |
|---|---:|
| Accuracy | 100% |
| Failure Precision | 100% |
| Failure Recall | 100% |
| Failure F1-score | 100% |

Confusion matrix:

| Actual / Predicted | Normal | Failure |
|---|---:|---:|
| Normal | 369 | 0 |
| Failure | 0 | 31 |

### Feature Importance

| Feature | Importance |
|---|---:|
| RPM | 31.21% |
| Vibration | 25.87% |
| Temperature | 24.28% |
| Pressure | 18.64% |

**Evaluation note:** The dataset is synthetic, and its failure labels are generated using predefined sensor thresholds. The reported 100% test performance applies only to this synthetic dataset. It does not establish real-world industrial predictive accuracy. Validation with real machine sensor data is necessary before practical deployment.

## Risk Classification

| Failure Probability | Risk Level |
|---|---|
| Below 20% | LOW |
| 20% to below 40% | MODERATE |
| 40% to below 70% | HIGH |
| 70% or above | CRITICAL |

## Project Structure

    PredictIQ/
    ├── app/
    │   ├── core/
    │   │   └── database.py
    │   ├── models/
    │   │   ├── failure_model.joblib
    │   │   ├── model_metrics.json
    │   │   └── prediction_history.py
    │   ├── services/
    │   │   └── prediction_service.py
    │   ├── generate_dataset.py
    │   ├── train_model.py
    │   └── main.py
    ├── data/
    │   └── sensor_data.csv
    ├── frontend/
    │   └── src/
    ├── tests/
    ├── pyproject.toml
    ├── uv.lock
    └── README.md

## Getting Started

### Prerequisites

- Python 3.12 or later
- uv package manager
- Node.js and npm

### 1. Clone the Repository

    git clone https://github.com/YOUR-USERNAME/PredictIQ.git
    cd PredictIQ

### 2. Install Backend Dependencies

    uv sync

### 3. Start the Backend

    uv run uvicorn app.main:app --reload

Backend URL: http://127.0.0.1:8000

Interactive API documentation: http://127.0.0.1:8000/docs

### 4. Install Frontend Dependencies

Open another terminal:

    cd frontend
    npm install

### 5. Start the Frontend

    npm run dev

Frontend URL: http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API welcome message |
| GET | /health | Backend health check |
| POST | /api/v1/predict | Predict machine failure |
| GET | /api/v1/history | Retrieve saved predictions |

### Example Prediction Request

    {
      "temperature": 105,
      "vibration": 8.5,
      "pressure": 58,
      "rpm": 2100
    }

### Example Prediction Response

    {
      "prediction": "FAILURE",
      "failure_probability": 100.0,
      "risk_level": "CRITICAL",
      "machine_health": 0.0,
      "recommendation": "Stop the machine and inspect it immediately."
    }

The actual API response also includes sensor readings and a history record ID.

## Future Improvements

- Train and validate using real industrial sensor datasets.
- Integrate real-time IoT sensor streams.
- Add equipment-specific predictive models.
- Explore anomaly detection techniques.
- Add user authentication and equipment management.
- Deploy the application to cloud infrastructure.

## Author

**Vidyashree G S**

Artificial Intelligence and Machine Learning Student

- GitHub: https://github.com/Vidyashreegsm
- LinkedIn: https://linkedin.com/in/vidya-shree-g-s-3a2678307

---

If you find this project interesting, consider giving the repository a star!
