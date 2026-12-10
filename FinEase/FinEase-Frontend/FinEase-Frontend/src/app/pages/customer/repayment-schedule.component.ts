import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Loan, Repayment } from '../../core/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-repayment-schedule',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    <div class="page-head"><h2>Repayment schedule</h2><a routerLink="/customer/loans" class="btn btn-outline-navy">Back to loans</a></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (success) { <div class="alert alert-success">{{ success }}</div> }
    @if (loan; as l) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3"><div class="card stat-card"><div><div class="value">{{ l.outstandingBalance | currency:'INR':'symbol':'1.0-0' }}</div><div class="label">Remaining balance</div></div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div><div class="value">{{ l.emiAmount | currency:'INR':'symbol':'1.0-0' }}</div><div class="label">Monthly EMI</div></div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div><div class="value">{{ l.paidInstallments }} / {{ l.totalInstallments }}</div><div class="label">EMIs paid</div></div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div><div class="value">{{ l.nextDueDate ? (l.nextDueDate | date:'dd MMM yyyy') : '—' }}</div><div class="label">Next due date</div></div></div></div>
      </div>
    }
    @if (next; as n) {
      <div class="card mb-4 border-warning"><div class="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div><div class="fw-bold text-navy">EMI #{{ n.installmentNumber }} · {{ n.emiAmount | currency:'INR':'symbol':'1.2-2' }}</div>
          <div class="small text-muted-2">Due {{ n.dueDate | date:'dd MMM yyyy' }} <app-status [status]="n.status" /></div></div>
        <div class="d-flex gap-2 align-items-center">
          <select class="form-select" [(ngModel)]="method" style="width:auto" aria-label="Payment method">
            <option value="UPI">UPI</option><option value="NET_BANKING">Net banking</option><option value="CARD">Card</option>
          </select>
          <button class="btn btn-navy" [disabled]="paying" (click)="pay(n)">{{ paying ? 'Processing…' : 'Pay this EMI' }}</button>
        </div>
      </div></div>
    }
    <div class="card"><div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead><tr><th>#</th><th>Due date</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance after</th><th>Status</th></tr></thead>
        <tbody>
          @for (r of rows; track r.id) {
            <tr [class.row-next]="next?.id === r.id">
              <td>{{ r.installmentNumber }}</td><td>{{ r.dueDate | date:'dd MMM yyyy' }}</td>
              <td>{{ r.emiAmount | currency:'INR':'symbol':'1.2-2' }}</td>
              <td>{{ r.principalComponent | currency:'INR':'symbol':'1.2-2' }}</td>
              <td>{{ r.interestComponent | currency:'INR':'symbol':'1.2-2' }}</td>
              <td>{{ r.remainingBalance | currency:'INR':'symbol':'1.2-2' }}</td>
              <td><app-status [status]="r.status" /></td>
            </tr>
          }
        </tbody>
      </table>
    </div></div>
  `
})
export class RepaymentScheduleComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private loanId = 0;
  loan?: Loan;
  rows: Repayment[] = [];
  method = 'UPI';
  paying = false;
  error = '';
  success = '';

  get next(): Repayment | undefined { return this.rows.find(r => r.status !== 'PAID'); }

  ngOnInit() { this.loanId = Number(this.route.snapshot.paramMap.get('id')); this.load(); }

  load() {
    forkJoin({ loan: this.api.loan(this.loanId), rows: this.api.schedule(this.loanId) }).subscribe({
      next: r => { this.loan = r.loan; this.rows = r.rows; },
      error: e => (this.error = errMsg(e))
    });
  }

  pay(r: Repayment) {
    this.error = ''; this.success = ''; this.paying = true;
    this.api.payInstallment(r.id, this.method).subscribe({
      next: p => { this.paying = false; this.success = `Payment successful. Reference ${p.referenceNo}.`; this.load(); },
      error: e => { this.paying = false; this.error = errMsg(e); }
    });
  }
}
