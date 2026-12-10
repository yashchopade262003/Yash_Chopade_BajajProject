import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { LoanProduct } from '../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <section class="hero">
      <div class="container">
        <div class="row align-items-center g-5">
          <div class="col-lg-7">
            <h1 class="mb-3">Borrow with clarity. Repay with confidence.</h1>
            <p class="lead mb-4">Apply online, track your approval in real time and see every rupee of your EMI split into principal and interest.</p>
            <div class="d-flex flex-wrap gap-2">
              @if (auth.isLoggedIn()) {
                <a class="btn btn-light btn-lg fw-semibold" [routerLink]="auth.homeRoute()">Open my dashboard</a>
              } @else {
                <a class="btn btn-light btn-lg fw-semibold" routerLink="/register">Create free account</a>
              }
              <a class="btn btn-outline-light btn-lg" routerLink="/emi-calculator">Calculate my EMI</a>
            </div>
          </div>
          <div class="col-lg-5">
            <div class="quote-card">
              <div class="text-muted-2 small mb-1">Sample: ₹5,00,000 personal loan</div>
              <div class="d-flex justify-content-between align-items-end mb-3">
                <div><div class="small text-muted-2">Monthly EMI</div><div class="fs-2 fw-bold text-navy">₹10,996</div></div>
                <div class="text-end"><div class="small text-muted-2">11.5% p.a. · 60 months</div></div>
              </div>
              <div class="progress mb-2" style="height:10px"><div class="progress-bar" style="width:76%"></div></div>
              <div class="d-flex justify-content-between small"><span>Principal ₹5,00,000</span><span>Interest ₹1,59,778</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="container" style="margin-top:-2.5rem">
      <div class="row g-3">
        @for (f of features; track f.title) {
          <div class="col-md-4">
            <div class="card p-4 h-100">
              <div class="feature-icon mb-3"><i [class]="'bi ' + f.icon"></i></div>
              <h5>{{ f.title }}</h5>
              <p class="text-muted-2 mb-0">{{ f.text }}</p>
            </div>
          </div>
        }
      </div>
    </section>

    <section class="container mt-5 pt-3">
      <div class="d-flex justify-content-between align-items-end mb-3">
        <h3 class="mb-0">Loans for every goal</h3>
        <a routerLink="/loan-products">See all products</a>
      </div>
      <div class="row g-3">
        @for (p of products; track p.id) {
          <div class="col-sm-6 col-lg-4">
            <div class="card p-3 h-100">
              <div class="fw-bold text-navy">{{ p.name }}</div>
              <div class="text-muted-2 small mb-2">Up to {{ p.maxAmount | currency:'INR':'symbol':'1.0-0' }}</div>
              <div class="fs-4 fw-bold text-navy">{{ p.interestRate }}% <span class="fs-6 fw-normal text-muted-2">p.a.</span></div>
            </div>
          </div>
        }
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(ApiService);
  products: LoanProduct[] = [];
  features = [
    { icon: 'bi-lightning-charge', title: 'Apply in minutes', text: 'One short form. No paperwork, no branch visits.' },
    { icon: 'bi-bar-chart-line', title: 'Transparent EMIs', text: 'See principal, interest and remaining balance for every instalment.' },
    { icon: 'bi-shield-check', title: 'Secure by design', text: 'JWT-protected APIs and BCrypt-encrypted passwords.' }
  ];
  ngOnInit() { this.api.getLoanProducts().subscribe({ next: p => (this.products = p.slice(0, 6)), error: () => {} }); }
}
