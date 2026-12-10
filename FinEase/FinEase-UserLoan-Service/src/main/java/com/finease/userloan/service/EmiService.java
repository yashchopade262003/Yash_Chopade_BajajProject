package com.finease.userloan.service;

import com.finease.userloan.dto.EmiRequest;
import com.finease.userloan.dto.EmiResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;

/** EMI = P * r * (1+r)^n / ((1+r)^n - 1), where r = annualRate / 12 / 100. */
@Service
public class EmiService {
    private static final MathContext MC = new MathContext(20, RoundingMode.HALF_UP);

    /** Monthly rate as a fraction (e.g. 10.5% p.a. -> 0.00875). */
    public BigDecimal monthlyRate(BigDecimal annualRate) {
        return annualRate.divide(BigDecimal.valueOf(1200), MC);
    }

    public BigDecimal calculateEmi(BigDecimal principal, BigDecimal annualRate, int months) {
        if (annualRate.compareTo(BigDecimal.ZERO) == 0) {
            return principal.divide(BigDecimal.valueOf(months), 2, RoundingMode.HALF_UP);
        }
        BigDecimal r = monthlyRate(annualRate);
        BigDecimal pow = BigDecimal.ONE.add(r).pow(months, MC);
        return principal.multiply(r).multiply(pow)
                .divide(pow.subtract(BigDecimal.ONE), MC)
                .setScale(2, RoundingMode.HALF_UP);
    }

    /** Largest principal whose EMI does not exceed the given EMI. */
    public BigDecimal maxPrincipalForEmi(BigDecimal emi, BigDecimal annualRate, int months) {
        if (emi.signum() <= 0) return BigDecimal.ZERO.setScale(2);
        if (annualRate.compareTo(BigDecimal.ZERO) == 0) {
            return emi.multiply(BigDecimal.valueOf(months)).setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal r = monthlyRate(annualRate);
        BigDecimal pow = BigDecimal.ONE.add(r).pow(months, MC);
        return emi.multiply(pow.subtract(BigDecimal.ONE)).divide(r.multiply(pow), MC).setScale(2, RoundingMode.HALF_UP);
    }

    public EmiResponse calculate(EmiRequest req) {
        BigDecimal emi = calculateEmi(req.principal(), req.annualRate(), req.tenureMonths());
        BigDecimal total = emi.multiply(BigDecimal.valueOf(req.tenureMonths()));
        return new EmiResponse(req.principal(), req.annualRate(), req.tenureMonths(), emi,
                total.subtract(req.principal()).max(BigDecimal.ZERO), total);
    }
}
