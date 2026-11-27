package com.hms.readmission.controller;

import com.hms.readmission.dto.CareTaskDTO;
import com.hms.readmission.dto.FollowupRequest;
import com.hms.readmission.service.CareTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/followups")
@RequiredArgsConstructor
public class FollowupController {

    private final CareTaskService careTaskService;

    @PostMapping
    public ResponseEntity<CareTaskDTO> logFollowup(@RequestBody FollowupRequest request) {
        return ResponseEntity.ok(careTaskService.logFollowup(request));
    }
}
