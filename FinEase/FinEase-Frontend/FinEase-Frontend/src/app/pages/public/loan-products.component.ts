import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { LoanProduct } from '../../core/models';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-loan-products',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="container py-5">
      <h2 class="mb-1">Loan products</h2>
      <p class="text-muted-2 mb-4">Pick the loan that fits your goal. Rates are fixed per product.</p>
      @if (error) { <div class="alert alert-danger">{{ error }}</div> }
      <div class="row g-3">
        @for (p of products; track p.id) {
          <div class="col-md-6 col-lg-4">
            <div class="card product-card p-4">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h5 class="mb-0">{{ p.name }}</h5>
                <span class="badge bg-light text-navy border">{{ p.loanType }}</span>
              </div>
              <p class="text-muted-2 small">{{ p.description }}</p>
              <div class="rate mb-2">{{ p.interestRate }}% <span class="fs-6 fw-normal text-muted-2">p.a.</span></div>
              <div class="kv"><span>Amount</span><span>{{ p.minAmount | currency:'INR':'symbol':'1.0-0' }} – {{ p.maxAmount | currency:'INR':'symbol':'1.0-0' }}</span></div>
              <div class="kv"><span>Tenure</span><span>{{ p.minTenure }} – {{ p.maxTenure }} months</span></div>
              <div class="mt-auto pt-3 d-flex gap-2">
                <button class="btn btn-navy flex-fill" (click)="apply(p)">Apply now</button>
                <a class="btn btn-outline-navy" routerLink="/emi-calculator">EMI</a>
              </div>
            </div>
          </div>
        } @empty {
          @if (!error) { <div class="empty"><i class="bi bi-collection"></i>No loan products available right now.</div> }
        }
      </div>
    </div>
  `
})
export class LoanProductsComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  products: LoanProduct[] = [];
  error = '';

  ngOnInit() { this.api.getLoanProducts().subscribe({ next: p => (this.products = p), error: e => (this.error = errMsg(e)) }); }

  apply(p: LoanProduct) {
    if (!this.auth.isLoggedIn()) { this.router.navigate(['/login']); return; }
    if (this.auth.isAdmin()) { this.router.navigate(['/admin/loan-products']); return; }
    this.router.navigate(['/customer/apply'], { queryParams: { product: p.id } });
  }
}
