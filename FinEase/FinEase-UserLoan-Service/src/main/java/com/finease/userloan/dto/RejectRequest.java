package com.finease.userloan.dto;

import jakarta.validation.constraints.*;

public record RejectRequest(@NotBlank(message = "Rejection reason is required") @Size(max = 500) String reason) {
}
