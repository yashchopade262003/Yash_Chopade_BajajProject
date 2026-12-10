package com.finease.userloan.dto;

import com.finease.userloan.entity.ApplicationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ApplicationResponse(Long id, Long customerId, String customerName, String customerEmail,
                                  String loanType, BigDecimal loanAmount, BigDecimal interestRate, Integer tenureMonths,
                                  BigDecimal emiAmount, BigDecimal monthlyIncome, String employmentType,
                                  LocalDate applicationDate, ApplicationStatus status, String rejectionReason) {
}
