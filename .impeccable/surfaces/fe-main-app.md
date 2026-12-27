---
version: 1
slug: "fe-main-app"
primary_target: "fe-main/app"
related_targets: ["fe-main/app/r","fe-main/app/editor","fe-main/app/graph"]
---

# Research.it web app

Scope: every route in `fe-main/app` (home and new run, live run, results workspace `/r/[id]`, `/graph/[project_id]`, `/editor`). Visitor mode: **Operate**.

Audience and job: researchers who run a topic to find gaps, read the evidence and draft a review; reviewers arriving from the README who need to understand the engine and see it work within a couple of minutes. Primary action: start a run; then read gaps, inspect papers, ask the papers.

Constraints: runs stream for minutes to half an hour; the free API wakes slowly; history lives in localStorage; survivable vs fatal errors must read differently; e2e suite expects one h1 per page, named buttons, `research-error` test id, the topic field as the first textbox on the page.

Ask tab over `POST /api/projects/{id}/ask` stays. A methods × datasets coverage matrix stays dropped: extraction does not merge dataset names across papers, so its empty cells would show false gaps. Each gap lists the papers read that share its keywords.

Redesign 2026-12-27: the user found the lab-notebook look poor and the graph and Trends charts inconsistent with the rest, and asked to copy the design of similar products. Chosen with the user: Elicit for the whole app, Connected Papers for the citation graph, every Trends chart restyled into the same system.

## Direction contract

THESIS: A calm research workspace in Elicit's manner: the run's papers are a table with one column per extracted field, gaps lead, and the citation graph works like Connected Papers. Refuses the previous lab-notebook costume (green paper, red margin rule, condensed field labels, graph paper) and the mismatched chart libraries.

OWN-WORLD: White work area; warm off-white sidebar (#F8F8F5) and panels (#FCFCF8); deep teal ink #083D44 for text; teal #006572 for the primary button, links, focus, selection and the active tab; pale teal (#E3F1F2) for chips and highlights; warm grey hairlines. Source Serif 4 at regular weight for page and gap titles; Special Gothic (Elicit's own sans) for everything else; tabular figures for counts. 8px control radius, 12px panel radius. Charts: one teal sequential ramp for counts and years, a muted categorical set for series, thin lines, light grid, sentence-case axis titles.

STORY: The visitor reads one sentence about what the engine does, types a topic into the composer, picks a size and starts; watches five stages tick with papers appearing; lands on Gaps with the evidence papers beside each; scans Papers as a table; explores the graph in three panes; reads Trends charts that look like the rest.

FIRST VIEWPORT: Off-white sidebar left (wordmark, teal New run, recent runs, Review editor, API status, source, theme). Main column: serif h1 about 44px, one-line explanation, then the composer card (topic textarea dominant; footer row with run-size segmented control on the left, Start run teal on the right), example topics under it. Below the composer on wide screens, the five stages of a run in one horizontal row.

FORM: Category standard played straight (Elicit app chrome and paper table, Connected Papers graph). seed: none (pinned) "search for other website/software/webapp similar to this, and copy the design/ui/ux from there to make this better", then Elicit and Connected Papers chosen in the question round. Signature moves: the Papers table with extracted-field columns and a side panel per paper; the graph's list | canvas | details panes with nodes coloured by year on the teal ramp and labelled "Author, Year".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
