package com.finease.userloan.dto;

import com.finease.userloan.entity.Role;
import java.time.LocalDateTime;

public record UserProfileResponse(Long id, String fullName, String email, String phone, String address,
                                  Role role, LocalDateTime createdAt) {
}
