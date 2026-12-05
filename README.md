# Jeebly ODMS – Frontend (Angular 16)

Standalone-component Angular 16 app (Signals, `inject()`, functional guards/interceptors).
Backend lives in a separate repo (Flask open-pos) and must be running at `http://127.0.0.1:5000`.

## Requirements
- Node.js 18 LTS (`>=18.10`)
- Backend API running (see backend repo README)

## Setup
```powershell
npm.cmd install
```

## Configure backend URL
`src/environments/environment.ts`
```ts
export const environment = {
  production: false,
  apiUrl: 'http://127.0.0.1:5000/api/v1'
};
```
Change `apiUrl` if the backend runs elsewhere.

## Run
```powershell
npm.cmd start
```
Open `http://localhost:4200` and log in with `superadmin@jeebly.com` / `Password@123`.

## Production build
```powershell
npm.cmd run build -- --configuration production
```

## Structure
```text
src/app/
  core/        guards, interceptors, services
  layout/      header + role-aware sidebar
  shared/      page-header, status-badge, breadcrumb, toast
  features/    auth, companies, dashboard, roles, users, outlets, riders, profile, change-password
  app.config.ts
  app.routes.ts
```

## Navigation
- Super Admin → `/super-admin/companies` (create company + initial admin, edit, activate/deactivate)
- Company Admin / users → `/dashboard`, `/roles`, `/users`, `/outlets`, `/riders` (shown by permission)
