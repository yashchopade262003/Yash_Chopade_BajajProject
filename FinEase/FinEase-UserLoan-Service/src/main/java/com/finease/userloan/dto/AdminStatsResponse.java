package com.finease.userloan.dto;

/** Application-side statistics. Loan/payment totals come from the repayment service (/api/admin/loan-stats). */
public record AdminStatsResponse(long totalCustomers, long totalApplications, long pendingApplications,
                                 long approvedApplications, long rejectedApplications) {
}
