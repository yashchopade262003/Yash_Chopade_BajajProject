package com.finease.repayment.controller;

import com.finease.repayment.dto.LoanStatsResponse;
import com.finease.repayment.service.LoanService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminLoanStatsController {
    private final LoanService loanService;

    public AdminLoanStatsController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping("/loan-stats")
    public LoanStatsResponse stats() {
        return loanService.stats();
    }
}
