package com.finease.repayment.dto;

import java.math.BigDecimal;

public record LoanStatsResponse(long activeLoans, BigDecimal totalDisbursed, BigDecimal totalCollected) {
}
