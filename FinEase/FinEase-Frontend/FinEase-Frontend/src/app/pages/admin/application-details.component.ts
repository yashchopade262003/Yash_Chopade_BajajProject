import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LoanApplication } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-application-details',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head"><h2>Application #{{ app?.id }}</h2><a routerLink="/admin/applications" class="btn btn-outline-navy">Back to list</a></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }
    @if (app; as a) {
      <div class="row g-4">
        <div class="col-lg-6"><div class="card"><div class="card-header">Customer</div><div class="card-body">
          <div class="kv"><span>Name</span><span>{{ a.customerName }}</span></div>
          <div class="kv"><span>Email</span><span>{{ a.customerEmail }}</span></div>
          <div class="kv"><span>Customer ID</span><span>{{ a.customerId }}</span></div>
          <div class="kv"><span>Employment</span><span>{{ a.employmentType }}</span></div>
          <div class="kv"><span>Monthly income</span><span>{{ a.monthlyIncome | currency:'INR':'symbol':'1.0-0' }}</span></div>
        </div></div></div>
        <div class="col-lg-6"><div class="card"><div class="card-header d-flex justify-content-between align-items-center">Loan request <app-status [status]="a.status" /></div><div class="card-body">
          <div class="kv"><span>Loan type</span><span>{{ a.loanType }}</span></div>
          <div class="kv"><span>Amount</span><span>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
          <div class="kv"><span>Interest rate</span><span>{{ a.interestRate }}% p.a.</span></div>
          <div class="kv"><span>Tenure</span><span>{{ a.tenureMonths }} months</span></div>
          <div class="kv"><span>EMI</span><span>{{ a.emiAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
          <div class="kv"><span>EMI-to-income</span><span>{{ ratio(a) | number:'1.0-1' }}%</span></div>
          <div class="kv"><span>Applied on</span><span>{{ a.applicationDate | date:'dd MMM yyyy' }}</span></div>
          @if (a.rejectionReason) { <div class="kv"><span>Rejection reason</span><span>{{ a.rejectionReason }}</span></div> }
        </div></div></div>
      </div>

      @if (a.status === 'PENDING') {
        <div class="card mt-4"><div class="card-header">Decision</div><div class="card-body">
          <div class="row g-3 align-items-start">
            <div class="col-md-4">
              <button class="btn btn-success w-100" [disabled]="busy" (click)="approve()"><i class="bi bi-check-circle me-1"></i>Approve &amp; create loan</button>
              <div class="form-text">Creates the loan account and the full EMI schedule.</div>
            </div>
            <div class="col-md-8">
              <textarea class="form-control mb-2" rows="2" [(ngModel)]="reason" placeholder="Reason for rejection (required)" maxlength="500"></textarea>
              <button class="btn btn-outline-danger" [disabled]="busy || !reason.trim()" (click)="reject()"><i class="bi bi-x-circle me-1"></i>Reject application</button>
            </div>
          </div>
        </div></div>
      }
    }
  `
})
export class ApplicationDetailsComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private id = 0;
  app?: LoanApplication;
  reason = '';
  busy = false;
  error = '';
  success = '';

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.adminApplication(this.id).subscribe({ next: a => (this.app = a), error: e => (this.error = errMsg(e)) });
  }

  ratio(a: LoanApplication) { return (a.emiAmount / a.monthlyIncome) * 100; }

  approve() { this.run(this.api.approve(this.id), 'Application approved. Loan account created.'); }
  reject() { this.run(this.api.reject(this.id, this.reason), 'Application rejected.'); }

  private run(call: ReturnType<ApiService['approve']>, msg: string) {
    this.error = ''; this.success = ''; this.busy = true;
    call.subscribe({
      next: a => { this.app = a; this.busy = false; this.success = msg; },
      error: e => { this.busy = false; this.error = errMsg(e); }
    });
  }
}
