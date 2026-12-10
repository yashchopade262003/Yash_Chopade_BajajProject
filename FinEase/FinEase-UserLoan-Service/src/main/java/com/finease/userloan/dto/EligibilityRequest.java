package com.finease.userloan.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record EligibilityRequest(
        @NotNull(message = "Monthly income is required") @DecimalMin(value = "1", message = "Income must be positive") BigDecimal monthlyIncome,
        @DecimalMin(value = "0", message = "Existing EMI cannot be negative") BigDecimal existingEmi,
        @NotNull(message = "Loan amount is required") @DecimalMin(value = "1000") BigDecimal loanAmount,
        @NotNull(message = "Interest rate is required") @DecimalMin("0") @DecimalMax("50") BigDecimal annualRate,
        @NotNull(message = "Tenure is required") @Min(1) @Max(480) Integer tenureMonths,
        @NotBlank(message = "Employment type is required") String employmentType) {
}
