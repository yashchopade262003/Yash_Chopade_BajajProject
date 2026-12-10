package com.finease.repayment.dto;

import com.finease.repayment.entity.Payment;
import com.finease.repayment.entity.RepaymentSchedule;

public final class DtoMapper {
    private DtoMapper() { }

    public static RepaymentResponse toRepayment(RepaymentSchedule r) {
        return new RepaymentResponse(r.getId(), r.getLoan().getId(), r.getInstallmentNumber(), r.getDueDate(),
                r.getEmiAmount(), r.getPrincipalComponent(), r.getInterestComponent(), r.getRemainingBalance(),
                r.getStatus());
    }

    public static PaymentResponse toPayment(Payment p) {
        return new PaymentResponse(p.getId(), p.getInstallment().getId(), p.getInstallment().getInstallmentNumber(),
                p.getLoan().getId(), p.getLoan().getLoanType(), p.getAmount(), p.getPaymentDate(),
                p.getPaymentMethod(), p.getReferenceNo());
    }
}
