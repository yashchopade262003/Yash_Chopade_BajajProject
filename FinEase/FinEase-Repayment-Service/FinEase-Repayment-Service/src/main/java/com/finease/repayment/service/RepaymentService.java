package com.finease.repayment.service;

import com.finease.repayment.dto.DtoMapper;
import com.finease.repayment.dto.PayRequest;
import com.finease.repayment.dto.PaymentResponse;
import com.finease.repayment.dto.RepaymentResponse;
import com.finease.repayment.entity.*;
import com.finease.repayment.exception.BadRequestException;
import com.finease.repayment.exception.ResourceNotFoundException;
import com.finease.repayment.repository.PaymentRepository;
import com.finease.repayment.repository.RepaymentScheduleRepository;
import com.finease.repayment.security.AuthUser;
import com.finease.repayment.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional
public class RepaymentService {
    private static final Set<String> METHODS = Set.of("UPI", "NET_BANKING", "CARD");

    private final RepaymentScheduleRepository scheduleRepository;
    private final PaymentRepository paymentRepository;
    private final LoanService loanService;
    private final CurrentUser currentUser;

    public RepaymentService(RepaymentScheduleRepository scheduleRepository, PaymentRepository paymentRepository,
                            LoanService loanService, CurrentUser currentUser) {
        this.scheduleRepository = scheduleRepository;
        this.paymentRepository = paymentRepository;
        this.loanService = loanService;
        this.currentUser = currentUser;
    }

    /** Full schedule; unpaid instalments past their due date are flagged OVERDUE. */
    public List<RepaymentResponse> getSchedule(Long loanId) {
        Loan loan = loanService.findOwned(loanId);
        List<RepaymentSchedule> rows = scheduleRepository.findByLoanIdOrderByInstallmentNumberAsc(loan.getId());
        LocalDate today = LocalDate.now();
        for (RepaymentSchedule r : rows) {
            if (r.getStatus() == PaymentStatus.UPCOMING && r.getDueDate().isBefore(today)) {
                r.setStatus(PaymentStatus.OVERDUE);
            }
        }
        scheduleRepository.saveAll(rows);
        return rows.stream().map(DtoMapper::toRepayment).toList();
    }

    public PaymentResponse pay(Long installmentId, PayRequest req) {
        AuthUser user = currentUser.get();
        RepaymentSchedule inst = scheduleRepository.findById(installmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Installment not found"));
        Loan loan = inst.getLoan();
        if (!loan.getCustomerId().equals(user.id())) {
            throw new ResourceNotFoundException("Installment not found");
        }
        if (inst.getStatus() == PaymentStatus.PAID) {
            throw new BadRequestException("This installment is already paid");
        }
        if (scheduleRepository.existsByLoanIdAndInstallmentNumberLessThanAndStatusNot(
                loan.getId(), inst.getInstallmentNumber(), PaymentStatus.PAID)) {
            throw new BadRequestException("Please pay earlier installments first");
        }
        String method = (req == null || req.paymentMethod() == null || req.paymentMethod().isBlank())
                ? "UPI" : req.paymentMethod().trim().toUpperCase();
        if (!METHODS.contains(method)) {
            throw new BadRequestException("Payment method must be one of " + METHODS);
        }

        inst.setStatus(PaymentStatus.PAID);
        scheduleRepository.save(inst);

        Payment p = new Payment();
        p.setInstallment(inst);
        p.setLoan(loan);
        p.setCustomerId(user.id());
        p.setAmount(inst.getEmiAmount());
        p.setPaymentDate(LocalDateTime.now());
        p.setPaymentMethod(method);
        p.setReferenceNo("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase());
        p = paymentRepository.save(p);

        loan.setOutstandingBalance(inst.getRemainingBalance());
        if (scheduleRepository.countByLoanIdAndStatusNot(loan.getId(), PaymentStatus.PAID) == 0) {
            loan.setStatus(LoanStatus.CLOSED);
        }
        return DtoMapper.toPayment(p);
    }
}
