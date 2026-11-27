import os
import json
from datetime import datetime, timezone
import pandas as pd
import numpy as np
import joblib
from app.schemas import (
    EncounterFeatures, PredictRequest, PredictResponse,
    RiskFactorContribution, ModelHealthResponse
)

MODELS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models"))
MODEL_PATH = os.path.join(MODELS_DIR, "calibrated_pipeline.joblib")
BASE_PIPELINE_PATH = os.path.join(MODELS_DIR, "base_pipeline.joblib")
METADATA_PATH = os.path.join(MODELS_DIR, "model_metadata.json")

FEATURE_LABELS = {
    "number_inpatient": "Prior Inpatient Admissions",
    "number_emergency": "Prior Emergency Room Visits",
    "num_medications": "Number of Medications",
    "time_in_hospital": "Length of Stay (Days)",
    "number_diagnoses": "Comorbid Diagnoses Count",
    "num_lab_procedures": "Lab Procedures Performed",
    "num_procedures": "Clinical Procedures",
    "number_outpatient": "Prior Outpatient Encounters",
    "age": "Patient Age Bracket",
    "primary_diagnosis_group": "Primary Diagnosis Category",
    "diabetes_med": "Diabetes Medication Prescribed",
    "change": "Diabetes Medication Dosage Change",
    "admission_type_id": "Admission Urgency Type",
    "discharge_disposition_id": "Discharge Disposition",
    "admission_source_id": "Admission Referral Source"
}

DISCLAIMER_TEXT = (
    "Decision-support estimate only based on historical demographic and clinical encounter features. "
    "Not a clinical diagnosis or medical order. Requires clinician review before action."
)

class ModelService:
    def __init__(self):
        self.model = None
        self.base_pipeline = None
        self.metadata = None
        self.load_model()

    def load_model(self):
        if os.path.exists(MODEL_PATH) and os.path.exists(METADATA_PATH):
            self.model = joblib.load(MODEL_PATH)
            if os.path.exists(BASE_PIPELINE_PATH):
                self.base_pipeline = joblib.load(BASE_PIPELINE_PATH)
            with open(METADATA_PATH, 'r') as f:
                self.metadata = json.load(f)
            print("Model and metadata loaded successfully.")
        else:
            print(f"Warning: Model not found at {MODEL_PATH}. Run training first.")

    def is_ready(self) -> bool:
        return self.model is not None and self.metadata is not None

    def get_health(self) -> ModelHealthResponse:
        return ModelHealthResponse(
            status="HEALTHY" if self.is_ready() else "MODEL_NOT_LOADED",
            model_loaded=self.is_ready(),
            model_version=self.metadata.get("model_version", "unknown") if self.metadata else "none",
            dataset=self.metadata.get("dataset", "unknown") if self.metadata else "none",
            evaluation_metrics=self.metadata.get("evaluation_metrics", {}) if self.metadata else {},
            timestamp=datetime.now(timezone.utc).isoformat()
        )

    def calculate_risk_band(self, probability: float) -> str:
        bands = self.metadata.get("risk_bands", {
            "LOW": {"max": 0.30},
            "MEDIUM": {"min": 0.30, "max": 0.55},
            "HIGH": {"min": 0.55}
        })
        if probability < bands["LOW"]["max"]:
            return "LOW"
        elif probability < bands["MEDIUM"]["max"]:
            return "MEDIUM"
        else:
            return "HIGH"

    def predict_encounter(self, request: PredictRequest) -> PredictResponse:
        if not self.is_ready():
            raise RuntimeError("Model is not loaded. Train model or verify path.")

        features = request.features
        raw_dict = features.model_dump()
        input_df = pd.DataFrame([raw_dict])

        # Generate calibrated probability
        prob_array = self.model.predict_proba(input_df)[0]
        readmission_prob = float(prob_array[1])
        risk_band = self.calculate_risk_band(readmission_prob)

        # Compute feature attributions from underlying linear model coefficients
        # contribution_i = x_transformed_i * w_i
        risk_factors = []
        if self.base_pipeline is not None:
            preprocessor = self.base_pipeline.named_steps['preprocessor']
            classifier = self.base_pipeline.named_steps['classifier']
            
            # Transform single record
            X_trans = preprocessor.transform(input_df)[0]
            coefs = classifier.coef_[0]

            num_cols = self.metadata['features']['numeric']
            cat_cols = self.metadata['features']['categorical']
            ohe = preprocessor.named_transformers_['cat']
            cat_feature_names = ohe.get_feature_names_out(cat_cols)

            all_names = list(num_cols) + list(cat_feature_names)

            contributions = []
            # Numeric feature contributions
            for i, col in enumerate(num_cols):
                contrib = float(X_trans[i] * coefs[i])
                contributions.append({
                    "feature": col,
                    "label": FEATURE_LABELS.get(col, col.replace("_", " ").title()),
                    "value": str(raw_dict.get(col)),
                    "contribution": contrib,
                    "direction": "INCREASES_RISK" if contrib > 0 else "DECREASES_RISK",
                    "abs_contrib": abs(contrib)
                })

            # Categorical active contributions
            offset = len(num_cols)
            for j, active_cat_name in enumerate(cat_feature_names):
                val_idx = offset + j
                if X_trans[val_idx] > 0:  # Only for active one-hot categories
                    contrib = float(X_trans[val_idx] * coefs[val_idx])
                    # Parse original feature name e.g. 'primary_diagnosis_group_Circulatory'
                    orig_col = active_cat_name.split("_")[0]
                    for candidate in cat_cols:
                        if active_cat_name.startswith(candidate + "_"):
                            orig_col = candidate
                            break
                    display_val = active_cat_name[len(orig_col) + 1:]
                    contributions.append({
                        "feature": orig_col,
                        "label": FEATURE_LABELS.get(orig_col, orig_col.replace("_", " ").title()),
                        "value": display_val,
                        "contribution": contrib,
                        "direction": "INCREASES_RISK" if contrib > 0 else "DECREASES_RISK",
                        "abs_contrib": abs(contrib)
                    })

            # Sort by absolute magnitude of contribution
            contributions.sort(key=lambda x: x["abs_contrib"], reverse=True)

            for rank, c in enumerate(contributions[:5], start=1):
                risk_factors.append(RiskFactorContribution(
                    feature=c["feature"],
                    feature_label=c["label"],
                    value=c["value"],
                    contribution=round(c["contribution"], 4),
                    direction=c["direction"],
                    importance_rank=rank
                ))

        return PredictResponse(
            encounter_id=request.encounter_id,
            readmission_probability=round(readmission_prob, 4),
            risk_score_percentage=round(readmission_prob * 100, 1),
            risk_band=risk_band,
            model_version=self.metadata.get("model_version", "v1.0"),
            prediction_timestamp=datetime.now(timezone.utc).isoformat(),
            top_risk_factors=risk_factors,
            disclaimer=DISCLAIMER_TEXT
        )

model_service = ModelService()
