package com.hms.readmission.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientProfileUpdateRequest {
    private String contactPhone;
    private String emergencyContact;
    private String addressNotes;
    private String carePlanNotes;
    private String ageBracket;
    private String gender;
}
