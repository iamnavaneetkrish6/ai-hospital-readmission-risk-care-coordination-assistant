package com.hms.readmission.service;

import com.hms.readmission.dto.DashboardSummaryDTO;
import com.hms.readmission.repository.CareTaskRepository;
import com.hms.readmission.repository.EncounterRepository;
import com.hms.readmission.repository.PredictionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EncounterRepository encounterRepository;
    private final PredictionRepository predictionRepository;
    private final CareTaskRepository careTaskRepository;

    public DashboardSummaryDTO getSummary() {
        long totalEncounters = encounterRepository.count();
        long openTasks = careTaskRepository.countOpenTasks();
        long overdueTasks = careTaskRepository.countOverdueTasks(LocalDate.now());

        // Count pending clinician reviews
        List<com.hms.readmission.entity.Prediction> pendingPredictions = predictionRepository.findPendingReviews();
        long pendingReviewsCount = pendingPredictions.size();
        long highRiskPending = pendingPredictions.stream()
                .filter(p -> "HIGH".equalsIgnoreCase(p.getRiskBand()))
                .count();

        // Risk distribution
        Map<String, Long> distribution = new HashMap<>();
        distribution.put("LOW", 0L);
        distribution.put("MEDIUM", 0L);
        distribution.put("HIGH", 0L);

        List<Object[]> groups = predictionRepository.countByRiskBandGroup();
        for (Object[] row : groups) {
            String band = (String) row[0];
            Long count = (Long) row[1];
            if (band != null) {
                distribution.put(band.toUpperCase(), count);
            }
        }

        return DashboardSummaryDTO.builder()
                .totalAssessedEncounters(totalEncounters)
                .highRiskPendingReviewCount(highRiskPending)
                .totalPendingReviewsCount(pendingReviewsCount)
                .openCareTasksCount(openTasks)
                .overdueCareTasksCount(overdueTasks)
                .riskDistribution(distribution)
                .systemStatus("OPERATIONAL")
                .mlModelVersion("v1.0-logreg-calibrated")
                .build();
    }
}
