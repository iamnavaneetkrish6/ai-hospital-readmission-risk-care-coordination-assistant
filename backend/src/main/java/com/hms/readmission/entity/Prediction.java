package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "predictions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Prediction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "encounter_id", nullable = false, unique = true)
    private Encounter encounter;

    @Column(nullable = false)
    private Double probability;

    @Column(name = "risk_score_percentage", nullable = false)
    private Double riskScorePercentage;

    @Column(name = "risk_band", nullable = false, length = 20)
    private String riskBand; // LOW, MEDIUM, HIGH

    @Column(name = "model_version", length = 50)
    private String modelVersion;

    @Column(name = "prediction_timestamp")
    @Builder.Default
    private LocalDateTime predictionTimestamp = LocalDateTime.now();

    @OneToMany(mappedBy = "prediction", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<RiskFactor> riskFactors = new ArrayList<>();
}
