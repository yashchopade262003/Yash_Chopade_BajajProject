import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { EmiResponse, LoanProduct } from '../../core/models';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-apply-loan',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  template: `
    <div class="page-head"><h2>Apply for a loan</h2></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="card"><div class="card-body">
          <form #f="ngForm" (ngSubmit)="submit(f.valid === true)" novalidate>
            <div class="mb-3">
              <label class="form-label">Loan product</label>
              <select class="form-select" name="product" [ngModel]="productId" (ngModelChange)="selectProduct($event)" required>
                <option [ngValue]="null" disabled>Select a product</option>
                @for (p of products; track p.id) { <option [ngValue]="p.id">{{ p.name }} — {{ p.interestRate }}% p.a.</option> }
              </select>
            </div>
            @if (selected; as p) {
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Loan amount (₹)</label>
                  <input class="form-control" type="number" name="amount" [(ngModel)]="amount" (ngModelChange)="preview()" required [min]="p.minAmount" [max]="p.maxAmount">
                  <div class="form-text">{{ p.minAmount | currency:'INR':'symbol':'1.0-0' }} – {{ p.maxAmount | currency:'INR':'symbol':'1.0-0' }}</div>
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Tenure (months)</label>
                  <input class="form-control" type="number" name="tenure" [(ngModel)]="tenure" (ngModelChange)="preview()" required [min]="p.minTenure" [max]="p.maxTenure">
                  <div class="form-text">{{ p.minTenure }} – {{ p.maxTenure }} months</div>
                </div>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Monthly income (₹)</label>
                  <input class="form-control" type="number" name="income" [(ngModel)]="income" required min="1">
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">Employment type</label>
                  <select class="form-select" name="employment" [(ngModel)]="employment" required>
                    <option value="SALARIED">Salaried</option><option value="SELF_EMPLOYED">Self-employed</option><option value="BUSINESS">Business owner</option>
                  </select>
                </div>
              </div>
              <button class="btn btn-navy" [disabled]="loading">{{ loading ? 'Submitting…' : 'Submit application' }}</button>
            }
          </form>
        </div></div>
      </div>
      <div class="col-lg-5">
        <div class="result-box">
          <div class="small opacity-75">Estimated monthly EMI</div>
          <div class="big">{{ est ? (est.emi | currency:'INR':'symbol':'1.0-0') : '—' }}</div>
          @if (est) {
            <hr class="border-light opacity-25">
            <div class="d-flex justify-content-between small"><span>Interest rate</span><span>{{ est.annualRate }}% p.a.</span></div>
            <div class="d-flex justify-content-between small"><span>Total interest</span><span>{{ est.totalInterest | currency:'INR':'symbol':'1.0-0' }}</span></div>
            <div class="d-flex justify-content-between small"><span>Total payable</span><span>{{ est.totalPayment | currency:'INR':'symbol':'1.0-0' }}</span></div>
          } @else { <div class="small opacity-75 mt-2">Choose a product and amount to preview your EMI.</div> }
        </div>
      </div>
    </div>
  `
})
export class ApplyLoanComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  products: LoanProduct[] = [];
  productId: number | null = null;
  amount = 0;
  tenure = 0;
  income = 0;
  employment = 'SALARIED';
  est?: EmiResponse;
  error = '';
  loading = false;

  get selected(): LoanProduct | undefined { return this.products.find(p => p.id === this.productId); }

  ngOnInit() {
    this.api.getLoanProducts().subscribe({
      next: p => {
        this.products = p;
        const q = Number(this.route.snapshot.queryParamMap.get('product'));
        if (q) this.selectProduct(q);
      },
      error: e => (this.error = errMsg(e))
    });
  }

  selectProduct(id: number | null) {
    this.productId = id;
    const p = this.selected;
    if (p) { this.amount = p.minAmount; this.tenure = p.minTenure; this.preview(); }
  }

  preview() {
    const p = this.selected;
    if (!p || !this.amount || !this.tenure) return;
    this.api.calculateEmi({ principal: this.amount, annualRate: p.interestRate, tenureMonths: this.tenure })
      .subscribe({ next: r => (this.est = r), error: () => (this.est = undefined) });
  }

  submit(valid: boolean) {
    this.error = '';
    if (!valid || !this.productId) { this.error = 'Please complete the form with values inside the allowed ranges.'; return; }
    this.loading = true;
    this.api.apply({ loanProductId: this.productId, loanAmount: this.amount, tenureMonths: this.tenure,
      monthlyIncome: this.income, employmentType: this.employment }).subscribe({
      next: a => this.router.navigate(['/customer/applications', a.id]),
      error: e => { this.loading = false; this.error = errMsg(e); }
    });
  }
}
