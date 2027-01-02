# Liblib — Web Application Final Project Presentation Guide

Aligned with the **Web Application Final Project Presentation Outline & Grading Criteria** (12–15 min demo + 5 min Q&A), mapped directly to the existing **Liblib** codebase without changing the UI design or backend.

---

## Section 1: Project Overview & System Architecture (2–3 mins)

- **Title & Elevator Pitch**: **Liblib** is a role-based Library Management Web Application that digitizes book cataloging, 7-day borrowing/returning, overdue fine tracking (`PHP 10/day`), and book donation reviews for school libraries.
- **Target Audience & User Stories**:
  1. **Member (Student)**: Search catalog, borrow/reserve books, renew loans, and view/dispute fines.
  2. **Donor**: Submit book donation batches and track approval status (`Pending`, `Approved`, `Rejected`).
  3. **Librarian**: Manage catalog & members, process desk borrow/return transactions with rule checks, recompute/waive fines, review donations, and import/export CSVs.
  4. **Admin**: Manage users & roles, inspect system reports, and review the full audit log.
- **System Architecture**:
  ```text
  Browser UI (React + TypeScript + Vite + Tailwind CSS)
        │  async fetch('/api/...')  [proxied by vite.config.ts]
        ▼
  RESTful Backend API (Node.js + Express in BACKEND/server.js :4000)
        │  mysql2/promise connection pool
        ▼
  Relational Database (MySQL 8.4 — liblib_db in BACKEND/database.sql :3306)
  ```

---

## Section 2: Team Members, Roles & Responsibilities (1–2 mins)

- **Team Roster & Ownership Matrix** *(fill in your groupmates' names)*:
  - **Frontend Lead / UI-UX**: `src/components/AppShell.tsx`, `src/components/ui.tsx`, `src/components/HolidayDecor.tsx`, `src/pages/*`
  - **Backend API Developer**: `BACKEND/server.js`, `vite.config.ts` (`/api` proxy), `src/services/apiClient.ts`
  - **Database Architect**: `BACKEND/database.sql` (3NF tables, views, triggers, stored procedures)
  - **QA / Integration Lead**: `src/services/libraryService.ts`, `src/context/AppContext.tsx`, end-to-end testing & DevTools verification
- **Version Control**: Managed with `.gitignore` (excludes `node_modules/`, `BACKEND/node_modules/`, `dist/`, `.env`, `BACKEND/.env`).

---

## Section 3: Frontend UI Implementation — HTML, CSS, JS (3–4 mins)

- **Semantic HTML5 Structure**:
  - `index.html` + `AppShell.tsx` use `<header>`, `<nav>`, `<aside>`, `<main>`, `<section>`, `<table>`, and `<form>` with proper `<label>` and input attributes.
- **CSS3 Styling & Responsiveness**:
  - Tailwind CSS (`src/index.css`) using Flexbox (`flex`) and CSS Grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`) for desktop-first responsive layouts and a mobile slide-out drawer.
- **Client-Side JavaScript/TypeScript Interactivity**:
  - React Router (`src/App.tsx`) with `RequireRole` route guards (`AccessDeniedPage.tsx`).
  - Client-side form validation, live search/filter/pagination, Recharts data visualizations, and interactive holiday UI controls (`HolidayDecor.tsx`, `HolidayEffects.tsx`).

---

## Section 4: Backend API Connection & Integration (4–5 mins)

- **Live CRUD & Async `fetch()` Integration**:
  - `src/services/apiClient.ts` uses `async/await` `fetch()` calls:
    - `GET /api/health` → verifies MySQL connection (`{"ok":true,"database":"liblib_db"}`).
    - `GET /api/users` → loads registered users into `AppContext.tsx` on startup.
    - `POST /api/register` → inserts new accounts into `liblib_db.users` + logs to `audit_logs` (returns `200`, `400`, `409`, or `500`).
    - `GET /api/books` → queries `books` table.
    - `GET /api/loans/active` → queries `vw_active_loans_detail` view.
    - `POST /api/borrow` → executes `CALL sp_borrow_book(?, ?)` with `FOR UPDATE` row locking.
    - `GET /api/audit` → queries `audit_logs`.
- **DevTools Network Tab Demo**:
  - Open **F12 → Network → Fetch/XHR**, register a new user on `/register`, and inspect the `POST /api/register` request payload, `200 OK` JSON response, and `GET /api/users` refresh.

---

## Section 5: Relational Database Persistence (MySQL 8.4)

*(Note: This project uses **Node.js + Express + `mysql2`** with **MySQL 8.4** rather than C# Entity Framework Core.)*

- **Normalized 3NF Schema**: `users`, `books`, `loans`, `reservations`, `fines`, `donations`, `donation_items`, `audit_logs` (`BACKEND/database.sql`).
- **Stored Procedures & Triggers**: `sp_borrow_book`, `sp_approve_donation`, `trg_after_book_update`, `trg_after_donation_update`.
- **Persistence Verification**: Create a user via `/register`, restart `BACKEND/server.js`, and verify the record persists in `http://127.0.0.1:5173/api/users` and MySQL Shell (`SELECT * FROM users;`).

---

## Pre-Defense Readiness Checklist

- [ ] **MySQL 8.4** service running with `liblib_db` loaded (`\source BACKEND/database.sql`)
- [ ] **Backend API** running (`cd BACKEND` → `npm start` on `:4000`)
- [ ] **Frontend Dev Server** running (`npm run dev` on `:5173`)
- [ ] **DevTools** open to Console (0 errors) and Network tab (`Fetch/XHR`)
- [ ] **Code Bookmarks** open in IDE: `src/App.tsx`, `src/services/apiClient.ts`, `BACKEND/server.js`, `BACKEND/database.sql`

---

## Setup, Database & CRUD Demo Sequence

### 1. Setup Steps
```powershell
# Backend
cd DBA-Webdev\BACKEND
npm install
# Configure .env with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME=liblib_db, PORT=4000
node server.js

# Frontend (React)
cd DBA-Webdev
npm install
npm run dev
```

### 2. Database Setup / Migration
Run `DBA-Webdev/BACKEND/database.sql` in MySQL 8+ to create `liblib_db` and seed initial users, books, loans, and audit logs. Note that `POST /api/register` hashes passwords with `bcryptjs` and `POST /api/login` verifies them with `bcrypt.compare`.

### 3. Books CRUD Demo Sequence
1. **Login as Librarian/Admin**: `POST /api/login` returns `200` with a Bearer `token`.
2. **List Books**: `GET /api/books` returns `200` with all books from MySQL.
3. **Create Book**: `POST /api/books` (with `Authorization: Bearer <token>`) returns `201`.
4. **Get Single Book**: `GET /api/books/:id` returns `200` (or `404` if missing).
5. **Update Book**: `PUT /api/books/:id` (with `Authorization: Bearer <token>`) returns `200`.
6. **Delete Book**: `DELETE /api/books/:id` returns `200` for unused books, or `409` if the book has active loans or loan history.
