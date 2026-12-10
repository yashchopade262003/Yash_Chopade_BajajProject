import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="card auth-card">
        <h3 class="mb-1">Welcome back</h3>
        <p class="text-muted-2">Log in to manage your loans.</p>
        <div class="seg mb-3">
          <button type="button" [class.on]="mode === 'CUSTOMER'" (click)="mode = 'CUSTOMER'">Customer</button>
          <button type="button" [class.on]="mode === 'ADMIN'" (click)="mode = 'ADMIN'">Admin</button>
        </div>
        @if (error) { <div class="alert alert-danger py-2">{{ error }}</div> }
        <form #f="ngForm" (ngSubmit)="submit(f.valid === true)" novalidate>
          <div class="mb-3">
            <label class="form-label" for="email">Email</label>
            <input id="email" class="form-control" name="email" type="email" [(ngModel)]="email" required email autocomplete="username">
          </div>
          <div class="mb-3">
            <label class="form-label" for="pw">Password</label>
            <input id="pw" class="form-control" name="password" type="password" [(ngModel)]="password" required autocomplete="current-password">
          </div>
          <button class="btn btn-navy w-100" [disabled]="loading">{{ loading ? 'Logging in…' : 'Log in' }}</button>
        </form>
        @if (mode === 'CUSTOMER') {
          <p class="text-center mt-3 mb-0 small">New to FinEase? <a routerLink="/register">Create an account</a></p>
        } @else {
          <p class="text-center mt-3 mb-0 small text-muted-2">Demo admin: admin&#64;finease.com / Admin&#64;123</p>
        }
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  mode: 'CUSTOMER' | 'ADMIN' = 'CUSTOMER';
  email = '';
  password = '';
  error = '';
  loading = false;

  submit(valid: boolean) {
    if (!valid) { this.error = 'Enter a valid email and password.'; return; }
    this.error = '';
    this.loading = true;
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: res => {
        if (res.role !== this.mode) {
          this.auth.logout();
          this.loading = false;
          this.error = this.mode === 'ADMIN' ? 'This account is not an admin.' : 'Admins must use the Admin tab.';
          return;
        }
        this.router.navigate([this.auth.homeRoute()]);
      },
      error: e => { this.loading = false; this.error = errMsg(e); }
    });
  }
}
