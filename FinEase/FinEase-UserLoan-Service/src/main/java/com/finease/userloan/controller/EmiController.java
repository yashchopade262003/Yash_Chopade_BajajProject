package com.finease.userloan.controller;

import com.finease.userloan.dto.EmiRequest;
import com.finease.userloan.dto.EmiResponse;
import com.finease.userloan.service.EmiService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/emi")
public class EmiController {
    private final EmiService emiService;

    public EmiController(EmiService emiService) {
        this.emiService = emiService;
    }

    @PostMapping("/calculate")
    public EmiResponse calculate(@Valid @RequestBody EmiRequest request) {
        return emiService.calculate(request);
    }
}
