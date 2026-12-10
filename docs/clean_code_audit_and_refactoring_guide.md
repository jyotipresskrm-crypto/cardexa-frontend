# CARDEXA Frontend — Clean Code & Industry Standards Audit Documentation

**Project:** CARDEXA (Next.js App Router + TypeScript + Tailwind CSS)  
**Scope Audited:** Complete `src/` codebase (**81 files**, **16,835 total lines**)  
**Standards Evaluated:** Clean Code (Robert C. Martin), SOLID Principles, React & Next.js App Router Best Practices, TypeScript Strictness, OWASP Web Security, WCAG 2.1 Accessibility, and Production Architecture Standards.

---

## 1. Executive Summary & Codebase Health Scorecard

CARDEXA ek bahut strong, feature-rich **prototype / MVP** hai. Iska TypeScript discipline, CR80 millimeter-accurate vector rendering, aur multi-portal domain modeling kaafi impressive hai. Lekin **production-grade Clean Code aur enterprise standards** ke hisaab se isme kuch major architectural bottlenecks hain — khaaskar God Components (`IDCardDesigner.tsx` alone **2,588 lines** ka hai), monolithic state (`mockStore.tsx`), hardcoded tenant IDs (`'adm-1'`), silent `|| array[0]` fallbacks, aur client-only auth guards.

| Standard / Category | Current Rating | Status | Primary Finding |
| :--- | :---: | :--- | :--- |
| **TypeScript Type Safety** | **9.0 / 10** | Strong | 81 files mein **0 `any` usages**; domain types well-defined hain |
| **Domain & Print Architecture** | **8.5 / 10** | Strong | Exact CR80/A4 mm math, idempotency design, aur clean route groups |
| **Clean Code (SRP, DRY, Size)** | **4.5 / 10** | Needs Work | 2,588-line God Component, repeated forms/helpers, aur dead `sub-admin` code |
| **State & Data Architecture** | **5.0 / 10** | Needs Work | Single monolithic Context store + direct UI coupling to `useMockStore` |
| **Security, Auth & RBAC** | **3.5 / 10** | Critical | Default logged-in state, logged-out guard bypass, `Math.random()` tokens, unsanitized SVG |
| **React & Next.js Practices** | **6.0 / 10** | Moderate | 14/17 forms without RHF+Zod, unnecessary `'use client'`, missing error/loading boundaries |
| **Accessibility (WCAG 2.1)** | **4.5 / 10** | Needs Work | Non-accessible modals, clickable `<div>`s, unlinked `<label>` tags |
| **Testing & Print Reliability** | **3.0 / 10** | Critical | 0 automated tests; fake (non-scannable) QR/Barcode; broken naive CSV parser |

---

## 2. Kya Cheez Abhi Sahi Hai (Strengths & Best Practices)

Refactoring start karne se pehle ye samajhna zaroori hai ki codebase mein **kaun si cheezein already standard ke hisaab se achhi hain**, taaki unhe preserve kiya ja sake:

1. **Zero `any` TypeScript Discipline:** Poore 16,835-line codebase mein ek bhi `: any` ya `as any` nahi hai. `src/types/index.ts` (330 lines) mein domain entities (`Student`, `School`, `IDCardTemplate`, `DesignerElement`, `PrintOrder`, `WalletTransaction`) cleanly typed hain.
2. **Thoughtful Multi-Tenant & Financial Domain Design:**
   - `submitNewStudent` (`src/services/api/mockStore.tsx`) mein `idempotencyKey` aur duplicate `admissionNumber` check ka concept already modeled hai.
   - "₹2 once per new student, ₹0 on edit/reprint" business rule + `editHistory` audit trail clearly enforced hai.
   - `src/services/api/client.ts` mein `Idempotency-Key` header aur `credentials: 'include'` already planned hai.
3. **Physical-Unit Vector Rendering (CR80 & A4):**
   - `src/constants/index.ts` mein exact CR80 (`85.6 × 54 mm`) aur A4 (`210 × 297 mm`) constants hain.
   - `PrintCenterModule.tsx` mein 2×5 imposition, duplex mirroring (`long_edge` / `short_edge` / `manual_duplex`), registration marks, cut guides, aur millimeter offset calibration production printing press workflow ke bilkul close hai.
