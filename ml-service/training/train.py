import os
import zipfile
import urllib.request
import json
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import GroupShuffleSplit
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    roc_auc_score, average_precision_score, precision_score,
    recall_score, f1_score, confusion_matrix
)

DATA_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "data"))
SAMPLES_DIR = os.path.join(DATA_DIR, "samples")
MODELS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "models"))
os.makedirs(SAMPLES_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

DATA_URL = "https://archive.ics.uci.edu/static/public/296/diabetes+130-us+hospitals+for+years+1999-2008.zip"
ZIP_PATH = os.path.join(DATA_DIR, "diabetes_dataset.zip")
CSV_PATH = os.path.join(DATA_DIR, "diabetic_data.csv")

def download_data():
    if not os.path.exists(CSV_PATH):
        print(f"Downloading dataset from {DATA_URL}...")
        urllib.request.urlretrieve(DATA_URL, ZIP_PATH)
        print("Extracting dataset...")
        with zipfile.ZipFile(ZIP_PATH, 'r') as zip_ref:
            zip_ref.extractall(DATA_DIR)
        print("Dataset ready at", CSV_PATH)
    else:
        print("Dataset already present at", CSV_PATH)

def map_icd9_to_group(code):
    if pd.isna(code) or code == '?':
        return 'Other'
    code_str = str(code).strip()
    if code_str.startswith('V') or code_str.startswith('E'):
        return 'Other'
    try:
        val = float(code_str)
        if (390 <= val <= 459) or val == 785:
            return 'Circulatory'
        elif (460 <= val <= 519) or val == 786:
            return 'Respiratory'
        elif (520 <= val <= 579) or val == 787:
            return 'Digestive'
        elif int(val) == 250:
            return 'Diabetes'
        elif 800 <= val <= 999:
            return 'Injury'
        elif 710 <= val <= 739:
            return 'Musculoskeletal'
        elif (580 <= val <= 629) or val == 788:
            return 'Genitourinary'
        elif 140 <= val <= 239:
            return 'Neoplasms'
        else:
            return 'Other'
    except ValueError:
        return 'Other'

def train():
    download_data()
    print("Loading raw CSV...")
    df = pd.read_csv(CSV_PATH)
    print(f"Total rows in raw data: {len(df)}")

    # Remove encounters with discharge to hospice or deceased (disposition 11, 13, 14, 19, 20, 21)
    # as these patients cannot be readmitted
    deceased_or_hospice = [11, 13, 14, 19, 20, 21]
    df = df[~df['discharge_disposition_id'].isin(deceased_or_hospice)].copy()
    print(f"Rows after removing deceased/hospice: {len(df)}")

    # Binary target: 1 if readmitted <30 days, else 0
    df['target'] = (df['readmitted'] == '<30').astype(int)

    # Feature engineering
    df['primary_diagnosis_group'] = df['diag_1'].apply(map_icd9_to_group)
    df['diabetes_med'] = df['diabetesMed'].fillna('No')
    df['change'] = df['change'].fillna('No')
    
    # Cast identifiers and categoricals to string
    df['admission_type_id'] = df['admission_type_id'].astype(str)
    df['discharge_disposition_id'] = df['discharge_disposition_id'].astype(str)
    df['admission_source_id'] = df['admission_source_id'].astype(str)

    numeric_features = [
        'time_in_hospital', 'num_lab_procedures', 'num_procedures', 'num_medications',
        'number_outpatient', 'number_emergency', 'number_inpatient', 'number_diagnoses'
    ]

    categorical_features = [
        'age', 'admission_type_id', 'discharge_disposition_id', 'admission_source_id',
        'primary_diagnosis_group', 'diabetes_med', 'change'
    ]

    feature_cols = numeric_features + categorical_features

    # Handle missing / convert numeric
    for col in numeric_features:
        df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)

    for col in categorical_features:
        df[col] = df[col].replace('?', 'Unknown').fillna('Unknown').astype(str)

    # Split train and test grouped by patient_nbr to prevent data leakage across admissions
    print("Splitting dataset grouped by patient_nbr...")
    splitter = GroupShuffleSplit(n_splits=1, test_size=0.20, random_state=42)
    train_idx, test_idx = next(splitter.split(df, groups=df['patient_nbr']))

    train_df = df.iloc[train_idx].copy()
    test_df = df.iloc[test_idx].copy()

    # Further split train into train (80%) and calibration (20%)
    calib_splitter = GroupShuffleSplit(n_splits=1, test_size=0.20, random_state=42)
    sub_train_idx, calib_idx = next(calib_splitter.split(train_df, groups=train_df['patient_nbr']))

    fit_df = train_df.iloc[sub_train_idx]
    val_df = train_df.iloc[calib_idx]

    X_fit = fit_df[feature_cols]
    y_fit = fit_df['target']

    X_val = val_df[feature_cols]
    y_val = val_df['target']

    X_test = test_df[feature_cols]
    y_test = test_df['target']

    print(f"Fit size: {len(X_fit)}, Val size: {len(X_val)}, Test size: {len(X_test)}")
    print(f"Positive class rate in test: {y_test.mean():.4f}")

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_features)
        ]
    )

    base_lr = LogisticRegression(class_weight='balanced', max_iter=1000, random_state=42, solver='lbfgs')
    pipeline = Pipeline([
        ('preprocessor', preprocessor),
        ('classifier', base_lr)
    ])

    print("Fitting baseline Logistic Regression pipeline...")
    pipeline.fit(train_df[feature_cols], train_df['target'])
    print("Fitting Calibrated Classifier pipeline with cv=3...")
    calibrated_model = CalibratedClassifierCV(estimator=pipeline, method='sigmoid', cv=3)
    calibrated_model.fit(train_df[feature_cols], train_df['target'])

    # Evaluate on held-out test set
    y_prob = calibrated_model.predict_proba(X_test)[:, 1]
    y_pred = (y_prob >= 0.50).astype(int)

    roc_auc = float(roc_auc_score(y_test, y_prob))
    pr_auc = float(average_precision_score(y_test, y_prob))
    precision = float(precision_score(y_test, y_pred, zero_division=0))
    recall = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    cm = confusion_matrix(y_test, y_pred).tolist()

    print(f"Evaluation Results:\n ROC-AUC: {roc_auc:.4f}\n PR-AUC: {pr_auc:.4f}\n Precision: {precision:.4f}\n Recall: {recall:.4f}\n F1: {f1:.4f}")

    # Extract feature names & coefficients for exact local feature attribution
    ohe = pipeline.named_steps['preprocessor'].named_transformers_['cat']
    cat_feature_names = ohe.get_feature_names_out(categorical_features).tolist()
    all_feature_names = numeric_features + cat_feature_names
    coefficients = pipeline.named_steps['classifier'].coef_[0].tolist()
    intercept = float(pipeline.named_steps['classifier'].intercept_[0])

    num_scaler = pipeline.named_steps['preprocessor'].named_transformers_['num']
    num_means = {col: float(num_scaler.mean_[i]) for i, col in enumerate(numeric_features)}
    num_scales = {col: float(num_scaler.scale_[i]) for i, col in enumerate(numeric_features)}

    # Save artifact files
    model_path = os.path.join(MODELS_DIR, "calibrated_pipeline.joblib")
    base_pipeline_path = os.path.join(MODELS_DIR, "base_pipeline.joblib")
    metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")

    joblib.dump(calibrated_model, model_path)
    joblib.dump(pipeline, base_pipeline_path)

    metadata = {
        "model_version": "v1.0-logreg-calibrated",
        "algorithm": "Calibrated Logistic Regression with Balanced Class Weighting",
        "dataset": "UCI Diabetes 130-US Hospitals (1999-2008)",
        "features": {
            "numeric": numeric_features,
            "categorical": categorical_features,
            "all_encoded_names": all_feature_names
        },
        "evaluation_metrics": {
            "roc_auc": round(roc_auc, 4),
            "pr_auc": round(pr_auc, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "confusion_matrix": cm,
            "test_sample_size": len(X_test),
            "positive_rate": round(float(y_test.mean()), 4)
        },
        "risk_bands": {
            "LOW": {"max": 0.30, "label": "Low Risk"},
            "MEDIUM": {"min": 0.30, "max": 0.55, "label": "Medium Risk"},
            "HIGH": {"min": 0.55, "label": "High Risk"}
        },
        "coefficients": {name: round(coef, 5) for name, coef in zip(all_feature_names, coefficients)},
        "intercept": round(intercept, 5),
        "scaler_params": {
            "means": num_means,
            "scales": num_scales
        }
    }

    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)

    print(f"Models and metadata saved successfully to {MODELS_DIR}")

    # Generate sample CSVs for demonstration
    sample_cols = [
        'encounter_id', 'patient_nbr', 'gender', 'age', 'admission_type_id',
        'discharge_disposition_id', 'admission_source_id', 'time_in_hospital',
        'num_lab_procedures', 'num_procedures', 'num_medications',
        'number_outpatient', 'number_emergency', 'number_inpatient',
        'diag_1', 'number_diagnoses', 'diabetesMed', 'change'
    ]

    # Select representative samples: high risk, medium risk, low risk
    sample_df = test_df[sample_cols].head(30).copy()
    sample_path = os.path.join(SAMPLES_DIR, "patient_encounters_sample.csv")
    sample_df.to_csv(sample_path, index=False)
    print(f"Sample test CSV saved to {sample_path}")

    # Malformed test CSV to verify ING-03 and ING-04 validation
    malformed_df = sample_df.head(5).copy().astype(object)
    malformed_df.iloc[1, malformed_df.columns.get_loc('time_in_hospital')] = 'INVALID_NUMBER'
    malformed_df.iloc[3, malformed_df.columns.get_loc('age')] = ''
    malformed_path = os.path.join(SAMPLES_DIR, "patient_encounters_malformed.csv")
    malformed_df.to_csv(malformed_path, index=False)
    print(f"Malformed test CSV saved to {malformed_path}")

if __name__ == "__main__":
    train()
