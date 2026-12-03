# SUPER M ERP

نظام إدارة المبيعات والمشتريات والمخزون والحسابات لشركة **SUPER M** (أجهزة كهربائية + متاجر إلكترونية).
Single-owner ERP: Next.js (App Router) + TypeScript + Tailwind + Supabase (PostgreSQL, Auth). Arabic/RTL by default, EGP, `DD/MM/YYYY`.

## Single-admin design (important)
- **One account only.** Enforced by the database itself: a trigger on `auth.users` (`single_admin_guard`) rejects any second user. Also turn off public sign-ups in Supabase.
- No roles, no permissions tables, no employee management. Every table has one RLS policy: `authenticated` = the admin.
- Ledger tables (`stock_balances`, `stock_movements`, `journal_*`, `payments`, `audit_logs`) are **read-only to the app**; only the SQL posting functions can write them.
- Audit log: triggers record insert/update/delete on all business tables (old + new values, actor, time). Audit rows can't be edited or deleted.

## Honest status (nothing below is faked)

| Area | Status |
|---|---|
| Schema (all tables, constraints, indexes, RLS), seed, chart of accounts | **Written — not yet executed** (see "Verification") |
| Posting engine: purchase invoice, direct sales invoice, payments, expenses (SQL) | **Written — not yet executed** |
| Weighted-average costing, negative-stock block (setting), idempotent posting, immutable posted docs/ledgers | **Written — not yet executed** |
| Login (single admin), route protection, RTL shell, sidebar, top bar, search | Written |
| Dashboard (live from ledger via `dashboard_summary()`) | Written |
| Products: list/search/pagination, create (RHF + Zod + server re-validation), detail with stock history | Written |
| Customers & Suppliers: list, create, balances from ledger | Written |
| Categories & Brands UI, Settings UI | Pending (Phase 1 remainder) |
| Purchase / Sales invoice screens, A4 print + PDF, POS, marketplace order entry, inventory & ledger screens | Pending (Phase 2) — SQL for purchase/sales posting exists |
| Marketplace order posting + settlement functions, statements, cash/bank, payments UI, expenses UI | Pending (Phase 3) — tables exist; `record_payment`/`post_expense` exist |
| Returns (sales/purchase), cancellation/reversal functions, opening-balance journal, reports, Excel import/export, audit viewer | Pending (Phase 4) — tables exist |
| Tests | **None yet** |

## Verification — please read
This was authored in a sandbox **without network access**: `npm install`, `tsc`, `next lint`, `next build` and a Postgres instance were unavailable, so **none of the code has been compiled, type-checked, linted, or run**, and the SQL has not been executed. Expect small fixes on first run. Dependency versions in `package.json` are my best choice and were not verified against the registry. First thing to do:
```bash
npm install && npm run typecheck && npm run lint && npm run build
```

## Setup
1. Create a Supabase project. **Authentication → Providers → Email → disable "Allow new users to sign up"** (after step 3).
2. SQL Editor: run, in order, `supabase/migrations/0001_schema.sql`, `0002_functions.sql`, then `supabase/seed.sql`.
   (If creating the trigger on `auth.users` is refused, run it as the `postgres` role, or rely on disabling sign-ups.)
3. Authentication → Users → **Add user** — this is the admin. A second user can't be created afterwards.
4. `cp .env.example .env.local` and fill in the URL and anon key.
5. `npm install && npm run dev` → http://localhost:3000

## Deploy (Vercel + Supabase)
Import the repo in Vercel, add the three env vars from `.env.example`, deploy. `SUPABASE_SERVICE_ROLE_KEY` is server-only; never prefix it with `NEXT_PUBLIC_`. Never commit `.env*` files.

## Defaults I chose (change freely)
- One warehouse ("المخزن الرئيسي"). Costing: weighted average (shipping + tax capitalised into inventory cost, shipping allocated by line value).
- Purchase tax is capitalised (no VAT accounts yet). Sales discounts post to contra-revenue `4900`.
- Cash and bank share one table (`cash_accounts.kind`), each linked to a chart-of-accounts asset account.
- Customer/supplier/marketplace balances are derived from tagged journal lines (traceable to documents), plus the opening balance.
- Negative stock is blocked; `company_settings.allow_negative_stock` is the single-owner override.
- Gross profit = revenue accounts net (sales − discounts − returns) − COGS, from the ledger — never "sales − cash collected".

See `docs/ARCHITECTURE.md` for the posting rules.
