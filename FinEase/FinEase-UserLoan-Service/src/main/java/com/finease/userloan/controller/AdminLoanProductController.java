package com.finease.userloan.controller;

import com.finease.userloan.dto.LoanProductRequest;
import com.finease.userloan.dto.LoanProductResponse;
import com.finease.userloan.service.LoanProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/loan-products")
public class AdminLoanProductController {
    private final LoanProductService service;

    public AdminLoanProductController(LoanProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<LoanProductResponse> listAll() {
        return service.listAll();
    }

    @PostMapping
    public ResponseEntity<LoanProductResponse> create(@Valid @RequestBody LoanProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PutMapping("/{id}")
    public LoanProductResponse update(@PathVariable Long id, @Valid @RequestBody LoanProductRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}
