package com.hms.readmission.config;

import com.hms.readmission.entity.*;
import com.hms.readmission.repository.*;
import com.hms.readmission.service.CsvIngestionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.FileInputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final EncounterRepository encounterRepository;
    private final ClinicianReviewRepository clinicianReviewRepository;
    private final CareTaskRepository careTaskRepository;
    private final FollowupRepository followupRepository;
    private final CsvIngestionService csvIngestionService;

    @Override
    public void run(String... args) throws Exception {
        log.info("Checking baseline demo data...");

        // 1. Seed Departments
        if (departmentRepository.count() == 0) {
            departmentRepository.save(Department.builder().name("Cardiology").code("CARD").build());
            departmentRepository.save(Department.builder().name("Endocrinology & Diabetes").code("ENDO").build());
            departmentRepository.save(Department.builder().name("General Internal Medicine").code("GIM").build());
            departmentRepository.save(Department.builder().name("Geriatric Medicine").code("GERI").build());
            log.info("Seeded 4 hospital departments.");
        }

        // 2. Seed Users
        if (userRepository.count() == 0) {
            userRepository.save(User.builder()
                    .username("clinician_1")
                    .password("password")
                    .fullName("Dr. Sarah Chen, MD")
                    .role("CLINICIAN")
                    .department("Cardiology")
                    .build());

            userRepository.save(User.builder()
                    .username("coord_1")
                    .password("password")
                    .fullName("Marcus Vance, RN")
                    .role("CARE_COORDINATOR")
                    .department("Care Coordination")
                    .build());

            userRepository.save(User.builder()
                    .username("admin_1")
                    .password("password")
                    .fullName("Elena Rostova")
                    .role("ADMIN")
                    .department("Hospital Administration")
                    .build());
            log.info("Seeded demo users: clinician_1, coord_1, admin_1 (password: 'password').");
        }

        // 3. Auto-load sample CSV if encounters table is empty
        if (encounterRepository.count() == 0) {
            File sampleCsv = new File("ai-hospital-readmission-risk-care-coordination-assistant/data/samples/patient_encounters_sample.csv");
            if (!sampleCsv.exists()) {
                sampleCsv = new File("../data/samples/patient_encounters_sample.csv");
            }
            if (!sampleCsv.exists()) {
                sampleCsv = new File("data/samples/patient_encounters_sample.csv");
            }
            if (sampleCsv.exists()) {
                log.info("Importing baseline encounters from {}", sampleCsv.getAbsolutePath());
                try (FileInputStream fis = new FileInputStream(sampleCsv)) {
                    csvIngestionService.importCsv(fis, sampleCsv.getName(), "system-seeder");
                }
            }

            // 4. Seed an already-reviewed high-risk encounter to demonstrate care coordinator worklist
            var allEncounters = encounterRepository.findAll();
            if (!allEncounters.isEmpty()) {
                Encounter firstEnc = allEncounters.get(0);
                User clinician = userRepository.findByUsername("clinician_1").orElse(null);
                User coordinator = userRepository.findByUsername("coord_1").orElse(null);

                if (clinician != null && coordinator != null) {
                    ClinicianReview demoReview = ClinicianReview.builder()
                            .encounter(firstEnc)
                            .reviewer(clinician)
                            .decision("APPROVED")
                            .notes("Reviewed patient profile. High readmission risk driven by prior inpatient admissions and multiple diabetes medication changes. Approved urgent post-discharge follow-up.")
                            .reviewedAt(LocalDateTime.now().minusHours(4))
                            .build();
                    demoReview = clinicianReviewRepository.save(demoReview);

                    CareTask task1 = CareTask.builder()
                            .encounter(firstEnc)
                            .review(demoReview)
                            .title("Urgent 48-Hour Post-Discharge Transition Check-in")
                            .description("Contact patient or designated caregiver to assess stability, confirm discharge med changes, and address transportation.")
                            .taskType("FOLLOW_UP_CALL")
                            .priority("HIGH")
                            .status("IN_PROGRESS")
                            .dueDate(LocalDate.now().plusDays(1))
                            .assignedUser(coordinator)
                            .createdAt(LocalDateTime.now().minusHours(4))
                            .updatedAt(LocalDateTime.now().minusHours(1))
                            .build();
                    task1 = careTaskRepository.save(task1);

                    Followup followup1 = Followup.builder()
                            .task(task1)
                            .recordedBy(coordinator)
                            .contactChannel("PHONE")
                            .outcome("UNABLE_TO_REACH")
                            .notes("Left voicemail on mobile phone requesting callback for discharge check-in.")
                            .attemptedAt(LocalDateTime.now().minusHours(1))
                            .build();
                    followupRepository.save(followup1);

                    CareTask task2 = CareTask.builder()
                            .encounter(firstEnc)
                            .review(demoReview)
                            .title("Clinical Pharmacist Medication Reconciliation")
                            .description("Reconcile diabetes medications following dosage adjustment during admission.")
                            .taskType("MEDICATION_RECONCILIATION")
                            .priority("HIGH")
                            .status("PENDING")
                            .dueDate(LocalDate.now().plusDays(2))
                            .assignedUser(coordinator)
                            .createdAt(LocalDateTime.now().minusHours(4))
                            .updatedAt(LocalDateTime.now().minusHours(4))
                            .build();
                    careTaskRepository.save(task2);

                    log.info("Seeded initial clinician review and active care coordination tasks.");
                }
            }
        }
    }
}
