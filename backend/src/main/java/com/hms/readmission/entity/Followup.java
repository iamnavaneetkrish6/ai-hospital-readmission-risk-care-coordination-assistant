package com.hms.readmission.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "followups")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Followup {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "care_task_id", nullable = false)
    private CareTask task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by_user_id", nullable = false)
    private User recordedBy;

    @Column(name = "contact_channel", length = 30)
    private String contactChannel; // PHONE, IN_PERSON, SMS

    @Column(nullable = false, length = 30)
    private String outcome; // REACHED, UNABLE_TO_REACH, LEFT_VOICEMAIL, REFUSED

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "attempted_at")
    @Builder.Default
    private LocalDateTime attemptedAt = LocalDateTime.now();
}
