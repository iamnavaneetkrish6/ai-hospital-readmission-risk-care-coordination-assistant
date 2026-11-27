package com.hms.readmission.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import java.util.Map;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MlPredictRequest {
    @JsonProperty("encounter_id")
    private Long encounterId;

    @JsonProperty("features")
    private Map<String, Object> features;
}
