package com.finease.userloan.dto;

import java.math.BigDecimal;

/** Payload sent to the repayment service when an application is approved. */
public record CreateLoanRequest(Long applicationId, Long customerId, String loanType, BigDecimal principalAmount,
                                BigDecimal interestRate, Integer tenureMonths) {
}
