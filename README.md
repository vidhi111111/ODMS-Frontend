# Jeebly ODMS – Frontend (Angular 16)

Feature-based standalone Angular 16 application for Jeebly ODMS with RxJS `BehaviorSubject` auth state management, functional route guards, and role-based layouts.
Backend lives in a separate Flask repo (`Open-Pos`) running at `http://127.0.0.1:5000/api/v1`.

## Requirements
- Node.js 18 LTS (`>=18.10`)
- Backend API running at `http://127.0.0.1:5000`

## Setup
```powershell
npm.cmd install
```

## Configure Backend URL
`src/environments/environment.ts`
```ts
export const environment = {
  production: false,
  apiUrl: 'http://127.0.0.1:5000/api/v1'
};
```

## Run
```powershell
npm.cmd start
```
Open `http://localhost:4200` and log in with `superadmin@jeebly.com` / `Password@123`.

## Production Build
```powershell
npm.cmd run build -- --configuration production
```

## Project Structure
```text
src/app/
  core/
    guards/        auth.guard.ts (authGuard, guestGuard), permission.guard.ts
    interceptors/  auth.interceptor.ts (attaches token, clears session on 401)
    services/      api.service.ts, auth.service.ts (BehaviorSubject state), company.service.ts, toast.service.ts
  layout/
    super-admin-layout/
    company-admin-layout/
    header/
    sidebar/
  shared/          breadcrumb, kpi-card, page-header, pagination, status-badge, toast, toggle-switch
  features/        auth, dashboard, companies, roles, users, outlets, riders
  app.config.ts
  app.routes.ts
```

## Auth & Navigation Flow
- `AuthService` manages authenticated user state via `BehaviorSubject<UserContext | null>` (`currentUser$`, `isAuthenticated$`), hydrates sessions via `GET /api/v1/me`, and clears state on `POST /api/v1/logout` or `401`.
- **Super Admin (`scope: 'GLOBAL'`)** → `/super-admin/dashboard`, `/super-admin/companies`
- **Company Admin / Users (`scope: 'COMPANY'`)** → `/company/dashboard`, `/company/roles`, `/company/users`, `/company/outlets`, `/company/riders`
