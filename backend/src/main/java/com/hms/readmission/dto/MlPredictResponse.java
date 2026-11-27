package com.hms.readmission.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MlPredictResponse {
    @JsonProperty("encounter_id")
    private Long encounterId;

    @JsonProperty("readmission_probability")
    private Double readmissionProbability;

    @JsonProperty("risk_score_percentage")
    private Double riskScorePercentage;

    @JsonProperty("risk_band")
    private String riskBand;

    @JsonProperty("model_version")
    private String modelVersion;

    @JsonProperty("prediction_timestamp")
    private String predictionTimestamp;

    @JsonProperty("top_risk_factors")
    private List<RiskFactorItem> topRiskFactors;

    @JsonProperty("disclaimer")
    private String disclaimer;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RiskFactorItem {
        private String feature;
        @JsonProperty("feature_label")
        private String featureLabel;
        private String value;
        private Double contribution;
        private String direction;
        @JsonProperty("importance_rank")
        private Integer importanceRank;
    }
}
