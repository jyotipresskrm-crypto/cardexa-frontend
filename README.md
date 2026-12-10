# CARDEXA — Identity Management Platform

Commercial-grade Next.js (App Router) + TypeScript + Tailwind CSS SaaS frontend engineered for printing presses managing multi-school ID card projects.

## Tech Stack
- **Framework**: Next.js 14 (App Router), React 18, TypeScript (strict mode)
- **Styling**: Tailwind CSS 3.4 + dedicated `@media print` A4/CR80 stylesheet
- **UI & Motion**: Framer Motion, Lucide React, pure SVG CR80 ID Card Renderer & Designer
- **Validation**: React Hook Form + Zod
- **Backend Readiness**: Centralized API client (`src/services/api/client.ts`) and typed REST contract (`src/services/api/endpoints.ts`) ready for Node.js + Express.js + PostgreSQL.

## Recommended Backend Architecture
- **Database**: **PostgreSQL** (recommended over MongoDB for ACID wallet transactions, row-level locking on ₹2 deductions, unique idempotency keys, and strict multi-tenant relational scoping).
- **Auth**: HttpOnly secure session cookies or short-lived JWT + refresh rotation with server-side RBAC middleware (`owner`, `admin`, `sub_admin`, `school_token`).

## Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### Production Verification Commands
```bash
npm run typecheck
npm run lint
npm run build
```

## Key Routes
- **Public Website**: `/`, `/features`, `/pricing`, `/about`, `/contact`
- **Authentication**: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
- **Owner Panel**: `/owner/dashboard`, `/owner/admins`, `/owner/sub-admins`, `/owner/schools`, `/owner/students`, `/owner/designer`, `/owner/print-center`, `/owner/orders`, `/owner/wallet`, `/owner/payments`, `/owner/reports`, `/owner/templates`, `/owner/permissions`, `/owner/notifications`, `/owner/settings`, `/owner/support`
- **Admin Panel**: `/admin/dashboard`, `/admin/schools`, `/admin/schools/[id]`, `/admin/students`, `/admin/students/[id]`, `/admin/designer`, `/admin/templates`, `/admin/print-center`, `/admin/orders`, `/admin/orders/[id]`, `/admin/wallet`, `/admin/reports`, `/admin/sub-admins`, `/admin/notifications`, `/admin/settings`
- **Sub-Admin Panel**: `/sub-admin/dashboard`, `/sub-admin/schools`, `/sub-admin/students`, `/sub-admin/designer`, `/sub-admin/print-center`, `/sub-admin/orders`, `/sub-admin/reports`
- **School Data Entry Portal (Live Preview)**: `/school/form/CMA-LKO-2026-TOKEN`

## CR80 Print Center Calibration
- Card dimensions: **85.6 mm × 54 mm** (CR80 ISO/IEC 7810 ID-1)
- Sheet layout: **A4 (210 mm × 297 mm)**, **2 columns × 5 rows = 10 cards/sheet**
- In your browser print dialog, select **Paper: A4**, **Margins: None**, **Scale: 100%**, and **Background Graphics: Enabled**.
