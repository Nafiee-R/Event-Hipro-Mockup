# Master System Architecture & Functional Specification
## GHdD Experience Website & HIPRO Transformation Hub

---

## 1. Overall System Architecture

The digital ecosystem is architected as a **dual-portal Next.js 14 (App Router) full-stack web application** backed by a relational **libSQL / SQLite** database (`@libsql/client`), with strict separation between customer-facing commercial operations (**Portal A: GHdD Experience**) and internal enterprise portfolio transformation (**Portal B: HIPRO Transformation Hub**).

```
+-----------------------------------------------------------------------------+
|                        NEXT.JS 14 APP ROUTER + API LAYER                    |
+--------------------------------------+--------------------------------------+
|  PORTAL A: GHdD EXPERIENCE (Public)  |  PORTAL B: HIPRO TRANSFORMATION HUB  |
|  - / (Home: Djogja Living Culture)   |  - /hipro/login (Internal Auth)      |
|  - /pengalaman (Catalogue)           |  - /hipro (Portfolio Dashboard)      |
|  - /agenda (Event Calendar)          |  - /hipro/hotel (11-Hotel Directory) |
|  - /acara/[slug] (Experience Detail) |  - /hipro/hotel/[id]/* (Workspace)   |
|  - /booking/[session] (Checkout)     |    • diagnosis, bukti, aset,         |
|  - /1911-circle (Membership & Pass)  |      transformasi, business-case,    |
|  - /group-booking (Institutional)    |      kpi, aksi                       |
|  - /stories (Journal & Heritage)     |  - /hipro/segmentasi (2x2 Matrix)    |
|  - /about (GHdD Identity & FAQ)      |  - /hipro/intervensi (13-Cat Lib)    |
|  - /pesanan (My Bookings & E-Ticket) |  - /hipro/replikasi (Case Studies)   |
|                                      |  - /hipro/pengguna (RBAC & Audit)    |
|                                      |  - /admin/acara (GHdD Experience Ops)|
+--------------------------------------+--------------------------------------+
|  Customer Cookie: djokja_customer    |  Staff Cookie: djokja_admin_session  |
|  (HMAC-SHA256 signed, HttpOnly)      |  (HMAC-SHA256 + DB role re-check)    |
+--------------------------------------+--------------------------------------+
|                   DATA & PERSISTENCE LAYER (libSQL / SQLite)                |
|  • Experience Domain: venues, experience_products, experience_elements,     |
|    events, performers, event_gallery, customers, bookings, tickets,         |
|    passport_stamps, promo_codes, group_inquiries, stories                   |
|  • HIPRO Domain: hotels (11), hotel_financials, diagnosis_assessments,      |
|    evidence_records, hotel_segmentations, strategic_interventions,          |
|    transformation_plans, asset_productivity, business_cases, kpi_records,   |
|    action_items, replication_cases, admins, audit_logs                      |
+-----------------------------------------------------------------------------+
```

### Architectural Boundaries & Security Separation
- **Zero shared session cookies**: `djokja_customer_session` and `djokja_admin_session` are cryptographically isolated.
- **No external live claims**: Payment, Himbara bank privileges, WhatsApp, PMS, and CRM integrations operate as clearly labeled **simulated/prototype** workflows.
- **Data integrity discipline**: Every metric in Portal B carries a `claim_type` badge (`Actual (Verified)`, `Preliminary / Needs Reconciliation`, `Assumptions`, `Modeled`, `Target`, `Hypothesis`, `Data Not Available`).

---

## 2. Two-Portal User Flow

### Portal A — Customer Journey (`GHdD Experience`)
`Discover (Home / Stories)` → `Explore (Catalogue / Calendar)` → `Select Integrated Experience (80/10/10 Detail)` → `Book & Apply Promo (1911 Circle / Himbara / Creator Code)` → `Pay (Simulated Checkout)` → `Receive E-Ticket & QR` → `Attend & Collect 1911 Heritage Passport Stamp` → `Follow-up & Return (Series Pass / Bring Your Circle)`.

### Portal B — Internal Transformation Flow (`HIPRO Transformation Hub`)
`Login (RBAC)` → `Portfolio Dashboard (11 Hotels)` → `Select Property (GHdD Pilot or 10 Others)` → `6-Dimension Diagnosis + Evidence Register` → `2x2 Portfolio Segmentation` → `Select Strategic Interventions` → `Build Transformation Workspace & Financial Business Case (Best/Base/Downside)` → `HIPRO Management Review & Approval` → `Execute Action Plan, Asset Productivity & KPI Scorecard` → `Publish to Knowledge & Replication Library`.

