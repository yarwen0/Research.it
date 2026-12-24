import type { Metadata } from "next";
import { fetchGraph, type GraphData } from "@/lib/api";

import GraphClient from "./_components/graph-client";

export const metadata: Metadata = { title: "Citation graph" };

export default async function GraphPage({
  params,
}: {
  // Next 15 onwards resolves route params asynchronously.
  params: Promise<{ project_id: string }>;
}) {
  const { project_id } = await params;

  let data: GraphData | null = null;
  try {
    data = await fetchGraph(project_id);
  } catch {
    data = null;
  }
  return <GraphClient projectId={project_id} data={data} />;
}
