package com.finease.repayment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(Long id, Long installmentId, Integer installmentNumber, Long loanId, String loanType,
                              BigDecimal amount, LocalDateTime paymentDate, String paymentMethod, String referenceNo) {
}