---

## 3. Detailed Sitemap

### Portal A: GHdD Experience (Public)
| Route | Page | Purpose |
| :--- | :--- | :--- |
| `/` | Home | Grand theme (*Djogja Living Culture*), *Beyond Hotel. Beyond Stay. Experience Djogja.*, featured experiences, upcoming schedule, 3 integrated pillars, venues, stories. |
| `/pengalaman` | Experience Catalogue | Browse by pillar (*Raga Teduh*, *Nada, Rupa & Cerita*, *Jejak Kriya*), search, price/venue filters, 80/10/10 composition badges. |
| `/agenda` | What's On / Event Calendar | Monthly, weekly, and list views; filter by pillar, date, category, venue, price; upcoming & past events; availability status. |
| `/acara/[slug]` | Experience Detail | Description, heritage story, 80/10/10 main + supporting elements, schedule/venue, price/slots, facilitator, inclusions, T&C, Book CTA. |
| `/booking/[session]` | Booking & Payment | Session & participant selection, 1911 Circle / Himbara / Creator Affiliate / Series Pass promo application, simulated payment, E-ticket QR. |
| `/1911-circle` | The 1911 Circle & Loyalty | Membership tiers, benefits, 1911 Heritage Passport stamp tracker, Experience Series Pass, Himbara proposed privileges, Bring Your Circle referral. |
| `/group-booking` | Group & Private Booking | University, corporate, community, and private event packages; inquiry form + WhatsApp CTA. |
| `/stories` & `/stories/[slug]` | Stories & Journal | Heritage stories, artist profiles, wellness knowledge, cultural interpretation, event documentation. |
| `/about` | About & Contact | *Djogja Living Culture*, GHdD 1911 heritage identity, Malioboro/Sudirman location, access, FAQs, contact. |
| `/pesanan` | My Bookings | Customer booking lookup, E-ticket QR view, cancellation/management. |

### Portal B: HIPRO Transformation Hub (Internal)
| Route | Module | Purpose |
| :--- | :--- | :--- |
| `/hipro/login` | Internal Login | Role-based staff authentication with quick demo role switcher. |
| `/hipro` | Portfolio Dashboard | 11-hotel KPIs (Revenue, GOP, EBITDA, Occ, ADR, RevPAR), Budget vs Actual, segmentation summary, transformation progress, risks, CSV export. |
| `/hipro/hotel` | Hotel Directory | All 11 HIPRO properties, search/filter, add/edit hotel profile, GM/PIC assignment, diagnosis & transformation status. |
| `/hipro/hotel/[id]` | Hotel Profile | Property overview, inventory, commercial assets, target segments, historical/financial baseline (with reconciliation flags). |
| `/hipro/hotel/[id]/diagnosis` | Hotel Diagnosis Center | 6-dimension standardized assessment, fact vs assumption vs hypothesis vs missing info, reviewer comments, 5 assessment statuses. |
| `/hipro/hotel/[id]/bukti` | Evidence & Data Register | Central repository with source, period, unit, PIC, validation status, and update history. |
| `/hipro/hotel/[id]/aset` | Asset Productivity | Ballroom, Courtyard, Pool, F&B + configurable assets; available vs booked hours, utilization %, rev/hour, margin, F&B attachment. |
| `/hipro/hotel/[id]/transformasi` | Transformation Workspace | 15-section transformation plan + 7-stage approval workflow (`Draft` → `Evaluated`). |
| `/hipro/hotel/[id]/business-case` | Financial & Business Case | Baseline, assumptions, CapEx, Payback, ROI, Best/Base/Downside scenarios, Actual vs Projected, TAM/SAM/SOM distinction. |
| `/hipro/hotel/[id]/kpi` | KPI & Performance Scorecard | 3-level KPIs (Portfolio, Hotel, Initiative/Dept) with formula, baseline, target, actual, trend, and status. |
| `/hipro/hotel/[id]/aksi` | Action Plan & Monitoring | Action items, PIC, dates, priority, milestones, %, dependencies, risks, Calendar & Gantt views. |
| `/hipro/segmentasi` | Hotel Segmentation | 2x2 matrix (Performance vs Potential), configurable thresholds/weights, documented rationale, incomplete-data guard. |
| `/hipro/intervensi` | Strategic Intervention Library | 13 categories, problem-to-intervention recommendation engine, investment/risks/KPIs, management decision gate. |
| `/hipro/replikasi` | Knowledge & Replication Library | 14-point case studies searchable by problem, asset, intervention, segment, outcome; standardize vs customize matrix. |
| `/hipro/pengguna` | Admin & User Management | User CRUD, 4-role RBAC assignment, hotel scoping, approval/data permissions, audit & change logs. |
| `/admin/acara` & `/admin/acara/[id]` | GHdD Experience Ops | Manage public experiences, sessions, capacities, schedule changes, and ticket check-ins. |

