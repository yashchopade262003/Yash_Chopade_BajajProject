# FinEase-UserLoan-Service  (microservice 1 · port 8081)

Spring Boot 3.2 · Java 17 · Spring Security + JWT · Spring Data JPA · MySQL `finease_user_db`

Owns **Module 1 (User & Authentication)** and **Module 2 (Loan Management)**.
Tables: `users`, `loan_products`, `loan_applications`.

## Run (Eclipse)
1. MySQL on `localhost:3306` (root / root). The database `finease_user_db` is created automatically.
2. **File → Import → Maven → Existing Maven Projects** → this folder → run `UserLoanServiceApplication`.
3. Start **FinEase-Repayment-Service** too (needed when an admin approves an application).

Seeded on first start: admin `admin@finease.com` / `Admin@123` and 5 loan products.

## Endpoints (http://localhost:8081)
| Method | URL | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET / PUT | /api/users/me | logged-in |
| GET | /api/loan-products | public |
| POST | /api/emi/calculate, /api/eligibility/check | public |
| POST | /api/applications | CUSTOMER |
| GET | /api/applications/my, /api/applications/{id} | CUSTOMER |
| GET | /api/admin/applications?status=, /api/admin/applications/{id} | ADMIN |
| PUT | /api/admin/applications/{id}/approve | ADMIN |
| PUT | /api/admin/applications/{id}/reject  `{"reason":"..."}` | ADMIN |
| GET | /api/admin/stats | ADMIN |
| GET POST PUT DELETE | /api/admin/loan-products[/{id}] | ADMIN |

## How it talks to the Repayment service
On **approve**, `RepaymentClient` calls `POST http://localhost:8082/internal/loans` with header `X-Internal-Key`.
The approval and the remote call share one transaction: if the Repayment service is down, the application stays
`PENDING` and the admin sees a 503 message. The remote call is idempotent per `applicationId`, so retrying is safe.

## Must match the Repayment service
`jwt.secret` and `internal.api-key` in `application.properties`.
The JWT carries `sub` (email), `role`, `uid` and `name`, so the Repayment service never needs a users table.
