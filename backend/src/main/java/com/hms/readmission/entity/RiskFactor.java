package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "risk_factors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RiskFactor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prediction_id", nullable = false)
    private Prediction prediction;

    @Column(name = "feature_name", nullable = false, length = 100)
    private String featureName;

    @Column(name = "feature_label", length = 150)
    private String featureLabel;

    @Column(name = "feature_value", length = 100)
    private String featureValue;

    @Column(name = "contribution_score", nullable = false)
    private Double contributionScore;

    @Column(length = 30)
    private String direction; // INCREASES_RISK, DECREASES_RISK

    @Column(name = "importance_rank")
    private Integer importanceRank;
}
