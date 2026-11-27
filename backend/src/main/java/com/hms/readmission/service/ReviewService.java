package com.hms.readmission.service;

import com.hms.readmission.dto.ClinicianReviewRequest;
import com.hms.readmission.entity.*;
import com.hms.readmission.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {

    private final ClinicianReviewRepository clinicianReviewRepository;
    private final EncounterRepository encounterRepository;
    private final UserRepository userRepository;
    private final CareTaskRepository careTaskRepository;
    private final AuditLogRepository auditLogRepository;

    @Transactional
    public List<Long> submitReview(ClinicianReviewRequest request) {
        Encounter encounter = encounterRepository.findById(request.getEncounterId())
                .orElseThrow(() -> new IllegalArgumentException("Encounter not found: " + request.getEncounterId()));

        User reviewer = userRepository.findById(request.getReviewerId())
                .orElseThrow(() -> new IllegalArgumentException("Reviewer user not found: " + request.getReviewerId()));

        // Role verification (PRD AUTH-03)
        if (!"CLINICIAN".equalsIgnoreCase(reviewer.getRole()) && !"ADMIN".equalsIgnoreCase(reviewer.getRole())) {
            throw new SecurityException("Unauthorized: Only clinicians can review and approve care recommendations.");
        }

        // Specialisation boundary check: Clinicians can only review cases within their department
        if ("CLINICIAN".equalsIgnoreCase(reviewer.getRole()) && reviewer.getDepartment() != null && !reviewer.getDepartment().trim().isEmpty()) {
            String encDept = (encounter.getDepartment() != null) ? encounter.getDepartment().getName() : null;
            if (encDept != null && !encDept.equalsIgnoreCase(reviewer.getDepartment().trim())) {
                throw new SecurityException("Unauthorized: " + reviewer.getFullName() +
                        " is assigned to " + reviewer.getDepartment() + " and cannot review cases from " + encDept);
            }
        }

        String decision = request.getDecision() != null ? request.getDecision().toUpperCase() : "REJECTED";

        ClinicianReview review = ClinicianReview.builder()
                .encounter(encounter)
                .reviewer(reviewer)
                .decision(decision)
                .notes(request.getNotes())
                .reviewedAt(LocalDateTime.now())
                .build();

        review = clinicianReviewRepository.save(review);
        List<Long> generatedTaskIds = new ArrayList<>();

        // SAFETY & COMPLIANCE RULE (PRD 5.7 REV-05 & REV-06):
        // Only APPROVED or EDITED recommendations can become care tasks.
        // REJECTED recommendations NEVER generate tasks.
        if ("APPROVED".equals(decision) || "EDITED".equals(decision)) {
            if (request.getActions() != null && !request.getActions().isEmpty()) {
                // Find a default care coordinator for assignment
                User coordinator = userRepository.findAll().stream()
                        .filter(u -> "CARE_COORDINATOR".equalsIgnoreCase(u.getRole()))
                        .findFirst()
                        .orElse(reviewer);

                for (ClinicianReviewRequest.ActionItem action : request.getActions()) {
                    int dueDays = action.getDueDays() != null && action.getDueDays() > 0 ? action.getDueDays() : 3;
                    LocalDate dueDate = LocalDate.now().plusDays(dueDays);

                    CareTask task = CareTask.builder()
                            .encounter(encounter)
                            .review(review)
                            .title(action.getTitle())
                            .description(action.getDescription())
                            .taskType(action.getTaskType() != null ? action.getTaskType() : "FOLLOW_UP_CALL")
                            .priority(action.getPriority() != null ? action.getPriority() : "MEDIUM")
                            .status("PENDING")
                            .dueDate(dueDate)
                            .assignedUser(coordinator)
                            .createdAt(LocalDateTime.now())
                            .updatedAt(LocalDateTime.now())
                            .build();

                    task = careTaskRepository.save(task);
                    generatedTaskIds.add(task.getId());
                }
            }
        }

        auditLogRepository.save(AuditLog.builder()
                .action("CLINICIAN_REVIEW")
                .entityName("Encounter")
                .entityId(encounter.getId())
                .username(reviewer.getUsername())
                .details("Clinician " + reviewer.getFullName() + " recorded decision " + decision + ". Generated " + generatedTaskIds.size() + " tasks.")
                .timestamp(LocalDateTime.now())
                .build());

        return generatedTaskIds;
    }
}
