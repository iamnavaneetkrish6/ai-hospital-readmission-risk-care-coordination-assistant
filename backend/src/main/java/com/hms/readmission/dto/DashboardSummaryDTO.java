package com.hms.readmission.dto;

import lombok.*;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardSummaryDTO {
    private long totalAssessedEncounters;
    private long highRiskPendingReviewCount;
    private long totalPendingReviewsCount;
    private long openCareTasksCount;
    private long overdueCareTasksCount;
    private Map<String, Long> riskDistribution; // LOW, MEDIUM, HIGH
    private String systemStatus;
    private String mlModelVersion;
}
