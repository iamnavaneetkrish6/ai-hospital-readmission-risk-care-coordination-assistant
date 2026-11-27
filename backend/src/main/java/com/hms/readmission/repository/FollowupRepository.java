package com.hms.readmission.repository;

import com.hms.readmission.entity.Followup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FollowupRepository extends JpaRepository<Followup, Long> {
    List<Followup> findByTaskId(Long taskId);
}
