package com.finease.userloan.dto;

import jakarta.validation.constraints.*;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
        @Pattern(regexp = "^$|^[0-9+\\- ]{7,15}$", message = "Invalid phone number") String phone,
        @Size(max = 255) String address) {
}
