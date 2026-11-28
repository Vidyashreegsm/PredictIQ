from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.services.prediction_service import predict_machine_health
from app.core.database import Base, engine, get_db
from app.models.prediction_history import PredictionHistory

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PredictIQ API",
    description="AI-powered predictive maintenance platform",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SensorInput(BaseModel):
    temperature: float = Field(..., ge=-50, le=300)
    vibration: float = Field(..., ge=0, le=100)
    pressure: float = Field(..., ge=0, le=300)
    rpm: float = Field(..., ge=0, le=10000)


@app.get("/")
def root():
    return {"message": "Welcome to PredictIQ API", "status": "online"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/api/v1/predict")
def predict(data: SensorInput, db: Session = Depends(get_db)):
    try:
        result = predict_machine_health(data.model_dump())

        record = PredictionHistory(
            temperature=data.temperature,
            vibration=data.vibration,
            pressure=data.pressure,
            rpm=data.rpm,
            prediction=result["prediction"],
            failure_probability=result["failure_probability"],
            risk_level=result["risk_level"],
            machine_health=result["machine_health"],
            recommendation=result["recommendation"],
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        result["history_id"] = record.id
        return result

    except ValueError as error:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/v1/history")
def get_prediction_history(
    limit: int = 20,
    db: Session = Depends(get_db)
):
    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100"
        )

    records = (
        db.query(PredictionHistory)
        .order_by(desc(PredictionHistory.created_at))
        .limit(limit)
        .all()
    )

    return [
        {
            "id": record.id,
            "temperature": record.temperature,
            "vibration": record.vibration,
            "pressure": record.pressure,
            "rpm": record.rpm,
            "prediction": record.prediction,
            "failure_probability": record.failure_probability,
            "risk_level": record.risk_level,
            "machine_health": record.machine_health,
            "recommendation": record.recommendation,
            "created_at": record.created_at.isoformat(),
        }
        for record in records
    ]
