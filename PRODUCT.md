# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **Researchers and students** who run a topic to find open problems worth working on, read what the run collected, ask questions of those papers, and draft a literature review. They come back, and their runs are kept in the browser.
- **Reviewers, recruiters and engineers** who arrive from the GitHub README's "Try it live" link, run a small topic, and decide within a minute or two whether the pipeline is real and well built.

## Product Purpose

Research.it is a research gap discovery engine. Given a topic, it expands it into sub-topics, searches arXiv, reads each PDF, extracts a structured record per paper (problem, methods, datasets, assumptions, limitations, future work), builds a citation and authorship graph, finds gaps, and phrases them as suggested papers. It also charts trends across the papers, indexes their passages so they can be questioned with cited answers, and drafts a cited literature review in LaTeX.

Success: a visitor goes from a topic to a credible list of gaps, and can inspect the papers and passages behind them.

## Positioning

Gaps are found by a symbolic gap finder over the structured extractions (method transfer, dataset transfer, limitation pressure, unmet future work), not by asking an LLM to brainstorm; the LLM only phrases what the finder decided. Answers about the papers cite the passages behind every claim and say so when the papers do not contain the answer.

## Operating Context

- A run streams its progress over Server-Sent Events. Fast runs take minutes; a 10-topic run takes about 30 minutes on the free host.
- The API is hosted free and sleeps when idle, so the first request can take about a minute while it wakes. The frontend pings it on load and during long streams.
- Runs are saved only in the browser's localStorage (up to 50). There are no accounts.
- The LaTeX editor sends the document to the backend, which compiles it to a PDF.
- Hosting: Vercel (frontend), Render free tier (API), Neon (Postgres with pgvector).

## Capabilities and Constraints

- Run sizes: Fast (2 topics × 2 papers), Medium (5 × 5), Slow (10 × 5).
- A finished run returns its topics; every paper read (title, authors, date, PDF link, topic, and the normalized problem, methods, datasets, assumptions, limitations and future work); suggested papers (title, keywords, abstract; the payload does not link a suggestion to the gap behind it); trend chart configurations; a dataset summary; and a project id.
- Citation graph per project: paper and author nodes, citation and authorship edges, papers the run read versus papers they cite.
- Ask: `POST /api/projects/{id}/ask` returns an answer citing sources as `[S1]`, the sources, whether evidence was insufficient, whether the answer is grounded, and passages withheld as possible prompt injection. It is a single JSON response, not a stream.
- Reviews: `/api/create_review` streams generation; `/api/latex/compile` returns a PDF.
- A run reports two kinds of error: ones it survives (one unreadable paper, arXiv throttling after papers were read) and fatal ones. The UI must tell them apart.
- Not built: file attachment (the paperclip is a placeholder), the multi-agent assistant UI, auth. A pricing page was removed on purpose and must not return.
- Terms used in the product: run, topic, paper read, reference paper, gap, suggested paper, review.

## Brand Commitments

- Name: **Research.it**.
- Existing logo: `fe-main/public/logo.png` (a triangle of connected nodes around a peak). Whether it stays as the mark is undecided.
- "Built at Hatchathon 2025."

## Evidence on Hand

- Real run output: `be-main/data/processed_papers_hand_pose_estimation_from_depth_images_20261127_233027.json` (50 papers) and the diffusion-models-for-pose-transfer runs beside it.
- README screenshot: `docs/images/graph-and-gaps.png`.
- Benchmarks: `be-main/evals/` (gap detection, retrieval, cited answers).
- No users, testimonials, customer logos or usage numbers exist. Do not invent them.

## Product Principles

1. **Show the evidence.** A gap or answer is only as credible as the papers and passages it can point to, so they stay one step away.
2. **Make a long run legible.** The visitor always knows which stage is running, what has been found so far, and that a slow free host is not a broken one.
3. **Quiet for what a run survives, loud for what ends it.** A fatal error says what happened and what to do next.
4. **Explain once, then get out of the way.** A first-time visitor understands what the engine does before running it; a returning researcher goes straight to work.
5. **Be honest about limits.** The host sleeps, history lives in one browser, and gaps are machine-suggested.

## Accessibility & Inclusion

Target WCAG 2.1 AA. The end-to-end suite already requires at most one `h1` per page and an accessible name on every button. An unmerged branch, `origin/a11y-pass`, adds WCAG scans to CI.
