package com.hms.readmission.repository;

import com.hms.readmission.entity.Encounter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EncounterRepository extends JpaRepository<Encounter, Long> {
    Optional<Encounter> findByEncounterNbr(String encounterNbr);

    List<Encounter> findByPatientId(Long patientId);

    @Query("SELECT e FROM Encounter e LEFT JOIN FETCH e.patient LEFT JOIN FETCH e.department")
    List<Encounter> findAllWithDetails();

    @Query("SELECT e FROM Encounter e JOIN FETCH e.patient WHERE e.id NOT IN (SELECT cr.encounter.id FROM ClinicianReview cr)")
    List<Encounter> findUnreviewedEncounters();
}
