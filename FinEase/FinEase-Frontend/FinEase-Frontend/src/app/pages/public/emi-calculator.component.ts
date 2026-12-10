import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { EligibilityRequest, EligibilityResponse, EmiRequest, EmiResponse } from '../../core/models';
import { ChartComponent } from '../../shared/chart.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-emi-calculator',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, ChartComponent],
  template: `
    <div class="container py-5">
      <h2 class="mb-1">EMI &amp; eligibility calculator</h2>
      <p class="text-muted-2 mb-4">Plan your loan before you apply. Nothing is saved.</p>
      <div class="row g-4">
        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header">EMI calculator</div>
            <div class="card-body">
              <form #f="ngForm" (ngSubmit)="calcEmi(f.valid === true)" novalidate>
                <div class="mb-3"><label class="form-label">Loan amount (₹)</label>
                  <input class="form-control" type="number" name="p" [(ngModel)]="emi.principal" required min="1000"></div>
                <div class="row">
                  <div class="col-6 mb-3"><label class="form-label">Interest rate (% p.a.)</label>
                    <input class="form-control" type="number" step="0.01" name="r" [(ngModel)]="emi.annualRate" required min="0" max="50"></div>
                  <div class="col-6 mb-3"><label class="form-label">Tenure (months)</label>
                    <input class="form-control" type="number" name="t" [(ngModel)]="emi.tenureMonths" required min="1" max="480"></div>
                </div>
                @if (emiError) { <div class="alert alert-danger py-2">{{ emiError }}</div> }
                <button class="btn btn-navy">Calculate EMI</button>
              </form>
              @if (emiResult; as r) {
                <div class="result-box mt-4">
                  <div class="small opacity-75">Monthly EMI</div>
                  <div class="big">{{ r.emi | currency:'INR':'symbol':'1.2-2' }}</div>
                  <div class="d-flex justify-content-between small mt-2">
                    <span>Total interest: {{ r.totalInterest | currency:'INR':'symbol':'1.0-0' }}</span>
                    <span>Total payable: {{ r.totalPayment | currency:'INR':'symbol':'1.0-0' }}</span>
                  </div>
                </div>
                <div class="mt-3">
                  <app-chart type="doughnut" [labels]="['Principal', 'Interest']" [datasets]="[{ label: 'Amount', data: [r.principal, r.totalInterest], colors: ['#0a2540', '#8fb4e3'] }]" />
                </div>
              }
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header">Loan eligibility</div>
            <div class="card-body">
              <form #g="ngForm" (ngSubmit)="check(g.valid === true)" novalidate>
                <div class="row">
                  <div class="col-6 mb-3"><label class="form-label">Monthly income (₹)</label>
                    <input class="form-control" type="number" name="mi" [(ngModel)]="el.monthlyIncome" required min="1"></div>
                  <div class="col-6 mb-3"><label class="form-label">Existing EMIs (₹)</label>
                    <input class="form-control" type="number" name="ee" [(ngModel)]="el.existingEmi" required min="0"></div>
                </div>
                <div class="mb-3"><label class="form-label">Employment type</label>
                  <select class="form-select" name="et" [(ngModel)]="el.employmentType">
                    <option value="SALARIED">Salaried</option><option value="SELF_EMPLOYED">Self-employed</option><option value="BUSINESS">Business owner</option>
                  </select></div>
                <div class="row">
                  <div class="col-4 mb-3"><label class="form-label">Loan (₹)</label>
                    <input class="form-control" type="number" name="la" [(ngModel)]="el.loanAmount" required min="1000"></div>
                  <div class="col-4 mb-3"><label class="form-label">Rate %</label>
                    <input class="form-control" type="number" step="0.01" name="lr" [(ngModel)]="el.annualRate" required min="0" max="50"></div>
                  <div class="col-4 mb-3"><label class="form-label">Months</label>
                    <input class="form-control" type="number" name="lt" [(ngModel)]="el.tenureMonths" required min="1" max="480"></div>
                </div>
                @if (elError) { <div class="alert alert-danger py-2">{{ elError }}</div> }
                <button class="btn btn-navy">Check eligibility</button>
              </form>
              @if (elResult; as r) {
                <div class="alert mt-4 mb-0" [class.alert-success]="r.eligible" [class.alert-warning]="!r.eligible">
                  <div class="fw-bold mb-1"><i class="bi" [class.bi-check-circle]="r.eligible" [class.bi-exclamation-triangle]="!r.eligible"></i> {{ r.eligible ? 'Eligible' : 'Not eligible yet' }}</div>
                  <div class="mb-2">{{ r.message }}</div>
                  <div class="kv"><span>EMI for requested loan</span><span>{{ r.requestedEmi | currency:'INR':'symbol':'1.0-0' }}</span></div>
                  <div class="kv"><span>Affordable EMI</span><span>{{ r.maxAffordableEmi | currency:'INR':'symbol':'1.0-0' }}</span></div>
                  <div class="kv"><span>Max eligible amount</span><span>{{ r.maxEligibleAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class EmiCalculatorComponent {
  private api = inject(ApiService);
  emi: EmiRequest = { principal: 500000, annualRate: 10.5, tenureMonths: 60 };
  el: EligibilityRequest = { monthlyIncome: 60000, existingEmi: 0, loanAmount: 500000, annualRate: 10.5, tenureMonths: 60, employmentType: 'SALARIED' };
  emiResult?: EmiResponse;
  elResult?: EligibilityResponse;
  emiError = '';
  elError = '';

  calcEmi(valid: boolean) {
    this.emiError = '';
    if (!valid) { this.emiError = 'Please enter valid values.'; return; }
    this.api.calculateEmi(this.emi).subscribe({ next: r => (this.emiResult = r), error: e => (this.emiError = errMsg(e)) });
  }

  check(valid: boolean) {
    this.elError = '';
    if (!valid) { this.elError = 'Please enter valid values.'; return; }
    this.api.checkEligibility(this.el).subscribe({ next: r => (this.elResult = r), error: e => (this.elError = errMsg(e)) });
  }
}
