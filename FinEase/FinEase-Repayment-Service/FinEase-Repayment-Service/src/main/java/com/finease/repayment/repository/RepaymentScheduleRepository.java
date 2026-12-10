package com.finease.repayment.repository;

import com.finease.repayment.entity.PaymentStatus;
import com.finease.repayment.entity.RepaymentSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RepaymentScheduleRepository extends JpaRepository<RepaymentSchedule, Long> {
    List<RepaymentSchedule> findByLoanIdOrderByInstallmentNumberAsc(Long loanId);
    boolean existsByLoanIdAndInstallmentNumberLessThanAndStatusNot(Long loanId, Integer number, PaymentStatus status);
    long countByLoanIdAndStatus(Long loanId, PaymentStatus status);
    long countByLoanIdAndStatusNot(Long loanId, PaymentStatus status);
    Optional<RepaymentSchedule> findFirstByLoanIdAndStatusNotOrderByInstallmentNumberAsc(Long loanId, PaymentStatus status);
}
