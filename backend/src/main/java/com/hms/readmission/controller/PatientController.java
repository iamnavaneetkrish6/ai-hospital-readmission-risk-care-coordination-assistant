package com.hms.readmission.controller;

import com.hms.readmission.dto.CareRecommendationDTO;
import com.hms.readmission.dto.ImportSummaryDTO;
import com.hms.readmission.dto.PatientEncounterDTO;
import com.hms.readmission.service.CsvIngestionService;
import com.hms.readmission.service.PatientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;
    private final CsvIngestionService csvIngestionService;
    private final com.hms.readmission.service.DischargeService dischargeService;
    private final com.hms.readmission.repository.UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<PatientEncounterDTO>> getAllPatients() {
        return ResponseEntity.ok(patientService.getAllEncounters());
    }

    @GetMapping("/search")
    public ResponseEntity<com.hms.readmission.dto.PatientSearchResultDTO> searchPatients(
            @RequestParam(value = "q", required = false, defaultValue = "") String query,
            @RequestParam(value = "limit", required = false, defaultValue = "15") int limit) {
        return ResponseEntity.ok(patientService.searchPatients(query, limit));
    }

    @PutMapping("/{encounterId}/profile")
    public ResponseEntity<PatientEncounterDTO> updatePatientProfile(
            @PathVariable Long encounterId,
            @RequestBody com.hms.readmission.dto.PatientProfileUpdateRequest request,
            @RequestHeader(value = "X-User-Role", required = false, defaultValue = "CLINICIAN") String userRole) {
        return ResponseEntity.ok(patientService.updatePatientProfile(encounterId, request, userRole));
    }

    @GetMapping("/{encounterId}")
    public ResponseEntity<PatientEncounterDTO> getPatientDetails(@PathVariable Long encounterId) {
        return ResponseEntity.ok(patientService.getEncounterDetails(encounterId));
    }

    @GetMapping("/{encounterId}/recommendations")
    public ResponseEntity<List<CareRecommendationDTO>> getRecommendations(@PathVariable Long encounterId) {
        return ResponseEntity.ok(patientService.getRecommendationsForEncounter(encounterId));
    }

    @GetMapping("/{encounterId}/discharge-summary")
    public ResponseEntity<com.hms.readmission.dto.DischargeSummaryDTO> getDischargeSummary(@PathVariable Long encounterId) {
        return ResponseEntity.ok(dischargeService.getDischargeSummary(encounterId));
    }

    @PostMapping("/import")
    public ResponseEntity<ImportSummaryDTO> importPatients(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "username", required = false) String username) {
        if (username != null && !username.trim().isEmpty()) {
            userRepository.findByUsername(username).ifPresent(user -> {
                if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
                    throw new SecurityException("Unauthorized: Only administrators are authorized to perform batch patient encounter data ingestion.");
                }
            });
        }
        return ResponseEntity.ok(csvIngestionService.importCsv(file, username));
    }
}
