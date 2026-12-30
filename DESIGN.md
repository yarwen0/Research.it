---
name: Research.it
description: A calm research workspace in Elicit's manner. White work area, deep teal ink, one teal accent, papers as a table, and every chart in one system.
colors:
  # Light theme (:root). The source is fe-main/app/globals.css, where every
  # colour is stored as RGB channels so Tailwind opacity modifiers work
  # (`bg-ink/10`). fe-main/tailwind.config.js maps each to a utility name.
  canvas: "#FFFFFF"
  surface: "#FCFCF8"
  surface-2: "#F4F3EE"
  sidebar: "#F8F8F5"
  line: "#E7E6E0"
  line-strong: "#CFCDC4"
  ink: "#083D44"
  ink-2: "#375458"
  ink-3: "#5C7174"
  accent: "#006572"
  accent-ink: "#004E58"
  accent-soft: "#E3F1F2"
  on-accent: "#FFFFFF"
  warn: "#8A5C00"
  warn-bg: "#FBF2D6"
  ok: "#1F7A4A"
  danger: "#B4232C"
  danger-bg: "#FBE7E6"
  series-1: "#00879C"
  series-2: "#CC6F1F"
  series-3: "#4A63C9"
  series-4: "#A8861A"
  series-5: "#C25B8E"
  series-6: "#3F9142"
  series-7: "#7B52B9"
  series-8: "#D4583F"
  seq-1: "#79BEC6"
  seq-2: "#4EAAB5"
  seq-3: "#23909D"
  seq-4: "#0A7380"
  seq-5: "#085A64"
  seq-6: "#083D44"
  # Dark theme (.dark on <html>): the same roles, with the ramp running dim
  # to bright.
  canvas-dark: "#0F1A1B"
  surface-dark: "#152224"
  surface-2-dark: "#1C2B2D"
  sidebar-dark: "#0B1516"
  line-dark: "#24363A"
  line-strong-dark: "#3A5157"
  ink-dark: "#E4EEEC"
  ink-2-dark: "#B5C5C3"
  ink-3-dark: "#8CA19F"
  accent-dark: "#4FB8C4"
  accent-ink-dark: "#7FD0D8"
  accent-soft-dark: "#173A3E"
  on-accent-dark: "#062A2F"
  warn-dark: "#E6B85C"
  warn-bg-dark: "#3A2E14"
  ok-dark: "#6EC48C"
  danger-dark: "#F08078"
  danger-bg-dark: "#3E1C1A"
  series-1-dark: "#1A98AB"
  series-2-dark: "#D47527"
  series-3-dark: "#677CDC"
  series-4-dark: "#B08F22"
  series-5-dark: "#CC6699"
  series-6-dark: "#4B9A4C"
  series-7-dark: "#8F6FD2"
  series-8-dark: "#DB6248"
  seq-1-dark: "#1D5A61"
  seq-2-dark: "#1F7480"
  seq-3-dark: "#22909D"
  seq-4-dark: "#3FADB9"
  seq-5-dark: "#6CC6CF"
  seq-6-dark: "#A6E0E4"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "2.875rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  headline-small:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: "2rem"
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  title-small:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body-large:
    fontFamily: "Special Gothic, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: "1.625rem"
  body:
    fontFamily: "Special Gothic, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: "1.5rem"
    fontFeature: "\"kern\", \"liga\", \"calt\""
  body-small:
    fontFamily: "Special Gothic, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  control:
    fontFamily: "Special Gothic, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: "1.25rem"
  label:
    fontFamily: "Special Gothic, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: "1rem"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.625
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  sidebar: "16rem"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.accent-ink}"
  button-outline:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.surface-2}"
  button-small:
    padding: "0 12px"
    height: "32px"
  icon-button:
    textColor: "{colors.ink-3}"
    rounded: "{rounded.md}"
    size: "32px"
  field:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  composer:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.body-large}"
    rounded: "{rounded.xl}"
    padding: "16px"
  segmented-control:
    backgroundColor: "{colors.surface-2}"
    rounded: "{rounded.lg}"
    padding: "2px"
  segmented-control-selected:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  tab:
    textColor: "{colors.ink-3}"
    typography: "{typography.control}"
    padding: "8px 0 12px"
  tab-active:
    textColor: "{colors.ink}"
  count-badge:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "1px 6px"
  count-badge-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
  tag:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "2px 6px"
  tag-accent:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-2}"
    typography: "{typography.body-small}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  chip-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
  citation-marker:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.sm}"
    padding: "0 4px"
    height: "18px"
  panel:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "24px"
  panel-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.xl}"
    padding: "24px"
  sidebar:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.ink-2}"
    width: "{spacing.sidebar}"
  table-header:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-3}"
    typography: "{typography.control}"
    padding: "10px 12px"
  table-cell:
    textColor: "{colors.ink-2}"
    typography: "{typography.body-small}"
    padding: "12px"
  table-row-selected:
    backgroundColor: "{colors.accent-soft}"
  notice-survived:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  notice-fatal:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger}"
    rounded: "{rounded.xl}"
    padding: "16px 20px"
