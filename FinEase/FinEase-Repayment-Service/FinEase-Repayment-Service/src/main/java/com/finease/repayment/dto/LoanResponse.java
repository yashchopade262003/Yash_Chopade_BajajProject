package com.finease.repayment.dto;

import com.finease.repayment.entity.LoanStatus;
import java.math.BigDecimal;
import java.time.LocalDate;

public record LoanResponse(Long id, Long applicationId, String loanType, BigDecimal principalAmount,
		BigDecimal interestRate, Integer tenureMonths, BigDecimal emiAmount, LocalDate startDate,
		BigDecimal outstandingBalance, LoanStatus status, long paidInstallments, long totalInstallments,
		LocalDate nextDueDate) {
}
