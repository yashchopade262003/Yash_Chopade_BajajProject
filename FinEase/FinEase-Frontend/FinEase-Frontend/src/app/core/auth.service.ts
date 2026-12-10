import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { USER_LOAN_API } from './config';
import { AuthResponse, LoginRequest, RegisterRequest, Role } from './models';

const KEY = 'finease_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  readonly user = signal<AuthResponse | null>(this.load());

  private load(): AuthResponse | null {
    try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
  }
  private save(res: AuthResponse) { localStorage.setItem(KEY, JSON.stringify(res)); this.user.set(res); }

  login(body: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${USER_LOAN_API}/auth/login`, body).pipe(tap(r => this.save(r)));
  }
  register(body: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${USER_LOAN_API}/auth/register`, body).pipe(tap(r => this.save(r)));
  }
  logout() { localStorage.removeItem(KEY); this.user.set(null); this.router.navigate(['/login']); }

  get token(): string | null { return this.user()?.token ?? null; }
  get role(): Role | null { return this.user()?.role ?? null; }
  isLoggedIn(): boolean { return !!this.user(); }
  isAdmin(): boolean { return this.role === 'ADMIN'; }
  homeRoute(): string { return this.isAdmin() ? '/admin/dashboard' : '/customer/dashboard'; }
  updateName(name: string) { const u = this.user(); if (u) this.save({ ...u, fullName: name }); }
}
