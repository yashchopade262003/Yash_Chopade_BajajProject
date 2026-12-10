# FinEase-UserLoan-Service  (microservice 1 · port 8081)

Spring Boot 3.2 · Java 17 · Spring Security + JWT · Spring Data JPA · MySQL `finease_user_db`

Owns **Module 1 (User & Authentication)** and **Module 2 (Loan Management)**.
Tables: `users`, `loan_products`, `loan_applications`.

## Run (Eclipse)
1. MySQL on `localhost:3306 `finease_user_db` is created automatically.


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

  
