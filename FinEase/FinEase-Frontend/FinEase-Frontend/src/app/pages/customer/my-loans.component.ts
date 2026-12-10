import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Loan } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head"><h2>My loans</h2></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="row g-3">
      @for (l of loans; track l.id) {
        <div class="col-lg-6">
          <div class="card h-100"><div class="card-body">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div><div class="fs-5 fw-bold text-navy">{{ l.loanType }} loan #{{ l.id }}</div><div class="small text-muted-2">Started {{ l.startDate | date:'dd MMM yyyy' }} · {{ l.interestRate }}% p.a.</div></div>
              <app-status [status]="l.status" />
            </div>
            <div class="row text-center mb-3">
              <div class="col-4"><div class="small text-muted-2">Principal</div><div class="fw-bold">{{ l.principalAmount | currency:'INR':'symbol':'1.0-0' }}</div></div>
              <div class="col-4"><div class="small text-muted-2">EMI</div><div class="fw-bold">{{ l.emiAmount | currency:'INR':'symbol':'1.0-0' }}</div></div>
              <div class="col-4"><div class="small text-muted-2">Balance</div><div class="fw-bold">{{ l.outstandingBalance | currency:'INR':'symbol':'1.0-0' }}</div></div>
            </div>
            <div class="progress mb-1"><div class="progress-bar" [style.width.%]="percent(l)"></div></div>
            <div class="d-flex justify-content-between small text-muted-2 mb-3">
              <span>{{ l.paidInstallments }} of {{ l.totalInstallments }} EMIs paid</span>
              <span>{{ l.nextDueDate ? 'Next due ' + (l.nextDueDate | date:'dd MMM yyyy') : 'Fully repaid' }}</span>
            </div>
            <a class="btn btn-navy w-100" [routerLink]="['/customer/loans', l.id, 'schedule']">View repayment schedule</a>
          </div></div>
        </div>
      } @empty { <div class="col-12"><div class="card"><div class="empty"><i class="bi bi-wallet2"></i>No loans yet. Once an application is approved, your loan appears here.</div></div></div> }
    </div>
  `
})
export class MyLoansComponent implements OnInit {
  private api = inject(ApiService);
  loans: Loan[] = [];
  error = '';
  percent(l: Loan) { return l.totalInstallments ? (l.paidInstallments / l.totalInstallments) * 100 : 0; }
  ngOnInit() { this.api.myLoans().subscribe({ next: l => (this.loans = l), error: e => (this.error = errMsg(e)) }); }
}
