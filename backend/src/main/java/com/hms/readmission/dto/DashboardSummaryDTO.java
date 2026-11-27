package com.hms.readmission.dto;

import lombok.*;
import java.util.List;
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

    // Added: Department-level breakdown & trends
    private List<DepartmentTrendDTO> departmentTrends;

    // Added: Hospital bed-capacity & operational impact metrics
    private BedCapacityImpactDTO bedCapacityImpact;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DepartmentTrendDTO {
        private String departmentName;
        private String departmentCode;
        private long totalAssessed;
        private long highRiskCount;
        private long mediumRiskCount;
        private long lowRiskCount;
        private double averageLosDays;
        private double estimatedReadmissionRate; // percentage e.g. 14.5%
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BedCapacityImpactDTO {
        private int activeCoordinatedPatients;
        private double estimatedAvertedReadmissions;
        private double bedDaysSaved;
        private double costPenaltySavingsUsd;
        private double averageHospitalLosDays;
        private double interventionEfficacyRate; // e.g. 18.0%
        private String methodologyNote;
    }
}
