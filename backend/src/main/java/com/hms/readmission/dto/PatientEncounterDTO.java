package com.hms.readmission.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientEncounterDTO {
    private Long encounterId;
    private String encounterNbr;
    private Long patientId;
    private String patientNbr;
    private String gender;
    private String ageBracket;
    private String contactPhone;
    private String emergencyContact;
    private String addressNotes;
    private String carePlanNotes;
    private String departmentName;
    private Integer timeInHospital;
    private Integer numMedications;
    private Integer numLabProcedures;
    private Integer numberInpatient;
    private String primaryDiagnosisGroup;
    private String diabetesMed;
    private String changeStatus;
    private Boolean isDemo;

    // Latest Prediction info
    private Double readmissionProbability;
    private Double riskScorePercentage;
    private String riskBand;
    private String modelVersion;
    private List<RiskFactorDTO> topRiskFactors;

    // Review status
    private String reviewStatus; // UNREVIEWED, APPROVED, REJECTED, EDITED
    private String reviewerName;

    // Tasks summary
    private int taskCount;
    private int openTaskCount;
}
