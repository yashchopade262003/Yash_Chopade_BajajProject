package com.finease.userloan.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "loan_products")
public class LoanProduct {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(nullable = false, length = 50)
    private String loanType;
    @Column(length = 500)
    private String description;
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal minAmount;
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal maxAmount;
    @Column(nullable = false)
    private Integer minTenure;
    @Column(nullable = false)
    private Integer maxTenure;
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal interestRate;
    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getMinAmount() { return minAmount; }
    public void setMinAmount(BigDecimal minAmount) { this.minAmount = minAmount; }
    public BigDecimal getMaxAmount() { return maxAmount; }
    public void setMaxAmount(BigDecimal maxAmount) { this.maxAmount = maxAmount; }
    public Integer getMinTenure() { return minTenure; }
    public void setMinTenure(Integer minTenure) { this.minTenure = minTenure; }
    public Integer getMaxTenure() { return maxTenure; }
    public void setMaxTenure(Integer maxTenure) { this.maxTenure = maxTenure; }
    public BigDecimal getInterestRate() { return interestRate; }
    public void setInterestRate(BigDecimal interestRate) { this.interestRate = interestRate; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
