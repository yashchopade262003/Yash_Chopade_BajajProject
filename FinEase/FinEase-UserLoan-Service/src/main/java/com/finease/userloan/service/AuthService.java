package com.finease.userloan.service;

import com.finease.userloan.dto.AuthResponse;
import com.finease.userloan.dto.LoginRequest;
import com.finease.userloan.dto.RegisterRequest;
import com.finease.userloan.entity.Role;
import com.finease.userloan.entity.User;
import com.finease.userloan.exception.BadRequestException;
import com.finease.userloan.repository.UserRepository;
import com.finease.userloan.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with this email already exists");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setPhone(req.phone());
        user.setAddress(req.address());
        user.setRole(Role.CUSTOMER);
        user = userRepository.save(user);
        return toAuth(user);
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
        User user = userRepository.findByEmail(email).orElseThrow();
        return toAuth(user);
    }

    private AuthResponse toAuth(User u) {
        return new AuthResponse(jwtUtil.generateToken(u.getEmail(), u.getRole().name(), u.getId(), u.getFullName()),
                u.getId(), u.getFullName(), u.getEmail(), u.getRole());
    }
}
