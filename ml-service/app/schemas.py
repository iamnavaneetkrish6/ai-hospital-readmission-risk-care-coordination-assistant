from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class EncounterFeatures(BaseModel):
    time_in_hospital: int = Field(..., ge=0, description="Length of stay in days")
    num_lab_procedures: int = Field(..., ge=0, description="Number of lab tests performed")
    num_procedures: int = Field(0, ge=0, description="Number of other procedures")
    num_medications: int = Field(..., ge=0, description="Distinct medications administered")
    number_outpatient: int = Field(0, ge=0, description="Outpatient visits in prior year")
    number_emergency: int = Field(0, ge=0, description="Emergency room visits in prior year")
    number_inpatient: int = Field(0, ge=0, description="Inpatient hospitalizations in prior year")
    number_diagnoses: int = Field(..., ge=1, description="Number of diagnoses recorded")
    age: str = Field(..., description="Age bracket e.g. [70-80)")
    admission_type_id: str = Field("1", description="Admission type e.g. Emergency, Urgent, Elective")
    discharge_disposition_id: str = Field("1", description="Discharge disposition")
    admission_source_id: str = Field("7", description="Admission referral source")
    primary_diagnosis_group: str = Field("Other", description="ICD-9 high-level classification e.g. Circulatory, Diabetes")
    diabetes_med: str = Field("No", description="Prescribed diabetes medication (Yes/No)")
    change: str = Field("No", description="Change in diabetic medication dosage (Ch/No)")

class PredictRequest(BaseModel):
    encounter_id: int
    patient_id: Optional[int] = None
    features: EncounterFeatures

class RiskFactorContribution(BaseModel):
    feature: str
    feature_label: str
    value: str
    contribution: float
    direction: str  # INCREASES_RISK or DECREASES_RISK
    importance_rank: int

class PredictResponse(BaseModel):
    encounter_id: int
    readmission_probability: float
    risk_score_percentage: float
    risk_band: str  # LOW, MEDIUM, HIGH
    model_version: str
    prediction_timestamp: str
    top_risk_factors: List[RiskFactorContribution]
    disclaimer: str

class BatchPredictRequest(BaseModel):
    items: List[PredictRequest]

class BatchPredictResponse(BaseModel):
    predictions: List[PredictResponse]
    processed_count: int

class ModelHealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_version: str
    dataset: str
    evaluation_metrics: Dict[str, Any]
    timestamp: str
