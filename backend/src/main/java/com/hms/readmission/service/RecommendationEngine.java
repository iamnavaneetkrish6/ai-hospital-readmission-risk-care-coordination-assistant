package com.hms.readmission.service;

import com.hms.readmission.dto.CareRecommendationDTO;
import com.hms.readmission.entity.Encounter;
import com.hms.readmission.entity.Prediction;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class RecommendationEngine {

    public List<CareRecommendationDTO> generateRecommendations(Encounter encounter, Prediction prediction) {
        List<CareRecommendationDTO> recs = new ArrayList<>();
        String riskBand = prediction != null ? prediction.getRiskBand() : "MEDIUM";

        // Rule 1: High risk transition check-in
        if ("HIGH".equalsIgnoreCase(riskBand)) {
            recs.add(CareRecommendationDTO.builder()
                    .id("REC_HIGH_RISK_CALL")
                    .title("Urgent 48-Hour Post-Discharge Transition Check-in")
                    .description("Conduct structured phone check-in to verify condition stability, red-flag symptoms, and verify transportation for outpatient visit.")
                    .taskType("FOLLOW_UP_CALL")
                    .priority("HIGH")
                    .suggestedDueDays(2)
                    .rationale("Patient readmission risk is High (" + (prediction != null ? prediction.getRiskScorePercentage() : "N/A") + "%).")
                    .defaultSelected(true)
                    .build());
        }

        // Rule 2: Polypharmacy or Medication Regimen Change
        boolean hasMedChange = "Ch".equalsIgnoreCase(encounter.getChangeStatus());
        int numMeds = encounter.getNumMedications() != null ? encounter.getNumMedications() : 0;
        if (numMeds >= 10 || hasMedChange) {
            recs.add(CareRecommendationDTO.builder()
                    .id("REC_MED_RECON")
                    .title("Clinical Pharmacist Medication Reconciliation")
                    .description("Review prescribed discharge medications, resolve formulary or adherence barriers, and verify patient comprehension of dosage schedule.")
                    .taskType("MEDICATION_RECONCILIATION")
                    .priority("HIGH")
                    .suggestedDueDays(3)
                    .rationale("Patient is prescribed " + numMeds + " distinct medications with active regimen changes.")
                    .defaultSelected(true)
                    .build());
        }

        // Rule 3: Chronic Disease / Specialty Follow-up
        String diagGroup = encounter.getPrimaryDiagnosisGroup();
        if ("Circulatory".equalsIgnoreCase(diagGroup) || "Diabetes".equalsIgnoreCase(diagGroup)) {
            recs.add(CareRecommendationDTO.builder()
                    .id("REC_SPECIALTY_CLINIC")
                    .title("Specialty Clinic Follow-up Appointment Scheduling")
                    .description("Coordinate priority appointment with outpatient cardiology/endocrinology clinic within 7-10 days.")
                    .taskType("APPOINTMENT_SCHEDULING")
                    .priority("MEDIUM")
                    .suggestedDueDays(7)
                    .rationale("Primary admission classification: " + diagGroup + ".")
                    .defaultSelected(true)
                    .build());
        }

        // Rule 4: High Prior Utilization
        int priorInpatient = encounter.getNumberInpatient() != null ? encounter.getNumberInpatient() : 0;
        if (priorInpatient >= 2) {
            recs.add(CareRecommendationDTO.builder()
                    .id("REC_COMPLEX_CARE")
                    .title("Complex Care Coordination Program Enrollment")
                    .description("Assign dedicated nurse care manager for 30-day longitudinal disease management and home support.")
                    .taskType("HOME_HEALTH_CHECK")
                    .priority("HIGH")
                    .suggestedDueDays(4)
                    .rationale("History of frequent inpatient utilization (" + priorInpatient + " prior hospitalizations).")
                    .defaultSelected(true)
                    .build());
        }

        // Rule 5: Standard Discharge Instruction Confirmation
        recs.add(CareRecommendationDTO.builder()
                .id("REC_CONFIRM_DISCHARGE")
                .title("Discharge Instructions & Caregiver Verification")
                .description("Confirm patient received written discharge summary and caregiver understands warning signs.")
                .taskType("FOLLOW_UP_CALL")
                .priority("LOW")
                .suggestedDueDays(3)
                .rationale("Standard post-acute safety best practice.")
                .defaultSelected(false)
                .build());

        return recs;
    }
}
