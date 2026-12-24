"use client";

import dynamic from "next/dynamic";

/**
 * Sigma draws with WebGL against `window`, so the graph renders only in the
 * browser and loads only when a page shows it.
 */
const CitationGraph = dynamic(() => import("./citation-graph"), {
  ssr: false,
  loading: () => (
    <div className="graph-paper grid h-full min-h-[24rem] place-items-center rounded-lg border border-rule text-sm text-ink-3">
      Laying out the citation graph…
    </div>
  ),
});

export default CitationGraph;
