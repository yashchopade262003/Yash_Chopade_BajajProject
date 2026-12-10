package com.finease.repayment.controller;

import com.finease.repayment.dto.LoanResponse;
import com.finease.repayment.service.LoanService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {
    private final LoanService loanService;

    public LoanController(LoanService loanService) {
        this.loanService = loanService;
    }

    @GetMapping("/my")
    public List<LoanResponse> mine() {
        return loanService.myLoans();
    }

    @GetMapping("/{id}")
    public LoanResponse get(@PathVariable Long id) {
        return loanService.getLoan(id);
    }
}
