"use client";

import { sankey, sankeyLinkHorizontal } from "d3-sankey";
import { useEffect, useMemo, useRef, useState } from "react";

interface SankeyDataPoint {
  from: string;
  to: string;
  size: number;
  /** "topic_to_method": the columns a link joins, named source first. */
  type: string;
}

interface SankeyChart {
  config: { type: "sankey"; title: string; description: string };
  dataPoints: SankeyDataPoint[];
}

interface FlowNode {
  id: string;
  name: string;
  column: number;
}

interface FlowLink {
  source: string;
  target: string;
  value: number;
}

const COLUMN_NAMES: Record<string, string> = {
  topic: "Sub-topics",
  method: "Methods",
  future_work: "Future work",
  assumption: "Assumptions",
  limitation: "Limitations",
};

function columnName(key: string): string {
  return COLUMN_NAMES[key] ?? key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

/** "topic_to_method" → ["topic", "method"]. */
function ends(type: string): [string, string] {
  const [from, to] = type.split("_to_");
  return [from || "from", to || "to"];
}

/** Cut to fit at a word boundary, so a name never ends mid-word. */
function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.4 ? cut.slice(0, space) : cut).replace(/[\s,;:–-]+$/, "")}…`;
}

/**
 * How the papers' sub-topics lead to methods and on to future work, as a
 * flow. The columns are stages in order, so each takes a step of the teal
 * ramp, light to deep; a link is the colour of where it starts. The last
 * column's names get room of their own on the right. Hovering a node or link
 * brings out its flows.
 */
export default function SankeyChartVisualization({ chart }: { chart: SankeyChart }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [focus, setFocus] = useState<string | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Nodes are keyed by column as well as name, so a name that is both a
  // method and a future direction stays two nodes and the flow stays acyclic.
  const { nodes, links, columns } = useMemo(() => {
    const order: string[] = [];
    const seen = new Map<string, FlowNode>();
    const out: FlowLink[] = [];
    const column = (key: string) => {
      if (!order.includes(key)) order.push(key);
      return order.indexOf(key);
    };
    const node = (key: string, name: string) => {
      const id = `${key}:${name}`;
      if (!seen.has(id)) seen.set(id, { id, name, column: column(key) });
      return id;
    };
    for (const point of chart.dataPoints ?? []) {
      if (!point?.from || !point?.to || !(point.size > 0)) continue;
      const [fromKey, toKey] = ends(point.type ?? "");
      out.push({ source: node(fromKey, point.from), target: node(toKey, point.to), value: point.size });
    }
    return { nodes: [...seen.values()], links: out, columns: order };
  }, [chart.dataPoints]);

  const perColumn = Math.max(1, ...columns.map((_, i) => nodes.filter((n) => n.column === i).length));
  const height = Math.min(1400, Math.max(420, perColumn * 30));
  // Room on the right for the last column's names, which would otherwise sit
  // over the flows arriving at them.
  const labelRoom = Math.round(Math.min(300, Math.max(150, width * 0.3)));

  const layout = useMemo(() => {
    if (!width || nodes.length === 0) return null;
    try {
      return sankey<FlowNode, FlowLink>()
        .nodeId((d) => d.id)
        // Each node stays in its own column, even a method no future work follows.
        .nodeAlign((node) => node.column)
        .nodeWidth(10)
        .nodePadding(12)
        .extent([
          [1, 4],
          [width - labelRoom, height - 4],
        ])({ nodes: nodes.map((d) => ({ ...d })), links: links.map((d) => ({ ...d })) });
    } catch {
      return null;
    }
  }, [nodes, links, width, height, labelRoom]);

  if (nodes.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  const lastColumn = columns.length - 1;
  const step = (column: number) => (lastColumn > 0 ? Math.round(2 + (column / lastColumn) * 4) : 4);
  const color = (column: number) => `rgb(var(--seq-${step(column)}))`;
  // Room for a label: most of the gap to the next column (the halo keeps it
  // readable over the flows), or the reserved room on the right for the last.
  const gap = columns.length > 1 ? (width - labelRoom) / (columns.length - 1) : width;
  const charsIn = (px: number) => Math.max(12, Math.floor(px / 6.6));

  const touches = (sourceId: string, targetId: string) =>
    focus === null || focus === sourceId || focus === targetId || focus === `${sourceId}→${targetId}`;

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2" aria-label="Columns">
        {columns.map((key, i) => (
          <li key={key} className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-2.5 rounded-sm" style={{ background: color(i) }} />
            {columnName(key)}
          </li>
        ))}
      </ul>
      <div ref={box} className="w-full" style={{ height }}>
        {layout && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={chart.config.description || chart.config.title}
            className="overflow-visible"
          >
            <g fill="none">
              {layout.links.map((link, i) => {
                const source = link.source as unknown as FlowNode & { x0: number };
                const target = link.target as unknown as FlowNode;
                const on = touches(source.id, target.id);
                return (
                  <path
                    key={i}
                    d={sankeyLinkHorizontal()(link) ?? undefined}
                    stroke={color(source.column)}
                    strokeOpacity={focus === null ? 0.28 : on ? 0.6 : 0.06}
                    strokeWidth={Math.max(1, link.width ?? 1)}
                    onMouseEnter={() => setFocus(`${source.id}→${target.id}`)}
                    onMouseLeave={() => setFocus(null)}
                    className="transition-[stroke-opacity] duration-150"
                  >
                    <title>{`${source.name} → ${target.name}: ${link.value} paper${link.value === 1 ? "" : "s"}`}</title>
                  </path>
                );
              })}
            </g>
            <g>
              {layout.nodes.map((n) => {
                const x0 = n.x0 ?? 0;
                const x1 = n.x1 ?? 0;
                const y0 = n.y0 ?? 0;
                const y1 = n.y1 ?? 0;
                const last = n.column === lastColumn;
                const dimmed =
                  focus !== null &&
                  focus !== n.id &&
                  !focus.split("→").includes(n.id) &&
                  !layout.links.some((l) => {
                    const s = (l.source as unknown as FlowNode).id;
                    const t = (l.target as unknown as FlowNode).id;
                    return (s === focus && t === n.id) || (t === focus && s === n.id);
                  });
                return (
                  <g
                    key={n.id}
                    onMouseEnter={() => setFocus(n.id)}
                    onMouseLeave={() => setFocus(null)}
                    opacity={dimmed ? 0.35 : 1}
                    className="cursor-default transition-opacity duration-150"
                  >
                    <rect x={x0} y={y0} width={x1 - x0} height={Math.max(2, y1 - y0)} rx={2} fill={color(n.column)} />
                    <text
                      x={x1 + 6}
                      y={(y0 + y1) / 2}
                      dy="0.35em"
                      textAnchor="start"
                      fontSize={12}
                      fill="rgb(var(--ink))"
                      stroke="rgb(var(--canvas))"
                      strokeWidth={3}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                    >
                      <title>{`${n.name}: ${n.value ?? 0} paper link${n.value === 1 ? "" : "s"}`}</title>
                      {clip(n.name, charsIn(last ? labelRoom - 12 : gap * 0.62))}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}
