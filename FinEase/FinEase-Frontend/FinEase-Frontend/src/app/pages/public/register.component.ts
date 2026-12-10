import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errMsg } from '../../core/util';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="card auth-card" style="max-width:520px">
        <h3 class="mb-1">Create your account</h3>
        <p class="text-muted-2">Takes under a minute.</p>
        @if (error) { <div class="alert alert-danger py-2">{{ error }}</div> }
        <form #f="ngForm" (ngSubmit)="submit(f.valid === true)" novalidate>
          <div class="mb-3">
            <label class="form-label" for="n">Full name</label>
            <input id="n" class="form-control" name="fullName" [(ngModel)]="m.fullName" required maxlength="100">
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label" for="e">Email</label>
              <input id="e" class="form-control" name="email" type="email" [(ngModel)]="m.email" required email>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label" for="p">Phone</label>
              <input id="p" class="form-control" name="phone" [(ngModel)]="m.phone" pattern="^[0-9+\\- ]{7,15}$" required>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="pw">Password</label>
            <input id="pw" class="form-control" name="password" type="password" [(ngModel)]="m.password" required minlength="6" autocomplete="new-password">
            <div class="form-text">At least 6 characters.</div>
          </div>
          <div class="mb-3">
            <label class="form-label" for="a">Address</label>
            <input id="a" class="form-control" name="address" [(ngModel)]="m.address" maxlength="255">
          </div>
          <button class="btn btn-navy w-100" [disabled]="loading">{{ loading ? 'Creating account…' : 'Create account' }}</button>
        </form>
        <p class="text-center mt-3 mb-0 small">Already registered? <a routerLink="/login">Log in</a></p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  m = { fullName: '', email: '', phone: '', password: '', address: '' };
  error = '';
  loading = false;

  submit(valid: boolean) {
    if (!valid) { this.error = 'Please fill in all required fields correctly.'; return; }
    this.error = '';
    this.loading = true;
    this.auth.register(this.m).subscribe({
      next: () => this.router.navigate(['/customer/dashboard']),
      error: e => { this.loading = false; this.error = errMsg(e); }
    });
  }
}
