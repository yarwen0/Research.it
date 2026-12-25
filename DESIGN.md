---
name: Research.it
description: Research gap discovery kept as a lab notebook. Green computation paper, blue-black ink, one red margin rule.
colors:
  # Light theme (:root). The source is fe-main/app/globals.css, where every
  # colour is stored as RGB channels so Tailwind opacity modifiers work.
  paper: "#EDF3E4"
  sheet: "#F8FBF4"
  sheet-2: "#F1F6EA"
  rule: "#C9DBBF"
  rule-strong: "#788B6E"
  ink: "#1D2B3A"
  ink-2: "#465244"
  ink-3: "#5D6A5A"
  margin: "#C8463D"
  margin-ink: "#A8322B"
  pen: "#234AA0"
  rail: "#1D2B3A"
  rail-ink: "#E2EADC"
  rail-ink-2: "#B0BEAF"
  rail-line: "#344556"
  warn: "#8A5C00"
  warn-bg: "#F6E9BE"
  ok: "#2E6B3A"
  danger: "#A8322B"
  danger-bg: "#F8E2DC"
  grid: "#C4D8BA"
  grid-fine: "#DEEAD6"
  series-1: "#2F62C8"
  series-2: "#E0622F"
  series-3: "#1C9E6E"
  series-4: "#B98200"
  series-5: "#D9689A"
  series-6: "#2F7F1F"
  series-7: "#5B47B0"
  series-8: "#A0522D"
  # Dark theme (.dark on <html>): the same notebook at night.
  paper-dark: "#111A16"
  sheet-dark: "#17231E"
  sheet-2-dark: "#1D2B25"
  rule-dark: "#2C3D35"
  rule-strong-dark: "#66806F"
  ink-dark: "#E4ECDE"
  ink-2-dark: "#B4C1B1"
  ink-3-dark: "#94A391"
  margin-dark: "#D66256"
  margin-ink-dark: "#EC8073"
  pen-dark: "#8CACFF"
  rail-dark: "#0F1724"
  rail-ink-dark: "#E4ECDE"
  rail-ink-2-dark: "#8F9E8D"
  rail-line-dark: "#222F42"
  warn-dark: "#E6B85C"
  warn-bg-dark: "#3A2E14"
  ok-dark: "#7DC08A"
  danger-dark: "#EC8073"
  danger-bg-dark: "#3C1C18"
  grid-dark: "#26362E"
  grid-fine-dark: "#1C2923"
  series-1-dark: "#5B8FE8"
  series-2-dark: "#D3612F"
  series-3-dark: "#27A877"
  series-4-dark: "#B07A00"
  series-5-dark: "#D45C8E"
  series-6-dark: "#3E9A2E"
  series-7-dark: "#8878DE"
  series-8-dark: "#C97A4A"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 80"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "2.375rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 80"
  title-lg:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.375
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: "1.625rem"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: "1.5rem"
    fontFeature: "'kern', 'liga', 'calt'"
  body-sm:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  caption:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1rem"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: "1rem"
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 72"
  margin-note:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: "1.5rem"
    letterSpacing: "0.06em"
    fontVariation: "'wdth' 72"
    fontFeature: "'tnum'"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: "21px"
rounded:
  sm: "4px"
  md: "5px"
  lg: "6px"
  full: "9999px"
