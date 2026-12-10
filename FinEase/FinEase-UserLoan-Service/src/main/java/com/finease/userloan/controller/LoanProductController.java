package com.finease.userloan.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.finease.userloan.dto.LoanProductRequest;
import com.finease.userloan.dto.LoanProductResponse;
import com.finease.userloan.service.LoanProductService;

@RestController
@RequestMapping("/api/loan-products")
public class LoanProductController {
    private final LoanProductService service;

    public LoanProductController(LoanProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<LoanProductResponse> list() {
        return service.listActive();
    }
    @PostMapping("/add")
    public LoanProductResponse addProduct(@RequestBody LoanProductRequest req) {
    			return service.addProduct(req);
    			
    }
    
    
}
