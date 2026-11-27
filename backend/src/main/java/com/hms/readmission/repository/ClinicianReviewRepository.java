package com.hms.readmission.repository;

import com.hms.readmission.entity.ClinicianReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClinicianReviewRepository extends JpaRepository<ClinicianReview, Long> {
    Optional<ClinicianReview> findByEncounterId(Long encounterId);
    List<ClinicianReview> findByReviewerId(Long reviewerId);
}
