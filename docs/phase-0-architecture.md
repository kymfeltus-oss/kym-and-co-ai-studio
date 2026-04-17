# Phase 0 — Architecture (Kym & Co. AI Film Studio)

## Product

A single Next.js (App Router) codebase with Supabase as the database. Talent records are attributed to **Kym The CEO**. Continuity for synthetic performers is enforced via immutable `model_seed` and `voice_id` on each AI actor.

## Non-negotiables (carried into later phases)

- No religious terminology in code, UI, variables, comments, or documentation.
- Immutable continuity fields per actor: `model_seed` (integer), `voice_id` (string).
- Agency royalty on qualifying rental bases: **10%** fixed rate (see `AGENCY_ROYALTY_RATE` in `lib/domain/models.ts`; implementation in `lib/utils/royalty.ts`).
- Production aspect ratios: **9:16**, **16:9**, **1:1**.

## Layering

| Area | Role |
|------|------|
| `src/app` | Routes, layouts, route handlers |
| `src/components` | UI; presentational vs feature splits in later phases |
| `src/features` | Vertical slices (talent, studio) — later |
| `src/lib` | Supabase clients, env, agency math, aspect helpers — later |
| `src/services` | Orchestration and domain rules — later |
| `src/hooks` | Client hooks — later |
| `lib/domain` | Domain models, mappers, validation (see `lib/domain/models.ts`) |

## Final target file tree (post–all phases; not all created in Phase 0)

```text
.
├── docs/
│   └── phase-0-architecture.md
├── public/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/                    # Route Handlers as needed
│   ├── components/
│   │   ├── ui/
│   │   └── production/
│   ├── features/
│   │   ├── talent/
│   │   └── studio/
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase/
│   │   └── agency/
│   │       └── royalty.ts          # 10% utility implementation
│   └── types/
│       └── (superseded by `lib/domain/models.ts` at repo root)
├── supabase/
│   ├── config.toml                 # optional, CLI
│   └── migrations/
├── .cursorrules
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Phase 0 boundary

Delivered: this document, SQL draft, TypeScript domain contracts, minimal tooling to run `typecheck` and `lint`.

Not delivered: Next.js app, Tailwind/Lucide UI, Supabase runtime wiring, API routes.

## Review questions before Phase 1

- Confirm table name `ai_actors` vs `actors` for public API naming.
- Whether `script_segments` must reference `scene_configs` (1:1) or stay production-level only.
