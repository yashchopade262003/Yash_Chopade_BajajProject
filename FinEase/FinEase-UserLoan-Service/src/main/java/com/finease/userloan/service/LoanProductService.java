package com.finease.userloan.service;

import com.finease.userloan.dto.DtoMapper;
import com.finease.userloan.dto.LoanProductRequest;
import com.finease.userloan.dto.LoanProductResponse;
import com.finease.userloan.entity.LoanProduct;
import com.finease.userloan.exception.BadRequestException;
import com.finease.userloan.exception.ResourceNotFoundException;
import com.finease.userloan.repository.LoanProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class LoanProductService {
    private final LoanProductRepository repository;

    public LoanProductService(LoanProductRepository repository) {
        this.repository = repository;
    }

    public LoanProductResponse   addProduct(LoanProductRequest req) {
		return DtoMapper.toProduct(repository.save(apply(new LoanProduct(), req)));
	}
    public List<LoanProductResponse> listActive() {
        return repository.findByActiveTrueOrderByIdAsc().stream().map(DtoMapper::toProduct).toList();
    }

    public List<LoanProductResponse> listAll() {
        return repository.findAllByOrderByIdAsc().stream().map(DtoMapper::toProduct).toList();
    }

    public LoanProductResponse create(LoanProductRequest req) {
        return DtoMapper.toProduct(repository.save(apply(new LoanProduct(), req)));
    }

    public LoanProductResponse update(Long id, LoanProductRequest req) {
        LoanProduct p = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Loan product not found"));
        return DtoMapper.toProduct(repository.save(apply(p, req)));
    }

    /** Soft delete: product is hidden from customers but existing applications stay intact. */
    public void deactivate(Long id) {
        LoanProduct p = repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Loan product not found"));
        p.setActive(false);
        repository.save(p);
    }

    private LoanProduct apply(LoanProduct p, LoanProductRequest r) {
        if (r.minAmount().compareTo(r.maxAmount()) > 0) throw new BadRequestException("Minimum amount cannot exceed maximum amount");
        if (r.minTenure() > r.maxTenure()) throw new BadRequestException("Minimum tenure cannot exceed maximum tenure");
        p.setName(r.name().trim());
        p.setLoanType(r.loanType().trim().toUpperCase());
        p.setDescription(r.description());
        p.setMinAmount(r.minAmount());
        p.setMaxAmount(r.maxAmount());
        p.setMinTenure(r.minTenure());
        p.setMaxTenure(r.maxTenure());
        p.setInterestRate(r.interestRate());
        p.setActive(r.active() == null || r.active());
        return p;
    }
}
