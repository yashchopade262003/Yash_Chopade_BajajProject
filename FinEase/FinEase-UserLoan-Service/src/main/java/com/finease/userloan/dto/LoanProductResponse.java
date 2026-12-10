package com.finease.userloan.dto;

import java.math.BigDecimal;

public record LoanProductResponse(Long id, String name, String loanType, String description,
                                  BigDecimal minAmount, BigDecimal maxAmount, Integer minTenure, Integer maxTenure,
                                  BigDecimal interestRate, boolean active) {
}
