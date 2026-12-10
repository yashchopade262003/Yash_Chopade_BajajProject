package com.finease.repayment.controller;

import com.finease.repayment.dto.PayRequest;
import com.finease.repayment.dto.PaymentResponse;
import com.finease.repayment.dto.RepaymentResponse;
import com.finease.repayment.service.RepaymentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repayments")
public class RepaymentController {
    private final RepaymentService service;

    public RepaymentController(RepaymentService service) {
        this.service = service;
    }

    @GetMapping("/loan/{loanId}")
    public List<RepaymentResponse> schedule(@PathVariable Long loanId) {
        return service.getSchedule(loanId);
    }

    @PostMapping("/{installmentId}/pay")
    public PaymentResponse pay(@PathVariable Long installmentId, @RequestBody(required = false) PayRequest request) {
        return service.pay(installmentId, request);
    }
}
