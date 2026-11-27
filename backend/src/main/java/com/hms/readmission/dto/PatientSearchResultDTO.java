package com.hms.readmission.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientSearchResultDTO {
    private String query;
    private long totalHits;
    private long executionTimeMs;
    private String searchEngine;
    private List<PatientEncounterDTO> hits;
}
