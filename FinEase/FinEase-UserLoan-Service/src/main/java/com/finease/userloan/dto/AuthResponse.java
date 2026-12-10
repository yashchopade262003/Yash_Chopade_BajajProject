package com.finease.userloan.dto;

import com.finease.userloan.entity.Role;

public record AuthResponse(String token, Long id, String fullName, String email, Role role) {
}
