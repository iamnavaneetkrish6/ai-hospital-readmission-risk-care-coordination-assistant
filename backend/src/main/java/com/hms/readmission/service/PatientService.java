package com.hms.readmission.service;

import com.hms.readmission.dto.CareRecommendationDTO;
import com.hms.readmission.dto.PatientEncounterDTO;
import com.hms.readmission.dto.RiskFactorDTO;
import com.hms.readmission.entity.Encounter;
import com.hms.readmission.entity.Prediction;
import com.hms.readmission.entity.ClinicianReview;
import com.hms.readmission.repository.ClinicianReviewRepository;
import com.hms.readmission.repository.EncounterRepository;
import com.hms.readmission.repository.PredictionRepository;
import com.hms.readmission.repository.CareTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@org.springframework.transaction.annotation.Transactional(readOnly = true)
public class PatientService {

    private final EncounterRepository encounterRepository;
    private final PredictionRepository predictionRepository;
    private final ClinicianReviewRepository clinicianReviewRepository;
    private final CareTaskRepository careTaskRepository;
    private final RecommendationEngine recommendationEngine;

    public List<PatientEncounterDTO> getAllEncounters() {
        List<Encounter> encounters = encounterRepository.findAllWithDetails();
        return encounters.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<PatientEncounterDTO> getPendingReviews() {
        List<Prediction> pending = predictionRepository.findPendingReviews();
        return pending.stream().map(p -> toDTO(p.getEncounter())).collect(Collectors.toList());
    }

    public PatientEncounterDTO getEncounterDetails(Long encounterId) {
        Encounter encounter = encounterRepository.findById(encounterId)
                .orElseThrow(() -> new IllegalArgumentException("Encounter not found: " + encounterId));
        return toDTO(encounter);
    }

    public List<CareRecommendationDTO> getRecommendationsForEncounter(Long encounterId) {
        Encounter encounter = encounterRepository.findById(encounterId)
                .orElseThrow(() -> new IllegalArgumentException("Encounter not found: " + encounterId));
        Prediction prediction = predictionRepository.findByEncounterId(encounterId).orElse(null);
        return recommendationEngine.generateRecommendations(encounter, prediction);
    }

    private PatientEncounterDTO toDTO(Encounter e) {
        Optional<Prediction> predOpt = predictionRepository.findByEncounterId(e.getId());
        Optional<ClinicianReview> reviewOpt = clinicianReviewRepository.findByEncounterId(e.getId());
        int taskCount = careTaskRepository.findByEncounterId(e.getId()).size();

        List<RiskFactorDTO> factors = predOpt.map(p -> p.getRiskFactors().stream().map(rf ->
                RiskFactorDTO.builder()
                        .feature(rf.getFeatureName())
                        .featureLabel(rf.getFeatureLabel())
                        .value(rf.getFeatureValue())
                        .contribution(rf.getContributionScore())
                        .direction(rf.getDirection())
                        .importanceRank(rf.getImportanceRank())
                        .build()
        ).collect(Collectors.toList())).orElse(List.of());

        return PatientEncounterDTO.builder()
                .encounterId(e.getId())
                .encounterNbr(e.getEncounterNbr())
                .patientId(e.getPatient().getId())
                .patientNbr(e.getPatient().getPatientNbr())
                .gender(e.getPatient().getGender())
                .ageBracket(e.getPatient().getAgeBracket())
                .contactPhone(e.getPatient().getContactPhone())
                .departmentName(e.getDepartment() != null ? e.getDepartment().getName() : "General Medicine")
                .timeInHospital(e.getTimeInHospital())
                .numMedications(e.getNumMedications())
                .numLabProcedures(e.getNumLabProcedures())
                .numberInpatient(e.getNumberInpatient())
                .primaryDiagnosisGroup(e.getPrimaryDiagnosisGroup())
                .diabetesMed(e.getDiabetesMed())
                .changeStatus(e.getChangeStatus())
                .isDemo(e.getPatient().getIsDemo())
                .readmissionProbability(predOpt.map(Prediction::getProbability).orElse(null))
                .riskScorePercentage(predOpt.map(Prediction::getRiskScorePercentage).orElse(null))
                .riskBand(predOpt.map(Prediction::getRiskBand).orElse("UNASSESSED"))
                .modelVersion(predOpt.map(Prediction::getModelVersion).orElse(null))
                .topRiskFactors(factors)
                .reviewStatus(reviewOpt.map(ClinicianReview::getDecision).orElse("UNREVIEWED"))
                .reviewerName(reviewOpt.map(r -> r.getReviewer().getFullName()).orElse(null))
                .taskCount(taskCount)
                .build();
    }
}
