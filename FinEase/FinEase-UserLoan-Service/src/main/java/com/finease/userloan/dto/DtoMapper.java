package com.finease.userloan.dto;

import com.finease.userloan.entity.*;
import java.math.BigDecimal;

/** Static helpers that convert entities to response DTOs (call inside a transaction). */
public final class DtoMapper {
    private DtoMapper() { }

    public static UserProfileResponse toProfile(User u) {
        return new UserProfileResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getAddress(),
                u.getRole(), u.getCreatedAt());
    }

    public static LoanProductResponse toProduct(LoanProduct p) {
        return new LoanProductResponse(p.getId(), p.getName(), p.getLoanType(), p.getDescription(), p.getMinAmount(),
                p.getMaxAmount(), p.getMinTenure(), p.getMaxTenure(), p.getInterestRate(), p.isActive());
    }

    public static ApplicationResponse toApplication(LoanApplication a, BigDecimal emi) {
        User c = a.getCustomer();
        return new ApplicationResponse(a.getId(), c.getId(), c.getFullName(), c.getEmail(), a.getLoanType(),
                a.getLoanAmount(), a.getInterestRate(), a.getTenureMonths(), emi, a.getMonthlyIncome(),
                a.getEmploymentType(), a.getApplicationDate(), a.getStatus(), a.getRejectionReason());
    }


}
