package com.hms.readmission.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareRecommendationDTO {
    private String id;
    private String title;
    private String description;
    private String taskType; // FOLLOW_UP_CALL, MEDICATION_RECONCILIATION, APPOINTMENT_SCHEDULING
    private String priority; // HIGH, MEDIUM, LOW
    private int suggestedDueDays;
    private String rationale;
    private boolean defaultSelected;
}
