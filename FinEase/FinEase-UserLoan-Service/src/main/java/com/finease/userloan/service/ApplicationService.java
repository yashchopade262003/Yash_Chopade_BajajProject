package com.finease.userloan.service;

import com.finease.userloan.dto.*;
import com.finease.userloan.entity.*;
import com.finease.userloan.exception.BadRequestException;
import com.finease.userloan.exception.ResourceNotFoundException;
import com.finease.userloan.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class ApplicationService {
    private static final Set<String> EMPLOYMENT = Set.of("SALARIED", "SELF_EMPLOYED", "BUSINESS");

    private final LoanApplicationRepository applicationRepository;
    private final LoanProductRepository productRepository;
    private final UserRepository userRepository;
    private final RepaymentClient repaymentClient;
    private final EmiService emiService;
    private final CurrentUserService currentUser;

    public ApplicationService(LoanApplicationRepository applicationRepository, LoanProductRepository productRepository,
                              UserRepository userRepository, RepaymentClient repaymentClient,
                              EmiService emiService, CurrentUserService currentUser) {
        this.applicationRepository = applicationRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.repaymentClient = repaymentClient;
        this.emiService = emiService;
        this.currentUser = currentUser;
    }

    // ---------------- customer ----------------
    public ApplicationResponse apply(ApplicationRequest req) {
        LoanProduct p = productRepository.findById(req.loanProductId()).filter(LoanProduct::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Loan product is not available"));
        if (req.loanAmount().compareTo(p.getMinAmount()) < 0 || req.loanAmount().compareTo(p.getMaxAmount()) > 0) {
            throw new BadRequestException("Loan amount must be between " + p.getMinAmount().toPlainString()
                    + " and " + p.getMaxAmount().toPlainString());
        }
        if (req.tenureMonths() < p.getMinTenure() || req.tenureMonths() > p.getMaxTenure()) {
            throw new BadRequestException("Tenure must be between " + p.getMinTenure() + " and "
                    + p.getMaxTenure() + " months");
        }
        String employment = req.employmentType().trim().toUpperCase();
        if (!EMPLOYMENT.contains(employment)) {
            throw new BadRequestException("Employment type must be one of " + EMPLOYMENT);
        }
        LoanApplication a = new LoanApplication();
        a.setCustomer(currentUser.get());
        a.setLoanProduct(p);
        a.setLoanType(p.getLoanType());
        a.setLoanAmount(req.loanAmount());
        a.setInterestRate(p.getInterestRate());
        a.setTenureMonths(req.tenureMonths());
        a.setMonthlyIncome(req.monthlyIncome());
        a.setEmploymentType(employment);
        a.setApplicationDate(LocalDate.now());
        a.setStatus(ApplicationStatus.PENDING);
        return toResponse(applicationRepository.save(a));
    }

    public List<ApplicationResponse> myApplications() {
        return applicationRepository.findByCustomerIdOrderByIdDesc(currentUser.get().getId())
                .stream().map(this::toResponse).toList();
    }

    public ApplicationResponse getMyApplication(Long id) {
        LoanApplication a = find(id);
        if (!a.getCustomer().getId().equals(currentUser.get().getId())) {
            throw new ResourceNotFoundException("Application not found");
        }
        return toResponse(a);
    }

    // ---------------- admin ----------------
    public List<ApplicationResponse> adminList(ApplicationStatus status) {
        List<LoanApplication> list = status == null
                ? applicationRepository.findAllByOrderByIdDesc()
                : applicationRepository.findByStatusOrderByIdDesc(status);
        return list.stream().map(this::toResponse).toList();
    }

    public ApplicationResponse adminGet(Long id) {
        return toResponse(find(id));
    }

    /**
     * Approves the application and asks the repayment service to create the loan + EMI schedule.
     * If that remote call fails, a runtime exception rolls this transaction back, so the status stays PENDING.
     */
    public ApplicationResponse approve(Long id) {
        LoanApplication a = find(id);
        requirePending(a);
        a.setStatus(ApplicationStatus.APPROVED);
        a.setRejectionReason(null);
        a.setReviewedAt(LocalDateTime.now());
        applicationRepository.save(a);
        repaymentClient.createLoan(new CreateLoanRequest(a.getId(), a.getCustomer().getId(), a.getLoanType(),
                a.getLoanAmount(), a.getInterestRate(), a.getTenureMonths()));
        return toResponse(a);
    }

    public ApplicationResponse reject(Long id, String reason) {
        LoanApplication a = find(id);
        requirePending(a);
        a.setStatus(ApplicationStatus.REJECTED);
        a.setRejectionReason(reason.trim());
        a.setReviewedAt(LocalDateTime.now());
        return toResponse(applicationRepository.save(a));
    }

    public AdminStatsResponse stats() {
        return new AdminStatsResponse(
                userRepository.countByRole(Role.CUSTOMER),
                applicationRepository.count(),
                applicationRepository.countByStatus(ApplicationStatus.PENDING),
                applicationRepository.countByStatus(ApplicationStatus.APPROVED),
                applicationRepository.countByStatus(ApplicationStatus.REJECTED));
    }

    // ---------------- helpers ----------------
    private LoanApplication find(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
    }

    private void requirePending(LoanApplication a) {
        if (a.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException("Application is already " + a.getStatus());
        }
    }

    private ApplicationResponse toResponse(LoanApplication a) {
        BigDecimal emi = emiService.calculateEmi(a.getLoanAmount(), a.getInterestRate(), a.getTenureMonths());
        return DtoMapper.toApplication(a, emi);
    }
}
