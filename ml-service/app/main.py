from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas import (
    PredictRequest, PredictResponse,
    BatchPredictRequest, BatchPredictResponse,
    ModelHealthResponse
)
from app.predict import model_service

app = FastAPI(
    title="Hospital Readmission Risk Inference Service",
    description="Internal machine learning microservice providing calibrated 30-day readmission risk and explainability attributions.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health", response_model=ModelHealthResponse, tags=["Health"])
def health():
    return model_service.get_health()

@app.post("/ml/predict", response_model=PredictResponse, tags=["Inference"])
def predict(request: PredictRequest):
    try:
        return model_service.predict_encounter(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.post("/ml/batch-predict", response_model=BatchPredictResponse, tags=["Inference"])
def batch_predict(request: BatchPredictRequest):
    results = []
    for item in request.items:
        try:
            pred = model_service.predict_encounter(item)
            results.append(pred)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error processing encounter {item.encounter_id}: {str(e)}")
    return BatchPredictResponse(
        predictions=results,
        processed_count=len(results)
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