---

# Design System: Research.it

## Overview

**Creative North Star: "The Calm Research Workspace"**

Research.it is a working tool that a researcher keeps coming back to, built the way Elicit builds one. A white work area sits beside a warm off-white sidebar. Text is set in deep teal ink, and one teal marks the places where something can be done. A run's papers form a table with one column per extracted field, gaps come first in the results, and the citation graph works the way Connected Papers does: a list, a canvas and a details pane. The density is for operating, not browsing. Reading text is 15px, tables are 13px, structure comes from warm hairlines, and panels have room without feeling airy.

The type is a quiet pair. Special Gothic, a plain grotesque, sets the whole interface. Source Serif 4 at regular weight is used only to name things: the page, a section, a gap, a paper, a chart. Every chart takes its colours from the same tokens, from bar charts to the Sankey to the citation graph. Series take one categorical set in a fixed order. Counts, years and ordered stages take one teal ramp. Grids are light and titles are in sentence case.

This system replaced a lab-notebook world of green computation paper, a red margin rule, condensed field labels, graph-paper grids and chart libraries left in their own default styles. The user rejected that look, and none of it comes back.

**Key Characteristics:**
- White canvas, warm off-white sidebar and panels, warm grey hairlines.
- Deep teal ink in three steps, and no black text.
- One teal accent, kept for actions, links, focus, selection and active states.
- A regular-weight serif for titles only, a plain grotesque for everything else, and tabular figures for counts.
- Radii of 8px for controls and 12px for panels, with full pills for chips and counts.
- Two shadows tinted with the ink: card and float.
- One chart system: categorical colours in a fixed order, one ordinal teal ramp, sentence case.

## Colors

Warm paper tones under cool deep-teal ink, with one saturated teal for actions and a separate, validated set of colours for data.

