package com.finease.userloan.controller;

import com.finease.userloan.dto.ApplicationRequest;
import com.finease.userloan.dto.ApplicationResponse;
import com.finease.userloan.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationService service;

    public ApplicationController(ApplicationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ApplicationResponse> apply(@Valid @RequestBody ApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.apply(request));
    }

    @GetMapping("/my")
    public List<ApplicationResponse> mine() {
        return service.myApplications();
    }

    @GetMapping("/{id}")
    public ApplicationResponse getMine(@PathVariable Long id) {
        return service.getMyApplication(id);
    }
}