4. **Reusable UI Primitives & Utility Layer:**
   - `src/lib/utils.ts` mein `cn()` (`clsx` + `tailwind-merge`), `formatINR`, `formatDate`, aur `buildWhatsAppLink` cleanly written hain.
   - `src/components/ui/Primitives.tsx` consistent design tokens (`Button`, `Badge`, `Card`, `StatCard`, `PageHeader`, `EmptyState`) provide karta hai.
5. **Centralized API Endpoint Registry:** `src/services/api/endpoints.ts` ne saare REST paths ek jagah centralized rakhe hain, jo backend integration ko easy banata hai.
6. **Good Start on Form Validation:** `login/page.tsx`, `register/page.tsx`, aur `contact/page.tsx` mein `react-hook-form` + `zod` properly use hua hai.

---

## 3. Kya Cheez Standard Nahi Hai (Detailed Audit Findings)

Neeche saare issues ko **Priority (`P0 Critical` → `P3 Low`)** aur **Standard** ke hisaab se categorize kiya gaya hai.

### A. Clean Code & SOLID Principle Violations

#### [P0] 1. God Components — Single Responsibility Principle (SRP) Violation
Clean Code guideline ke according ek React component ideal taur par **150–300 lines** ke andar rehna chahiye aur sirf ek responsibility handle karni chahiye. Aapke codebase mein kai files oversized hain:

| File | Total Lines | Responsibilities Mixed Together |
| :--- | :---: | :--- |
| `src/components/designer/IDCardDesigner.tsx` | **2,588** | Pointer drag/resize/rotate math, undo/redo history, keyboard shortcuts, 6 sidebar drawers, inline color picker & hex parser, file uploads, watermark controls, SVG export |
| `src/services/api/mockData.ts` | **1,914** | Seed data for 10+ entities + SVG avatar generator helper mixed in one file |
| `src/app/school-panel/[schoolId]/page.tsx` | **904** | Layout sidebar, header, auth/access gate, overview dashboard, student table, search/filter, add/edit modal, photo upload, 3D preview modal |
| `src/components/cards/SVGCardRenderer.tsx` | **876** | Core card renderer + fake QR/Barcode components + watermark stamp + interactive editor resize/rotate handles |
| `src/services/api/mockStore.tsx` | **792** | 12 independent domain states + business logic + audit logging + notifications inside one React Context |
| `src/components/modules/StudentsModule.tsx` | **722** | Table, pagination, filtering, bulk actions, CSV import/export, 3D preview modal, add/edit modal |
| `src/app/school/form/[token]/page.tsx` | **544** | Form state, WebRTC camera lifecycle, canvas capture, file upload validation, live preview, submission |
| `src/components/printing/PrintCenterModule.tsx` | **539** | Filtering, student selection, duplex imposition math, A4 sheet rendering, calibration panel |
| `src/components/modules/SchoolsModule.tsx` | **538** | School cards, filters, template picker gallery, panel access matrix, WhatsApp/clipboard actions |

**Impact:** Debugging slow hoti hai, merge conflicts badhte hain, aur ek chhote UI change se poora module re-render ya break ho sakta hai.

---

#### [P0] 2. Silent Fallback Bug (`|| array[0]`) — Fail-Fast Principle Violation
Codebase ki **13 files** mein ID/token lookup fail hone par silently `[0]` index ka record dikha diya jata hai:
- `src/app/school/form/[token]/page.tsx`: `const school = schools.find((s) => s.formToken === token) || schools[0];`
- `src/app/school-panel/[schoolId]/page.tsx`: `const school = schools.find((s) => s.id === params?.schoolId) || schools[0];`
- `src/app/admin/students/[id]/page.tsx`, `admin/orders/[id]/page.tsx`, `admin/schools/[id]/page.tsx`, `admin/dashboard/page.tsx`, `admin/wallet/page.tsx`, `admin/settings/page.tsx`, etc.

**Problem:** Agar koi galat ya expired token (`/school/form/INVALID-TOKEN`) ya non-existent student ID (`/admin/students/stu-999`) open kare, toh error/404 dikhane ke bajaye **School #1 ya Student #1 ka private data** load ho jata hai. Production mein yeh **data-leak bug** ban sakta hai.