---

## 4. Role & Permission Matrix (RBAC)

| Capability / Module | `super_admin` (HIPRO Super Admin / Blueprint Creator) | `hipro_management` (HIPRO Management) | `hotel_gm` (Hotel GM / Property Admin) | `hotel_team` (Hotel Department Team) |
| :--- | :---: | :---: | :---: | :---: |
| Portfolio Dashboard (All 11 Hotels) | Full | Read + Export | Assigned Hotel Only | Denied (Dept/Task only) |
| Blueprint, Diagnostic Questions & KPI Templates | Create / Edit | Read | Read | Read |
| Hotel Directory (Add / Edit Profiles) | Create / Edit All | Read All | Edit Assigned Hotel | Read Assigned Hotel |
| Hotel Diagnosis Center | Full | Review & Validate | Complete & Submit (Assigned) | View Assigned / Contribute |
| Evidence & Data Register | Full | Validate | Upload & Manage (Assigned) | Upload Dept Evidence |
| Hotel Segmentation (Thresholds & Classification) | Configure & Classify | Review & Approve | View Assigned | Denied |
| Strategic Intervention Library | Manage Library | Approve Selection | Propose for Assigned | Read Only |
| Transformation Workspace & Business Case | Full | Review & Approve | Draft & Submit (Assigned) | View Assigned Tasks |
| Asset Productivity & KPI Scorecard | Full | Read All | Manage (Assigned) | Update Dept KPIs/Tasks |
| Action Plan & Implementation | Full | Review | Assign PIC & Monitor | Update Assigned Progress |
| Knowledge & Replication Library | Publish & Curate | Read All | Read & Submit Draft | Read |
| Admin, Users, Roles & Audit Logs | Full | Denied | Denied | Denied |
| GHdD Experience Ops (`/admin/acara`) | Full | Read | Manage (if permitted) | Check-in / Ops (if permitted) |

---

## 5. Page-by-Page Functional Specifications (Summary)

- **Portal A**: Every experience card and detail page explicitly displays its **Core Pillar (80%)** and **Two Supporting Pillars (10% + 10%)** under one unified SKU, ticket, and price. Booking flow supports 1911 Circle member pricing, Himbara cardholder promo codes (labeled *Proposed Partnership*), Heritage Passport stamp issuance upon check-in, and Creator Affiliate attribution codes.
- **Portal B**: Every hotel workspace enforces `canAccessHotel(staff, hotelId)` on both Server Components and API routes. Financial figures for GHdD from preliminary coaching/immersion (e.g., Occupancy 35.2% vs 39.3% budget, F&B loss Rp2.39B, GOP -Rp3.94B vs +Rp23.9B budget) are explicitly tagged `Preliminary / Needs Reconciliation` with original source & period. Modeled opportunities (e.g., Rp1.3B annual F&B illustration, SOM Rp4.41B) are separated from realized ticket/F&B revenue.

---

## 6. Database & Entity Relationship Proposal

Core tables in `src/lib/db.ts`:
- **Portal A**: `venues`, `experience_products` (1:N `experience_elements`), `events` (linked to `product_id` & `venue_id`), `performers`, `event_gallery`, `customers`, `bookings` (linked to `customer_id`, `event_id`, `promo_code`, `affiliate_code`), `tickets` (QR code + check-in status), `passport_stamps`, `group_inquiries`, `stories`.
- **Portal B**: `hotels` (11 properties, `is_pilot`), `hotel_financials` (`claim_type`, `period`, `source`), `diagnosis_assessments` (6 dimensions, `status`, `claim_type`), `evidence_records` (+ update history), `hotel_segmentations` (`performance_score`, `potential_score`, `quadrant`, `rationale`), `strategic_interventions` (13 categories), `transformation_plans` (7 workflow statuses), `asset_productivity` (configurable per hotel), `business_cases` (Best/Base/Downside + Actuals), `kpi_records` (3 levels), `action_items` (Gantt/Calendar), `replication_cases` (14-point structure), `admins` (4 roles + `assigned_hotel_id`), `audit_logs`.

