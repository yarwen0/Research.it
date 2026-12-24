---
version: 1
slug: "fe-main-app"
primary_target: "fe-main/app"
related_targets: ["fe-main/app/r","fe-main/app/editor","fe-main/app/graph"]
---

# Research.it web app

Scope: every route in `fe-main/app` (home and new run, live run, results workspace `/r/[id]`, `/graph/[project_id]`, `/editor`). Visitor mode: **Operate**.

Audience and job: researchers who run a topic to find gaps, read the evidence and draft a review; reviewers arriving from the README who need to understand the engine and see it work within a couple of minutes. Primary action: start a run; then read gaps, inspect papers, ask the papers.

Constraints: runs stream for minutes to half an hour; the free API wakes slowly; history lives in localStorage; survivable vs fatal errors must read differently; e2e suite expects one h1 per page, named buttons, `research-error` test id.

Added in this redesign: an Ask tab over `POST /api/projects/{id}/ask` (user-approved). A methods × datasets coverage matrix was considered and dropped: extraction does not merge dataset names across papers (`nyu`, `nyu_hand_pose_dataset`), so its empty cells would show false gaps. Each gap instead lists the papers read that share its keywords.

## Direction contract

THESIS: Every run is a lab-notebook entry: dated, numbered, written as it happens, every finding ruled off at the margin. Refuses the centered chat box with sparkles and blue-purple gradients that AI research tools ship.

OWN-WORLD: Eye-ease green paper ground (computation-notebook stock), near-white green-tinted sheets, a blue-black ink binding for the rail, blue-black ink text, pencil grey-green for secondary, one red margin rule, ballpoint blue for links, focus and selection. Graph-paper grid only under the citation graph. Archivo across widths: condensed caps for pre-printed field labels, normal width for reading, tabular figures for counts and times. Standard web controls throughout.

STORY: The visitor sees what the engine does in five numbered stages, types a topic, watches the run write itself into the notebook stage by stage with papers read so far, then lands on gaps first, with papers, graph, datasets, trends and Ask one tab away.

FIRST VIEWPORT: Ink rail left (brand, New run, notebook of past runs, Reviews, theme, API status). Main sheet: h1 and one-line explanation, the topic field as the dominant element under a TOPIC label hung in the margin, example topics, run-size segmented control, Start run as the primary action directly under the field. The five pipeline stages hang on their own margin rule in the facing column on wide screens (stacked under the form, they fall below a 900px fold) and follow the form on narrow ones.

FORM: Laboratory notebook, position 5 of 7 on the ordered list (seed:0dcce5ed8ae79e44). Signature move: the margin — a continuous red rule down each work column with entry numbers, timestamps and stage names hung to its left; run log, gaps (G1…) and Ask answers (Q1…) read as numbered entries.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