---

#### [P0] 3. Hardcoded Tenant ID (`'adm-1'`) — DRY & Multi-Tenancy Violation
`'adm-1'` **17 UI/app files** mein directly hardcoded hai (`admin/dashboard/page.tsx`, `admin/orders/page.tsx`, `admin/schools/page.tsx`, `admin/students/page.tsx`, `admin/print-center/page.tsx`, `admin/reports/page.tsx`, `admin/wallet/page.tsx`, `admin/settings/page.tsx`, `admin/sub-admins/page.tsx`, `sub-admin/*`, `OrdersModule.tsx`, `SchoolsModule.tsx`, `DashboardShell.tsx`).

**Problem:** Agar second Printing Press Admin (`adm-2`, Priya Verma) login kare, toh bhi usko `adm-1` (Aarav Sharma) ka dashboard, schools, students, aur wallet dikhega. Active tenant ID hamesha `useAuth()` session context se aani chahiye.

---

#### [P1] 4. Architectural Contradiction & Dead Code (`sub-admin` Ghost Role)
`src/components/layout/DashboardShell.tsx` mein explicit comment hai:
> `// Clean 3-role architecture: Owner -> Admin -> School (No Sub-Admin role)`

Lekin codebase ki **21 files** mein abhi bhi `sub-admin` / `sub_admin` / `subAdmins` zinda hai:
- Routes: `src/app/sub-admin/*` (8 files), `src/app/admin/sub-admins/page.tsx`, `src/app/owner/sub-admins/page.tsx`
- Marketing & RBAC docs: `(public)/page.tsx`, `about/page.tsx`, `features/page.tsx`, `pricing/page.tsx`, `owner/permissions/page.tsx`
- Store & Auth: `mockStore.tsx`, `mockData.ts`, `authContext.tsx`, `types/index.ts`

**Clean Code Rule:** Dead code aur half-removed features codebase ko confuse karte hain. Decide karein: ya toh **3-role architecture** (`Owner → Admin → School`) lock karke `sub-admin` ko cleanly remove karein, ya phir `DashboardShell.tsx` aur `login/page.tsx` mein `sub_admin` ko properly integrate karein.

---

