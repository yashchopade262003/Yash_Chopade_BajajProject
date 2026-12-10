# FinEase-Frontend

Angular 17 (standalone components) · TypeScript · Bootstrap 5 · Chart.js

## Run (VS Code)
```bash
npm install
npm start          # http://localhost:4200
```
Start both backend services first (User-Loan on 8081, Repayment on 8082). Base URLs live in `src/app/core/config.ts`.

Demo admin: `admin@finease.com` / `Admin@123` (use the *Admin* tab on the login page). Customers register themselves.

## Structure
- `core/` – models, `ApiService` (one method per backend endpoint), `AuthService`, JWT interceptor, role guards
- `layout/` – public layout (navbar) and dashboard layout (sidebar)
- `shared/` – chart wrapper, status badge
- `pages/public|customer|admin` – all screens

## Routes
Public: `/`, `/login`, `/register`, `/loan-products`, `/emi-calculator`
Customer: `/customer/dashboard | apply | applications | applications/:id | loans | loans/:id/schedule | payments | profile`
Admin: `/admin/dashboard | applications | applications/:id | loan-products`
