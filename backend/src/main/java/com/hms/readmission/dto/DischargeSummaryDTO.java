package com.hms.readmission.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DischargeSummaryDTO {
    private String patientNbr;
    private String encounterNbr;
    private String ageBracket;
    private String gender;
    private String primaryDiagnosisGroup;
    private String admissionType;
    private int timeInHospitalDays;
    private String dischargeDate;
    private String contactPhone;

    // Localized discharge content
    private LocalizedContent english;
    private LocalizedContent telugu;
    private LocalizedContent hindi;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LocalizedContent {
        private String languageName;
        private String careSummary;
        private List<MedicationItem> medications;
        private List<String> warningSigns;
        private List<AppointmentItem> followupAppointments;
        private List<String> recoveryInstructions;
        private String emergencyHotline;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MedicationItem {
        private String medicationName;
        private String dosage;
        private String schedule;
        private String purpose;
        private String specialNotes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AppointmentItem {
        private String clinicOrDoctor;
        private String timeframe;
        private String instructions;
    }
}