#### [P1] 5. DRY (Don't Repeat Yourself) Violations
- **Student Form 3 Jagah Duplicated Hai:** `school/form/[token]/page.tsx`, `school-panel/[schoolId]/page.tsx`, aur `StudentsModule.tsx` — teeno mein same student inputs (Name, Father's Name, Class, Section, Roll, Admission No, DOB, Blood Group, Mobile, Address) alag-alag likhe gaye hain.
- **Initials Extraction 5 Jagah Copy-Pasted Hai:** `.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()` 5 files mein repeated hai (`owner/admins/page.tsx`, `school/form/[token]/page.tsx`, `school-panel/[schoolId]/page.tsx`, `SchoolsModule.tsx`, `StudentsModule.tsx`).
- **Inline IIFE Inside JSX:** `IDCardDesigner.tsx` ke JSX ke andar `(() => { const normalizeHex = ...; const parseColor = ...; ... })()` likha hai — har render par helper functions re-create hote hain aur readability kharab hoti hai.
- **Repeated Browser Side-Effects:** `FileReader`, `navigator.clipboard.writeText`, aur `window.open(buildWhatsAppLink(...))` 8+ files mein directly repeat hue hain.
- **Magic Numbers & Mismatched Constants:**
  - `src/constants/index.ts` mein `A4.DEFAULT_MARGIN_TOP_MM = 10.5` hai, jabki `PrintCenterModule.tsx` mein `5.5` hardcoded hai (aur constant ka comment khud `5.5mm` bolta hai).
  - `mockStore.tsx` mein order amount `input.studentIds.length * 90` magic number hai.
  - `StudentsModule.tsx` mein CSV import silently `lines.slice(1, 11)` (max 10 rows) limit karta hai bina user ko bataye.

---

### B. Security, Auth & Production Standards (OWASP)

#### [P0] 6. Broken Client-Side Auth Guard & Default Logged-In State
- `src/services/auth/authContext.tsx`: `useState<AuthUser | null>(DEMO_USERS.admin)` — user bina login kiye hi `admin` ke roop mein logged-in rehta hai.
- `src/components/layout/DashboardShell.tsx`:
  ```ts
  const isUnauthorizedRole =
    Boolean(user) &&
    ((role === 'owner' && user?.role !== 'owner') ||
      (role === 'admin' && user?.role === 'school'));
  ```
  **Critical Flaw:** Jab `user === null` (logged out), tab `isUnauthorizedRole` `false` ho jata hai — yaani **logged-out user directly `/owner/dashboard` ya `/admin/dashboard` open kar sakta hai!**
- **No `src/middleware.ts`:** Next.js server/edge level par koi route protection nahi hai.

#### [P0] 7. Insecure Randomness (`Math.random()`) for Security Tokens
`Math.random()` **7 files mein 10 baar** use hua hai, including `createSchool` aur `regenerateSchoolToken` (`mockStore.tsx`). `Math.random()` cryptographically secure nahi hota. Public school form tokens (`formToken`) guessable hone par unauthorized student entries aur wallet drain ho sakta hai.

#### [P0] 8. Unsanitized SVG Upload (Stored XSS Risk)
`TemplatesModule.tsx` aur `IDCardDesigner.tsx` arbitrary `.svg` files accept karte hain. SVG files ke andar `<script>`, `<foreignObject>`, ya `onload="..."` payloads ho sakte hain. Jab yeh backend mein save hokar doosre admins/schools ke browser mein render honge, toh **Stored XSS** attack possible hai.

#### [P0] 9. Fake QR Code & Barcode Rendering (Real-World Functional Bug)
`src/components/cards/SVGCardRenderer.tsx` mein `VectorQR` aur `VectorBarcode` sirf ek simple string hash se decorative black rectangles draw karte hain — **ye actual QR Code ya Code-128 Barcode nahi hain**. Kisi bhi phone camera ya barcode scanner se ye scan nahi honge.

---

### C. React, Next.js & Performance Standards

#### [P1] 10. Form Validation Inconsistency (14 out of 17 Forms Lack Zod)
Codebase mein `react-hook-form` aur `zod` installed hain, lekin:
- **Sirf 3 forms** (`login`, `register`, `contact`) unhe use karte hain.
- **14 forms** manual `useState` + HTML `required` par chal rahe hain (no schema validation, no phone/date format checks, no `isSubmitting` double-click prevention).

#### [P1] 11. Monolithic Context Re-Render Bottleneck & Memory Bloat
- `MockStoreProvider` (`mockStore.tsx`) ek hi Context mein 12 slices rakhta hai. Kisi ek notification ko read mark karne par `IDCardDesigner`, `PrintCenterModule`, aur `StudentsModule` sab re-render hote hain.
- `IDCardDesigner.tsx` ke Undo/Redo stack (`history` up to 25 snapshots) mein poora `IDCardTemplate` `structuredClone` hota hai. Agar user ne 2–3 MB ki base64 background/watermark image upload ki hai, toh 25 undo steps RAM mein **50–75 MB+** hold kar sakte hain.
- `mockStore.tsx` mein `duplicateTemplate` `JSON.parse(JSON.stringify(found))` use karta hai jabki baaki jagah `structuredClone` — inconsistent cloning strategy.

#### [P1] 12. Subtle React State & Lifecycle Bugs
- **Stale Selection in `PrintCenterModule.tsx`:** `selectedStudentIds` sirf mount par initialize hota hai. School ya Class filter badalne par purane school ke student IDs selection state mein pade rehte hain.
- **Uncleaned `setTimeout`:** `ToastProvider.tsx` aur `school/form/[token]/page.tsx` (camera start) mein `setTimeout` unmount par clear nahi hota.
- **Next.js App Router Underutilization:**
  - `src/app/(public)/page.tsx` poora `'use client'` hai sirf FAQ accordion aur motion wrapper ke liye, jabki static SEO content Server Component hona chahiye.
  - Koi `error.tsx`, `loading.tsx`, ya `not-found.tsx` files nahi hain.
  - 6 files mein raw `<img>` tags use hue hain (jahan remote URLs aayenge wahan `next/image` aur optimization missing hai).
  - 4 jagah array index (`key={i}` / `key={idx}`) as React key use hua hai.

#### [P1] 13. Naive CSV Parser Bug (`StudentsModule.tsx`)
`handleCSVImport` `line.split(',')` use karta hai. Agar CSV mein address `"Gomti Nagar, Lucknow"` ho, toh columns shift ho jayenge aur galat data save hoga. Saath hi `lines.slice(1, 11)` silently sirf 10 rows import karta hai.

---

### D. Accessibility (WCAG 2.1 AA) Standards

#### [P2] 14. Non-Accessible Modals & Interactive Controls
- `Modal` (`src/components/ui/Primitives.tsx`): `role="dialog"`, `aria-modal="true"`, `Escape` key close, backdrop click close, focus trap, aur background scroll lock missing hai.
- **Clickable `<div>` Elements (4 occurrences):** `admin/sub-admins/page.tsx`, `IDCardDesigner.tsx` (layers), `FlippableIDCard.tsx` — keyboard users (`Tab` + `Enter`/`Space`) inhe operate nahi kar sakte.
- **Unlinked Labels:** `FieldLabel` mein `htmlFor` prop nahi hai, toh `<label>` aur `<input>` programmatically linked nahi hain.
- **Icon-Only Buttons:** Kai icon buttons par `aria-label` missing hai.

---

### E. Testing & Code Quality Tooling

#### [P1] 15. Zero Automated Test Coverage
Financial wallet logic (`₹2` deduction, idempotency, insufficient balance check, `₹0` on edit) aur print duplex ordering (`long_edge` vs `short_edge`) mission-critical hain, lekin koi unit ya integration test nahi hai.

---

## 4. Kya Cheez Kaise Fix Karein (Step-by-Step Refactoring Playbook)

### Fix 1: `IDCardDesigner.tsx` (2,588 LOC) ko Clean Modules mein Split Karein

Ek giant file ko `src/features/designer/` mein decompose karein:

```text
src/features/designer/
├── IDCardDesigner.tsx            # Orchestrator (~180 lines)
├── constants/
│   └── designerPresets.ts        # QUICK_SWATCHES, FONT_FAMILIES, CARD_THEMES
├── hooks/
│   ├── useDesignerHistory.ts     # Undo/redo stack (store elements/patches, not full base64 images)
│   ├── useCanvasPointer.ts       # Drag, 8-way resize, rotate, snap guides
│   └── useDesignerShortcuts.ts   # Ctrl+Z, Ctrl+Y, Ctrl+D, Delete, Arrow nudge
├── utils/
│   └── colorUtils.ts             # normalizeHex, parseColor, formatRgba (pure functions!)
└── components/
    ├── StudioHeaderBar.tsx       # Top toolbar (template switch, undo/redo, front/back, save)
    ├── ContextualToolbar.tsx     # Floating element formatting bar
    ├── LeftToolDrawer.tsx        # Vertical rail + switches between 6 sub-panels
    ├── drawers/
    │   ├── AddElementsDrawer.tsx
    │   ├── DynamicFieldsDrawer.tsx
    │   ├── ThemesDrawer.tsx
    │   ├── UploadDrawer.tsx
    │   ├── WatermarkDrawer.tsx
    │   └── LayersDrawer.tsx
    ├── DesignerCanvas.tsx        # Center zoom/flip/interactive SVG stage
    ├── InspectorPanel.tsx        # Right panel (size, position, rotation, opacity)
    └── ColorStudio.tsx           # Swatches + hex + opacity + Sketch/Wheel picker
```

**Pure utility extraction example (`colorUtils.ts`):**
```ts
export function normalizeHex(value: string): string | null {
  const hex = value.trim().toUpperCase();
  if (/^#[0-9A-F]{3}$/.test(hex)) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : null;
}

export function parseCssColor(value: string): { hex: string; opacity: number } {
  const hex = normalizeHex(value);
  if (hex) return { hex, opacity: 1 };
  const rgba = value.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i
  );
  if (!rgba) return { hex: '#000000', opacity: 1 };
  const toHex = (n: string) => Math.min(255, Number(n)).toString(16).padStart(2, '0');
  return {
    hex: `#${toHex(rgba[1])}${toHex(rgba[2])}${toHex(rgba[3])}`.toUpperCase(),
    opacity: Math.min(1, Number(rgba[4] ?? 1)),
  };
}
```

---

### Fix 2: Hardcoded `'adm-1'` Hatayein & Auth Guard Fix Karein

**1. `DashboardShell.tsx` mein logged-out user ko block karein:**
```tsx
// BEFORE (Bug: user === null bypasses guard!)
const isUnauthorizedRole =
  Boolean(user) &&
  ((role === 'owner' && user?.role !== 'owner') ||
    (role === 'admin' && user?.role === 'school'));

