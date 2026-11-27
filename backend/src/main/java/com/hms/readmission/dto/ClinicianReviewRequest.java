package com.hms.readmission.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClinicianReviewRequest {
    private Long encounterId;
    private Long reviewerId;
    private String decision; // APPROVED, REJECTED, EDITED
    private String notes;
    private List<ActionItem> actions;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ActionItem {
        private String title;
        private String description;
        private String taskType;
        private String priority;
        private Integer dueDays;
    }
}
