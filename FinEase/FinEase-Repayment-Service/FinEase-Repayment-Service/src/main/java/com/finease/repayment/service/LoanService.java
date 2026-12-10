package com.finease.repayment.service;

import com.finease.repayment.dto.CreateLoanRequest;
import com.finease.repayment.dto.LoanResponse;
import com.finease.repayment.dto.LoanStatsResponse;
import com.finease.repayment.entity.*;
import com.finease.repayment.exception.ResourceNotFoundException;
import com.finease.repayment.repository.LoanRepository;
import com.finease.repayment.repository.PaymentRepository;
import com.finease.repayment.repository.RepaymentScheduleRepository;
import com.finease.repayment.security.AuthUser;
import com.finease.repayment.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class LoanService {
    private final LoanRepository loanRepository;
    private final RepaymentScheduleRepository scheduleRepository;
    private final PaymentRepository paymentRepository;
    private final EmiService emiService;
    private final CurrentUser currentUser;

    public LoanService(LoanRepository loanRepository, RepaymentScheduleRepository scheduleRepository,
                       PaymentRepository paymentRepository, EmiService emiService, CurrentUser currentUser) {
        this.loanRepository = loanRepository;
        this.scheduleRepository = scheduleRepository;
        this.paymentRepository = paymentRepository;
        this.emiService = emiService;
        this.currentUser = currentUser;
    }

    public LoanResponse createLoan(CreateLoanRequest req) {
        Loan existing = loanRepository.findByApplicationId(req.applicationId()).orElse(null);
        if (existing != null) return toResponse(existing);

        Loan loan = new Loan();
        loan.setApplicationId(req.applicationId());
        loan.setCustomerId(req.customerId());
        loan.setLoanType(req.loanType());
        loan.setPrincipalAmount(req.principalAmount());
        loan.setInterestRate(req.interestRate());
        loan.setTenureMonths(req.tenureMonths());
        loan.setEmiAmount(emiService.calculateEmi(req.principalAmount(), req.interestRate(), req.tenureMonths()));
        loan.setStartDate(LocalDate.now());
        loan.setOutstandingBalance(req.principalAmount());
        loan.setStatus(LoanStatus.ACTIVE);
        loan = loanRepository.save(loan);
        scheduleRepository.saveAll(buildSchedule(loan));
        return toResponse(loan);
    }

    /** Reducing-balance amortization: interest = balance * monthlyRate; principal = EMI - interest. */
    private List<RepaymentSchedule> buildSchedule(Loan loan) {
        List<RepaymentSchedule> rows = new ArrayList<>();
        BigDecimal r = emiService.monthlyRate(loan.getInterestRate());
        BigDecimal balance = loan.getPrincipalAmount();
        int n = loan.getTenureMonths();
        for (int i = 1; i <= n; i++) {
            BigDecimal interest = balance.multiply(r).setScale(2, RoundingMode.HALF_UP);
            BigDecimal principalPart = loan.getEmiAmount().subtract(interest);
            if (i == n || principalPart.compareTo(balance) > 0) {
                principalPart = balance;   // last instalment clears the exact remaining balance
            }
            balance = balance.subtract(principalPart);
            RepaymentSchedule row = new RepaymentSchedule();
            row.setLoan(loan);
            row.setInstallmentNumber(i);
            row.setDueDate(loan.getStartDate().plusMonths(i));
            row.setPrincipalComponent(principalPart);
            row.setInterestComponent(interest);
            row.setEmiAmount(principalPart.add(interest));
            row.setRemainingBalance(balance);
            row.setStatus(PaymentStatus.UPCOMING);
            rows.add(row);
        }
        return rows;
    }

    public List<LoanResponse> myLoans() {
        return loanRepository.findByCustomerIdOrderByIdDesc(currentUser.get().id())
                .stream().map(this::toResponse).toList();
    }

    public LoanResponse getLoan(Long id) {
        return toResponse(findOwned(id));
    }

    /** Loads a loan if it belongs to the caller (admins may view any loan). */
    public Loan findOwned(Long id) {
        AuthUser user = currentUser.get();
        Loan loan = loanRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Loan not found"));
        if (!user.isAdmin() && !loan.getCustomerId().equals(user.id())) {
            throw new ResourceNotFoundException("Loan not found");
        }
        return loan;
    }

    public LoanStatsResponse stats() {
        return new LoanStatsResponse(loanRepository.countByStatus(LoanStatus.ACTIVE),
                loanRepository.sumDisbursed(), paymentRepository.sumCollected());
    }

    public LoanResponse toResponse(Loan l) {
        long paid = scheduleRepository.countByLoanIdAndStatus(l.getId(), PaymentStatus.PAID);
        LocalDate next = scheduleRepository
                .findFirstByLoanIdAndStatusNotOrderByInstallmentNumberAsc(l.getId(), PaymentStatus.PAID)
                .map(RepaymentSchedule::getDueDate).orElse(null);
        return new LoanResponse(l.getId(), l.getApplicationId(), l.getLoanType(), l.getPrincipalAmount(),
                l.getInterestRate(), l.getTenureMonths(), l.getEmiAmount(), l.getStartDate(),
                l.getOutstandingBalance(), l.getStatus(), paid, l.getTenureMonths(), next);
    }
}
