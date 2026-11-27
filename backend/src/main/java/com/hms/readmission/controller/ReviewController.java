package com.hms.readmission.controller;

import com.hms.readmission.dto.ClinicianReviewRequest;
import com.hms.readmission.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitReview(@RequestBody ClinicianReviewRequest request) {
        List<Long> taskIds = reviewService.submitReview(request);
        return ResponseEntity.ok(Map.of(
                "status", "RECORDED",
                "encounterId", request.getEncounterId(),
                "decision", request.getDecision(),
                "generatedTaskIds", taskIds
        ));
    }
}
