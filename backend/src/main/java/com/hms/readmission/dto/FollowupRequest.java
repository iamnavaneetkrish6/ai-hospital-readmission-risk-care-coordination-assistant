package com.hms.readmission.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FollowupRequest {
    private Long careTaskId;
    private Long userId;
    private String contactChannel; // PHONE, IN_PERSON, SMS
    private String outcome; // REACHED, UNABLE_TO_REACH, LEFT_VOICEMAIL, REFUSED
    private String notes;
    private String newStatus; // IN_PROGRESS, COMPLETED, UNABLE_TO_REACH
}
