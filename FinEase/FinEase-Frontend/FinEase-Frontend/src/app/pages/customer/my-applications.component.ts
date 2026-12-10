import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { LoanApplication } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-my-applications',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head"><h2>My applications</h2><a class="btn btn-navy" routerLink="/customer/apply">New application</a></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="card"><div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Loan type</th><th>Amount</th><th>Rate</th><th>Tenure</th><th>EMI</th><th>Applied on</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (a of apps; track a.id) {
            <tr>
              <td>#{{ a.id }}</td><td>{{ a.loanType }}</td><td>{{ a.loanAmount | currency:'INR':'symbol':'1.0-0' }}</td>
              <td>{{ a.interestRate }}%</td><td>{{ a.tenureMonths }} m</td><td>{{ a.emiAmount | currency:'INR':'symbol':'1.0-0' }}</td>
              <td>{{ a.applicationDate | date:'dd MMM yyyy' }}</td><td><app-status [status]="a.status" /></td>
              <td class="text-end"><a [routerLink]="['/customer/applications', a.id]">View status</a></td>
            </tr>
          } @empty { <tr><td colspan="9"><div class="empty"><i class="bi bi-file-earmark-text"></i>No applications yet.</div></td></tr> }
        </tbody>
      </table>
    </div></div>
  `
})
export class MyApplicationsComponent implements OnInit {
  private api = inject(ApiService);
  apps: LoanApplication[] = [];
  error = '';
  ngOnInit() { this.api.myApplications().subscribe({ next: a => (this.apps = a), error: e => (this.error = errMsg(e)) }); }
}
