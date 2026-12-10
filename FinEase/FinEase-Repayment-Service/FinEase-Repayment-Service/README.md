# FinEase-Repayment-Service  (microservice 2 · port 8082)

Spring Boot 3.2 · Java 17 · Spring Security (JWT validation only) · Spring Data JPA · MySQL `finease_loan_db`

Owns **Module 3 (Loan & Repayment Tracking)**.
Tables: `loans`, `repayment_schedules`, `payments`.
`loans.customer_id` and `loans.application_id` point to data in the other service (no cross-database foreign keys).

## Run (Eclipse)
1. MySQL on `localhost:3306` (root / root). `finease_loan_db` is created automatically.
2. Import as Existing Maven Project → run `RepaymentServiceApplication`.
3. Log in through the User-Loan service (port 8081) to get a JWT, then use it here.

## Endpoints (http://localhost:8082)
| Method | URL | Access |
|---|---|---|
| GET | /api/loans/my, /api/loans/{id} | logged-in (own loans; admin any) |
| GET | /api/repayments/loan/{loanId} | logged-in (own) |
| POST | /api/repayments/{installmentId}/pay  `{"paymentMethod":"UPI"}` | CUSTOMER (own) |
| GET | /api/payments/my | logged-in |
| GET | /api/admin/loan-stats | ADMIN |
| POST | /internal/loans | service-to-service only (`X-Internal-Key`) |

Rules: EMIs must be paid in order; methods UPI / NET_BANKING / CARD; past-due unpaid EMIs show as OVERDUE.
The EMI formula is duplicated from the User-Loan service on purpose, so neither service depends on the other's code.

## Must match the User-Loan service
`jwt.secret` and `internal.api-key` in `application.properties`.

## Postman flow (both services running)
1. `POST :8081/api/auth/login` as admin and as a registered customer → two tokens.
2. Customer: `POST :8081/api/applications` → Admin: `PUT :8081/api/admin/applications/1/approve`.
3. Customer: `GET :8082/api/loans/my` → `GET :8082/api/repayments/loan/1` → `POST :8082/api/repayments/<id>/pay` → `GET :8082/api/payments/my`.
