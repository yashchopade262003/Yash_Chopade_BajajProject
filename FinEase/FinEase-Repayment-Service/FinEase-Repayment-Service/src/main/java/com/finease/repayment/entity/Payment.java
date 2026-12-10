package com.finease.repayment.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "installment_id", unique = true)
    private RepaymentSchedule installment;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "loan_id")
    private Loan loan;
    @Column(nullable = false)
    private Long customerId;
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;
    @Column(nullable = false)
    private LocalDateTime paymentDate;
    @Column(nullable = false, length = 30)
    private String paymentMethod;
    @Column(nullable = false, length = 40)
    private String referenceNo;

    public Long getId() { return id; }
    public RepaymentSchedule getInstallment() { return installment; }
    public void setInstallment(RepaymentSchedule installment) { this.installment = installment; }
    public Loan getLoan() { return loan; }
    public void setLoan(Loan loan) { this.loan = loan; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getReferenceNo() { return referenceNo; }
    public void setReferenceNo(String referenceNo) { this.referenceNo = referenceNo; }
}
