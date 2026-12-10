package com.finease.userloan.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ApplicationRequest(
        @NotNull(message = "Loan product is required") Long loanProductId,
        @NotNull(message = "Loan amount is required") @DecimalMin(value = "1000", message = "Loan amount must be at least 1000") BigDecimal loanAmount,
        @NotNull(message = "Tenure is required") @Min(value = 1, message = "Tenure must be at least 1 month") Integer tenureMonths,
        @NotNull(message = "Monthly income is required") @DecimalMin(value = "1", message = "Income must be positive") BigDecimal monthlyIncome,
        @NotBlank(message = "Employment type is required") String employmentType) {
}
