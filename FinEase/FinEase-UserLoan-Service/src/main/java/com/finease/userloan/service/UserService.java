package com.finease.userloan.service;

import com.finease.userloan.dto.DtoMapper;
import com.finease.userloan.dto.UpdateProfileRequest;
import com.finease.userloan.dto.UserProfileResponse;
import com.finease.userloan.entity.User;
import com.finease.userloan.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UserService {
    private final UserRepository userRepository;
    private final CurrentUserService currentUser;

    public UserService(UserRepository userRepository, CurrentUserService currentUser) {
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    public UserProfileResponse getProfile() {
        return DtoMapper.toProfile(currentUser.get());
    }

    public UserProfileResponse updateProfile(UpdateProfileRequest req) {
        User user = currentUser.get();
        user.setFullName(req.fullName().trim());
        user.setPhone(req.phone());
        user.setAddress(req.address());
        return DtoMapper.toProfile(userRepository.save(user));
    }
}
