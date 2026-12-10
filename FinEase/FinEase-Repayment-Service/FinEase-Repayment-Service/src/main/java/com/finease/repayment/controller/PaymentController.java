package com.finease.repayment.controller;

import com.finease.repayment.dto.PaymentResponse;
import com.finease.repayment.service.PaymentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @GetMapping("/my")
    public List<PaymentResponse> mine() {
        return service.myPayments();
    }
}
