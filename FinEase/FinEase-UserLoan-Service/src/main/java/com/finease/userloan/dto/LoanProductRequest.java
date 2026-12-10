package com.finease.userloan.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record LoanProductRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Loan type is required") String loanType,
        @Size(max = 500) String description,
        @NotNull @DecimalMin(value = "1000", message = "Minimum amount must be at least 1000") BigDecimal minAmount,
        @NotNull BigDecimal maxAmount,
        @NotNull @Min(1) Integer minTenure,
        @NotNull @Min(1) Integer maxTenure,
        @NotNull @DecimalMin(value = "0.1", message = "Interest rate must be positive") @DecimalMax("50") BigDecimal interestRate,
        Boolean active) {
}
