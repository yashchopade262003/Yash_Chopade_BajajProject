import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Payment } from '../../core/models';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <div class="page-head"><h2>Payment history</h2><span class="text-muted-2">Total paid: <b class="text-navy">{{ total | currency:'INR':'symbol':'1.0-0' }}</b></span></div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <div class="card"><div class="table-responsive">
      <table class="table table-hover mb-0">
        <thead><tr><th>Reference</th><th>Loan</th><th>EMI #</th><th>Amount</th><th>Method</th><th>Paid on</th></tr></thead>
        <tbody>
          @for (p of payments; track p.id) {
            <tr><td class="fw-semibold">{{ p.referenceNo }}</td><td>{{ p.loanType }} #{{ p.loanId }}</td><td>{{ p.installmentNumber }}</td>
              <td>{{ p.amount | currency:'INR':'symbol':'1.2-2' }}</td><td>{{ p.paymentMethod }}</td><td>{{ p.paymentDate | date:'dd MMM yyyy, hh:mm a' }}</td></tr>
          } @empty { <tr><td colspan="6"><div class="empty"><i class="bi bi-receipt"></i>No payments yet.</div></td></tr> }
        </tbody>
      </table>
    </div></div>
  `
})
export class PaymentHistoryComponent implements OnInit {
  private api = inject(ApiService);
  payments: Payment[] = [];
  error = '';
  get total() { return this.payments.reduce((s, p) => s + p.amount, 0); }
  ngOnInit() { this.api.myPayments().subscribe({ next: p => (this.payments = p), error: e => (this.error = errMsg(e)) }); }
}