spacing:
  margin-note: "4.75rem"
  margin-gap: "1.5rem"
  margin-note-narrow: "2.75rem"
  margin-gap-narrow: "1rem"
  rail: "16.5rem"
  page-max: "88rem"
  page-gutter: "1rem"
  page-gutter-sm: "1.5rem"
  page-gutter-lg: "2.5rem"
  sheet-pad: "1.25rem"
  sheet-pad-lg: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-primary-sm:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 12px"
  button-primary-lg:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "44px"
    padding: "0 20px"
  button-outline:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-outline-hover:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
  input-topic:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  input-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 12px"
  size-option:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  size-option-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  tag:
    textColor: "{colors.ink-2}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  tag-pen:
    textColor: "{colors.pen}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  chip-example:
    textColor: "{colors.ink-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  chip-example-hover:
    textColor: "{colors.pen}"
  citation-chip:
    textColor: "{colors.pen}"
    rounded: "{rounded.sm}"
    height: "1.15rem"
    padding: "0 4px"
  tab:
    textColor: "{colors.ink-3}"
    typography: "{typography.body-sm}"
    padding: "8px 12px 10px"
  tab-selected:
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: "8px 12px 10px"
  rail:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-ink}"
    width: "{spacing.rail}"
  rail-new-run:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "36px"
  rail-entry:
    textColor: "{colors.rail-ink}"
    rounded: "{rounded.md}"
    padding: "8px 32px 8px 8px"
  rail-entry-active:
    backgroundColor: "{colors.rail-line}"
    textColor: "{colors.rail-ink}"
    rounded: "{rounded.md}"
    padding: "8px 32px 8px 8px"
  sheet-card:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sheet-pad}"
  sheet-card-detail:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.sheet-pad-lg}"
  notice-survived:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  notice-fatal:
    backgroundColor: "{colors.danger-bg}"
    textColor: "{colors.danger}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  dialog:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Research.it

## Overview

**Creative North Star: "The Lab Notebook"**

