import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AdminStats, LoanApplication } from '../../core/models';
import { ChartComponent } from '../../shared/chart.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, ChartComponent, StatusBadgeComponent],
  template: `
    <div class="page-head"><h2>Admin dashboard</h2><a routerLink="/admin/applications" class="btn btn-navy">Review applications</a></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (s; as st) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-people"></i></div><div><div class="value">{{ st.totalCustomers }}</div><div class="label">Customers</div></div></div></div>
        <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-hourglass-split"></i></div><div><div class="value">{{ st.pendingApplications }}</div><div class="label">Pending applications</div></div></div></div>
        <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-bank"></i></div><div><div class="value">{{ st.totalDisbursed | currency:'INR':'symbol':'1.0-0' }}</div><div class="label">Total disbursed</div></div></div></div>
        <div class="col-6 col-xl-3"><div class="card stat-card"><div class="icon"><i class="bi bi-cash-coin"></i></div><div><div class="value">{{ st.totalCollected | currency:'INR':'symbol':'1.0-0' }}</div><div class="label">EMIs collected</div></div></div></div>
      </div>
      <div class="row g-3 mb-4">
        <div class="col-lg-5"><div class="card h-100"><div class="card-header">Applications by status</div><div class="card-body">
          <app-chart type="doughnut" [labels]="['Pending', 'Approved', 'Rejected']"
            [datasets]="[{ label: 'Applications', data: [st.pendingApplications, st.approvedApplications, st.rejectedApplications], colors: ['#f0a500', '#198754', '#dc3545'] }]" />
        </div></div></div>
        <div class="col-lg-7"><div class="card h-100"><div class="card-header">Disbursed vs collected</div><div class="card-body">
          <app-chart type="bar" [labels]="['Disbursed', 'Collected']"
            [datasets]="[{ label: 'Amount (₹)', data: [st.totalDisbursed, st.totalCollected], colors: ['#0a2540', '#8fb4e3'] }]" />
        </div></div></div>
      </div>
    }
    <div class="card">
      <div class="card-header">Latest applications</div>
      <div class="table-responsive"><table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Customer</th><th>Type</th><th>Amount</th><th>Date</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (a of latest; track a.id) {
            <tr><td>#{{ a.id }}</td><td>{{ a.customerName }}</td><td>{{ a.loanType }}</td><td>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</td>
              <td>{{ a.applicationDate | date:'dd MMM yyyy' }}</td><td><app-status [status]="a.status" /></td>
              <td class="text-end"><a [routerLink]="['/admin/applications', a.id]">Open</a></td></tr>
          } @empty { <tr><td colspan="7"><div class="empty">No applications yet.</div></td></tr> }
        </tbody>
      </table></div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private api = inject(ApiService);
  s?: AdminStats;
  latest: LoanApplication[] = [];
  error = '';
  ngOnInit() {
    forkJoin({ s: this.api.adminStats(), a: this.api.adminApplications() }).subscribe({
      next: r => { this.s = r.s; this.latest = r.a.slice(0, 6); },
      error: e => (this.error = errMsg(e))
    });
  }
}
