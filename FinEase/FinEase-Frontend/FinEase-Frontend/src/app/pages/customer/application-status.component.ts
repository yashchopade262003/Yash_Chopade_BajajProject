import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LoanApplication } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-application-status',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <h2>Application #{{ app?.id }}</h2>
      <a routerLink="/customer/applications" class="btn btn-outline-navy">Back to applications</a>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (app; as a) {
      <div class="row g-4">
        <div class="col-lg-7">
          <div class="card"><div class="card-header d-flex justify-content-between align-items-center">Loan details <app-status [status]="a.status" /></div>
            <div class="card-body">
              <div class="kv"><span>Loan type</span><span>{{ a.loanType }}</span></div>
              <div class="kv"><span>Loan amount</span><span>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
              <div class="kv"><span>Interest rate</span><span>{{ a.interestRate }}% p.a.</span></div>
              <div class="kv"><span>Tenure</span><span>{{ a.tenureMonths }} months</span></div>
              <div class="kv"><span>Estimated EMI</span><span>{{ a.emiAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
              <div class="kv"><span>Monthly income</span><span>{{ a.monthlyIncome | currency:'INR':'symbol':'1.0-0' }}</span></div>
              <div class="kv"><span>Employment</span><span>{{ a.employmentType }}</span></div>
              <div class="kv"><span>Applied on</span><span>{{ a.applicationDate | date:'dd MMM yyyy' }}</span></div>
            </div></div>
        </div>
        <div class="col-lg-5">
          <div class="card"><div class="card-header">Progress</div><div class="card-body">
            <ul class="timeline">
              <li class="done"><span class="dot"><i class="bi bi-check"></i></span><div class="fw-semibold">Application submitted</div><div class="small text-muted-2">{{ a.applicationDate | date:'dd MMM yyyy' }}</div></li>
              @if (a.status === 'PENDING') {
                <li class="wait"><span class="dot"><i class="bi bi-hourglass-split"></i></span><div class="fw-semibold">Under review</div><div class="small text-muted-2">Our team is reviewing your application.</div></li>
              } @else if (a.status === 'APPROVED') {
                <li class="done"><span class="dot"><i class="bi bi-check"></i></span><div class="fw-semibold">Approved</div><div class="small text-muted-2">Your loan account and EMI schedule are ready.</div></li>
              } @else {
                <li class="bad"><span class="dot"><i class="bi bi-x"></i></span><div class="fw-semibold">Rejected</div><div class="small text-muted-2">{{ a.rejectionReason }}</div></li>
              }
            </ul>
            @if (a.status === 'APPROVED') { <a routerLink="/customer/loans" class="btn btn-navy w-100 mt-3">Go to my loans</a> }
            @if (a.status === 'REJECTED') { <a routerLink="/customer/apply" class="btn btn-outline-navy w-100 mt-3">Apply again</a> }
          </div></div>
        </div>
      </div>
    }
  `
})
export class ApplicationStatusComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  app?: LoanApplication;
  error = '';
  ngOnInit() {
    this.api.myApplication(Number(this.route.snapshot.paramMap.get('id')))
      .subscribe({ next: a => (this.app = a), error: e => (this.error = errMsg(e)) });
  }
}
