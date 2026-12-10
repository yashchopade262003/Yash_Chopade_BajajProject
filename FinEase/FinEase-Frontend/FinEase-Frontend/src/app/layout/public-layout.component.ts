import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg public-nav sticky-top">
      <div class="container">
        <a class="navbar-brand" routerLink="/"><span class="brand-mark">F</span> FinEase</a>
        <button class="navbar-toggler border-0" type="button" (click)="open = !open" aria-label="Toggle navigation">
          <i class="bi bi-list text-white fs-2"></i>
        </button>
        <div class="collapse navbar-collapse" [class.show]="open">
          <ul class="navbar-nav me-auto ms-lg-4">
            <li class="nav-item"><a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="open = false">Home</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/loan-products" routerLinkActive="active" (click)="open = false">Loan Products</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/emi-calculator" routerLinkActive="active" (click)="open = false">EMI Calculator</a></li>
          </ul>
          <div class="d-flex gap-2 pb-2 pb-lg-0">
            @if (auth.isLoggedIn()) {
              <a class="btn btn-light btn-sm fw-semibold" [routerLink]="auth.homeRoute()">Go to dashboard</a>
              <button class="btn btn-outline-light btn-sm" (click)="auth.logout()">Log out</button>
            } @else {
              <a class="btn btn-outline-light btn-sm" routerLink="/login">Log in</a>
              <a class="btn btn-light btn-sm fw-semibold" routerLink="/register">Create account</a>
            }
          </div>
        </div>
      </div>
    </nav>
    <router-outlet />
    <footer class="site-footer mt-5">
      <div class="container d-flex flex-wrap justify-content-between gap-2">
        <span class="fw-semibold text-white">FinEase</span>
        <span>© 2026 FinEase Digital Loan Management. Portfolio project.</span>
      </div>
    </footer>
  `
})
export class PublicLayoutComponent {
  auth = inject(AuthService);
  open = false;
}
