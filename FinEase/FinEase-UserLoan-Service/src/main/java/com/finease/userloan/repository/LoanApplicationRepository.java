package com.finease.userloan.repository;

import com.finease.userloan.entity.ApplicationStatus;
import com.finease.userloan.entity.LoanApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {
    List<LoanApplication> findByCustomerIdOrderByIdDesc(Long customerId);
    List<LoanApplication> findByStatusOrderByIdDesc(ApplicationStatus status);
    List<LoanApplication> findAllByOrderByIdDesc();
    long countByStatus(ApplicationStatus status);
}
