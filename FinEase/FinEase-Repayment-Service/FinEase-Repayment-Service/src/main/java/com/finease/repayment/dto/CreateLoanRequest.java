package com.finease.repayment.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record CreateLoanRequest(
        @NotNull Long applicationId,
        @NotNull Long customerId,
        @NotBlank String loanType,
        @NotNull @DecimalMin("1") BigDecimal principalAmount,
        @NotNull @DecimalMin("0") BigDecimal interestRate,
        @NotNull @Min(1) @Max(480) Integer tenureMonths) {
}
