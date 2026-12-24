# Research.it — Frontend

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white) ![Vitest](https://img.shields.io/badge/tested_with-vitest-6E9F18?logo=vitest&logoColor=white)

Next.js 16 (App Router) web client for the [Research.it](../README.md) research gap
discovery engine. It starts a run and follows it stage by stage as it streams,
then opens the result as a workspace: the gaps found, every paper read with its
extracted record, the citation graph, datasets, trend charts, cited answers to
questions about the papers, and a LaTeX editor for the generated reviews.

The interface is designed as a lab notebook: eye-ease green paper, blue-black
ink, and a red margin rule down each column, with runs, gaps and answers
numbered in the margin. `PRODUCT.md` (repo root) records who it is for.

## Requirements

- Node **20.9+** (22 LTS recommended)
- [pnpm](https://pnpm.io/) (see `packageManager` in `package.json`)
- A running [backend](../be-main/README.md) (default `http://127.0.0.1:8000`)

## Setup

```bash
pnpm install
cp .env.example .env.local     # optional — only to override the backend URL
pnpm dev                        # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Development, production build, production server |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (flat config; Next 16 removed `next lint`) |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm generate:api-types` | Regenerate `lib/api-types.ts` from the backend schema |

## Tests

Unit tests ([Vitest](https://vitest.dev/)) cover the pure helpers in `lib/`.
End-to-end tests ([Playwright](https://playwright.dev/)) drive the real UI
with the backend stubbed at the network layer, so neither needs an API
running:

```bash
pnpm test        # units
pnpm test:e2e    # end-to-end
```

## Configuration

| Variable                   | Default                  | Purpose                        |
|----------------------------|--------------------------|--------------------------------|
| `NEXT_PUBLIC_API_URL`      | `http://127.0.0.1:8000`  | Base URL of the backend API.   |
| `NEXT_PUBLIC_SITE_URL`     | (unset)                  | Canonical site URL for Open Graph / Twitter metadata. |

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS over theme tokens in `app/globals.css` (light and dark), Radix dialog primitives
- **Type:** Archivo (variable width) and JetBrains Mono, via `next/font`
- **Charts:** MUI X Charts, Nivo (heatmap), react-google-charts (sankey), d3-cloud (word cloud), on a palette checked for colour-vision deficiency in both themes
- **Graph:** Sigma (WebGL) + Graphology with a ForceAtlas2 layout
- **Editor:** Monaco (`@monaco-editor/react`) for LaTeX
- **Data flow:** Server-Sent Events consumed by a custom `StreamHandler`
- **Types:** generated from the backend's OpenAPI schema into `lib/api-types.ts`
- **Testing:** Vitest (units), Playwright (e2e, backend stubbed)

## Pages

| Route                   | Description                                                        |
|-------------------------|--------------------------------------------------------------------|
| `/`                     | Start a run, follow it live, and open the result when it finishes. |
| `/r/[id]`               | A saved run's workspace: gaps, papers, graph, datasets, trends, Ask, log. |
| `/graph/[project_id]`   | A run's citation graph, full screen.                               |
| `/editor` `/editor/[id]`| LaTeX editor for generated reviews, with the compiled PDF beside it. |

Runs and reviews are saved in the browser's localStorage, so `/r/[id]` opens
only in the browser that ran it.

## Project structure

```
fe-main/
├── app/
│   ├── page.tsx            Home: new run, live run, finished run
│   ├── layout.tsx          Root layout, fonts, theme
│   ├── globals.css         Theme tokens (light and dark) and the notebook margin
│   ├── r/                  A saved run
│   ├── graph/              Full-screen citation graph
│   ├── editor/             LaTeX review editor
│   └── _components/
│       ├── shell/          App shell and the rail of past runs
│       ├── run/            New-run form, live progress, the run hook
│       ├── workspace/      The finished run's tabs
│       ├── graph/          Citation graph (Sigma)
│       ├── charts/         Trend charts
│       └── editor/         Monaco editor and PDF preview
├── components/
│   ├── notebook/           Margin entries, tabs, tags
│   └── ui/                 Button, dialog, sheet, input
├── lib/
│   ├── api.ts              Backend client (research, graph, ask, reviews, LaTeX)
│   ├── api-types.ts        Generated from the backend's OpenAPI schema
│   ├── stream_handler.ts   SSE parsing and dispatch
│   ├── run-progress.ts     A run's stages, read off its event stream
│   ├── papers.ts           A run's papers flattened for display
│   ├── response-store.ts   Saved runs (localStorage)
│   └── review-store.ts     Saved reviews (localStorage)
└── e2e/                    Playwright specs
```

## How it connects

`lib/api.ts` posts to `POST /api/research` and streams the SSE response through
`lib/stream_handler.ts`, which dispatches typed status updates (`processing`,
`progress`, `success`, `error`, `completed`) to the UI. Completed runs expose a
`project_id` used to fetch the citation graph via `GET /api/graph/{project_id}/`
and to ask the papers questions via `POST /api/projects/{project_id}/ask`.

The run itself executes as a background job on the backend, so losing the
connection stops the streaming, not the work. Every event carries a `job_id`
and `sequence`; `resumeResearch()` reconnects at
`/api/jobs/{job_id}/events?after={sequence}` and picks up from there.

Request and response types are generated from the backend's OpenAPI schema, so
a change to a FastAPI model surfaces here as a TypeScript error rather than a
runtime shape mismatch. Regenerate with `pnpm generate:api-types`; CI fails if
the committed types drift.
