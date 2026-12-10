import { Routes } from '@angular/router';
import { roleGuard } from './core/auth.guard';
import { PublicLayoutComponent } from './layout/public-layout.component';
import { DashboardLayoutComponent } from './layout/dashboard-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then(m => m.HomeComponent) },
      { path: 'login', loadComponent: () => import('./pages/public/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./pages/public/register.component').then(m => m.RegisterComponent) },
      { path: 'loan-products', loadComponent: () => import('./pages/public/loan-products.component').then(m => m.LoanProductsComponent) },
      { path: 'emi-calculator', loadComponent: () => import('./pages/public/emi-calculator.component').then(m => m.EmiCalculatorComponent) }
    ]
  },
  {
    path: 'customer',
    component: DashboardLayoutComponent,
    canActivate: [roleGuard('CUSTOMER')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/customer/customer-dashboard.component').then(m => m.CustomerDashboardComponent) },
      { path: 'apply', loadComponent: () => import('./pages/customer/apply-loan.component').then(m => m.ApplyLoanComponent) },
      { path: 'applications', loadComponent: () => import('./pages/customer/my-applications.component').then(m => m.MyApplicationsComponent) },
      { path: 'applications/:id', loadComponent: () => import('./pages/customer/application-status.component').then(m => m.ApplicationStatusComponent) },
      { path: 'loans', loadComponent: () => import('./pages/customer/my-loans.component').then(m => m.MyLoansComponent) },
      { path: 'loans/:id/schedule', loadComponent: () => import('./pages/customer/repayment-schedule.component').then(m => m.RepaymentScheduleComponent) },
      { path: 'payments', loadComponent: () => import('./pages/customer/payment-history.component').then(m => m.PaymentHistoryComponent) },
      { path: 'profile', loadComponent: () => import('./pages/customer/profile.component').then(m => m.ProfileComponent) }
    ]
  },
  {
    path: 'admin',
    component: DashboardLayoutComponent,
    canActivate: [roleGuard('ADMIN')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./pages/admin/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'applications', loadComponent: () => import('./pages/admin/all-applications.component').then(m => m.AllApplicationsComponent) },
      { path: 'applications/:id', loadComponent: () => import('./pages/admin/application-details.component').then(m => m.ApplicationDetailsComponent) },
      { path: 'loan-products', loadComponent: () => import('./pages/admin/loan-products-management.component').then(m => m.LoanProductsManagementComponent) }
    ]
  },
  { path: '**', redirectTo: '' }
];
