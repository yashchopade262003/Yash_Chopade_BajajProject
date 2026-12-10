package com.finease.userloan.service;

import com.finease.userloan.dto.EligibilityRequest;
import com.finease.userloan.dto.EligibilityResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Eligibility rule (FOIR): total monthly EMIs must stay within a share of monthly income.
 * SALARIED 50%, SELF_EMPLOYED 45%, BUSINESS / others 40%.
 */
@Service
public class EligibilityService {
    private final EmiService emiService;

    public EligibilityService(EmiService emiService) {
        this.emiService = emiService;
    }

    public EligibilityResponse check(EligibilityRequest req) {
        BigDecimal foir = switch (req.employmentType().toUpperCase()) {
            case "SALARIED" -> new BigDecimal("0.50");
            case "SELF_EMPLOYED" -> new BigDecimal("0.45");
            default -> new BigDecimal("0.40");
        };
        BigDecimal existing = req.existingEmi() == null ? BigDecimal.ZERO : req.existingEmi();
        BigDecimal available = req.monthlyIncome().multiply(foir).subtract(existing)
                .max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal requestedEmi = emiService.calculateEmi(req.loanAmount(), req.annualRate(), req.tenureMonths());
        BigDecimal maxAmount = emiService.maxPrincipalForEmi(available, req.annualRate(), req.tenureMonths());
        boolean eligible = available.signum() > 0 && requestedEmi.compareTo(available) <= 0;
        String msg = eligible
                ? "Good news! You are eligible for this loan amount."
                : (available.signum() == 0
                    ? "Your existing obligations already use your full EMI capacity."
                    : "The EMI for this amount exceeds your affordable EMI. Try a smaller amount or a longer tenure.");
        return new EligibilityResponse(eligible, requestedEmi, available, maxAmount, msg);
    }
}
