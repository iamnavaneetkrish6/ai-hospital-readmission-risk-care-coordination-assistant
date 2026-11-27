package com.hms.readmission.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {
    private String token;
    private Long id;
    private String username;
    private String fullName;
    private String role;
    private String department;
}
