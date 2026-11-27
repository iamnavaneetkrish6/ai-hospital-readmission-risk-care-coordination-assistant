package com.hms.readmission.service;

import com.hms.readmission.dto.ImportSummaryDTO;
import com.hms.readmission.dto.MlPredictResponse;
import com.hms.readmission.entity.*;
import com.hms.readmission.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CsvIngestionService {

    private final PatientRepository patientRepository;
    private final EncounterRepository encounterRepository;
    private final DepartmentRepository departmentRepository;
    private final PredictionRepository predictionRepository;
    private final MlInferenceClient mlInferenceClient;
    private final AuditLogRepository auditLogRepository;

    @Transactional
    public ImportSummaryDTO importCsv(MultipartFile file, String importedBy) {
        try {
            return importCsv(file.getInputStream(), file.getOriginalFilename(), importedBy);
        } catch (Exception e) {
            log.error("Failed to read uploaded file: {}", e.getMessage());
            return ImportSummaryDTO.builder()
                    .totalRows(0)
                    .acceptedRows(0)
                    .rejectedRows(0)
                    .errors(List.of(new ImportSummaryDTO.RowError(0, "Failed to read uploaded file: " + e.getMessage())))
                    .build();
        }
    }

    @Transactional
    public ImportSummaryDTO importCsv(java.io.InputStream inputStream, String originalFilename, String importedBy) {
        int totalRows = 0;
        int acceptedRows = 0;
        int rejectedRows = 0;
        List<ImportSummaryDTO.RowError> errors = new ArrayList<>();

        Department defaultDept = departmentRepository.findAll().stream().findFirst().orElse(null);

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            CSVParser csvParser = CSVFormat.DEFAULT
                    .builder()
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .setIgnoreHeaderCase(true)
                    .setTrim(true)
                    .build()
                    .parse(reader);

            for (CSVRecord record : csvParser) {
                totalRows++;
                int rowNumber = (int) record.getRecordNumber();

                try {
                    String patientNbr = record.get("patient_nbr");
                    String encounterNbr = record.isSet("encounter_id") ? record.get("encounter_id") : "ENC-" + System.currentTimeMillis() + "-" + rowNumber;
                    String age = record.get("age");

                    if (patientNbr == null || patientNbr.trim().isEmpty()) {
                        throw new IllegalArgumentException("Missing required column 'patient_nbr'");
                    }
                    if (age == null || age.trim().isEmpty()) {
                        throw new IllegalArgumentException("Missing required column 'age'");
                    }

                    // Parse numerical fields with validation
                    int timeInHospital = Integer.parseInt(record.get("time_in_hospital"));
                    int numMedications = Integer.parseInt(record.get("num_medications"));
                    int numLabProcedures = record.isSet("num_lab_procedures") ? Integer.parseInt(record.get("num_lab_procedures")) : 20;
                    int numProcedures = record.isSet("num_procedures") ? Integer.parseInt(record.get("num_procedures")) : 0;
                    int numInpatient = record.isSet("number_inpatient") ? Integer.parseInt(record.get("number_inpatient")) : 0;
                    int numOutpatient = record.isSet("number_outpatient") ? Integer.parseInt(record.get("number_outpatient")) : 0;
                    int numEmergency = record.isSet("number_emergency") ? Integer.parseInt(record.get("number_emergency")) : 0;
                    int numDiagnoses = record.isSet("number_diagnoses") ? Integer.parseInt(record.get("number_diagnoses")) : 3;

                    String gender = record.isSet("gender") ? record.get("gender") : "Unknown";
                    String admissionType = record.isSet("admission_type_id") ? record.get("admission_type_id") : "1";
                    String dischargeDisp = record.isSet("discharge_disposition_id") ? record.get("discharge_disposition_id") : "1";
                    String admissionSource = record.isSet("admission_source_id") ? record.get("admission_source_id") : "7";
                    String diagCode = record.isSet("diag_1") ? record.get("diag_1") : "250";
                    String diabetesMed = record.isSet("diabetesMed") ? record.get("diabetesMed") : "No";
                    String changeStatus = record.isSet("change") ? record.get("change") : "No";

                    // Map primary diagnosis group
                    String diagGroup = mapDiagCodeToGroup(diagCode);

                    // Get or create patient
                    Patient patient = patientRepository.findByPatientNbr(patientNbr)
                            .orElseGet(() -> patientRepository.save(Patient.builder()
                                    .patientNbr(patientNbr)
                                    .gender(gender)
                                    .ageBracket(age)
                                    .contactPhone("+1-555-" + (1000 + (patientNbr.hashCode() % 9000)))
                                    .isDemo(false)
                                    .build()));

                    // Create encounter
                    Encounter encounter = Encounter.builder()
                            .encounterNbr(encounterNbr)
                            .patient(patient)
                            .department(defaultDept)
                            .admissionType(admissionType)
                            .dischargeDisposition(dischargeDisp)
                            .admissionSource(admissionSource)
                            .timeInHospital(timeInHospital)
                            .numLabProcedures(numLabProcedures)
                            .numProcedures(numProcedures)
                            .numMedications(numMedications)
                            .numberOutpatient(numOutpatient)
                            .numberEmergency(numEmergency)
                            .numberInpatient(numInpatient)
                            .numberDiagnoses(numDiagnoses)
                            .primaryDiagnosisCode(diagCode)
                            .primaryDiagnosisGroup(diagGroup)
                            .diabetesMed(diabetesMed)
                            .changeStatus(changeStatus)
                            .createdAt(LocalDateTime.now())
                            .build();

                    encounter = encounterRepository.save(encounter);

                    // Query ML Inference service
                    MlPredictResponse mlResp = mlInferenceClient.predict(encounter);

                    Prediction prediction = Prediction.builder()
                            .encounter(encounter)
                            .probability(mlResp.getReadmissionProbability())
                            .riskScorePercentage(mlResp.getRiskScorePercentage())
                            .riskBand(mlResp.getRiskBand())
                            .modelVersion(mlResp.getModelVersion())
                            .predictionTimestamp(LocalDateTime.now())
                            .build();

                    if (mlResp.getTopRiskFactors() != null) {
                        for (MlPredictResponse.RiskFactorItem item : mlResp.getTopRiskFactors()) {
                            RiskFactor rf = RiskFactor.builder()
                                    .prediction(prediction)
                                    .featureName(item.getFeature())
                                    .featureLabel(item.getFeatureLabel())
                                    .featureValue(item.getValue())
                                    .contributionScore(item.getContribution())
                                    .direction(item.getDirection())
                                    .importanceRank(item.getImportanceRank())
                                    .build();
                            prediction.getRiskFactors().add(rf);
                        }
                    }

                    predictionRepository.save(prediction);
                    acceptedRows++;

                } catch (Exception ex) {
                    rejectedRows++;
                    errors.add(new ImportSummaryDTO.RowError(rowNumber, ex.getMessage()));
                }
            }

            auditLogRepository.save(AuditLog.builder()
                    .action("CSV_IMPORT")
                    .entityName("Encounter")
                    .username(importedBy != null ? importedBy : "system")
                    .details("Imported CSV file: " + originalFilename + ". Total: " + totalRows + ", Accepted: " + acceptedRows + ", Rejected: " + rejectedRows)
                    .timestamp(LocalDateTime.now())
                    .build());

        } catch (Exception e) {
            log.error("Fatal CSV parsing error: {}", e.getMessage());
            errors.add(new ImportSummaryDTO.RowError(0, "Failed to parse CSV file: " + e.getMessage()));
        }

        return ImportSummaryDTO.builder()
                .totalRows(totalRows)
                .acceptedRows(acceptedRows)
                .rejectedRows(rejectedRows)
                .errors(errors)
                .build();
    }

    private String mapDiagCodeToGroup(String code) {
        if (code == null || code.trim().isEmpty() || "?".equals(code)) return "Other";
        code = code.trim();
        if (code.startsWith("V") || code.startsWith("E")) return "Other";
        try {
            double val = Double.parseDouble(code);
            if ((val >= 390 && val <= 459) || val == 785) return "Circulatory";
            if ((val >= 460 && val <= 519) || val == 786) return "Respiratory";
            if ((val >= 520 && val <= 579) || val == 787) return "Digestive";
            if ((int) val == 250) return "Diabetes";
            if (val >= 800 && val <= 999) return "Injury";
            if (val >= 710 && val <= 739) return "Musculoskeletal";
            if ((val >= 580 && val <= 629) || val == 788) return "Genitourinary";
            if (val >= 140 && val <= 239) return "Neoplasms";
            return "Other";
        } catch (NumberFormatException e) {
            return "Other";
        }
    }
}
