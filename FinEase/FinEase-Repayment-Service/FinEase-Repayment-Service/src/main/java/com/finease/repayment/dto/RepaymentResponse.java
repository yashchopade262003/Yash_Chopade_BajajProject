package com.finease.repayment.dto;

import com.finease.repayment.entity.PaymentStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record RepaymentResponse(Long id, Long loanId, Integer installmentNumber, LocalDate dueDate,
                                BigDecimal emiAmount, BigDecimal principalComponent, BigDecimal interestComponent,
                                BigDecimal remainingBalance, PaymentStatus status) {
}
