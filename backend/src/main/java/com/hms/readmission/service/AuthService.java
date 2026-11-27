package com.hms.readmission.service;

import com.hms.readmission.dto.LoginRequest;
import com.hms.readmission.dto.LoginResponse;
import com.hms.readmission.entity.User;
import com.hms.readmission.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    public LoginResponse login(LoginRequest request) {
        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("User not found: " + username);
        }

        User user = userOpt.get();
        // In prototype demo, authenticate matching username/password
        if (!user.getPassword().equals(request.getPassword())) {
            throw new IllegalArgumentException("Invalid password for user: " + username);
        }

        return LoginResponse.builder()
                .token("demo-session-" + UUID.randomUUID())
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole())
                .department(user.getDepartment())
                .build();
    }
}
