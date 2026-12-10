package com.finease.userloan.repository;

import com.finease.userloan.entity.LoanProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoanProductRepository extends JpaRepository<LoanProduct, Long> {
    List<LoanProduct> findByActiveTrueOrderByIdAsc();
    List<LoanProduct> findAllByOrderByIdAsc();
}
