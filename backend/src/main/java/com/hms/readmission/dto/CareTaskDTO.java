package com.hms.readmission.dto;

import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareTaskDTO {
    private Long taskId;
    private Long encounterId;
    private String encounterNbr;
    private Long patientId;
    private String patientNbr;
    private String patientGender;
    private String patientAge;
    private String contactPhone;

    private String title;
    private String description;
    private String taskType;
    private String priority;
    private String status;
    private LocalDate dueDate;
    private boolean isOverdue;

    private String reviewerName;
    private String assignedCoordinatorName;

    // Latest follow-up status
    private String lastContactOutcome;
    private LocalDateTime lastAttemptedAt;
    private List<FollowupItem> history;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FollowupItem {
        private Long followupId;
        private String contactChannel;
        private String outcome;
        private String notes;
        private String recordedBy;
        private LocalDateTime attemptedAt;
    }
}
