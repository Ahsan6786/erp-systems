# Enterprise ERP Suite & PeopleHub

Unified, browser-based enterprise platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, **React Hook Form**, **Zod**, and **LocalStorage / SessionStorage / IndexedDB** — ready for zero-config deployment on **Vercel**.

## Included Platforms

1. **PeopleHub (`/peoplehub`)** — Enterprise Employee Self-Service (ESS) & HR Operations
   - **Simulated Demo Accounts (`/peoplehub/login`)** (Password: `demo123`):
     - Super Admin: `admin@peoplehub.demo`
     - HR Manager: `hr@peoplehub.demo`
     - Employee: `employee@peoplehub.demo`
   - **Modules**: Role-specific Dashboards, Employee Directory & Profiles, Attendance Check-In/Out & Calendar, Leave Applications & Approvals (with overlap & balance validation), Payroll & Printable Demo Payslips, Document Management (IndexedDB + LocalStorage), HR Support Requests, Announcements, Holiday Calendar, Departments & Designations, Reports & CSV/Print Exports, Notification Centre, and Settings with JSON Backup/Import & Demo Data Reset.
2. **City Hospital Healthcare ERP (`/healthcare`)** — Multispecialty Hospital Management
3. **Logistics ERP (`/erp`)** — Transportation, Fleet, Warehouse & Supply Chain Management

> **Demonstration Notice:** All authentication, role permissions, and data persistence run locally in the browser (`LocalStorage`, `SessionStorage`, and `IndexedDB`). This is a demonstration platform and is not intended for production security or multi-device synchronization without a backend server.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository in **Vercel**.
3. Keep the default **Next.js** framework preset — no environment variables, external database, or backend services are required.
4. Click **Deploy**.
