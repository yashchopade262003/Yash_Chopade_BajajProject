package com.finease.repayment.controller;

import com.finease.repayment.dto.CreateLoanRequest;
import com.finease.repayment.dto.LoanResponse;
import com.finease.repayment.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/internal")
public class InternalLoanController {
    private final LoanService loanService;
    private final String apiKey;

    public InternalLoanController(LoanService loanService, @Value("${internal.api-key}") String apiKey) {
        this.loanService = loanService;
        this.apiKey = apiKey;
    }

    @PostMapping("/loans")
    public ResponseEntity<LoanResponse> createLoan(@RequestHeader(value = "X-Internal-Key", required = false) String key,
                                                   @Valid @RequestBody CreateLoanRequest request) {
        if (key == null || !key.equals(apiKey)) {
            throw new AccessDeniedException("Invalid internal key");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(loanService.createLoan(request));
    }
}
