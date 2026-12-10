package com.finease.userloan.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record EmiRequest(
        @NotNull(message = "Principal is required") @DecimalMin(value = "1000", message = "Principal must be at least 1000") BigDecimal principal,
        @NotNull(message = "Interest rate is required") @DecimalMin(value = "0", message = "Rate cannot be negative") @DecimalMax("50") BigDecimal annualRate,
        @NotNull(message = "Tenure is required") @Min(value = 1, message = "Tenure must be at least 1 month") @Max(480) Integer tenureMonths) {
}
