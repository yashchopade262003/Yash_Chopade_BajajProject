import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../core/auth.service';

interface MenuItem { label: string; icon: string; link: string; }

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar" [class.open]="open">
        <a class="brand" routerLink="/"><span class="brand-mark">F</span> FinEase</a>
        <nav>
          <div class="section">{{ auth.isAdmin() ? 'Administration' : 'My account' }}</div>
          @for (m of menu; track m.link) {
            <a [routerLink]="m.link" routerLinkActive="active"><i [class]="'bi ' + m.icon"></i>{{ m.label }}</a>
          }
          <div class="section">Tools</div>
          <a routerLink="/emi-calculator"><i class="bi bi-calculator"></i>EMI &amp; eligibility</a>
          <a routerLink="/loan-products"><i class="bi bi-grid"></i>Loan products</a>
        </nav>
        <div class="sidebar-footer">
          <div class="text-white fw-semibold text-truncate">{{ auth.user()?.fullName }}</div>
          <div class="text-truncate mb-2">{{ auth.user()?.email }}</div>
          <button class="btn btn-sm btn-outline-light w-100" (click)="auth.logout()"><i class="bi bi-box-arrow-right me-1"></i>Log out</button>
        </div>
      </aside>
      <main class="content">
        <header class="topbar">
          <button class="btn btn-light d-lg-none" (click)="open = !open" aria-label="Menu"><i class="bi bi-list fs-5"></i></button>
          <span class="text-muted-2 d-none d-lg-inline">{{ auth.isAdmin() ? 'Admin console' : 'Customer portal' }}</span>
          <div class="d-flex align-items-center gap-2">
            <span class="fw-semibold d-none d-sm-inline">{{ auth.user()?.fullName }}</span>
            <span class="avatar">{{ initial }}</span>
          </div>
        </header>
        <div class="p-3 p-md-4"><router-outlet /></div>
      </main>
    </div>
  `
})
export class DashboardLayoutComponent {
  auth = inject(AuthService);
  open = false;

  constructor(router: Router) {
    router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => (this.open = false));
  }

  get initial(): string { return (this.auth.user()?.fullName ?? '?').charAt(0).toUpperCase(); }

  get menu(): MenuItem[] {
    return this.auth.isAdmin()
      ? [
          { label: 'Dashboard', icon: 'bi-speedometer2', link: '/admin/dashboard' },
          { label: 'All applications', icon: 'bi-file-earmark-text', link: '/admin/applications' },
          { label: 'Loan products', icon: 'bi-collection', link: '/admin/loan-products' }
        ]
      : [
          { label: 'Dashboard', icon: 'bi-speedometer2', link: '/customer/dashboard' },
          { label: 'Apply for loan', icon: 'bi-plus-circle', link: '/customer/apply' },
          { label: 'My applications', icon: 'bi-file-earmark-text', link: '/customer/applications' },
          { label: 'My loans', icon: 'bi-wallet2', link: '/customer/loans' },
          { label: 'Payment history', icon: 'bi-receipt', link: '/customer/payments' },
          { label: 'Profile', icon: 'bi-person-circle', link: '/customer/profile' }
        ];
  }
}
