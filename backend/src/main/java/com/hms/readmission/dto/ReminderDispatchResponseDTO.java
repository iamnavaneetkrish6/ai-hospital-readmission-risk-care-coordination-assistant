package com.hms.readmission.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReminderDispatchResponseDTO {
    private int totalRemindersDispatched;
    private LocalDateTime timestamp;
    private List<DispatchedReminderItem> reminders;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DispatchedReminderItem {
        private Long taskId;
        private String patientNbr;
        private String contactPhone;
        private String channel; // SMS, WHATSAPP
        private String messageText;
        private String taskTitle;
        private String dueDate;
        private String status; // SENT_SUCCESS
    }
}
