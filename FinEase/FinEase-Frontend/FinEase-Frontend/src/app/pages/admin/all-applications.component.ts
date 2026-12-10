import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ApplicationStatus, LoanApplication } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-all-applications',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head">
      <h2>All applications</h2>
      <select class="form-select" style="width:auto" [(ngModel)]="status" (ngModelChange)="load()" aria-label="Filter by status">
        <option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
      </select>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="card"><div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Customer</th><th>Loan type</th><th>Amount</th><th>Tenure</th><th>Income</th><th>Applied</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (a of apps; track a.id) {
            <tr>
              <td>#{{ a.id }}</td><td><div class="fw-semibold">{{ a.customerName }}</div><div class="small text-muted-2">{{ a.customerEmail }}</div></td>
              <td>{{ a.loanType }}</td><td>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</td><td>{{ a.tenureMonths }} m</td>
              <td>{{ a.monthlyIncome | currency:'INR':'symbol':'1.0-0' }}</td><td>{{ a.applicationDate | date:'dd MMM yyyy' }}</td>
              <td><app-status [status]="a.status" /></td>
              <td class="text-end"><a class="btn btn-sm btn-outline-navy" [routerLink]="['/admin/applications', a.id]">{{ a.status === 'PENDING' ? 'Review' : 'View' }}</a></td>
            </tr>
          } @empty { <tr><td colspan="9"><div class="empty"><i class="bi bi-inbox"></i>No applications match this filter.</div></td></tr> }
        </tbody>
      </table>
    </div></div>
  `
})
export class AllApplicationsComponent implements OnInit {
  private api = inject(ApiService);
  apps: LoanApplication[] = [];
  status: ApplicationStatus | '' = '';
  error = '';
  ngOnInit() { this.load(); }
  load() { this.api.adminApplications(this.status).subscribe({ next: a => (this.apps = a), error: e => (this.error = errMsg(e)) }); }
}
