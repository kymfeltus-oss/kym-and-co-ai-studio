# Kym & Co. AI Film Studio

Professional studio software for **social Shorts**, **widescreen film**, and **square ads**—with a continuity engine that keeps every AI performer visually and audibly consistent from script to final render.

Agency roster and production policy are managed under a single, hardcoded authority: **Kym The CEO**.

---

## 1. Product overview

| Track | Use case |
|--------|-----------|
| **Social (Shorts)** | Vertical-first 9:16 workflows, script lines with performance cues, scene-level lighting and camera presets. |
| **Film** | 16:9 productions with continuity plans that bind cast identity to each scene. |
| **Ads** | Square 1:1 deliverables sharing the same roster and royalty model. |

The **Studio** UI (`/studio`) provides production dashboards, a script editor (including drag-and-drop ordering), scene continuity mapping, and a read-only talent gallery that surfaces immutable identity fields.

---

## 2. Technical continuity (“continuity locking”)

Generative pipelines depend on **stable anchors** so talent does not drift between scenes or sessions.

- **`model_seed`** — Integer seed locked at actor creation; treated as read-only in the domain and never updated through scene configuration.
- **`voice_id`** — Provider voice key, also immutable after creation.
- **Scene configuration** — `SceneConfig` stores only **lighting** and **camera** choices per scene slot; it does **not** mutate seeds or voice IDs. Continuity plans aggregate `SceneConfig` with joined `AiActor` rows so downstream generators (e.g. video/audio APIs) receive a single, typed snapshot: **ProductionContinuityPlan**.

Aspect-ratio policy (e.g. restricting **Full Wide** on 9:16) lives in `src/lib/validation/scene-aspect-policy.ts` and is enforced in continuity use cases and the Studio UI.

Key code locations:

- Owner context: `lib/config/identity.ts` (`STUDIO_CONFIG`, `MANAGER_HANDLE`)
- Domain & presets: `lib/domain/`, `lib/domain/continuity-presets.ts`
- Use cases: `lib/use-cases/script.ts`, `lib/use-cases/continuity.ts`
- Persistence: `lib/persistence/prisma-studio-repo.ts`
- Prisma schema: `prisma/schema.prisma`

---

## 3. Agency economics (10% royalty)

Rental and revenue math use a **fixed 10% agency royalty** on qualifying bases. The rate is defined once as `STUDIO_CONFIG.AGENCY_ROYALTY_RATE` (`0.1`) and reused by royalty utilities (`lib/utils/royalty.ts`) and domain types. This keeps CFO-level constraints explicit and auditable in code review.

---

## 4. Setup (Next.js, Prisma, Supabase)

### Prerequisites

- Node.js 20+ recommended  
- PostgreSQL (local or hosted, e.g. Supabase)

### Environment

1. Copy `.env.example` to `.env.local` and set at least:
   - `DATABASE_URL` — PostgreSQL connection string for Prisma
   - Supabase variables if you use `src/lib/supabase` helpers (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, etc.)

2. Install dependencies:

   ```bash
   npm install
   ```

   `postinstall` runs `prisma generate`. If install scripts fail on Windows paths containing `&`, use `npm install --ignore-scripts` and then `npm run db:generate`.

3. Apply database schema:

   ```bash
   npm run db:migrate
   ```

   Or run Prisma migrations against your database URL.

4. Start the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000); **Studio** is at `/studio`.

### Build & deploy notes

- Studio routes use **`dynamic = "force-dynamic"`** so pages that call Prisma are not statically generated at build time without a database.
- Production builds require a valid `DATABASE_URL` when Next.js collects data for dynamic routes.

---

## Scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Development server |
| `npm run build` | `prisma generate` + production build |
| `npm run start` | Production server |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint (`src/**`, `lib/**`) |
| `npm test` | Vitest unit tests |
| `npm run compliance` | Neutrality keyword scan (`src/`, `lib/`) |
| `npm run validate` | **Sequential gate:** typecheck → lint → test → compliance (uses `npm-run-all`; safe on Windows) |
| `prepare` | Husky (installs Git hooks when `.git` is present) |

**Git hooks:** `.husky/pre-push` runs `npm run validate` so pushes are blocked if typecheck, lint, tests, or the neutrality scan fail. After `git init` or cloning, run `npm install` once to link hooks.

Path aliases: `@/*` → `src/*`, `@lib/*` → `lib/*`.

---

## Compliance & brand

- **Owner identity:** `"Kym The CEO"` — single source in `lib/config/identity.ts`; do not accept user input for owner scope.
- **Neutrality:** No religious terminology in presets, UI copy, or internal comments in shipped paths. Run `npm run compliance` locally or in CI.
- **Immutability:** `model_seed` and `voice_id` are not editable via scene or script APIs; UI shows them as read-only where displayed.

---

## Repository layout

| Area | Role |
|------|------|
| `lib/` | Domain models, validation, use cases, Prisma studio repository |
| `src/app/` | Next.js App Router pages (including `/studio`) |
| `src/components/studio/` | Studio UI components |
| `prisma/` | Schema and SQL migrations |
| `scripts/` | Tooling (e.g. compliance check) |

---

## License

Private / all rights reserved unless otherwise specified by the repository owner.
