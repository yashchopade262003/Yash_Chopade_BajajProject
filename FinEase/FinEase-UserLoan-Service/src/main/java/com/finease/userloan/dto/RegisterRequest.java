package com.finease.userloan.dto;

import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
        @NotBlank(message = "Password is required") @Size(min = 6, max = 60, message = "Password must be 6-60 characters") String password,
        @Pattern(regexp = "^$|^[0-9+\\- ]{7,15}$", message = "Invalid phone number") String phone,
        @Size(max = 255) String address) {
}
