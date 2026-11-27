package com.hms.readmission.repository;

import com.hms.readmission.entity.Prediction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface PredictionRepository extends JpaRepository<Prediction, Long> {
    Optional<Prediction> findByEncounterId(Long encounterId);

    @Query("SELECT p.riskBand, COUNT(p) FROM Prediction p GROUP BY p.riskBand")
    List<Object[]> countByRiskBandGroup();

    @Query("SELECT p FROM Prediction p JOIN FETCH p.encounter e JOIN FETCH e.patient WHERE e.id NOT IN (SELECT cr.encounter.id FROM ClinicianReview cr)")
    List<Prediction> findPendingReviews();
}
