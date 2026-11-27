package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "clinician_reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClinicianReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "encounter_id", nullable = false)
    private Encounter encounter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_user_id", nullable = false)
    private User reviewer;

    @Column(nullable = false, length = 30)
    private String decision; // APPROVED, REJECTED, EDITED

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "reviewed_at")
    @Builder.Default
    private LocalDateTime reviewedAt = LocalDateTime.now();
}
