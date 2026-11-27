package com.hms.readmission.service;

import com.hms.readmission.dto.CareTaskDTO;
import com.hms.readmission.dto.FollowupRequest;
import com.hms.readmission.entity.*;
import com.hms.readmission.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CareTaskService {

    private final CareTaskRepository careTaskRepository;
    private final FollowupRepository followupRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;

    public List<CareTaskDTO> getWorklistTasks(String statusFilter) {
        List<CareTask> tasks;
        if (statusFilter != null && !statusFilter.trim().isEmpty() && !"ALL".equalsIgnoreCase(statusFilter)) {
            tasks = careTaskRepository.findByStatus(statusFilter.toUpperCase());
        } else {
            tasks = careTaskRepository.findActiveTasksWithDetails();
        }

        LocalDate today = LocalDate.now();

        return tasks.stream().map(t -> {
            boolean isOverdue = t.getDueDate() != null && t.getDueDate().isBefore(today) && !"COMPLETED".equalsIgnoreCase(t.getStatus());

            List<CareTaskDTO.FollowupItem> history = t.getFollowups().stream().map(f ->
                    CareTaskDTO.FollowupItem.builder()
                            .followupId(f.getId())
                            .contactChannel(f.getContactChannel())
                            .outcome(f.getOutcome())
                            .notes(f.getNotes())
                            .recordedBy(f.getRecordedBy() != null ? f.getRecordedBy().getFullName() : "Coordinator")
                            .attemptedAt(f.getAttemptedAt())
                            .build()
            ).collect(Collectors.toList());

            String lastOutcome = !t.getFollowups().isEmpty() 
                    ? t.getFollowups().get(t.getFollowups().size() - 1).getOutcome() : "NO_CONTACT_YET";
            LocalDateTime lastAttempt = !t.getFollowups().isEmpty() 
                    ? t.getFollowups().get(t.getFollowups().size() - 1).getAttemptedAt() : null;

            return CareTaskDTO.builder()
                    .taskId(t.getId())
                    .encounterId(t.getEncounter().getId())
                    .encounterNbr(t.getEncounter().getEncounterNbr())
                    .patientId(t.getEncounter().getPatient().getId())
                    .patientNbr(t.getEncounter().getPatient().getPatientNbr())
                    .patientGender(t.getEncounter().getPatient().getGender())
                    .patientAge(t.getEncounter().getPatient().getAgeBracket())
                    .contactPhone(t.getEncounter().getPatient().getContactPhone())
                    .title(t.getTitle())
                    .description(t.getDescription())
                    .taskType(t.getTaskType())
                    .priority(t.getPriority())
                    .status(isOverdue && !"IN_PROGRESS".equalsIgnoreCase(t.getStatus()) ? "OVERDUE" : t.getStatus())
                    .dueDate(t.getDueDate())
                    .isOverdue(isOverdue)
                    .reviewerName(t.getReview() != null && t.getReview().getReviewer() != null ? t.getReview().getReviewer().getFullName() : "Attending Clinician")
                    .assignedCoordinatorName(t.getAssignedUser() != null ? t.getAssignedUser().getFullName() : "Unassigned")
                    .lastContactOutcome(lastOutcome)
                    .lastAttemptedAt(lastAttempt)
                    .history(history)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public CareTaskDTO logFollowup(FollowupRequest request) {
        CareTask task = careTaskRepository.findById(request.getCareTaskId())
                .orElseThrow(() -> new IllegalArgumentException("Care task not found: " + request.getCareTaskId()));

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + request.getUserId()));

        Followup followup = Followup.builder()
                .task(task)
                .recordedBy(user)
                .contactChannel(request.getContactChannel() != null ? request.getContactChannel() : "PHONE")
                .outcome(request.getOutcome() != null ? request.getOutcome() : "REACHED")
                .notes(request.getNotes())
                .attemptedAt(LocalDateTime.now())
                .build();

        followupRepository.save(followup);

        if (request.getNewStatus() != null && !request.getNewStatus().trim().isEmpty()) {
            task.setStatus(request.getNewStatus().toUpperCase());
        } else if ("REACHED".equalsIgnoreCase(request.getOutcome())) {
            task.setStatus("COMPLETED");
        } else {
            task.setStatus("IN_PROGRESS");
        }
        task.setUpdatedAt(LocalDateTime.now());
        task = careTaskRepository.save(task);

        auditLogRepository.save(AuditLog.builder()
                .action("FOLLOWUP_LOGGED")
                .entityName("CareTask")
                .entityId(task.getId())
                .username(user.getUsername())
                .details("Logged followup attempt (" + followup.getOutcome() + ") for task: " + task.getTitle() + ". New status: " + task.getStatus())
                .timestamp(LocalDateTime.now())
                .build());

        return getWorklistTasks("ALL").stream()
                .filter(t -> t.getTaskId().equals(request.getCareTaskId()))
                .findFirst()
                .orElse(null);
    }
}