---

## 7. Dashboard Metric Definitions

- **Occupancy (%)**: `(Sold Room Nights / Available Room Nights) × 100`.
- **ADR (Rp)**: `Room Revenue / Sold Room Nights`.
- **RevPAR (Rp)**: `Room Revenue / Available Room Nights` (or `Occupancy × ADR`).
- **GOP (Rp & %)**: `Total Revenue - Departmental & Undistributed Operating Expenses`.
- **Asset Utilization Rate (%)**: `(Booked Operating Hours / Total Available Operating Hours) × 100`.
- **Revenue per Available Hour (RevPAH)**: `Asset Gross Revenue / Total Available Operating Hours`.
- **Contribution Margin (%)**: `((Experience Revenue - Direct Variable Costs) / Experience Revenue) × 100`.
- **Incremental Promo Lift**: Net bookings & contribution margin from `1911 Circle`, `Himbara`, `Series Pass`, and `Creator Affiliate` codes after discount cost.

---

## 8. Main Interaction Flows

1. **Experience Discovery to E-Ticket**: Browse `/pengalaman` → Filter by pillar/date → View 80/10/10 breakdown on `/acara/[slug]` → Book on `/booking/[session]` with promo/affiliate code → Simulated payment → QR E-Ticket generated in `/pesanan`.
2. **Staff Diagnosis to Transformation Approval**: `hotel_gm` logs into `/hipro/login` → Completes 6-dimension diagnosis & uploads evidence → `hipro_management` reviews & validates → `hotel_gm` drafts Transformation Plan & Business Case → Submits for approval → `hipro_management` approves (`Approved` → `In Progress`).
3. **RBAC & Isolation**: `hotel_gm` or `hotel_team` attempting to access `/hipro/hotel/[other_id]` receives a `403 Access Denied` view; `hotel_team` cannot access portfolio-wide financials or `/hipro/pengguna`.

---

## 9. Visual Design System

- **Portal A (GHdD Experience — Preserved Heritage Editorial Aesthetic)**:
  - Surfaces: Deep Ink (`#12100E`), Panel (`#1C1815`), Elevated (`#26201B`).
  - Accents: Muted Brass/Gold (`#E1B878`), Warm Ivory (`#F6EFE3`), Warm Gray (`#C8C1B7`), Deep Forest (`#1B3B2B`), Burgundy (`#6B2737`).
  - Typography: `Cormorant Garamond` (editorial serif headings) + `Source Sans 3` (clean readable body).
- **Portal B (HIPRO Transformation Hub — Enterprise Strategy Platform)**:
  - Structured executive layout with forest-green/charcoal/ivory/muted-gold accents, clear data-claim badges (`Verified`, `Preliminary`, `Assumptions`, `Modeled`, `Missing`), dense comparison tables, 2x2 segmentation matrix, and Gantt/scorecard views.

---

## 10. Implementation Roadmap

1. **Phase 1 — Foundation & RBAC Overhaul**: Update `StaffRole` to the 4 brief-mandated roles (`super_admin`, `hipro_management`, `hotel_gm`, `hotel_team`), update `auth.ts`, `hiproPageGuard.tsx`, `hiproSeed.ts`, and `audit_logs`.
2. **Phase 2 — Portal A Adaptation**: Align all public copy, metadata, header/footer, hero, 80/10/10 pillar cards, 1911 Circle, Heritage Passport, Series Pass, Himbara proposed perks, and Creator Affiliate tracking to **GHdD Experience: Beyond Hotel. Beyond Stay. Experience Djogja.** while preserving the existing visual design & vibes.
3. **Phase 3 — Portal B Total Overhaul**: Restore and expand full HIPRO Transformation Hub navigation (`HiproSidebar`) and all 13 modules (Portfolio Dashboard, 11-Hotel Directory, 6-Dim Diagnosis, Evidence Register, 2x2 Segmentation, 13-Cat Intervention Library, Transformation Workspace, Asset Productivity, Financial Business Case, 3-Level KPI Scorecard, Action Plan Gantt/Calendar, Replication Library, User & Audit Management).
4. **Phase 4 — Verification**: Typecheck (`tsc --noEmit`), database seed verification, production build (`npm run build`), and automated end-to-end verification across both portals and all 4 roles.
