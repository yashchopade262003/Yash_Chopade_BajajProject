package com.finease.userloan.controller;

import com.finease.userloan.dto.AdminStatsResponse;
import com.finease.userloan.dto.ApplicationResponse;
import com.finease.userloan.dto.RejectRequest;
import com.finease.userloan.entity.ApplicationStatus;
import com.finease.userloan.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminApplicationController {
    private final ApplicationService service;

    public AdminApplicationController(ApplicationService service) {
        this.service = service;
    }

    @GetMapping("/applications")
    public List<ApplicationResponse> list(@RequestParam(required = false) ApplicationStatus status) {
        return service.adminList(status);
    }

    @GetMapping("/applications/{id}")
    public ApplicationResponse get(@PathVariable Long id) {
        return service.adminGet(id);
    }

    @PutMapping("/applications/{id}/approve")
    public ApplicationResponse approve(@PathVariable Long id) {
        return service.approve(id);
    }

    @PutMapping("/applications/{id}/reject")
    public ApplicationResponse reject(@PathVariable Long id, @Valid @RequestBody RejectRequest request) {
        return service.reject(id, request.reason());
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return service.stats();
    }
}
