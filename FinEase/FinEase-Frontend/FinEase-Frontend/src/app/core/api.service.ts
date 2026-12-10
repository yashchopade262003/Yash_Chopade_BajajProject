import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { REPAYMENT_API, USER_LOAN_API } from './config';
import {
  AdminStats, ApplicationRequest, ApplicationStatus, EligibilityRequest, EligibilityResponse, EmiRequest,
  EmiResponse, Loan, LoanApplication, LoanProduct, LoanProductRequest, Payment, Repayment,
  UpdateProfileRequest, UserProfile
} from './models';

/**
 * One method per backend endpoint – URLs mirror the Spring Boot controllers exactly.
 *  u() -> User-Loan service (8081)    r() -> Repayment service (8082)
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private u = (p: string) => `${USER_LOAN_API}${p}`;
  private r = (p: string) => `${REPAYMENT_API}${p}`;

  // ---- Profile ----
  getProfile(): Observable<UserProfile> { return this.http.get<UserProfile>(this.u('/users/me')); }
  updateProfile(b: UpdateProfileRequest): Observable<UserProfile> { return this.http.put<UserProfile>(this.u('/users/me'), b); }

  // ---- Loan products / calculators (public) ----
  getLoanProducts(): Observable<LoanProduct[]> { return this.http.get<LoanProduct[]>(this.u('/loan-products')); }
  calculateEmi(b: EmiRequest): Observable<EmiResponse> { return this.http.post<EmiResponse>(this.u('/emi/calculate'), b); }
  checkEligibility(b: EligibilityRequest): Observable<EligibilityResponse> { return this.http.post<EligibilityResponse>(this.u('/eligibility/check'), b); }

  // ---- Customer applications ----
  apply(b: ApplicationRequest): Observable<LoanApplication> { return this.http.post<LoanApplication>(this.u('/applications'), b); }
  myApplications(): Observable<LoanApplication[]> { return this.http.get<LoanApplication[]>(this.u('/applications/my')); }
  myApplication(id: number): Observable<LoanApplication> { return this.http.get<LoanApplication>(this.u(`/applications/${id}`)); }

  // ---- Loans, repayments, payments (Repayment service) ----
  myLoans(): Observable<Loan[]> { return this.http.get<Loan[]>(this.r('/loans/my')); }
  loan(id: number): Observable<Loan> { return this.http.get<Loan>(this.r(`/loans/${id}`)); }
  schedule(loanId: number): Observable<Repayment[]> { return this.http.get<Repayment[]>(this.r(`/repayments/loan/${loanId}`)); }
  payInstallment(id: number, paymentMethod: string): Observable<Payment> { return this.http.post<Payment>(this.r(`/repayments/${id}/pay`), { paymentMethod }); }
  myPayments(): Observable<Payment[]> { return this.http.get<Payment[]>(this.r('/payments/my')); }

  // ---- Admin ----
  /** Combines application stats (User-Loan service) with loan stats (Repayment service). */
  adminStats(): Observable<AdminStats> {
    return forkJoin({
      apps: this.http.get<Omit<AdminStats, 'activeLoans' | 'totalDisbursed' | 'totalCollected'>>(this.u('/admin/stats')),
      loans: this.http.get<Pick<AdminStats, 'activeLoans' | 'totalDisbursed' | 'totalCollected'>>(this.r('/admin/loan-stats'))
    }).pipe(map(x => ({ ...x.apps, ...x.loans })));
  }
  adminApplications(status?: ApplicationStatus | ''): Observable<LoanApplication[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<LoanApplication[]>(this.u('/admin/applications'), { params });
  }
  adminApplication(id: number): Observable<LoanApplication> { return this.http.get<LoanApplication>(this.u(`/admin/applications/${id}`)); }
  approve(id: number): Observable<LoanApplication> { return this.http.put<LoanApplication>(this.u(`/admin/applications/${id}/approve`), {}); }
  reject(id: number, reason: string): Observable<LoanApplication> { return this.http.put<LoanApplication>(this.u(`/admin/applications/${id}/reject`), { reason }); }
  adminProducts(): Observable<LoanProduct[]> { return this.http.get<LoanProduct[]>(this.u('/admin/loan-products')); }
  createProduct(b: LoanProductRequest): Observable<LoanProduct> { return this.http.post<LoanProduct>(this.u('/admin/loan-products'), b); }
  updateProduct(id: number, b: LoanProductRequest): Observable<LoanProduct> { return this.http.put<LoanProduct>(this.u(`/admin/loan-products/${id}`), b); }
  deactivateProduct(id: number): Observable<void> { return this.http.delete<void>(this.u(`/admin/loan-products/${id}`)); }
}
