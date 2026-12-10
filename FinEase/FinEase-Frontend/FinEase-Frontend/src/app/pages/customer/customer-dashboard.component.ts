import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Loan, LoanApplication } from '../../core/models';
import { ChartComponent } from '../../shared/chart.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, ChartComponent, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <h2>Hello, {{ firstName }}</h2>
      <a class="btn btn-navy" routerLink="/customer/apply"><i class="bi bi-plus-circle me-1"></i>Apply for a loan</a>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="row g-3 mb-4">
      <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-wallet2"></i></div><div><div class="value">{{ activeLoans.length }}</div><div class="label">Active loans</div></div></div></div>
      <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-cash-stack"></i></div><div><div class="value">{{ outstanding | currency:'INR':'symbol':'1.0-0' }}</div><div class="label">Outstanding balance</div></div></div></div>
      <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-hourglass-split"></i></div><div><div class="value">{{ count('PENDING') }}</div><div class="label">Pending applications</div></div></div></div>
      <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-calendar-event"></i></div><div><div class="value">{{ nextDue ? (nextDue | date:'dd MMM') : '—' }}</div><div class="label">Next EMI due</div></div></div></div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-lg-5">
        <div class="card h-100"><div class="card-header">Applications by status</div><div class="card-body">
          @if (apps.length) {
            <app-chart type="doughnut" [labels]="['Pending', 'Approved', 'Rejected']"
              [datasets]="[{ label: 'Applications', data: [count('PENDING'), count('APPROVED'), count('REJECTED')], colors: ['#f0a500', '#198754', '#dc3545'] }]" />
          } @else { <div class="empty"><i class="bi bi-pie-chart"></i>No applications yet.</div> }
        </div></div>
      </div>
      <div class="col-lg-7">
        <div class="card h-100"><div class="card-header">Loan balance overview</div><div class="card-body">
          @if (loans.length) {
            <app-chart type="bar" [labels]="loanLabels"
              [datasets]="[{ label: 'Principal', data: principals, colors: '#0a2540' }, { label: 'Outstanding', data: balances, colors: '#8fb4e3' }]" />
          } @else { <div class="empty"><i class="bi bi-bar-chart"></i>Your approved loans will appear here.</div> }
        </div></div>
      </div>
    </div>

    <div class="card">
      <div class="card-header d-flex justify-content-between"><span>Recent applications</span><a routerLink="/customer/applications" class="small">View all</a></div>
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead><tr><th>#</th><th>Type</th><th>Amount</th><th>Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            @for (a of apps.slice(0, 5); track a.id) {
              <tr><td>{{ a.id }}</td><td>{{ a.loanType }}</td><td>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                <td>{{ a.applicationDate | date:'dd MMM yyyy' }}</td><td><app-status [status]="a.status" /></td>
                <td class="text-end"><a [routerLink]="['/customer/applications', a.id]">Track</a></td></tr>
            } @empty { <tr><td colspan="6"><div class="empty">You haven't applied for a loan yet. <a routerLink="/customer/apply">Start an application</a>.</div></td></tr> }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class CustomerDashboardComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  apps: LoanApplication[] = [];
  loans: Loan[] = [];
  error = '';

  get firstName() { return (this.auth.user()?.fullName ?? '').split(' ')[0]; }
  get activeLoans() { return this.loans.filter(l => l.status === 'ACTIVE'); }
  get outstanding() { return this.activeLoans.reduce((s, l) => s + l.outstandingBalance, 0); }
  get nextDue(): string | null {
    const d = this.activeLoans.map(l => l.nextDueDate).filter((x): x is string => !!x).sort();
    return d[0] ?? null;
  }
  get loanLabels() { return this.loans.map(l => `${l.loanType} #${l.id}`); }
  get principals() { return this.loans.map(l => l.principalAmount); }
  get balances() { return this.loans.map(l => l.outstandingBalance); }
  count(s: string) { return this.apps.filter(a => a.status === s).length; }

  ngOnInit() {
    forkJoin({ apps: this.api.myApplications(), loans: this.api.myLoans() }).subscribe({
      next: r => { this.apps = r.apps; this.loans = r.loans; },
      error: e => (this.error = errMsg(e))
    });
  }
}
