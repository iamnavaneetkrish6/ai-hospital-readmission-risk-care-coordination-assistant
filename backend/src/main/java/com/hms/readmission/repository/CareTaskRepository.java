package com.hms.readmission.repository;

import com.hms.readmission.entity.CareTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface CareTaskRepository extends JpaRepository<CareTask, Long> {
    List<CareTask> findByStatus(String status);

    List<CareTask> findByEncounterId(Long encounterId);

    @Query("SELECT ct FROM CareTask ct JOIN FETCH ct.encounter e JOIN FETCH e.patient WHERE ct.status != 'COMPLETED' ORDER BY ct.dueDate ASC, ct.priority DESC")
    List<CareTask> findActiveTasksWithDetails();

    @Query("SELECT COUNT(ct) FROM CareTask ct WHERE ct.status = 'PENDING' OR ct.status = 'IN_PROGRESS'")
    Long countOpenTasks();

    @Query("SELECT COUNT(ct) FROM CareTask ct WHERE ct.dueDate < :today AND ct.status != 'COMPLETED'")
    Long countOverdueTasks(@Param("today") LocalDate today);
}
