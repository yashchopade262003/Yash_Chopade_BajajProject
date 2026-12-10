package com.finease.userloan.dto;

import java.math.BigDecimal;

public record EmiResponse(BigDecimal principal, BigDecimal annualRate, Integer tenureMonths,
                          BigDecimal emi, BigDecimal totalInterest, BigDecimal totalPayment) {
}
