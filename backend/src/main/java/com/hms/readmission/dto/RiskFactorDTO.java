package com.hms.readmission.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RiskFactorDTO {
    private String feature;
    private String featureLabel;
    private String value;
    private Double contribution;
    private String direction;
    private Integer importanceRank;
}
