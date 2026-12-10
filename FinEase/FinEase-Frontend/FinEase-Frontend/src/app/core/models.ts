export type Role = 'ADMIN' | 'CUSTOMER';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentStatus = 'UPCOMING' | 'PAID' | 'OVERDUE';

export interface AuthResponse { token: string; id: number; fullName: string; email: string; role: Role; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { fullName: string; email: string; password: string; phone: string; address: string; }

export interface UserProfile { id: number; fullName: string; email: string; phone: string | null; address: string | null; role: Role; createdAt: string; }
export interface UpdateProfileRequest { fullName: string; phone: string; address: string; }

export interface LoanProduct {
  id: number; name: string; loanType: string; description: string;
  minAmount: number; maxAmount: number; minTenure: number; maxTenure: number;
  interestRate: number; active: boolean;
}
export type LoanProductRequest = Omit<LoanProduct, 'id'>;

export interface EmiRequest { principal: number; annualRate: number; tenureMonths: number; }
export interface EmiResponse { principal: number; annualRate: number; tenureMonths: number; emi: number; totalInterest: number; totalPayment: number; }

export interface EligibilityRequest {
  monthlyIncome: number; existingEmi: number; loanAmount: number;
  annualRate: number; tenureMonths: number; employmentType: string;
}
export interface EligibilityResponse { eligible: boolean; requestedEmi: number; maxAffordableEmi: number; maxEligibleAmount: number; message: string; }

export interface ApplicationRequest { loanProductId: number; loanAmount: number; tenureMonths: number; monthlyIncome: number; employmentType: string; }
export interface LoanApplication {
  id: number; customerId: number; customerName: string; customerEmail: string;
  loanType: string; loanAmount: number; interestRate: number; tenureMonths: number; emiAmount: number;
  monthlyIncome: number; employmentType: string; applicationDate: string;
  status: ApplicationStatus; rejectionReason: string | null;
}

export interface Loan {
  id: number; applicationId: number; loanType: string; principalAmount: number; interestRate: number;
  tenureMonths: number; emiAmount: number; startDate: string; outstandingBalance: number;
  status: 'ACTIVE' | 'CLOSED'; paidInstallments: number; totalInstallments: number; nextDueDate: string | null;
}
export interface Repayment {
  id: number; loanId: number; installmentNumber: number; dueDate: string; emiAmount: number;
  principalComponent: number; interestComponent: number; remainingBalance: number; status: PaymentStatus;
}
export interface Payment {
  id: number; installmentId: number; installmentNumber: number; loanId: number; loanType: string;
  amount: number; paymentDate: string; paymentMethod: string; referenceNo: string;
}
export interface AdminStats {
  totalCustomers: number; totalApplications: number; pendingApplications: number; approvedApplications: number;
  rejectedApplications: number; activeLoans: number; totalDisbursed: number; totalCollected: number;
}
