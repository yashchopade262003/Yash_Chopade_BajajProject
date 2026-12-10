package com.finease.repayment.repository;

import com.finease.repayment.entity.Loan;
import com.finease.repayment.entity.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {
    List<Loan> findByCustomerIdOrderByIdDesc(Long customerId);
    Optional<Loan> findByApplicationId(Long applicationId);
    long countByStatus(LoanStatus status);

    @Query("select coalesce(sum(l.principalAmount), 0) from Loan l")
    BigDecimal sumDisbursed();
}
