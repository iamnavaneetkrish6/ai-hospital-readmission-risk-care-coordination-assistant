package com.hms.readmission.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportSummaryDTO {
    private int totalRows;
    private int acceptedRows;
    private int rejectedRows;
    private List<RowError> errors;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RowError {
        private int rowNumber;
        private String reason;
    }
}