// AFTER (Fail-closed security)
useEffect(() => {
  if (!user) {
    router.replace('/login');
  }
}, [user, router]);

if (!user) return null; // ya <FullPageLoader />

const isUnauthorizedRole =
  (role === 'owner' && user.role !== 'owner') ||
  (role === 'admin' && user.role !== 'admin') ||
  (role === 'sub_admin' && user.role !== 'sub_admin');
```

**2. Dedicated `useActiveAdminId()` hook banayein:**
```ts
// src/services/auth/useActiveTenant.ts
import { useAuth } from './authContext';

export function useActiveAdminId(): string | undefined {
  const { user } = useAuth();
  if (!user) return undefined;
  return user.role === 'owner' ? undefined : user.adminId;
}
```
Ab har `admin/*` page par `adminScopeId="adm-1"` ke bajaye `const adminScopeId = useActiveAdminId();` use karein.

**3. Next.js `src/middleware.ts` add karein** (backend HttpOnly JWT/session cookie ke saath):
```ts
// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/owner', '/admin', '/school-panel'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsAuth = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  const sessionCookie = request.cookies.get('cardexa_session')?.value;
  if (!sessionCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/owner/:path*', '/admin/:path*', '/school-panel/:path*'],
};
```

---

### Fix 3: Silent `|| array[0]` Fallbacks ko Proper Not-Found Handling se Replace Karein

```tsx
// BEFORE (Dangerous silent fallback)
const school = schools.find((s) => s.formToken === token) || schools[0];

// AFTER (Fail-fast & explicit UX)
const school = schools.find((s) => s.formToken === token);
if (!school) {
  return (
    <EmptyState
      title="Invalid or Expired School Link"
      description="This data-entry link is no longer valid. Please request a fresh link from your printing press."
    />
  );
}
```
Same pattern `admin/students/[id]/page.tsx`, `admin/orders/[id]/page.tsx`, `admin/schools/[id]/page.tsx`, aur `school-panel/[schoolId]/page.tsx` mein apply karein.

---

### Fix 4: Monolithic `mockStore.tsx` ko Repository Pattern + Split Stores (ya TanStack Query) mein Convert Karein

Abhi saare UI components directly `useMockStore()` par tightly coupled hain. Jab backend (Node.js/Express/PostgreSQL) connect hoga, toh aapko **har component** edit karna padega.

**Clean Architecture Approach (Dependency Inversion Principle):**
1. **Repository Interface banayein** (`src/services/repositories/studentRepository.ts`):
   - `listStudents(filters)`
   - `submitNewStudent(payload, idempotencyKey)`
   - `updateStudent(id, patch)`
   - `bulkUpdateStatus(ids, status)`
2. **Do implementations rakhein:**
   - `mockStudentRepository` (jab `NEXT_PUBLIC_USE_MOCK_API=true`)
   - `httpStudentRepository` (jo `apiRequest()` call karega jab `NEXT_PUBLIC_USE_MOCK_API=false`)
3. **TanStack Query (`@tanstack/react-query`)** ya **Zustand** (with sliced stores: `useStudentStore`, `useWalletStore`, `useTemplateStore`) use karein taaki UI sirf `useStudents(filters)` jaise hooks call kare aur unnecessary global re-renders band ho jayein.

---

### Fix 5: Real Scannable QR/Barcode + SVG Sanitization

1. **QR Code & Barcode:**
   - Install: `npm install qrcode jsbarcode @types/qrcode`
   - `VectorQR` mein `QRCode.create(seed)` se real QR matrix modules render karein.
   - `VectorBarcode` mein `JsBarcode` se real Code-128 SVG bars generate karein.
2. **SVG Sanitization:**
   - Install: `npm install dompurify @types/dompurify`
   - Uploaded `.svg` file ko read karke `DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true, svgFilters: true } })` se clean karne ke baad hi data URL ya canvas mein inject karein.
3. **Cryptographically Safe IDs/Tokens:**
   - `src/lib/utils.ts` mein `Math.random()` ke bajaye `crypto.randomUUID()` use karein (aur production mein `formToken` hamesha backend se `crypto.randomBytes(24).toString('base64url')` se generate karein).

---

### Fix 6: Shared Utilities, Reusable Student Form, & Real CSV Parser

1. **Extract Shared Helpers (`src/lib/formatters.ts` & `src/hooks/`):**
   - `getInitials(name: string): string` — replaces 5 duplicate copies.
   - `useCopyToClipboard()` — centralizes clipboard + toast feedback.
   - `useImageUpload({ maxSizeMb: 5 })` — centralizes `FileReader`, MIME type validation, and size check.
2. **Extract Reusable `<StudentFormFields />` + Shared Zod Schema (`src/features/students/studentSchema.ts`):**
   - `school/form/[token]`, `school-panel/[schoolId]`, aur `StudentsModule` teeno same Zod schema aur form component share karenge.
3. **Fix CSV Import:**
   - Install `papaparse` (`npm install papaparse @types/papaparse`) taaki quoted commas (`"Gomti Nagar, Lucknow"`) properly parse hon.
   - Silent `slice(1, 11)` limit hata kar clear progress/batch limit UI dikhayein.
4. **Fix `A4.DEFAULT_MARGIN_TOP_MM`:**
   - `src/constants/index.ts` mein `DEFAULT_MARGIN_TOP_MM: 5.5` fix karein aur `PrintCenterModule.tsx` mein hardcoded numbers ki jagah `A4.DEFAULT_*` constants use karein.

---

### Fix 7: Accessibility (WCAG 2.1 AA) Upgrades

1. **Accessible `Modal`:** Ya toh `@radix-ui/react-dialog` use karein (recommended — automatic focus trap, `Esc` close, `aria-modal`, scroll lock), ya custom `Modal` mein `useEffect` se `Escape` listener + `role="dialog" aria-modal="true"` + backdrop click handler add karein.
2. **Semantic Interactive Elements:** Har clickable `<div>` ko `<button type="button">` mein convert karein (e.g., `FlippableIDCard.tsx`, layer items, sub-admin cards).
3. **Proper Label Binding:** `FieldLabel` mein `htmlFor?: string` prop add karein aur har input ko matching `id` dein.

---

### Fix 8: Server Components Optimization & Next.js Boundaries

- `src/app/(public)/page.tsx`: `'use client'` hata kar ise **Server Component** banayein; sirf FAQ accordion (`FaqAccordion.tsx`) aur animated hero preview ko chhote client components mein extract karein. Isse initial JS bundle aur SEO dono improve honge.
- Har route segment (`src/app/admin/`, `src/app/owner/`, `src/app/school/`) mein `error.tsx`, `loading.tsx`, aur `not-found.tsx` add karein.
- `PrintCenterModule.tsx` mein `useEffect` ya derived state use karke `selectedStudentIds` ko tab sync/reset karein jab `selectedSchoolId` change ho.

---

## 5. Recommended Target Folder Structure

Clean, scalable **Feature-Based Architecture** jo Next.js App Router ke saath best kaam karti hai:

```text
src/
├── app/                          # Thin routing layer ONLY (pages, layouts, loading, error, not-found)
│   ├── (public)/
│   ├── (auth)/
│   ├── owner/
│   ├── admin/
│   ├── school/
│   └── school-panel/
├── features/                     # Domain-driven feature modules (UI + hooks + schemas + services)
│   ├── auth/
│   ├── designer/                 # Split IDCardDesigner (canvas, drawers, inspector, history, pointer)
│   ├── students/                 # Shared StudentForm, Zod schema, StudentsTable, CSV importer
│   ├── schools/
│   ├── templates/
│   ├── printing/                 # PrintCenter, imposition math, calibration
│   ├── orders/
│   └── wallet/
├── components/
│   ├── ui/                       # Accessible primitives (Radix-backed Modal, Button, Input, Table)
│   ├── layout/                   # DashboardShell, PublicLayout
│   └── cards/                    # Pure SVGCardRenderer + FlippableIDCard + Real QR/Barcode
├── services/
│   ├── api/                      # client.ts, endpoints.ts
│   └── repositories/             # Mock & HTTP implementations behind clean interfaces
├── constants/                    # Exact CR80, A4, billing & UI constants (single source of truth)
├── hooks/                        # useCopyToClipboard, useImageUpload, useDebounce
├── lib/                          # cn, formatINR, formatDate, getInitials, sanitizeSvg
├── types/                        # Split by domain (auth.ts, student.ts, designer.ts, wallet.ts)
└── middleware.ts                 # Edge route protection
```

---

## 6. Prioritized 4-Week Refactoring Roadmap

### Phase 1 — Critical Security & Correctness (Week 1)
- [ ] **Decide on `sub-admin` role:** Remove all 21 `sub-admin` references (agar 3-role architecture final hai) ya properly wire karein.
- [ ] **Fix Auth Guard & Tenant Isolation:** `DashboardShell` fail-closed guard + `src/middleware.ts` + remove all 17 hardcoded `'adm-1'` occurrences via `useActiveAdminId()`.
- [ ] **Eliminate Silent `|| array[0]` Fallbacks:** 13 files mein proper Not Found / Invalid Token UI add karein.
- [ ] **Replace `Math.random()` Tokens:** Switch to `crypto.randomUUID()` (and server CSPRNG for `formToken`).
- [ ] **Sanitize Uploaded SVGs:** Add `DOMPurify` before rendering user-uploaded SVGs.

### Phase 2 — Clean Code Decomposition & DRY (Week 2)
- [ ] **Split `IDCardDesigner.tsx` (2,588 LOC)** into `src/features/designer/` hooks & sub-components.
- [ ] **Split `school-panel/[schoolId]/page.tsx` (904 LOC)** and `SVGCardRenderer.tsx` (876 LOC).
- [ ] **Extract Shared Utilities:** `getInitials`, `useCopyToClipboard`, `useImageUpload`, and fix `A4.DEFAULT_MARGIN_TOP_MM`.
- [ ] **Unify Student Form:** Single `<StudentFormFields />` + Zod schema reused across all 3 student entry flows.

### Phase 3 — Production Reliability, Forms & Accessibility (Week 3)
- [ ] **Real QR & Barcode:** Integrate `qrcode` + `jsbarcode` in `SVGCardRenderer.tsx` and test with physical phone/barcode scanners.
- [ ] **Migrate Remaining 14 Forms** to `react-hook-form` + `zod` with `isSubmitting` states.
- [ ] **Fix CSV Import:** Replace `line.split(',')` with `papaparse` and remove silent 10-row truncation.
- [ ] **Accessibility Audit:** Upgrade `Modal` to `@radix-ui/react-dialog`, link `FieldLabel` via `htmlFor`, replace clickable `<div>`s with `<button>`.
- [ ] **Add Next.js Boundaries:** `loading.tsx`, `error.tsx`, `not-found.tsx`, and convert `(public)/page.tsx` to a Server Component.

### Phase 4 — Scalable State Layer & Testing (Week 4)
- [ ] **Decouple State from `mockStore.tsx`:** Introduce Repository interfaces + TanStack Query (or sliced Zustand stores) so switching to Express/PostgreSQL requires zero UI rewrites.
- [ ] **Add Automated Tests (Vitest + React Testing Library):**
  - Unit tests for ₹2 wallet idempotency, insufficient balance rejection, and ₹0 edit rule.
  - Unit tests for A4 duplex slot ordering (`long_edge` vs `short_edge`), `resolveDynamicText`, and `parseCssColor`.
  - E2E smoke tests (Playwright) for Login → School Form Submit → Admin Approve → Print Center preview.
- [ ] **Enforce Quality Gates:** Configure strict ESLint (`eslint-plugin-jsx-a11y`, `no-unused-vars`), Prettier, and `tsc --noEmit` in CI/pre-commit hooks (Husky).