Every run is an entry in a lab notebook: dated, numbered, written while it happens, each finding ruled off at the margin. The page is eye-ease green computation paper. Work sits on near-white, green-tinted sheets laid on top of it. Text is blue-black ink, with pencil grey-green for anything secondary. A dark ink binding runs down the left as the rail and indexes past runs as numbered entries (No. 1, No. 2). One red rule runs down each work column, and whatever orders that column (a stage number, G1, Q1, a time since the run started, a paper's year) is written in red to its left.

The density is for operating, not browsing: a 15px reading size, 36px controls, and long lists divided by feint 1px rules instead of boxed into cards. Ornament is limited to what a notebook already has: the margin rule, ruled dividers, graph paper under the one view that is a drawing (the citation graph), and ink settling as an entry is written. Both themes are the same notebook. By day it is green paper; at night it is a green-black slate with pale ink, and every colour swaps through one set of variables.

The system refuses the look AI research tools ship: a centered chat box, sparkles, blue-purple gradients. Asking the papers happens in a left-aligned question field, and the answers come back as numbered entries in the margin, Q1, Q2, not as chat bubbles.

**Key Characteristics:**
- Green computation-paper ground with near-white, green-tinted sheets on top.
- Blue-black ink for text, the primary button and the rail's binding.
- One red margin rule per work column, with entry numbers, times and stage names hung to its left.
- Ballpoint blue for links, focus, selection, the caret and citations.
- One variable family, Archivo, at two widths: condensed caps for printed field labels, normal width for reading.
- Flat, paper-on-paper depth: 1px rules and one soft sheet shadow.
- Eight data inks in a fixed order, validated for colour-vision deficiency in both themes.

## Colors

A notebook's materials: green paper, near-white sheets, blue-black ink, pencil, one red margin rule and a ballpoint pen, plus eight data inks kept for charts and the citation graph. Every token has a light and a dark value (`-dark` keys above), and both are applied by toggling `.dark` on `<html>`.

### Primary
- **Blue-Black Ink** (#1D2B3A; night #E4ECDE): body text and headings, the fill of the primary button (with sheet-coloured text), the 2px underline of the selected tab, the border of the selected run size. At night the ink turns pale, so the primary button becomes a pale ink button on the slate. Ink on paper measures 12.7:1 by day and 14.7:1 at night.

### Secondary
- **Ballpoint Blue** (#234AA0; night #8CACFF): links, the 2px focus outline (2px offset), text selection at 20%, the caret, the live dot beside "Research in progress", citation chips ([S1]), the keywords a gap was written from, the focus border on fields, hover on example chips. 7.2:1 or better on paper and sheet in both themes.

### Tertiary
- **Margin Red** (#C8463D; night #D66256): the 1px margin rule, drawn at 75% opacity, and the dot beside a stage that is under way.
- **Margin-Note Red** (#A8322B; night #EC8073): numbers, times and names hung in the margin, the spinner on the running stage, the active line number in the LaTeX editor. 5.9:1 on paper by day, 6.7:1 at night.

### Neutral
- **Computation-Paper Green** (#EDF3E4; night #111A16): the page ground. It is also the fill of the rail's New run button, which reads as a paper label stuck on the binding.
- **Green-Tinted Sheet** (#F8FBF4; night #17231E): anything laid on the paper: fields, record and detail cards, the chart panel, graph overlays, dialogs. It is also the text colour on ink buttons.
- **Sheet Shade** (#F1F6EA; night #1D2B25): hover on outline buttons and menu rows, the editor's current line, empty heat-table cells.
- **Feint Rule** (#C9DBBF; night #2C3D35): every 1px border and divider. It is the default border colour of every element.
- **Pencil Rule** (#788B6E; night #66806F): borders of fields and outline buttons, chart axes and ticks, scrollbar thumbs. 3.5:1 on sheet, enough to mark a control's edge.
- **Pencil Grey-Green** (#465244; night #B4C1B1): secondary prose such as ledes, abstracts and log lines.
- **Faded Pencil** (#5D6A5A; night #94A391): metadata, captions, placeholders, record field labels, pending stages. Still 5.05:1 on paper by day and 6.7:1 at night.
- **Ink Binding** (#1D2B3A; night #0F1724), **Binding Text** (#E2EADC; night #E4ECDE), **Binding Pencil** (#B0BEAF; night #8F9E8D), **Binding Seam** (#344556; night #222F42): the rail, its text, its secondary text, and the fill of its active row and its dividers. Binding Pencil holds 5.1:1 on the active row's seam by day, so a run's date and paper count stay legible at 11 to 12px. By day the binding is the same blue-black as the ink. At night it is a blue-black darker than the slate, so the rail still reads as a separate cover.
- **Graph-Paper Major / Minor** (#C4D8BA / #DEEAD6; night #26362E / #1C2923): the 100px and 20px lines of the graph paper under the citation graph.

### Status
- **Ochre Caution** (#8A5C00 on #F6E9BE; night #E6B85C on #3A2E14): what a run survives, such as an unreadable paper, arXiv throttling or a waking API. Used for notices and for log lines prefixed "Noted and carried on".
- **Done Green** (#2E6B3A; night #7DC08A): the check on a finished stage, the "API ready" dot, the run-complete line.
- **Fatal Red** (#A8322B on #F8E2DC; night #EC8073 on #3C1C18): what ends something, such as a failed run, a fatal log line (semibold, "Ended the run:"), the empty-topic hint, an unreachable API. It shares Margin-Note Red's value in both themes.

### Data Series
Eight inks a notebook collects, used in this order: **Series Blue** (series-1), **Vermilion** (series-2), **Green-Teal** (series-3), **Ochre** (series-4), **Rose** (series-5), **Leaf Green** (series-6), **Violet** (series-7), **Sienna** (series-8). Every slot holds at least 3:1 against the sheet in both themes. A chart with one measure (papers per topic, papers per dataset, the heat table) uses series-1 alone. The heat table scales series-1's opacity from 0.1 to 0.9. The citation graph maps papers read to series-1, works cited by several papers read to series-4, authors to series-3 at 80%, and every other reference to Faded Pencil at 55%.

### Named Rules
**The One Red Rule.** Red belongs to the margin: the rule, at 75% opacity, and the notes hung to its left. Away from the margin, red means something failed. It never colours data, counts, chart series or graph nodes.

**The Ordered Inks Rule.** Series colours are assigned in order from series-1 and never picked by taste. The order is part of the palette: adjacent pairs pass the colour-vision-deficiency and normal-vision floors in both themes (light against the sheet #F8FBF4, dark against #17231E), and slots 1 to 3 pass every pairing. A chart that needs more than three series relies on adjacency, so its series stay in palette order.

**The Ballpoint Rule.** Pen blue is the ballpoint: links, focus, selection, the caret, citations and the keywords behind a gap. It is never a heading colour, a large fill or part of a gradient.

## Typography

**Display Font:** Archivo (variable weight and width, loaded with next/font as `--font-archivo`; fallback system-ui, sans-serif)
**Body Font:** Archivo at normal width
**Label/Mono Font:** Archivo condensed for labels; JetBrains Mono only for LaTeX source and compiler output

**Character:** One grotesque at two widths covers both the printed form and what was written on it. Condensed caps are the notebook's pre-printed field names. Normal width is the writing. Headlines borrow the condensed axis, bold and slightly tightened, so a run's topic sits on the page like the label on a notebook's spine.

### Hierarchy
- **Display** (700, wdth 80, 2.375rem rising to 3rem at 640px and 3.5rem at 1024px, line-height 1.05, -0.015em): the home page h1 only, held to 18ch.
- **Headline** (700, wdth 80, 1.875rem rising to 2.375rem at 640px, line-height 1.25, -0.01em): the h1 of a run (its topic), of the running view and of the review editor.
- **Title-lg** (700, 1.25rem rising to 1.5rem at 640px, line-height 1.375, -0.025em): the heading of the selected gap.
- **Title** (600, 1.0625rem, 1.625rem line): panel and section headings, stage names, chart titles.
- **Body** (400, 0.9375rem, 1.5rem line, kerning, ligatures and contextual alternates on): reading text. Long prose (ledes, abstracts, answers) opens up to a 1.625 line-height and is capped between 58ch and 72ch.
- **Body-sm** (400 to 600, 0.8125rem, 1.25rem line): the working size for metadata, lists, controls, tabs and buttons. Buttons and tabs set it at 600.
- **Caption** (400, 0.75rem, 1rem line): the API status line and footnotes under records and answers. Tags set it at 500.
- **Label** (600, 0.75rem, 1rem line, 0.08em, uppercase, wdth 72): the names of fields and sections, such as TOPIC, NOTEBOOK, PROBLEM, CITED and DATASET.
- **Margin note** (600, 0.75rem, 1.5rem line, 0.06em, uppercase, wdth 72, tabular figures, right-aligned, Margin-Note Red): G1, Q1, 0:42, 2026, stage numbers, and the field names on the new-run form.
- **Mono** (JetBrains Mono, 13.5px, 21px line): the LaTeX editor and compile errors. Nowhere else.

Charts and the citation graph use the interface face too: axis labels, chart keys and node labels all inherit Archivo. Axis titles are set as field labels (11px, 600, uppercase, 0.08em, wdth 72, Faded Pencil); the value axis drops its line and ticks and reads off the ruled grid. A chart with two or more series carries a key above it: each series name beside a 20px by 3px stroke of its ink, in place of the library's coloured squares.

### Named Rules
**The Two Widths Rule.** Condensed is for what the notebook printed (field labels, margin notes, counts in tabs, the wordmark) and for headlines. Reading text is always normal width. A label is never set at normal width, and a sentence is never set condensed.

**The Tabular Figures Rule.** Counts, times, years and entry numbers use tabular figures so that a column of them lines up. Tables get them by default.

## Layout

**The shell.** From 1024px, a 16.5rem ink rail is pinned full-height on the left and the main column fills the rest. Below 1024px the rail becomes a 56px ink top bar holding the menu button, the brand and a New run button. The full rail opens from it as a 17.5rem drawer over a scrim of the binding colour at 50%.

**The main column.** Content is capped at 88rem with gutters of 1rem, 1.5rem from 640px and 2.5rem from 1024px. Pages open with 2rem to 2.5rem of top space; the home page opens with more (up to 4rem) because its h1 is the display line.

**Facing pages.** From 1024px most views are two columns, like a notebook's facing pages. The new-run form faces a 21rem (24rem from 1280px) column of the five stages. The running view's stages face a 24rem (28rem) column of papers recorded and the log. The gap list (25rem, then 28rem) faces a sticky detail sheet. Trends puts a 15rem chart list beside the chart sheet. Below 1024px the facing column follows the main one, and the selected gap's detail opens inline under it.

**Rhythm.** Spacing follows Tailwind's 4px steps. Entries are spaced by bottom padding (16px to 32px). Lists are divided by 1px rules, not by gaps between cards. Breakpoints are Tailwind's defaults: 640, 768, 1024 and 1280px.

### Named Rules
**The Margin Rule.** A column that is a sequence hangs on the margin: a 4.75rem note column, a 1.5rem gap with a 1px red rule centred in it (Margin Red at 75%), then the content. Each note is right-aligned and is the thing that orders its entry: a stage number, G1, Q1, a time since the start, a year, a field name. Under 640px the margin narrows to 2.75rem with a 1rem gap; both widths are the root variables `--mw` and `--mg`, so the whole page shares one margin. The compact facing column on the home page uses 1.25rem for both. A page is one entry: its title hangs on the rule with the entry's stamp in the margin (No. 3 and the date on the new-run form, No. 2 with its date and year on a run, the elapsed clock on a live run), and the run's tabs sit on the same rule. Text with no note of its own (a tab's intro, a toolbar, a chart panel, the Ask field) starts at the rule's right with `.notebook-indent`, so nothing but notes ever sits in the margin. Content that is not a sequence, such as the gap detail or a chart, gets no rule; the citation graph alone spans the margin, like a figure pasted across the page.

**The Graph-Paper Rule.** The graph-paper grid (major lines every 100px, minor every 20px) appears only under the citation graph and its loading, empty and error states. It is never a page texture.

## Elevation & Depth

Depth is paper lying on paper. A sheet is set apart by its lighter colour, a 1px Feint Rule border and one soft shadow tinted with the ink. Things that sit above the page (dialogs, the rail's drawer, the graph's search results, the panel for a selected node) get a second, deeper shadow. The rail is a solid binding with no shadow. Because both shadows are built from the ink variable, at night they become a faint pale haze, and the sheet's lighter tone and its border carry the separation.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 1px 2px rgb(var(--ink) / 0.06), 0 4px 12px -4px rgb(var(--ink) / 0.08)`): record and detail cards, the chart panel, the topic field, the selected run size, the selected gap, primary buttons, the New run label, graph controls and the brand's logo plate.
- **Float** (`box-shadow: 0 2px 4px rgb(var(--ink) / 0.08), 0 12px 32px -8px rgb(var(--ink) / 0.18)`): dialogs, the rail's drawer on narrow screens, the graph's search results and its selected-paper panel.

### Named Rules
**The Paper-on-Paper Rule.** Lift is a sheet on the page and nothing more: a rule border plus the sheet shadow. Float is only for things over the page. There are no glows, coloured shadows or hard offset shadows.

**The Lift-to-Select Rule.** A selected item in a list is lifted onto a sheet (sheet fill and sheet shadow, plus a darker border where the item has one) rather than filled with a colour. This applies to the selected gap, the selected run size and the selected chart in Trends.

## Shapes

Corners are small and nearly square, like cut paper. Inline citation chips use 4px. Buttons, fields, rail rows, list rows and survivable notices use 5px. Sheets, the topic field, size options, the graph frame, fatal notices and dialogs use 6px. Pills are kept for words ringed in pencil (tags, example topics, starter questions) and for dots and bars (status dots, legend swatches, single-measure bars). Borders are 1px throughout. The only 2px lines are the selected tab's underline and the focus outline. There is no decorative geometry, clipping or ornament beyond the margin rule.

## Components

### Buttons
Plain, inked and slightly squared; a button looks written, not glossy.
- **Shape:** gently squared corners (5px).
- **Primary:** ink fill, sheet-coloured text, 600 weight, sheet shadow. Default is 36px tall with 16px sides; small is 32px with 12px; large is 44px with 20px and is used for Start run. One primary action per screen.
- **Hover / Focus:** hover drops the fill to 90% ink. Focus shows the global 2px ballpoint outline at a 2px offset. Pressing nudges the button down 1px. Transitions run 150ms ease-out on colour, border, shadow and transform. Disabled buttons fade to 45% and stop taking the pointer. Icons are 16px.
- **Outline:** sheet fill, Pencil Rule border, ink text. Hover darkens the border to ink at 40% and shifts the fill to Sheet Shade. Used for every secondary action (ask about this, PDF on arXiv, change the topic).
- Start run is never disabled. Pressed with no topic, it says what is missing and puts the cursor in the field. The button helper also defines ghost and destructive variants, which no screen uses yet.

### Chips
- **Tag:** a word ringed in pencil. Pill, 1px Pencil Rule border at 60%, Pencil Grey-Green text, caption size at 500, 2px by 8px. Used for sub-topics, methods and datasets.
- **Pen tag:** ballpoint border at 40%, a 6% ballpoint wash and ballpoint text. Used for the keywords of a gap. Plain and pen are the only two tones a tag has.
- **Example and starter chips:** pill buttons at body-sm, 4px by 12px, Pencil Rule border at 60%, Pencil Grey-Green text. On hover the border and text turn ballpoint. On narrow screens the example row scrolls sideways and fades out at the right edge.
- **Citation chip:** an inline [S1] at 4px corners, ballpoint border at 40% with a 7% wash, 11px 600 tabular ballpoint text. It links to its passage, which highlights in the same 7% wash.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** Green-Tinted Sheet on the paper.
- **Shadow Strategy:** the sheet shadow (see Elevation & Depth). Float only for dialogs, the drawer and graph overlays.
- **Border:** 1px Feint Rule. The Ask box and the topic field use Pencil Rule at 70%.
- **Internal Padding:** 20px for paper records and the chart panel (24px from 640px), 28px for the gap detail, 24px for dialogs.
- Lists are not cards. Papers, sources, datasets and recorded papers are rows divided by 1px rules (Feint Rule, often at 70%).

### Inputs / Fields
- **Topic field:** the dominant element on the home page. A two-row textarea on the sheet with 6px corners, a Pencil Rule border at 70%, 12px by 16px padding, 17px to 20px text and the sheet shadow. Its label (TOPIC) is hung in the margin.
- **Focus:** the border turns ballpoint and a 2px ballpoint ring at 20% appears around it. Smaller fields (filter, find a paper, selects) turn the border ballpoint only.
- **Error:** the border and ring turn Fatal Red, and a one-line hint in Fatal Red at 500 appears below.
- **Fields:** 36px tall, 5px corners, Pencil Rule border, sheet fill, body-sm text, a 16px search icon inset at 10px. Selects and checkboxes are the browser's own; checkboxes take a ballpoint accent.
- **Ask box:** a sheet holding a borderless textarea, with a note on where answers come from and the small primary Ask button along its bottom edge. The whole sheet's border turns ballpoint when focus is inside it.
- **Run size:** a radio group drawn as three cards at 6px corners with a Pencil Rule border at 50%. The checked one is lifted (ink border, sheet fill, sheet shadow). Keyboard focus outlines the card in ballpoint.

### Navigation
- **Rail:** the ink binding, 16.5rem wide. The brand sits at the top: the logo on a 5px white plate with the sheet shadow, and the wordmark in condensed bold with ".it" in Binding Pencil. Below it, New run is a paper-coloured label with ink text and the sheet shadow. Under a NOTEBOOK label, past runs are numbered entries: "No. 2" as a label with a relative date at 11px, the topic in body-sm at 500 clamped to two lines, and "35 papers · Thorough" in Binding Pencil. The active row fills with Binding Seam, and hover fills it at 60%. A delete button appears on hover or focus. The footer, above a Binding Seam divider, holds the review editor link, the API status line, the source link and the theme toggle.
- **Tabs:** underline tabs on a 1px Feint Rule baseline. Body-sm at 600 with 8px top, 12px sides and 10px bottom. The selected tab is ink with a 2px ink underline. The others are Faded Pencil, and on hover they take a Pencil Rule underline. Counts sit beside the name, condensed and tabular. Arrow keys, Home and End move between tabs. On narrow screens the strip scrolls sideways.

### Notebook Entry (signature)
The margin made into a component. A column (`Notebook`) draws the red rule, and each `Entry` is a two-column grid: the note, the gap with the rule in it, then the content. The note uses the margin-note style. It can also be a mark: a Done Green check for a finished stage, a Margin-Note Red spinner for the running one, a red dot for one under way, a Faded Pencil number for one still pending. New entries arrive with **ink-in**: over 420ms on cubic-bezier(0.16, 1, 0.3, 1) they go from transparent, 3px blurred and 2px low to settled, like ink drying. This covers log lines, papers recorded, answers and the run-complete line. With reduced motion, ink-in is off and transitions are cut to almost nothing.

### Notices
- **Survived:** a Caution Wash box with an Ochre Caution border at 30% and Ochre Caution text, 5px corners, 12px by 16px. It says what was noted and that the run carried on. The same ochre marks the line in the log.
- **Fatal:** a Fatal Wash box with a Fatal Red border at 40% and Fatal Red text, 6px corners, 16px by 20px. The first line is semibold and says what happened. A small primary retry button and a small outline alternative follow.

### Citation Graph
The run's citation graph is drawn on graph paper inside a 6px frame with a Feint Rule border. Over it float sheets: a find-a-paper field (top left), a zoom stack with Feint Rule dividers (top right), a legend with counts and the authors toggle (bottom left), and the selected-paper panel with the float shadow. The panel's heading is the paper's title. Its authors, year and kind (read in this run, cited by several papers read, and so on) follow on one Faded Pencil line under it. Nodes take the series mapping from Colors. Edges are Faded Pencil at 22% and authorship edges series-3 at 25%. Focusing a node dims everything else to Feint Rule and draws its edges in ink at 70%.

Node labels are Archivo 12px at 600 in ink, drawn with a 3px halo of the sheet colour at 90%, as on a map. They read over nodes and edges without a box hiding what is behind them. Near the right edge a label turns to the node's left, and when neither side has room it ends in an ellipsis. A label that would overlap one already drawn is skipped, except for the hovered or selected node and the papers read around it. The hover label is the one boxed label: a small sheet with a Pencil Rule border and 5px corners.

## Do's and Don'ts

### Do:
- **Do** hang every sequence on the margin with `Notebook` and `Entry`, and make each note the thing that orders the entry (1 to 5, G1, Q1, 0:42, a year).
- **Do** keep red to the margin rule, the margin notes and errors that end something.
- **Do** assign series colours in palette order from series-1, and use series-1 alone for a single measure.
- **Do** set field and section names with the label style (condensed, 0.75rem, 600, 0.08em, uppercase).
- **Do** give each screen one ink primary button. Every other action is outline.
- **Do** lift a detail or record onto a sheet (sheet fill, 1px Feint Rule border, sheet shadow, 6px corners) and divide lists with 1px rules.
- **Do** keep survivable problems in ochre ("Noted and carried on") and fatal ones in red, semibold, saying what ended and what to do next.
- **Do** define every new colour as an RGB-channel variable with a light and a dark value, so both notebooks stay in step.
- **Do** use the browser's own controls (selects, checkboxes, radios), styled with the tokens.

### Don't:
- **Don't** colour data, counts, chart series or graph nodes red.
- **Don't** put an eyebrow or kicker label above a heading. A label names a field or a section (PROBLEM, CITED, NOTEBOOK); it is never a tag stacked over another title.
- **Don't** use graph paper anywhere except under the citation graph.
- **Don't** reach for the AI-tool look: sparkles, blue-purple gradients, a centered chat box.
- **Don't** add shadows beyond sheet and float, and don't use glows, coloured shadows or hard offset shadows.
- **Don't** round anything past 6px, except pills for tags, chips, dots and bars.
- **Don't** set reading text condensed, and don't bring in a third typeface. JetBrains Mono stays in the LaTeX editor.
- **Don't** reorder the series palette or pick series colours by taste.
