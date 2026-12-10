package com.finease.userloan.dto;

import java.math.BigDecimal;

public record EligibilityResponse(boolean eligible, BigDecimal requestedEmi, BigDecimal maxAffordableEmi,
                                  BigDecimal maxEligibleAmount, String message) {
}
