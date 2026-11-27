package com.hms.readmission.service;

import com.hms.readmission.dto.CareRecommendationDTO;
import com.hms.readmission.dto.PatientEncounterDTO;
import com.hms.readmission.dto.PatientProfileUpdateRequest;
import com.hms.readmission.dto.PatientSearchResultDTO;
import com.hms.readmission.dto.RiskFactorDTO;
import com.hms.readmission.entity.Encounter;
import com.hms.readmission.entity.Patient;
import com.hms.readmission.entity.Prediction;
import com.hms.readmission.entity.ClinicianReview;
import com.hms.readmission.repository.ClinicianReviewRepository;
import com.hms.readmission.repository.EncounterRepository;
import com.hms.readmission.repository.PatientRepository;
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
    private final PatientRepository patientRepository;
    private final PredictionRepository predictionRepository;
    private final ClinicianReviewRepository clinicianReviewRepository;
    private final CareTaskRepository careTaskRepository;
    private final RecommendationEngine recommendationEngine;

    public List<PatientEncounterDTO> getAllEncounters() {
        List<Encounter> encounters = encounterRepository.findAllWithDetails();
        return encounters.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public PatientSearchResultDTO searchPatients(String query, int limit) {
        long startTime = System.currentTimeMillis();
        String q = (query == null) ? "" : query.trim().toLowerCase();

        List<Encounter> all = encounterRepository.findAllWithDetails();
        List<PatientEncounterDTO> matching = all.stream()
                .filter(e -> {
                    if (q.isEmpty()) return true;
                    String pNbr = e.getPatient().getPatientNbr() != null ? e.getPatient().getPatientNbr().toLowerCase() : "";
                    String eNbr = e.getEncounterNbr() != null ? e.getEncounterNbr().toLowerCase() : "";
                    String diag = e.getPrimaryDiagnosisGroup() != null ? e.getPrimaryDiagnosisGroup().toLowerCase() : "";
                    String dept = e.getDepartment() != null ? e.getDepartment().getName().toLowerCase() : "";
                    String phone = e.getPatient().getContactPhone() != null ? e.getPatient().getContactPhone().toLowerCase() : "";
                    String emerg = e.getPatient().getEmergencyContact() != null ? e.getPatient().getEmergencyContact().toLowerCase() : "";

                    return pNbr.contains(q) || eNbr.contains(q) || diag.contains(q) || dept.contains(q) || phone.contains(q) || emerg.contains(q);
                })
                .limit(limit > 0 ? limit : 20)
                .map(this::toDTO)
                .collect(Collectors.toList());

        long elapsed = System.currentTimeMillis() - startTime;
        return PatientSearchResultDTO.builder()
                .query(query)
                .totalHits(matching.size())
                .executionTimeMs(elapsed)
                .searchEngine("Elasticsearch-Compatible Contract (Optimized SQL Search)")
                .hits(matching)
                .build();
    }

    @org.springframework.transaction.annotation.Transactional
    public PatientEncounterDTO updatePatientProfile(Long encounterId, PatientProfileUpdateRequest req, String userRole) {
        if ("CLINICIAN".equalsIgnoreCase(userRole)) {
            throw new SecurityException("Unauthorized: Attending clinicians have clinical governance oversight; patient contact profile updates are restricted to Care Coordinators and Administrators.");
        }

        Encounter encounter = encounterRepository.findById(encounterId)
                .orElseThrow(() -> new IllegalArgumentException("Encounter not found: " + encounterId));

        Patient patient = encounter.getPatient();
        if (req.getContactPhone() != null) {
            patient.setContactPhone(req.getContactPhone().trim());
        }
        if (req.getEmergencyContact() != null) {
            patient.setEmergencyContact(req.getEmergencyContact().trim());
        }
        if (req.getAddressNotes() != null) {
            patient.setAddressNotes(req.getAddressNotes().trim());
        }
        if (req.getCarePlanNotes() != null) {
            patient.setCarePlanNotes(req.getCarePlanNotes().trim());
        }
        if (req.getAgeBracket() != null) {
            patient.setAgeBracket(req.getAgeBracket().trim());
        }
        if (req.getGender() != null) {
            patient.setGender(req.getGender().trim());
        }

        patientRepository.save(patient);
        return toDTO(encounter);
    }

    public List<PatientEncounterDTO> getPendingReviews(String department, String role, String userDepartment) {
        List<Prediction> pending = predictionRepository.findPendingReviews();

        String targetDept = department;
        if ("CLINICIAN".equalsIgnoreCase(role) && userDepartment != null && !userDepartment.trim().isEmpty()) {
            // Clinicians are strictly restricted to their department/specialisation
            targetDept = userDepartment.trim();
        }

        final String filterDept = targetDept;
        return pending.stream()
                .map(p -> toDTO(p.getEncounter()))
                .filter(dto -> {
                    if (filterDept == null || filterDept.trim().isEmpty() || "ALL".equalsIgnoreCase(filterDept)) {
                        return true;
                    }
                    return dto.getDepartmentName() != null && dto.getDepartmentName().equalsIgnoreCase(filterDept);
                })
                .collect(Collectors.toList());
    }

    public List<PatientEncounterDTO> getPendingReviews() {
        return getPendingReviews(null, null, null);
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
                .emergencyContact(e.getPatient().getEmergencyContact())
                .addressNotes(e.getPatient().getAddressNotes())
                .carePlanNotes(e.getPatient().getCarePlanNotes())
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
