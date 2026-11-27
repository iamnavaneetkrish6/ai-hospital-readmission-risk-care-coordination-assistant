package com.hms.readmission.controller;

import com.hms.readmission.dto.CareTaskDTO;
import com.hms.readmission.dto.PatientEncounterDTO;
import com.hms.readmission.service.CareTaskService;
import com.hms.readmission.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/worklist")
@RequiredArgsConstructor
public class WorklistController {

    private final PatientService patientService;
    private final CareTaskService careTaskService;

    @GetMapping("/pending-reviews")
    public ResponseEntity<List<PatientEncounterDTO>> getPendingReviews(
            @RequestParam(value = "department", required = false) String department,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Department", required = false) String userDepartment) {
        return ResponseEntity.ok(patientService.getPendingReviews(department, role, userDepartment));
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<CareTaskDTO>> getTasks(@RequestParam(value = "status", required = false) String status) {
        return ResponseEntity.ok(careTaskService.getWorklistTasks(status));
    }

    @PostMapping("/trigger-reminders")
    public ResponseEntity<com.hms.readmission.dto.ReminderDispatchResponseDTO> triggerReminders() {
        return ResponseEntity.ok(careTaskService.triggerAutomatedReminders());
    }
}