### Primary
- **Action Teal** (#006572): the one primary button on a screen (Start run, New run, Draft a review from it, Ask, Compile), links and inline text actions ("Try again", "Show all 40 terms"), the 2px focus outline, the active tab's underline, the caret, the done and running marks in a run's stages, and the composer's focus border at 60%. It has 6.76:1 contrast on white.
- **Pressed Teal** (#004E58): the primary button's hover. It is also the text colour on Pale Teal Wash (selected chips, accent tags, citation markers, the active tab's count) and the hover colour of a paper title in the table.
- **Pale Teal Wash** (#E3F1F2): marks selection and highlights. It fills the selected table row, the chart chosen in the Trends list, the selected gap (at 60%), the column chips that are on, the accent tags that show the terms a gap is built on, citation markers, and the peak of the brand mark.
- **On Teal** (#FFFFFF): text and icons on Action Teal.

### Neutral
- **Work-Area White** (#FFFFFF): the page, cards, panels, fields and chart panels.
- **Warm Panel White** (#FCFCF8): the papers table header, row hover, empty states, chips at rest and the graph's list pane.
- **Warm Stone** (#F4F3EE): the segmented control's track, plain tags, count badges at rest, bar tracks, empty cells in the heat table, and hover on ghost and icon controls.
- **Sidebar Off-White** (#F8F8F5): the sidebar, the mobile top bar (at 95% with a backdrop blur) and the browser's theme colour.
- **Warm Hairline** (#E7E6E0): the default colour of every border and divider (set on `*`), and chart grid lines.
- **Warm Rule Grey** (#CFCDC4): borders of fields and outline buttons, axis lines and ticks, the scrollbar thumb, and the graph's "other works cited" dots.
- **Deep Teal Ink** (#083D44): body text and every title, at 11.9:1 on white. It is also the deep end of the teal ramp.
- **Slate Teal Ink** (#375458): secondary text, table cells, legend and key labels.
- **Muted Teal-Grey** (#5C7174): metadata, field labels, axis tick labels, placeholders and counts beside a bar. It has at least 4.85:1 contrast on every light surface.

### Status
- **Amber Ink on Amber Wash** (#8A5C00 on #FBF2D6, 5.20:1): what a run survives. It is used for the API waking up, "N problems noted; the run carried on", and log lines that begin "Noted and carried on:".
- **Leaf Green** (#1F7A4A): the "API ready" dot, and the "Research complete" notice on a 6% green tint.
- **Brick Red on Brick Wash** (#B4232C on #FBE7E6, 5.49:1): what ends a run. It is used for the "Research failed" alert, log lines that begin "Ended the run:", LaTeX compile failures and the ring around an empty composer.

### Data
- **Categorical series** (series-1 to series-8: #00879C lagoon, #CC6F1F copper, #4A63C9 cornflower, #A8861A ochre, #C25B8E orchid, #3F9142 fern, #7B52B9 violet, #D4583F vermilion): series are assigned in this order, never by taste. Each theme's set passes the dataviz validator: lightness band, chroma floor, adjacent CVD ΔE ≥ 8.9, normal-vision ΔE ≥ 20.3, and at least 3:1 contrast on its surface. The lowest is series-4 at 3.35:1 on the light panel, and series-7 at 4.18:1 on the dark one. Series-1 also fills single-series bars (topics, datasets, recurring terms). Series-3 marks authors in the graph.
- **Teal ramp** (seq-1 to seq-6, #79BEC6 to #083D44): an ordinal ramp for magnitude, years and ordered stages, light to deep. Its light end reaches only 2.10:1 on white, so it encodes order and never carries meaning alone. Every use has a printed value, a label or a "Fewer / More" or year key beside it.

### Dark theme
The `.dark` class swaps every role in place (the `-dark` keys above). The canvas is #0F1A1B, the sidebar is darker than the canvas at #0B1516, and the ink turns pale (#E4EEEC). The accent brightens to #4FB8C4, with dark teal (#062A2F) for text on it. The teal ramp flips to run from dim to bright (#1D5A61 to #A6E0E4; the light end is 2.09:1 on #152224), so "more" always has the stronger contrast against the surface. The categorical set moves to its dark-validated twin.

### Named Rules
**The Teal Means Act Rule.** The accent family appears only on actions, links, focus, selection and active states: the primary button, a link, the focus outline, the active tab, a selected row or item, a running or finished stage. It never decorates a heading, a border at rest or a background area, and it never stands for data. Data teal is series-1 and the ramp, not the accent. The brand mark is the one exception.

**The Fixed Order Rule.** Chart series take series-1, series-2, and so on in that order. Neighbours were validated as pairs, so skipping or reordering colours breaks the colour-vision guarantee.

**The Ordinal Ramp Rule.** Anything ordered (counts in a cell, a paper's year, a Sankey column) takes a step of seq-1 to seq-6. Anything unordered takes the categorical set. The ramp is never used for text.

**The Quiet Survives, Loud Ends Rule.** A problem the run carries on past is amber, inline and calm. A problem that ends the run is brick red, sits in a `role="alert"` box and offers the next step ("Run it again", "Change the topic"). The two never share a colour.

## Typography

**Display Font:** Source Serif 4 (with Georgia, serif), optical sizing on
**Body Font:** Special Gothic (with system-ui, sans-serif)
**Label/Mono Font:** JetBrains Mono (with ui-monospace), only for LaTeX compile output

**Character:** A book serif at regular weight gives the page and its findings a reading voice. Special Gothic, the grotesque Elicit uses, does the interface work without any personality of its own. The contrast between them is in their roles, not their weight. The sans works at 400 and 500. Weight 600 is kept for the wordmark, error headings and the tiny numerals in citation markers and stage discs.

### Hierarchy
- **Display** (Source Serif 4 400, 2.875rem, 2.25rem below 640px, line-height 1.1, -0.01em): the home page's single h1, "Find the open problems in a field", and the Review editor's empty state.
- **Headline** (400, 2.25rem, 1.875rem below 640px, line-height 1.25): a run's topic, as the h1 of the live run and the results workspace.
- **Headline small** (400, 1.5rem, 2rem line): section titles ("How a run works") and the h1 of full-height tools (the full-screen graph, an open review).
- **Title** (400, 1.375rem, line-height 1.375): gap titles (1.625rem from 640px), titles in the paper side panel, and chart titles.
- **Title small** (400, 1.0625rem, line-height 1.375): the selected paper in the graph, "How to read the graph", and a question asked in Ask the papers.
- **Body large** (Special Gothic 400, 1.0625rem, 1.625rem line): the home intro from 640px, and the composer's topic field (1.75rem line).
- **Body** (400, 0.9375rem, 1.5rem line): reading text. Measures are 60ch for the intro, 68ch for abstracts and 70ch for chart descriptions and answers.
- **Body small** (400, 0.8125rem, 1.25rem line): tables, lists, metadata lines, keys and legends.
- **Control** (500, 0.8125rem, 1.25rem line): buttons, tabs, segmented options and table headers. Card headings and list titles use weight 500 at body size, in the sans.
- **Label** (500, 0.75rem, 1rem line, Muted Teal-Grey, sentence case): the name of a field above its value ("Problem", "Methods · 4"), sidebar section heads, tags and the "Try" lead-in.
- **Mono** (JetBrains Mono 400, 0.75rem, line-height 1.625): compile errors in the review editor.

### Named Rules
**The Regular Serif Rule.** Source Serif 4 is used only at weight 400, and only for page, section, gap, paper-panel and chart titles, plus the asked question and the graph's selected paper. It is never bold, never used for body text, and never used on a button, label or table.

**The Sentence Case Rule.** Every title, chart title, axis title, series name, label and button is in sentence case. The backend titles its charts in Title Case, so `sentenceCase()` lowers them on the way in, keeping words like arXiv and 3D as they are. Nothing in the interface is uppercase or letter-spaced.

**The Tabular Count Rule.** Counts, years, durations, clocks and timestamps use tabular figures (`tabular-nums`, on by default in every table) so columns of numbers line up.

## Layout

The frame is a 16rem sidebar beside the main column from 1024px up. Below that, a 56px top bar holds the menu, the wordmark and a New run icon, and the sidebar opens as a 17.5rem drawer from the left. Content containers widen with the job. The new-run page is 72rem wide, with its text column held to 46rem. The live run is 80rem, and the results workspace is 96rem. Side padding is 16px, then 32px from 640px, then 40 to 48px from 1024px.

Recurring splits:
- **List and detail.** Gaps use a 24rem list (27rem from 1280px) beside a sticky detail panel. Below 1024px the detail opens inline under the selected gap.
- **Run progress.** The stage list takes the remaining width beside a 24rem aside (28rem from 1280px) holding "Papers read so far" and the log.
- **Trends.** A 15rem sticky list of charts sits beside one chart panel. Below 1024px the list becomes a select.
- **Citation graph.** Three panes from 1024px: a 17rem list, the canvas, and a 20rem details pane. On narrow screens the canvas fills the width, and the selected paper floats over its lower edge (at most 60% of its height).
- **Papers.** A full-width table. A row opens the whole record in a right-hand sheet, up to 34rem wide.

The spacing is a 4px Tailwind scale. Gaps of 8px between controls and 32px between columns recur. Cells and controls are padded 12px across, list rows 16px, and panels 20 to 28px. The breakpoints are Tailwind's defaults; 640px, 1024px and 1280px do the work.

## Elevation & Depth

Depth here is a hybrid. Warm hairlines do most of the separating: tables, lists, the sidebar, tabs and the graph's panes are flat and bordered. Two soft shadows tinted with the ink lift the surfaces you work in. They are never used for decoration.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgb(var(--ink) / 0.05), 0 1px 3px rgb(var(--ink) / 0.04)`): a working panel resting on the page. Used on the composer, the stage list, the gap detail, the chart panel, an Ask exchange, the selected segment of a segmented control, and the graph's zoom stack and key.
- **Float** (`box-shadow: 0 2px 6px rgb(var(--ink) / 0.06), 0 12px 32px -8px rgb(var(--ink) / 0.16)`): something over the page. Used on the paper sheet, dialogs, chart tooltips and the graph's mobile details panel.

### Named Rules
**The Two Shadows Rule.** There are only these two shadows, and both are tinted with the ink, never neutral black. A surface that is not a working panel or a layer above the page gets a hairline border, not a shadow.

## Shapes

Corners are gently rounded and depend on scale. Controls (buttons, fields, segmented tracks, sidebar items, the graph's zoom stack) take 8px. Panels, cards, the composer, tables' outer frames, dialogs and the graph frame take 12px. Smaller inner pieces take 6px: tags, a segmented control's selected option, 32px icon buttons and heat-table cells. Inline citation markers and cite-key badges take 4px. Full pills are kept for chips (example topics, starter questions, column toggles), count badges, status dots, the series key's strokes, horizontal bar fills and their tracks. Strokes are 1px warm hairlines. The active tab is marked by a 2px Action Teal underline and nothing else. Inside charts, columns have 4px corners, Sankey nodes 2px, and heat cells sit 3px apart.

## Components

### Buttons
Plain and confident, with a single teal action on each screen.
- **Shape:** 8px corners. Heights are 36px by default, 32px small and 44px large, with a 16px icon slot and an 8px gap.
- **Primary:** Action Teal with white Control-weight text, padded 16px across (12px when small). Hover deepens it to Pressed Teal over 150ms.
- **Outline (secondary):** a white fill with a Warm Rule Grey border and ink text. On hover the border darkens to 30% ink and the fill turns Warm Stone. Used for "Ask the papers about it", "PDF on arXiv" and "Graph, full screen".
- **Focus / disabled:** the global 2px Action Teal outline at a 2px offset, and 45% opacity when disabled. The Start run button is never disabled. Pressing it with no topic says what is missing and moves the cursor into the field.
- **Icon buttons:** 32px squares with 6px corners in Muted Teal-Grey, tinting to Warm Stone or 6% ink on hover. Each one has an `aria-label`.

### Chips and tags
- **Chips** are full pills: Warm Panel White, a hairline border and Slate Teal Ink text, padded 4px by 12px. On hover or when on, they take Pale Teal Wash, a 40% teal border and Pressed Teal text. They are used for example topics, starter questions, and the column toggles above the papers table (checkboxes styled as chips).
- **Tags** are 6px soft rectangles in Label type. Plain tags (Warm Stone, Slate Teal Ink) hold methods, datasets and sub-topics. Accent tags (Pale Teal Wash, Pressed Teal) hold the keywords a gap is built on. More than three in a cell collapse to "+N more".
- **Count badges** are pills next to a tab name or panel title, Warm Stone at rest and Pale Teal Wash when active.

### Cards and panels
- **Corner style:** 12px.
- **Background:** Work-Area White for working panels, and Warm Panel White for empty and "nothing here" states.
- **Shadow strategy:** Card for working panels and Float for sheets (see Elevation & Depth). Empty states stay flat.
- **Border:** always a 1px Warm Hairline.
- **Internal padding:** 20 to 28px. Panel headers are 16px by 12px rows with a hairline under them.

### Inputs and fields
- **Composer:** a 12px white card with a Warm Rule Grey border and Card shadow. The topic textarea in Body large is dominant. A hairline footer row holds the run-size segmented control on the left, the paper estimate, and Start run on the right. On focus the border turns to 60% teal with a 4px ring of 10% teal. When the topic is missing, the same ring appears in brick red and a red hint follows.
- **Fields:** 36px high with 8px corners, a white fill, a Warm Rule Grey border and Body small text. Focus turns the border Action Teal. Search fields have a 16px search icon inset 10px.
- **Segmented control:** a Warm Stone track with a hairline border and 2px padding. The selected option is white with ink text and a Card shadow, the rest Muted Teal-Grey. It is built from real radio inputs, with the focus outline drawn on the option.

### Navigation
- **Sidebar:** Sidebar Off-White with a hairline right edge. From the top: the wordmark (mark plus "Research.it" at 1.0625rem 600 with tight tracking, ".it" in Muted Teal-Grey turning teal on hover), the full-width teal New run, Label heads for "Recent runs" and "Reviews", then 8px-cornered items with the topic over a tabular metadata line. The current item takes a 7% ink tint and weight 500, and a hovered item 4%. Delete appears on hover or focus. The footer holds Review editor, the API status line, the GitHub link and the theme toggle.
- **Tabs:** Control text in Muted Teal-Grey over a hairline baseline. The active tab is ink with a 2px Action Teal underline, and a hovered tab gets a Warm Rule Grey underline. Optional count pills follow the name. Arrow keys, Home and End move between tabs as WAI-ARIA expects, and the URL hash remembers the tab.

### Papers table (signature)
Every paper read, one row per paper and one column per extracted field: Problem, Methods, Datasets, Limitations, Future work. Columns are switched with the chip toggles. The header row is Warm Panel White in Muted Teal-Grey Control type, and Paper and Year sort with an arrow icon. The Paper column sticks to the left at 28% width, with the title in ink at weight 500 over authors and sub-topic in Label type. Cells are Body small in Slate Teal Ink, padded 12px. Methods and datasets appear as tags, and limitations and future work as two clamped lines plus "+N more". A missing value is an em dash at 70% Muted Teal-Grey. Row hover is Warm Panel White, and the open row is Pale Teal Wash. The table is fixed-layout and scrolls sideways only once each column would be narrower than 10rem. The side sheet shows the full record: a serif Title, outline actions, then Label-headed sections.

### Citation graph (signature)
Connected Papers' three panes, drawn with sigma.js on the theme's own tokens.
- **Papers read** are shaded by year on the teal ramp, the oldest lightest in the light theme and dimmest in the dark. They are sized 7 to 12px by how many works they cite. Each is always labelled "Author Year" (first author's surname, for example "Moon 2018") in 12px Special Gothic 500 ink with a canvas halo, placed in the least crowded of eight spots around the node.
- **Shared works** are works that three or more of the papers read cite (two or more when the run read fewer than 15). They are opaque grey circles, sized by how often they are cited, and labelled only where there is room.
- **Other works cited** are hidden until "Show N other works cited" is checked in the key. They then appear as 1.8px Warm Rule Grey dots with no label. Authors appear behind their own toggle, in series-3.
- **Lines and grey fills are blended to opaque colours ahead of time**, because sigma draws translucent fills far paler than CSS does. Citation lines are ink blended at 16% over the canvas, shared works are Muted Teal-Grey at 55% over the canvas, and the lines of the paper in focus are Action Teal at 85%.
- **Hover or select** keeps the paper's neighbours, shrinks the other papers read to faint 5px dots, and hides everything else.
- **Chrome:** the list pane (search, a "Read in this run / Most cited" segmented control, swatched rows), a zoom stack at top right, and a key at bottom left with the year ramp from oldest to newest. The details pane holds a serif Title small, Label-headed fields and teal links.

### Charts
One system across MUI X Charts, d3-sankey and hand-built SVG and HTML.
- Axis ticks and titles are 12px Muted Teal-Grey (titles at 500, in sentence case). Grid lines are Warm Hairline. The value axis drops its own line and ticks. The hover guide is a 3px-dashed Muted Teal-Grey line.
- Columns are used for counts over years, and missing years are filled so gaps in time read as gaps. Horizontal bars are used for named categories. Lines are 2px with white-filled markers, and a missing year breaks the line rather than bridging it. A series key of short strokes appears only once there are two series.
- Pies are drawn as bars. Radars of many topics and heatmaps become a table shaded on the teal ramp, with every value printed, ink or white text by step, and a "Fewer / More" key. Word clouds become term rankings.
- **Term rankings** list terms by how many papers use them, the count shown beside each bar, with ties kept in the backend's order (most distinctive first). Each row opens to its papers, and the first 20 are shown.
- **The research-flow Sankey** shades its ordered columns on the teal ramp (seq-2 to seq-6, from light to deep). Each link takes the colour of its source at 28% and rises to 60% on hover while the rest fade. Names are cut only at word boundaries, with a canvas halo, and the last column gets room of its own on the right.
- Tooltips are themed in a portal: a white card, a hairline border, 8px corners, the Float shadow and tabular values.

### Run progress
Five stages in a vertical list inside a card. A finished stage is a teal disc with a check. The running stage is a Pale Teal Wash disc with a spinning loader, and its detail line is in Pressed Teal at 500. A pending stage is a hairline circle with its number. A 1px connector turns 40% teal once its stage is done. A pinging teal dot and a tabular clock sit above the serif headline. Papers arrive in the aside with a 320ms fade-up.

### Notices
Survivable problems are 8px amber boxes or amber lines with "Noted and carried on:" in front. Fatal ones are 12px brick boxes with a semibold message and the next actions. A finished run gets one green "Research complete" line, and a sleeping API gets one amber line that explains the wait.

## Do's and Don'ts

### Do:
- **Do** keep a single Action Teal (#006572) button per screen, and make every other action an outline button or a teal text link.
- **Do** set titles in Source Serif 4 at 400 and everything else in Special Gothic, with tabular figures for every count, year and time.
- **Do** write chart titles, axis titles and series names in sentence case, running backend titles through `sentenceCase()`.
- **Do** colour series in palette order (series-1, series-2, …) and ordered values on seq-1 to seq-6, and put a printed value or a key beside every ramp colour.
- **Do** blend translucent colours over the canvas into opaque ones before handing them to sigma or any WebGL or canvas renderer.
- **Do** rank term and dataset lists by the paper count they show, and open each row to its papers.
- **Do** use 8px corners on controls, 12px on panels and full pills for chips and counts, with the Card and Float shadows as the only elevation.
- **Do** keep survivable problems amber and inline, and give fatal ones a brick-red alert with the next step.

### Don't:
- **Don't** bring back any of the lab-notebook world: no green computation paper, no red margin rule, no condensed uppercase field labels, no graph-paper grids.
- **Don't** use teal to decorate. No teal headings, rules, borders at rest or background areas, and no accent colour on data marks.
- **Don't** bold the serif or use it for body text, labels, buttons or table cells.
- **Don't** leave a chart library in its own default style. Every chart takes its fonts, inks, grid and colours from these tokens.
- **Don't** draw word clouds, pies or many-topic radars. Use term rankings, bars and shaded tables.
- **Don't** pick series colours by taste or reorder them, and don't let a ramp colour carry meaning without a value or key beside it.
- **Don't** add shadows beyond Card and Float, or neutral black shadows.
- **Don't** set any interface text in uppercase or Title Case.
