# EventAI — AI Event Planner

An AI-powered event planning assistant that helps organizers plan events, discover vendors, manage budgets, and get GPT-driven recommendations through a chat interface.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/event-planner run dev` — run the frontend (port 19759)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `OPENAI_API_KEY` — OpenAI API key for AI chat

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + wouter + TanStack Query
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- AI: OpenAI GPT-4o-mini with streaming SSE
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — Drizzle schema files (events, vendors, bids, budgets, conversations, messages)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/event-planner/src/` — React frontend (pages/, components/)

## Architecture decisions

- SSE streaming for AI chat: `POST /api/openai/conversations/:id/messages` returns a `text/event-stream` with `{ content }` chunks and a final `{ done: true }` event
- OpenAI API key used directly (user-provided `OPENAI_API_KEY`) rather than Replit-managed integration
- Bidding marketplace uses join query to enrich bids with vendor name/category at query time
- `budgets` table has a unique constraint on `eventId` so upsert via `onConflictDoUpdate` works correctly
- System prompt maintains EventAI persona as an expert event planning assistant

## Product

- **Dashboard** — stats overview (total events, budget, vendors, pending bids) + recent events list
- **AI Planning Assistant** — multi-turn GPT chat with conversation history, SSE streaming responses, sidebar conversation management
- **Events** — create, view, edit, delete events with type, date, location, guest count, budget, theme
- **Event Detail** — full event info, vendor bids management (accept/reject), link to budget planner
- **Vendor Marketplace** — browse vendors by category, register new vendors, view ratings and contact info
- **Budget Planner** — per-event budget breakdown by category (venue, catering, photography, decoration, entertainment, misc) with visual progress

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before building
- The AI chat SSE endpoint must NOT use the generated React Query hook — use raw `fetch` + `ReadableStream` on the client
- `pnpm run build` needs `PORT` and `BASE_PATH` env vars set by the workflow; use `typecheck` for local validation

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
