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

    @GetMapping
    public ResponseEntity<List<PatientEncounterDTO>> getAllPatients() {
        return ResponseEntity.ok(patientService.getAllEncounters());
    }

    @GetMapping("/{encounterId}")
    public ResponseEntity<PatientEncounterDTO> getPatientDetails(@PathVariable Long encounterId) {
        return ResponseEntity.ok(patientService.getEncounterDetails(encounterId));
    }

    @GetMapping("/{encounterId}/recommendations")
    public ResponseEntity<List<CareRecommendationDTO>> getRecommendations(@PathVariable Long encounterId) {
        return ResponseEntity.ok(patientService.getRecommendationsForEncounter(encounterId));
    }

    @PostMapping("/import")
    public ResponseEntity<ImportSummaryDTO> importPatients(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "username", required = false) String username) {
        return ResponseEntity.ok(csvIngestionService.importCsv(file, username));
    }
}
