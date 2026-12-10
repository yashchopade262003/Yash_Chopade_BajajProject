package com.finease.userloan.controller;

import com.finease.userloan.dto.EligibilityRequest;
import com.finease.userloan.dto.EligibilityResponse;
import com.finease.userloan.service.EligibilityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/eligibility")
public class EligibilityController {
    private final EligibilityService eligibilityService;

    public EligibilityController(EligibilityService eligibilityService) {
        this.eligibilityService = eligibilityService;
    }

    @PostMapping("/check")
    public EligibilityResponse check(@Valid @RequestBody EligibilityRequest request) {
        return eligibilityService.check(request);
    }
}
