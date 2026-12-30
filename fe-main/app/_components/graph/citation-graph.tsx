"use client";

import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import noverlap from "graphology-layout-noverlap";
import { ExternalLink, Maximize2, Minus, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Sigma from "sigma";
import type { GraphData } from "@/lib/api";
import { cssColor, useIsDark } from "@/lib/hooks";
import { citeKey, shortAuthors, yearOf, type PaperRecord } from "@/lib/papers";
import { cn } from "@/lib/utils";

type Kind = "read" | "shared" | "reference" | "author";
type ListView = "read" | "cited";

interface NodeInfo {
  id: string;
  kind: Kind;
  title: string;
  authors: string[];
  year: number | null;
  /** Papers in this run that cite it (references) or it cites (papers read). */
  links: number;
  /** Short label for the canvas: "Moon 2018", or a clipped title. */
  label: string;
}

const RAMP_STEPS = 6;

/** Which step of the teal ramp a year falls on, oldest lightest. */
function yearStep(year: number | null, span: { min: number; max: number } | null): number | null {
  if (year === null || !span) return null;
  if (span.max === span.min) return 4;
  return 1 + Math.round(((year - span.min) / (span.max - span.min)) * (RAMP_STEPS - 1));
}

/** The CSS colour of a node, for the list and legend swatches. */
function swatch(kind: Kind, step: number | null): string {
  if (kind === "read") return step ? `rgb(var(--seq-${step}))` : "rgb(var(--ink-3))";
  if (kind === "shared") return "rgb(var(--ink-3) / 0.55)";
  if (kind === "author") return "rgb(var(--series-3))";
  return "rgb(var(--line-strong))";
}

function kindLabel(kind: Kind, sharedAt: number): string {
  if (kind === "read") return "Read in this run";
  if (kind === "shared") return `Cited by ${sharedAt}+ papers read`;
  if (kind === "reference") return "Cited by the papers read";
  return "Author";
}

/** Short enough to label a node without covering its neighbours. */
function clip(title: string, max = 30): string {
  return title.length > max ? `${title.slice(0, max - 1).trimEnd()}…` : title;
}

/**
 * One colour laid over another at an opacity, as an opaque colour: sigma's
 * node program draws translucent fills far paler than CSS would.
 */
function blend(name: string, under: string, alpha: number): string {
  const read = (n: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim().split(/\s+/).map(Number);
  const top = read(name);
  const bottom = read(under);
  return `rgb(${top.map((v, i) => Math.round(v * alpha + bottom[i] * (1 - alpha))).join(", ")})`;
}

function palette() {
  return {
    ramp: Array.from({ length: RAMP_STEPS }, (_, i) => cssColor(`seq-${i + 1}`)),
    unknown: cssColor("ink-3"),
    shared: blend("ink-3", "canvas", 0.55),
    reference: cssColor("line-strong"),
    author: blend("series-3", "canvas", 0.85),
    edge: blend("ink", "canvas", 0.16),
    edgeAuthor: blend("series-3", "canvas", 0.25),
    edgeHot: blend("accent", "canvas", 0.85),
    faint: cssColor("line-strong"),
    label: cssColor("ink"),
    halo: cssColor("canvas", 0.92),
    canvas: cssColor("canvas"),
    line: cssColor("line-strong"),
  };
}

/**
 * The run's citation graph, laid out as Connected Papers does: a list of
 * papers on the left, the graph in the middle, the selected paper on the
 * right. Papers read are shaded by year and labelled by first author and
 * year; a work several of them cite is a grey circle, larger the more cite
 * it. The other works they cite are hidden until asked for.
 */
export default function CitationGraph({
  data,
  papers = [],
  className,
}: {
  data: GraphData;
  papers?: PaperRecord[];
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const sigmaRef = useRef<Sigma | null>(null);
  const graphRef = useRef<Graph | null>(null);
  const hovered = useRef<string | null>(null);
  const selectedRef = useRef<string | null>(null);
  const colors = useRef<ReturnType<typeof palette> | null>(null);
  const isDark = useIsDark();

  const [showAuthors, setShowAuthors] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState<ListView>("read");

  const records = useMemo(() => new Map(papers.map((p) => [p.id, p])), [papers]);

  // Who cites whom, each citation counted once.
  const { nodes, sharedAt, span } = useMemo(() => {
    const info = new Map<string, NodeInfo>();
    const pairs = new Set<string>();
    const cites = new Map<string, number>();
    const citedBy = new Map<string, number>();
    for (const edge of data.edges ?? []) {
      const e = edge.data as Record<string, any>;
      const pair = `${e.source}->${e.target}`;
      if (e.edge_type !== "citation" || pairs.has(pair)) continue;
      pairs.add(pair);
      cites.set(e.source, (cites.get(e.source) ?? 0) + 1);
      citedBy.set(e.target, (citedBy.get(e.target) ?? 0) + 1);
    }
    const read = (data.nodes ?? []).filter((n) => (n.data as Record<string, any>).is_processed).length;
    // In a big run many works are cited twice; three citing papers is the
    // agreement worth marking.
    const threshold = read >= 15 ? 3 : 2;
    const years: number[] = [];
    for (const node of data.nodes ?? []) {
      const n = node.data as Record<string, any>;
      const author = n.node_type === "author";
      const isRead = !author && Boolean(n.is_processed);
      const inbound = citedBy.get(n.id) ?? 0;
      const title = n.title || n.label || n.id;
      const authors: string[] = Array.isArray(n.authors) ? n.authors : [];
      const year = yearOf(n.published);
      if (isRead && year !== null) years.push(year);
      info.set(n.id, {
        id: n.id,
        kind: author ? "author" : isRead ? "read" : inbound >= threshold ? "shared" : "reference",
        title,
        authors,
        year,
        links: isRead ? cites.get(n.id) ?? 0 : inbound,
        label: author ? title : authors.length ? citeKey(authors, year) : clip(title),
      });
    }
    const range = years.length ? { min: Math.min(...years), max: Math.max(...years) } : null;
    return { nodes: info, sharedAt: threshold, span: range };
  }, [data]);

  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const edge of data.edges ?? []) {
      const e = edge.data as Record<string, any>;
      if (!map.has(e.source)) map.set(e.source, new Set());
      if (!map.has(e.target)) map.set(e.target, new Set());
      map.get(e.source)!.add(e.target);
      map.get(e.target)!.add(e.source);
    }
    return map;
  }, [data.edges]);

  const counts = useMemo(() => {
    const c = { read: 0, shared: 0, reference: 0, author: 0 };
    nodes.forEach((n) => c[n.kind]++);
    return c;
  }, [nodes]);

  // Build the scene. Rebuilt only when the data or the author toggle changes.
  useEffect(() => {
    if (!container.current || nodes.size === 0) return;
    colors.current = palette();
    const graph = new Graph({ multi: false, type: "directed" });

    // Nodes start on a sunflower spiral rather than at random, so the same run
    // lays out the same way every time it opens.
    let placed = 0;
    nodes.forEach((n) => {
      if (n.kind === "author" && !showAuthors) return;
      if (n.kind === "reference" && !showOthers) return;
      const angle = placed * 2.399963;
      const radius = 10 * Math.sqrt(placed++ + 1);
      const size =
        n.kind === "read" ? 7 + Math.min(5, Math.sqrt(n.links) * 0.8) :
        n.kind === "shared" ? 3.5 + Math.min(6, n.links * 0.6) :
        n.kind === "author" ? 2 : 1.8;
      graph.addNode(n.id, {
        x: radius * Math.cos(angle),
        y: radius * Math.sin(angle),
        size,
        label: n.label,
        kind: n.kind,
        step: n.kind === "read" ? yearStep(n.year, span) : null,
        zIndex: n.kind === "read" ? 3 : n.kind === "shared" ? 2 : 1,
      });
    });
    for (const edge of data.edges ?? []) {
      const e = edge.data as Record<string, any>;
      if (!graph.hasNode(e.source) || !graph.hasNode(e.target) || graph.hasEdge(e.source, e.target)) continue;
      graph.addEdge(e.source, e.target, { kind: e.edge_type, size: e.edge_type === "citation" ? 0.8 : 0.5 });
    }

    forceAtlas2.assign(graph, {
      iterations: graph.order > 2500 ? 100 : 160,
      settings: {
        ...forceAtlas2.inferSettings(graph),
        barnesHutOptimize: graph.order > 400,
        // A graph of only the papers read and their shared citations is
        // small and loosely joined: it is spread wider to keep the circles
        // apart, and strong gravity draws papers with few shared citations in
        // from the rim instead of leaving them strung round the edge.
        ...(graph.order < 400
          ? { gravity: 0.3, strongGravityMode: true, scalingRatio: 24 }
          : { gravity: 1, scalingRatio: 6 }),
        slowDown: 6,
      },
    });
    const font = getComputedStyle(document.body).fontFamily;

    // Then push apart papers whose labels would collide. Each paper read is
    // treated as a circle wide enough for its circle and half its label, in
    // the graph's own units: sizes are screen pixels, so they are divided by
    // how many pixels a graph unit will span once sigma fits the graph to the
    // canvas. Spreading the graph changes that, so it is measured twice.
    if (graph.order < 400 && container.current) {
      const measure = document.createElement("canvas").getContext("2d");
      if (measure) measure.font = `500 12px ${font}`;
      const labelWidth = new Map<string, number>();
      graph.forEachNode((key, attrs) => {
        if (attrs.kind === "read" && measure) labelWidth.set(key, measure.measureText(attrs.label as string).width);
      });
      const room = {
        w: Math.max(200, container.current.clientWidth - 72),
        h: Math.max(200, container.current.clientHeight - 72),
      };
      for (let pass = 0; pass < 2; pass++) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        graph.forEachNode((_, a) => {
          minX = Math.min(minX, a.x); maxX = Math.max(maxX, a.x);
          minY = Math.min(minY, a.y); maxY = Math.max(maxY, a.y);
        });
        const scale = Math.min(room.w / Math.max(1, maxX - minX), room.h / Math.max(1, maxY - minY));
        noverlap.assign(graph, {
          maxIterations: 300,
          settings: { margin: 4 / scale, ratio: 1, expansion: 1.05 },
          inputReducer: (key, attrs) => ({
            x: attrs.x,
            y: attrs.y,
            size: ((attrs.size ?? 2) + (labelWidth.get(key) ?? 0) * 0.55) / scale,
          }),
        });
      }
    }
    graphRef.current = graph;
    // Label boxes drawn this frame, and the discs of the labelled nodes, so a
    // label goes where it covers neither another label nor another paper.
    type Box = [number, number, number, number];
    let drawn: Box[] = [];
    // Each node's own label box, which its hover card may cover.
    let ownBox = new Map<string, Box>();
    let discs: Array<[number, number, number, string]> = [];
    let discsReady = false;
    // Read once per frame, at the first label: sigma has positioned the
    // nodes by then, which it has not yet at beforeRender.
    const readDiscs = () => {
      // Sigma draws once inside its constructor, before the instance exists;
      // that frame is redrawn as soon as it does.
      const renderer = sigmaRef.current;
      if (!renderer) return;
      discs = [];
      graph.forEachNode((key, attrs) => {
        if (attrs.kind !== "read" && attrs.kind !== "shared") return;
        const display = renderer.getNodeDisplayData(key);
        if (!display || display.hidden) return;
        const point = renderer.framedGraphToViewport(display);
        discs.push([point.x, point.y, renderer.scaleSize(display.size) + 2, key]);
      });
      discsReady = true;
    };
    const overlaps = (b: Box, key: string) =>
      drawn.filter(
        (box) =>
          box !== ownBox.get(key) &&
          b[0] < box[0] + box[2] && box[0] < b[0] + b[2] && b[1] < box[1] + box[3] && box[1] < b[1] + b[3],
      ).length +
      discs.filter(([cx, cy, r, k]) => {
        if (k === key) return false;
        const nx = Math.max(b[0], Math.min(cx, b[0] + b[2]));
        const ny = Math.max(b[1], Math.min(cy, b[1] + b[3]));
        return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
      }).length;
    const sigma = new Sigma(graph, container.current, {
      defaultEdgeType: "line",
      labelFont: font,
      labelSize: 12,
      labelWeight: "500",
      labelColor: { color: colors.current.label },
      // Sigma keeps at most a few labels per grid cell, so labels give way
      // to each other instead of piling up; zooming in reveals the rest.
      labelRenderedSizeThreshold: 6,
      labelDensity: 0.5,
      labelGridCellSize: 120,
      // A halo around the letters, as on a map: the text reads over edges
      // without a box hiding what is behind it. The label tries the node's
      // right, left, top, bottom and corners, and takes the first place that
      // covers nothing; a paper read is always labelled, in its least crowded
      // place.
      defaultDrawNodeLabel: (context, d, settings) => {
        if (typeof d.label !== "string" || !d.label) return;
        if (!discsReady) readDiscs();
        const c = colors.current!;
        const size = settings.labelSize;
        context.font = `${settings.labelWeight} ${size}px ${settings.labelFont}`;
        const canvasWidth = context.canvas.clientWidth || context.canvas.width;
        const canvasHeight = context.canvas.clientHeight || context.canvas.height;
        const width = context.measureText(d.label).width;
        const gap = d.size + 4;
        const above = d.y - gap;
        const below = d.y + gap + size * 0.8;
        const spots: Array<{ x: number; base: number }> = [
          { x: d.x + gap, base: d.y + size / 3 },
          { x: d.x - gap - width, base: d.y + size / 3 },
          { x: d.x - width / 2, base: above },
          { x: d.x - width / 2, base: below },
          // Then the four corners, which clear a neighbour sitting level with it.
          { x: d.x + d.size * 0.6, base: above },
          { x: d.x + d.size * 0.6, base: below },
          { x: d.x - d.size * 0.6 - width, base: above },
          { x: d.x - d.size * 0.6 - width, base: below },
        ].filter((s) => s.x >= 4 && s.x + width <= canvasWidth - 4 && s.base - size >= 0 && s.base <= canvasHeight);
        if (spots.length === 0) return;
        const scored = spots.map((s) => {
          const box: Box = [s.x - 2, s.base - size, width + 4, size + 4];
          return { ...s, box, hits: overlaps(box, d.key) };
        });
        const free = scored.find((s) => s.hits === 0);
        const spot = free ?? (d.forceLabel ? scored.reduce((a, b) => (b.hits < a.hits ? b : a)) : null);
        if (!spot) return;
        drawn.push(spot.box);
        ownBox.set(d.key, spot.box);
        context.lineJoin = "round";
        context.lineWidth = 3;
        context.strokeStyle = c.halo;
        context.strokeText(d.label, spot.x, spot.base);
        context.fillStyle = c.label;
        context.fillText(d.label, spot.x, spot.base);
      },
      zIndex: true,
      minCameraRatio: 0.05,
      maxCameraRatio: 4,
      stagePadding: 36,
      nodeReducer: (node, attrs) => {
        const c = colors.current!;
        const kind = attrs.kind as Kind;
        const base =
          kind === "read" ? (attrs.step ? c.ramp[(attrs.step as number) - 1] : c.unknown) : c[kind];
        const res: Record<string, unknown> = { ...attrs, color: base };
        // Only papers read and shared works are labelled at rest, and every
        // paper read is.
        if (kind === "reference" || kind === "author") res.label = "";
        if (kind === "read") res.forceLabel = true;
        const focus = hovered.current ?? selectedRef.current;
        if (focus) {
          const near = node === focus || graph.areNeighbors(node, focus);
          if (!near) {
            // Other papers read stay as small faint dots, so the map keeps its
            // shape; everything else hides. Neither paints over the lines in focus.
            if (kind === "read") {
              res.color = c.faint;
              res.size = 5;
              res.label = "";
              res.forceLabel = false;
              res.zIndex = 1;
            } else {
              res.hidden = true;
            }
          } else {
            res.zIndex = 4;
            res.label = attrs.label;
            res.forceLabel = true;
          }
          if (node === focus) res.highlighted = true;
        }
        return res;
      },
      edgeReducer: (edge, attrs) => {
        const c = colors.current!;
        const res: Record<string, unknown> = {
          ...attrs,
          color: attrs.kind === "authorship" ? c.edgeAuthor : c.edge,
        };
        const focus = hovered.current ?? selectedRef.current;
        if (focus) {
          if (graph.hasExtremity(edge, focus)) {
            res.color = c.edgeHot;
            res.size = 1.1;
            res.zIndex = 2;
          } else {
            res.hidden = true;
          }
        }
        return res;
      },
      // Hovering a node names it in full, on a small card beside it.
      defaultDrawNodeHover: (context, d) => {
        const c = colors.current!;
        const node = nodes.get(d.key);
        const label = node ? node.title : typeof d.label === "string" ? d.label : "";
        if (!label) return;
        context.font = `500 12px ${font}`;
        const canvasWidth = context.canvas.clientWidth || context.canvas.width;
        const canvasHeight = context.canvas.clientHeight || context.canvas.height;
        if (!discsReady) readDiscs();
        // The card tries the node's right, left, top and bottom, cut to fit
        // the room on that side, and takes the first that covers no label or
        // paper; failing that, the side with the most room.
        const fit = (room: number) => {
          let text = label;
          while (context.measureText(text).width > room - 16 && text.length > 4) text = text.slice(0, -2);
          return text === label ? text : `${text.trimEnd()}…`;
        };
        const widthOf = (text: string) => context.measureText(text).width + 16;
        const clampX = (x: number, w: number) => Math.max(8, Math.min(x, canvasWidth - 8 - w));
        const sides = [
          { room: canvasWidth - 8 - (d.x + d.size + 6), place: () => [d.x + d.size + 6, d.y - 13] },
          { room: d.x - d.size - 6 - 8, place: (w: number) => [d.x - d.size - 6 - w, d.y - 13] },
          { room: canvasWidth - 16, place: (w: number) => [clampX(d.x - w / 2, w), d.y - d.size - 6 - 26] },
          { room: canvasWidth - 16, place: (w: number) => [clampX(d.x - w / 2, w), d.y + d.size + 6] },
        ]
          .map((side) => {
            const text = fit(Math.min(340, side.room));
            const width = widthOf(text);
            const [x, y] = side.place(width);
            const box: Box = [x, y, width, 26];
            const inside = side.room >= 60 && y >= 0 && y + 26 <= canvasHeight;
            return { text, width, x, y, inside, hits: inside ? overlaps(box, d.key) : Infinity, room: side.room };
          });
        const card =
          sides.find((side) => side.inside && side.hits === 0) ??
          sides.slice(0, 2).reduce((a, b) => (b.room > a.room ? b : a));
        const { text, width, x, y } = card;
        context.fillStyle = c.canvas;
        context.strokeStyle = c.line;
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(x, y, width, 26, 6);
        context.fill();
        context.stroke();
        context.fillStyle = c.label;
        context.fillText(text, x + 8, y + 17);
      },
    });
    sigmaRef.current = sigma;
    sigma.on("beforeRender", () => {
      drawn = [];
      ownBox = new Map();
      discsReady = false;
    });
    sigma.refresh();

    sigma.on("enterNode", ({ node }) => {
      hovered.current = node;
      container.current!.style.cursor = "pointer";
      sigma.refresh({ skipIndexation: true });
    });
    sigma.on("leaveNode", () => {
      hovered.current = null;
      container.current!.style.cursor = "";
      sigma.refresh({ skipIndexation: true });
    });
    sigma.on("clickNode", ({ node }) => {
      selectedRef.current = node;
      setSelected(node);
      sigma.refresh({ skipIndexation: true });
    });
    sigma.on("clickStage", () => {
      selectedRef.current = null;
      setSelected(null);
      sigma.refresh({ skipIndexation: true });
    });

    return () => {
      sigma.kill();
      sigmaRef.current = null;
      graphRef.current = null;
    };
  }, [nodes, data.edges, showAuthors, showOthers, span]);

  // Recolour in place when the theme flips.
  useEffect(() => {
    if (!sigmaRef.current || isDark === null) return;
    colors.current = palette();
    sigmaRef.current.setSetting("labelColor", { color: colors.current.label });
    sigmaRef.current.refresh({ skipIndexation: true });
  }, [isDark]);

  const focusNode = (id: string) => {
    const sigma = sigmaRef.current;
    if (!sigma || !graphRef.current?.hasNode(id)) return;
    selectedRef.current = id;
    setSelected(id);
    const point = sigma.getNodeDisplayData(id);
    // Centre it without zooming, so its neighbours stay in view.
    if (point) sigma.getCamera().animate({ x: point.x, y: point.y }, { duration: 450 });
    sigma.refresh({ skipIndexation: true });
  };

  const hoverNode = (id: string | null) => {
    hovered.current = id;
    sigmaRef.current?.refresh({ skipIndexation: true });
  };

  const clearSelection = () => {
    selectedRef.current = null;
    setSelected(null);
    sigmaRef.current?.refresh({ skipIndexation: true });
  };

  const camera = (action: "in" | "out" | "fit") => {
    const cam = sigmaRef.current?.getCamera();
    if (!cam) return;
    if (action === "in") cam.animatedZoom({ duration: 200 });
    else if (action === "out") cam.animatedUnzoom({ duration: 200 });
    else cam.animatedReset({ duration: 300 });
  };

  // The list: papers read, newest first, or the works they cite most.
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...nodes.values()].filter((n) =>
      view === "read" ? n.kind === "read" : (n.kind === "shared" || (showOthers && n.kind === "reference")) && n.links >= 2,
    );
    const filtered = q
      ? all.filter((n) => n.title.toLowerCase().includes(q) || n.authors.some((a) => a.toLowerCase().includes(q)))
      : all;
    return filtered
      .sort((a, b) => (view === "read" ? (b.year ?? 0) - (a.year ?? 0) : b.links - a.links))
      .slice(0, 200);
  }, [nodes, view, query, showOthers]);

  if (nodes.size === 0) {
    return (
      <div className={cn("grid place-items-center rounded-xl border border-line bg-surface p-10 text-center", className)}>
        <div className="max-w-sm">
          <p className="font-medium text-ink">No citation graph for this run</p>
          <p className="mt-1 text-sm text-ink-3">
            The papers it read listed no references the backend could extract, or the graph was not saved.
          </p>
        </div>
      </div>
    );
  }

  const info = selected ? nodes.get(selected) : null;
  const record = selected ? records.get(selected) : undefined;
  const neighbours = selected
    ? [...(adjacency.get(selected) ?? [])]
        .map((id) => nodes.get(id))
        .filter((n): n is NodeInfo => Boolean(n) && (showAuthors || n!.kind !== "author"))
    : [];
  const citedBy = neighbours.filter((n) => n.kind === "read");
  // Works this paper cites that are not drawn while the other works are hidden.
  const hiddenCited = showOthers ? 0 : neighbours.filter((n) => n.kind === "reference").length;

  const details = info ? (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-4">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs text-ink-3">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: swatch(info.kind, yearStep(info.year, span)) }} />
            {kindLabel(info.kind, sharedAt)}
          </p>
          <h3 className="serif mt-1.5 text-lg leading-snug text-ink">{info.title}</h3>
          {info.kind !== "author" && (
            <p className="mt-1 text-sm text-ink-3">
              {info.authors.length ? shortAuthors(info.authors) : "Authors not recorded"}
              {info.year ? ` · ${info.year}` : ""}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={clearSelection}
          aria-label="Close"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-surface-2 hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 text-sm">
        <p className="text-ink-2">
          {info.kind === "read"
            ? `Cites ${info.links} work${info.links === 1 ? "" : "s"} in this graph${
                hiddenCited > 0
                  ? `: ${info.links - hiddenCited} drawn, ${hiddenCited} among the other works cited, hidden until shown from the key`
                  : ""
              }.`
            : info.kind === "author"
              ? `${neighbours.length} paper${neighbours.length === 1 ? "" : "s"} in this graph.`
              : `Cited by ${info.links} paper${info.links === 1 ? "" : "s"} this run read.`}
        </p>
        {record?.problem && (
          <section>
            <h4 className="label">Problem</h4>
            <p className="mt-1 leading-relaxed text-ink">{record.problem}</p>
          </section>
        )}
        {record && record.methods.length > 0 && (
          <section>
            <h4 className="label">Methods</h4>
            <p className="mt-1 leading-relaxed text-ink-2">{record.methods.map((m) => m.label).join(" · ")}</p>
          </section>
        )}
        {record && record.datasets.length > 0 && (
          <section>
            <h4 className="label">Datasets</h4>
            <p className="mt-1 leading-relaxed text-ink-2">{record.datasets.map((m) => m.label).join(" · ")}</p>
          </section>
        )}
        {info.kind !== "read" && info.kind !== "author" && citedBy.length > 0 && (
          <section>
            <h4 className="label">Cited by</h4>
            <ul className="mt-1.5 space-y-1.5">
              {citedBy.slice(0, 12).map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => focusNode(n.id)} className="text-left leading-snug text-accent hover:underline">
                    {n.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {record?.pdfUrl && (
          <a href={record.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
            Open the PDF on arXiv <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          </a>
        )}
      </div>
    </div>
  ) : null;

  return (
    <div
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-line bg-canvas lg:grid-cols-[17rem_minmax(0,1fr)_20rem]",
        className,
      )}
    >
      {/* The list of papers. */}
      <aside aria-label="Papers in the graph" className="hidden min-h-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="space-y-2.5 border-b border-line p-3">
          <label className="relative block">
            <span className="sr-only">Find a paper in the graph</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a paper or author"
              className="h-9 w-full rounded-lg border border-line-strong bg-canvas pl-8 pr-3 text-sm placeholder:text-ink-3 focus:border-accent focus:outline-none"
            />
          </label>
          <div role="radiogroup" aria-label="List" className="flex rounded-lg border border-line bg-surface-2 p-0.5 text-sm">
            {(
              [
                ["read", `Papers read · ${counts.read}`],
                ["cited", "Most cited"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={view === id}
                onClick={() => setView(id)}
                className={cn(
                  "flex-1 rounded-md px-2 py-1 font-medium transition-colors",
                  view === id ? "bg-canvas text-ink shadow-card" : "text-ink-3 hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto" onMouseLeave={() => hoverNode(null)}>
          {list.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-ink-3">No paper matches.</li>
          ) : (
            list.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => focusNode(n.id)}
                  onMouseEnter={() => hoverNode(n.id)}
                  onFocus={() => hoverNode(n.id)}
                  aria-current={n.id === selected ? "true" : undefined}
                  className={cn(
                    "flex w-full gap-2.5 px-3 py-2.5 text-left transition-colors",
                    n.id === selected ? "bg-accent-soft" : "hover:bg-canvas",
                  )}
                >
                  <span
                    aria-hidden
                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: swatch(n.kind, yearStep(n.year, span)) }}
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-medium leading-snug text-ink">{n.title}</span>
                    <span className="mt-0.5 block truncate text-xs tabular-nums text-ink-3">
                      {view === "read"
                        ? `${n.authors.length ? shortAuthors(n.authors) : "Unknown authors"} · ${n.year ?? "n.d."}`
                        : `Cited by ${n.links} papers read`}
                    </span>
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </aside>

      {/* The graph. */}
      <div className="relative min-h-[24rem] min-w-0">
        <div ref={container} className="absolute inset-0" aria-label="Citation graph" role="img" />

        <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-lg border border-line bg-canvas shadow-card">
          <button type="button" onClick={() => camera("in")} aria-label="Zoom in" className="grid h-8 w-8 place-items-center text-ink-2 hover:bg-surface-2">
            <Plus className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={() => camera("out")} aria-label="Zoom out" className="grid h-8 w-8 place-items-center border-t border-line text-ink-2 hover:bg-surface-2">
            <Minus className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={() => camera("fit")} aria-label="Fit the whole graph" className="grid h-8 w-8 place-items-center border-t border-line text-ink-2 hover:bg-surface-2">
            <Maximize2 className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-lg border border-line bg-canvas/95 px-3 py-2 text-xs text-ink-2 shadow-card">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <li className="flex items-center gap-2">
              Papers read
              {span && (
                <span className="flex items-center gap-1.5 tabular-nums text-ink-3">
                  {span.min}
                  <span
                    aria-hidden
                    className="h-2 w-16 rounded-full"
                    style={{
                      background: `linear-gradient(to right, ${Array.from({ length: RAMP_STEPS }, (_, i) => `rgb(var(--seq-${i + 1}))`).join(", ")})`,
                    }}
                  />
                  {span.max}
                </span>
              )}
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: swatch("shared", null) }} />
              Cited by {sharedAt}+ of them <span className="tabular-nums text-ink-3">{counts.shared}</span>
            </li>
            {counts.reference > 0 && (
              <li>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={showOthers}
                    onChange={(e) => setShowOthers(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[rgb(var(--accent))]"
                  />
                  Show {counts.reference} other works cited
                </label>
              </li>
            )}
            {counts.author > 0 && (
              <li>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={showAuthors}
                    onChange={(e) => setShowAuthors(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[rgb(var(--accent))]"
                  />
                  Show {counts.author} authors
                </label>
              </li>
            )}
          </ul>
        </div>

        {/* Narrow screens: the selected paper over the graph. */}
        {details && (
          <aside
            aria-label="Selected paper"
            className="absolute inset-x-3 bottom-3 z-20 max-h-[60%] overflow-hidden rounded-xl border border-line bg-canvas shadow-float lg:hidden"
          >
            {details}
          </aside>
        )}
      </div>

      {/* The selected paper, or how to read the graph. */}
      <aside aria-label="Selected paper" className="hidden min-h-0 flex-col border-l border-line lg:flex">
        {details ?? (
          <div className="space-y-4 px-4 py-5 text-sm leading-relaxed text-ink-2">
            <h3 className="serif text-lg text-ink">How to read the graph</h3>
            <p>Each circle is a paper; each line, one paper citing another.</p>
            <ul className="space-y-2.5">
              <li className="flex gap-2.5">
                <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: swatch("read", 4) }} />
                <span>
                  The {counts.read} papers this run read, labelled by first author and year and shaded by year: the{" "}
                  {isDark ? "brighter" : "darker"}, the newer.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: swatch("shared", null) }} />
                <span>
                  Works that {sharedAt} or more of them cite: the shared ground of the field, larger the more they are cited.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: swatch("reference", null) }} />
                <span>
                  The {counts.reference} other works they cite, each by fewer of them, stay hidden until you show them from the
                  key.
                </span>
              </li>
            </ul>
            <p className="text-ink-3">Hover a paper to see its links, click it for its record, or pick one from the list.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
