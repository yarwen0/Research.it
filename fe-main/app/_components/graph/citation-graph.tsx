"use client";

import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import { ExternalLink, Maximize2, Minus, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Sigma from "sigma";
import type { GraphData } from "@/lib/api";
import { cssColor, useIsDark } from "@/lib/hooks";
import { shortAuthors, yearOf, type PaperRecord } from "@/lib/papers";
import { cn } from "@/lib/utils";

type Kind = "read" | "shared" | "reference" | "author";

interface NodeInfo {
  id: string;
  kind: Kind;
  title: string;
  authors: string[];
  year: number | null;
  /** Papers in this run that cite it (references) or it cites (papers read). */
  links: number;
}

// The same colours as CSS, for the legend and search results.
const KIND_SWATCH: Record<Kind, string> = {
  read: "rgb(var(--series-1))",
  shared: "rgb(var(--series-4))",
  reference: "rgb(var(--ink-3) / 0.55)",
  author: "rgb(var(--series-3) / 0.8)",
};

function kindLabel(kind: Kind, sharedAt: number): string {
  if (kind === "read") return "Read in this run";
  if (kind === "shared") return `Cited by ${sharedAt}+ papers read`;
  if (kind === "reference") return sharedAt === 2 ? "Cited by one paper read" : `Cited by fewer than ${sharedAt}`;
  return "Author";
}

/** Short enough to label a node without covering its neighbours. */
function clip(title: string, max = 48): string {
  return title.length > max ? `${title.slice(0, max - 1).trimEnd()}…` : title;
}

function palette() {
  return {
    read: cssColor("series-1"),
    shared: cssColor("series-4"),
    reference: cssColor("ink-3", 0.55),
    author: cssColor("series-3", 0.8),
    edge: cssColor("ink-3", 0.22),
    edgeAuthor: cssColor("series-3", 0.25),
    edgeHot: cssColor("ink", 0.7),
    dim: cssColor("rule", 0.9),
    label: cssColor("ink"),
    labelBg: cssColor("sheet", 0.9),
    sheet: cssColor("sheet"),
    rule: cssColor("rule-strong"),
  };
}

/**
 * The run's citation graph: the papers it read, the works they cite, and
 * (optionally) their authors. A work several papers read all cite is the
 * signal worth seeing, so it is drawn in ochre, larger than the rest.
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
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const records = useMemo(() => new Map(papers.map((p) => [p.id, p])), [papers]);

  // Who cites whom, each citation counted once.
  const { nodes, sharedAt } = useMemo(() => {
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
    for (const node of data.nodes ?? []) {
      const n = node.data as Record<string, any>;
      const author = n.node_type === "author";
      const isRead = !author && Boolean(n.is_processed);
      const inbound = citedBy.get(n.id) ?? 0;
      info.set(n.id, {
        id: n.id,
        kind: author ? "author" : isRead ? "read" : inbound >= threshold ? "shared" : "reference",
        title: n.title || n.label || n.id,
        authors: Array.isArray(n.authors) ? n.authors : [],
        year: yearOf(n.published),
        links: isRead ? cites.get(n.id) ?? 0 : inbound,
      });
    }
    return { nodes: info, sharedAt: threshold };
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

    nodes.forEach((n) => {
      if (n.kind === "author" && !showAuthors) return;
      const size =
        n.kind === "read" ? 6 + Math.min(8, Math.sqrt(n.links) * 1.4) :
        n.kind === "shared" ? 2.5 + Math.min(6, n.links * 0.6) :
        n.kind === "author" ? 1.8 : 2.2;
      graph.addNode(n.id, {
        x: Math.random() * 100,
        y: Math.random() * 100,
        size,
        label: clip(n.title),
        kind: n.kind,
        zIndex: n.kind === "read" ? 3 : n.kind === "shared" ? 2 : 1,
      });
    });
    for (const edge of data.edges ?? []) {
      const e = edge.data as Record<string, any>;
      if (!graph.hasNode(e.source) || !graph.hasNode(e.target) || graph.hasEdge(e.source, e.target)) continue;
      graph.addEdge(e.source, e.target, { kind: e.edge_type, size: e.edge_type === "citation" ? 0.6 : 0.4 });
    }

    forceAtlas2.assign(graph, {
      iterations: graph.order > 2500 ? 100 : 160,
      settings: {
        ...forceAtlas2.inferSettings(graph),
        barnesHutOptimize: graph.order > 400,
        gravity: 1,
        scalingRatio: 6,
        slowDown: 6,
      },
    });
    graphRef.current = graph;

    const font = getComputedStyle(document.body).fontFamily;
    // Label boxes drawn this frame, so a later label that would overlap one
    // is skipped instead of drawn on top of it.
    let drawn: Array<[number, number, number, number]> = [];
    const sigma = new Sigma(graph, container.current, {
      defaultEdgeType: "line",
      labelFont: font,
      labelSize: 12,
      labelWeight: "600",
      labelColor: { color: colors.current.label },
      // Sigma keeps at most a few labels per grid cell, so labels give way
      // to each other instead of piling up; zooming in reveals the rest.
      labelRenderedSizeThreshold: 10,
      labelDensity: 0.07,
      labelGridCellSize: 280,
      // Each label is haloed so it reads over nodes and edges, turns to the
      // node's left near the right edge, and ends in an ellipsis rather than a
      // cut-off word when neither side has room.
      defaultDrawNodeLabel: (context, d, settings) => {
        if (typeof d.label !== "string" || !d.label) return;
        const c = colors.current!;
        const size = settings.labelSize;
        context.font = `${settings.labelWeight} ${size}px ${settings.labelFont}`;
        const canvasWidth = context.canvas.clientWidth || context.canvas.width;
        const pad = 4;
        const gap = d.size + 4;
        const edge = 8;
        let text = d.label;
        let width = context.measureText(text).width;
        let left = d.x + gap;
        if (left + width + pad * 2 > canvasWidth - edge) {
          const flipped = d.x - gap - width - pad * 2;
          if (flipped >= edge) {
            left = flipped;
          } else {
            const room = canvasWidth - edge - left - pad * 2;
            while (text.length > 4 && context.measureText(`${text}…`).width > room) text = text.slice(0, -1);
            text = `${text.trimEnd()}…`;
            width = context.measureText(text).width;
          }
        }
        const box: [number, number, number, number] = [left, d.y - size / 2 - 3, width + pad * 2, size + 6];
        const collides = drawn.some(
          ([x, y, w, h]) => box[0] < x + w && x < box[0] + box[2] && box[1] < y + h && y < box[1] + box[3],
        );
        if (collides && !d.forceLabel) return;
        drawn.push(box);
        // A halo around the letters, as on a map: the text reads over nodes
        // and edges without a box hiding the nodes behind it.
        context.lineJoin = "round";
        context.lineWidth = 3;
        context.strokeStyle = c.labelBg;
        context.strokeText(text, left + pad, d.y + size / 3);
        context.fillStyle = c.label;
        context.fillText(text, left + pad, d.y + size / 3);
      },
      zIndex: true,
      minCameraRatio: 0.05,
      maxCameraRatio: 4,
      stagePadding: 24,
      nodeReducer: (node, attrs) => {
        const c = colors.current!;
        const kind = attrs.kind as Kind;
        const res: Record<string, unknown> = { ...attrs, color: c[kind] };
        const focus = hovered.current ?? selectedRef.current;
        if (focus) {
          const near = node === focus || graph.areNeighbors(node, focus);
          if (!near) {
            res.color = c.dim;
            res.label = "";
            res.zIndex = 0;
          } else {
            res.zIndex = 4;
            res.forceLabel = node === focus || kind === "read";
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
            res.size = 1.2;
            res.zIndex = 2;
          } else {
            res.hidden = true;
          }
        }
        return res;
      },
      defaultDrawNodeHover: (context, d) => {
        const c = colors.current!;
        const label = typeof d.label === "string" ? d.label : "";
        if (!label) return;
        context.font = `600 12px ${font}`;
        const width = Math.min(context.measureText(label).width, 360) + 16;
        const x = d.x + d.size + 6;
        const y = d.y - 13;
        context.fillStyle = c.sheet;
        context.strokeStyle = c.rule;
        context.lineWidth = 1;
        context.beginPath();
        context.roundRect(x, y, width, 26, 5);
        context.fill();
        context.stroke();
        context.fillStyle = c.label;
        let text = label;
        while (context.measureText(text).width > 360 && text.length > 4) text = text.slice(0, -2);
        context.fillText(text === label ? text : `${text}…`, x + 8, y + 17);
      },
    });
    sigmaRef.current = sigma;
    sigma.on("beforeRender", () => {
      drawn = [];
    });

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
  }, [nodes, data.edges, showAuthors]);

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
    if (point) sigma.getCamera().animate({ x: point.x, y: point.y, ratio: 0.25 }, { duration: 500 });
    sigma.refresh({ skipIndexation: true });
  };

  const clearSelection = () => {
    selectedRef.current = null;
    setSelected(null);
    sigmaRef.current?.refresh({ skipIndexation: true });
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const out: NodeInfo[] = [];
    for (const n of nodes.values()) {
      if (n.kind === "author" && !showAuthors) continue;
      if (n.title.toLowerCase().includes(q)) out.push(n);
      if (out.length >= 8) break;
    }
    return out;
  }, [query, nodes, showAuthors]);

  const camera = (action: "in" | "out" | "fit") => {
    const cam = sigmaRef.current?.getCamera();
    if (!cam) return;
    if (action === "in") cam.animatedZoom({ duration: 200 });
    else if (action === "out") cam.animatedUnzoom({ duration: 200 });
    else cam.animatedReset({ duration: 300 });
  };

  if (nodes.size === 0) {
    return (
      <div className={cn("graph-paper grid place-items-center rounded-lg border border-rule p-10 text-center", className)}>
        <div className="max-w-sm">
          <p className="font-semibold">No citation graph for this run</p>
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
    ? [...(adjacency.get(selected) ?? [])].filter((id) => showAuthors || nodes.get(id)?.kind !== "author")
    : [];

  return (
    <div className={cn("relative overflow-hidden rounded-lg border border-rule", className)}>
      <div ref={container} className="graph-paper absolute inset-0" aria-label="Citation graph" role="img" />

      <div className="absolute left-3 top-3 z-10 w-[min(22rem,calc(100%-4.5rem))]">
        <label className="relative block">
          <span className="sr-only">Find a paper in the graph</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a paper"
            className="h-9 w-full rounded-md border border-rule-strong bg-sheet pl-8 pr-3 text-sm shadow-sheet placeholder:text-ink-3 focus:border-pen focus:outline-none"
          />
        </label>
        {matches.length > 0 && (
          <ul className="mt-1 overflow-hidden rounded-md border border-rule bg-sheet shadow-float">
            {matches.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    focusNode(m.id);
                    setQuery("");
                  }}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-sheet-2"
                >
                  <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: KIND_SWATCH[m.kind] }} />
                  <span className="line-clamp-2">{m.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="absolute right-3 top-3 z-10 flex flex-col overflow-hidden rounded-md border border-rule bg-sheet shadow-sheet">
        <button type="button" onClick={() => camera("in")} aria-label="Zoom in" className="grid h-9 w-9 place-items-center hover:bg-sheet-2">
          <Plus className="h-4 w-4" aria-hidden />
        </button>
        <button type="button" onClick={() => camera("out")} aria-label="Zoom out" className="grid h-9 w-9 place-items-center border-t border-rule hover:bg-sheet-2">
          <Minus className="h-4 w-4" aria-hidden />
        </button>
        <button type="button" onClick={() => camera("fit")} aria-label="Fit the whole graph" className="grid h-9 w-9 place-items-center border-t border-rule hover:bg-sheet-2">
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] rounded-md border border-rule bg-sheet/95 px-3 py-2 text-xs shadow-sheet">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {(["read", "shared", "reference"] as const).map((kind) => (
            <li key={kind} className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_SWATCH[kind] }} />
              {kindLabel(kind, sharedAt)} <span className="tabular-nums text-ink-3">{counts[kind]}</span>
            </li>
          ))}
        </ul>
        {counts.author > 0 && (
          <label className="mt-1.5 flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={showAuthors}
              onChange={(e) => setShowAuthors(e.target.checked)}
              className="h-3.5 w-3.5 accent-[rgb(var(--pen))]"
            />
            Show {counts.author} authors
          </label>
        )}
      </div>

      {info && (
        <aside
          className="absolute inset-y-3 right-14 z-20 flex w-[min(22rem,calc(100%-5rem))] flex-col overflow-hidden rounded-lg border border-rule bg-sheet shadow-float"
          aria-label="Selected paper"
        >
          <div className="flex items-start justify-between gap-2 border-b border-rule px-4 py-3">
            <div className="min-w-0">
              <h3 className="font-semibold leading-snug">{info.title}</h3>
              <p className="mt-1 text-sm text-ink-3">
                {info.kind !== "author" && `${shortAuthors(info.authors)}${info.year ? ` · ${info.year}` : ""} · `}
                {kindLabel(info.kind, sharedAt)}
              </p>
            </div>
            <button type="button" onClick={clearSelection} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-sheet-2 hover:text-ink">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3 text-sm">
            <p className="text-ink-2">
              {info.kind === "read"
                ? `Cites ${info.links} work${info.links === 1 ? "" : "s"} in this graph.`
                : info.kind === "author"
                  ? `${neighbours.length} paper${neighbours.length === 1 ? "" : "s"} in this graph.`
                  : `Cited by ${info.links} paper${info.links === 1 ? "" : "s"} this run read.`}
            </p>
            {record?.problem && (
              <section>
                <h4 className="label text-ink-3">Problem</h4>
                <p className="mt-1 leading-relaxed">{record.problem}</p>
              </section>
            )}
            {record && record.methods.length > 0 && (
              <section>
                <h4 className="label text-ink-3">Methods</h4>
                <p className="mt-1 leading-relaxed">{record.methods.map((m) => m.label).join(" · ")}</p>
              </section>
            )}
            {record && record.datasets.length > 0 && (
              <section>
                <h4 className="label text-ink-3">Datasets</h4>
                <p className="mt-1 leading-relaxed">{record.datasets.map((m) => m.label).join(" · ")}</p>
              </section>
            )}
            {info.kind !== "read" && info.kind !== "author" && neighbours.length > 0 && (
              <section>
                <h4 className="label text-ink-3">Cited by</h4>
                <ul className="mt-1 space-y-1">
                  {neighbours.slice(0, 12).map((id) => (
                    <li key={id}>
                      <button type="button" onClick={() => focusNode(id)} className="text-left text-pen hover:underline">
                        {nodes.get(id)?.title ?? id}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {record?.pdfUrl && (
              <a href={record.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-pen hover:underline">
                Open the PDF on arXiv <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
