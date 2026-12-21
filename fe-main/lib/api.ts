import type { components } from "./api-types";
import { StreamHandler, StreamHandlerCallbacks } from "./stream_handler";

/**
 * API Configuration
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

/**
 * Request and response shapes come from the backend's OpenAPI schema, so a
 * change to a FastAPI model breaks the build here rather than at runtime.
 *
 * Regenerate with `pnpm generate:api-types` after changing the backend.
 */
type Schemas = components["schemas"];

/**
 * The research request body.
 *
 * openapi-typescript marks any field carrying a default as required, which is
 * right for a response and wrong for a request body — the server fills those
 * in. Only `user_prompt` is in the schema's `required` list, so the rest are
 * reconstructed as optional here.
 */
export type ResearchRequest = Pick<Schemas["ResearchRequest"], "user_prompt"> &
  Partial<Omit<Schemas["ResearchRequest"], "user_prompt">>;
export type GraphResponse = Schemas["GraphResponse"];
export type GraphData = Schemas["GraphData"];
export type GraphNode = Schemas["GraphNode"];
export type GraphEdge = Schemas["GraphEdge"];
export type JobResponse = Schemas["JobResponse"];
export type ReviewResponse = Schemas["ReviewResponse"];
export type ReviewListResponse = Schemas["ReviewListResponse"];
export type AskResponse = Schemas["AskResponse"];
export type AnswerSource = Schemas["AnswerSource"];

/**
 * API Error class
 */
export class APIError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: Response
  ) {
    super(message);
    this.name = "APIError";
  }
}

/**
 * Turn FastAPI's `detail` into one line: a message string, or the list of
 * validation errors it returns for a malformed request body.
 */
function describeDetail(detail: unknown): string | undefined {
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (typeof item?.msg === "string" ? item.msg : undefined))
      .filter(Boolean);
    if (messages.length) return messages.join("; ");
  }
  return undefined;
}

const STARTING_UP_HINT = "If it has been idle it may still be starting up; try again in a minute.";

/**
 * The error for a request that never got a response.
 *
 * The browser's own message ("Failed to fetch") does not say where the request
 * was going, and on a deploy the usual causes are a wrong NEXT_PUBLIC_API_URL
 * or an API that a scale-to-zero host is still booting.
 */
function unreachable(error: unknown): APIError {
  const reason = error instanceof Error ? error.message : "Unknown error";
  return new APIError(`Could not reach the API at ${API_BASE_URL} (${reason}). ${STARTING_UP_HINT}`);
}

/**
 * Build the error for a failed response, quoting what the backend said.
 *
 * The backend explains every failure in a JSON `detail`. `statusText` is no
 * substitute: HTTP/2 has no reason phrase, so behind any hosting provider it
 * is an empty string, and the message used to end in a bare colon.
 */
export async function errorFromResponse(response: Response, context: string): Promise<APIError> {
  let detail: string | undefined;
  try {
    detail = describeDetail((await response.json())?.detail);
  } catch {
    // Not JSON: a proxy's own error page, or no body at all.
  }
  // A gateway error with nothing to quote came from the host, not the API.
  const gateway = [502, 503, 504].includes(response.status) && !detail;
  const reason = gateway
    ? `the API did not respond (HTTP ${response.status}). ${STARTING_UP_HINT}`
    : detail || response.statusText || `HTTP ${response.status}`;
  // Every log line the backend wrote for this request carries the id, so
  // quoting it turns a server error into something that can be looked up.
  const requestId = response.status >= 500 ? response.headers?.get("X-Request-ID") : null;
  const reference = requestId ? ` (request ${requestId})` : "";
  return new APIError(`${context}: ${reason}${reference}`, response.status, response);
}

/**
 * Submit a research request to the backend
 * Returns a StreamHandler that processes the SSE response
 * 
 * @param text - The text to research
 * @param numTopics - Number of topics to analyze
 * @param papersPerTopic - Number of papers per topic
 * @param callbacks - Callbacks for handling stream events
 * @returns StreamHandler instance
 * 
 * @example
 * const handler = await submitResearch("plastic recycling", 2, 2, {
 *   onUpdate: (update) => console.log(update.message),
 *   onProgress: (update) => console.log("Progress:", update.result),
 *   onCompleted: (update) => console.log("Done:", update.result),
 *   onError: (error) => console.error("Error:", error),
 * });
 */
export async function submitResearch(
  text: string,
  numTopics: number = 2,
  papersPerTopic: number = 2,
  callbacks?: StreamHandlerCallbacks
): Promise<StreamHandler> {
  const url = `${API_BASE_URL}/api/research`;
  
  const payload: ResearchRequest = {
    user_prompt: text,
    num_topics: numTopics,
    papers_per_topic: papersPerTopic
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw await errorFromResponse(response, "Research request failed");
    }

    // Check if response is SSE
    const contentType = response.headers.get("content-type");
    if (!contentType?.includes("text/event-stream")) {
      throw new APIError(
        `Expected text/event-stream but got ${contentType}`,
        response.status,
        response
      );
    }

    // Create stream handler and start processing
    const handler = new StreamHandler(callbacks);
    
    // Start processing in background (don't await)
    keepApiAwakeDuring(handler.processStream(response)).catch((error) => {
      callbacks?.onError?.(error.message);
    });

    return handler;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    throw unreachable(error);
  }
}

/**
 * Helper function to collect all updates from a research request
 * Useful for testing or when you need all results at once
 * 
 * @param text - The text to research
 * @param numTopics - Number of topics to analyze
 * @param papersPerTopic - Number of papers per topic
 * @returns Promise that resolves with all updates
 */
export async function submitResearchAndCollect(
  text: string,
  numTopics: number = 2,
  papersPerTopic: number = 2
): Promise<Array<any>> {
  const updates: Array<any> = [];
  
  return new Promise((resolve, reject) => {
    submitResearch(text, numTopics, papersPerTopic, {
      onUpdate: (update: any) => updates.push(update),
      onCompleted: () => resolve(updates),
      onError: (error: any) => reject(new Error(error)),
    }).catch(reject);
  });
}

/**
 * Nudge the API awake without waiting on it.
 *
 * A free host sleeps an idle API and takes about a minute to boot it again.
 * Called when a page loads, the boot overlaps the visitor typing a topic
 * instead of following it. Failures are ignored: the real request reports
 * its own.
 */
export function wakeApi(): void {
  fetch(`${API_BASE_URL}/health`).catch(() => {});
}

/**
 * Whether the API answers its health check.
 *
 * Resolves false rather than throwing, so a status indicator can poll it.
 */
export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, { signal, cache: "no-store" });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * How often to ping the API while a long stream is open. Render's free plan
 * stops an instance 15 minutes after its last incoming request, and an open
 * stream does not count: a 50-paper run was killed mid-way at exactly 15
 * minutes. Pinging well inside that keeps the run's instance up.
 */
export const KEEPALIVE_INTERVAL_MS = 4 * 60 * 1000;

/** Ping the API on an interval until `work` settles, then stop. */
export async function keepApiAwakeDuring<T>(work: Promise<T>): Promise<T> {
  const timer = setInterval(wakeApi, KEEPALIVE_INTERVAL_MS);
  try {
    return await work;
  } finally {
    clearInterval(timer);
  }
}

/**
 * Fetch the citation graph for a completed research session
 */
export async function fetchGraph(projectId: string): Promise<GraphData> {
  const url = `${API_BASE_URL}/api/graph/${projectId}/`;
  const response = await fetch(url);
  if (!response.ok) throw await errorFromResponse(response, "Graph fetch failed");
  const data: GraphResponse = await response.json();
  return data.graph_data;
}

/**
 * Ask a question of a finished run's papers.
 *
 * The answer cites the passages behind it as [S1], [S2] and says so when the
 * papers do not contain the answer. A 409 means the run's papers were never
 * indexed with the embedding model the API now uses.
 */
export async function askPapers(projectId: string, question: string, k?: number): Promise<AskResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/projects/${encodeURIComponent(projectId)}/ask`, {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(k ? { question, k } : { question }),
    });
  } catch (error) {
    throw unreachable(error);
  }
  if (!response.ok) {
    throw await errorFromResponse(response, "Could not answer");
  }
  return response.json();
}

/**
 * Fetch a research job's current status.
 *
 * Useful after a dropped stream: the run continues server-side, so this says
 * whether it is still going before deciding to resume.
 */
export async function fetchJob(jobId: string): Promise<JobResponse> {
  const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}`);
  if (!response.ok) {
    throw await errorFromResponse(response, "Job fetch failed");
  }
  return response.json();
}

/**
 * Resume streaming a research job that is already running.
 *
 * @param afterSequence - last sequence number already seen. Defaults to -1,
 *   which replays the run from the start.
 */
export async function resumeResearch(
  jobId: string,
  callbacks: StreamHandlerCallbacks,
  afterSequence: number = -1,
): Promise<StreamHandler> {
  const url = `${API_BASE_URL}/api/jobs/${jobId}/events?after=${afterSequence}`;
  const response = await fetch(url, { headers: { Accept: "text/event-stream" } });

  if (!response.ok) {
    throw await errorFromResponse(response, "Failed to resume job");
  }

  const handler = new StreamHandler(callbacks);
  keepApiAwakeDuring(handler.processStream(response)).catch((error) => {
    callbacks?.onError?.(error.message);
  });
  return handler;
}

export type CreateReviewRequest = Schemas["ReviewRequest"];

/**
 * Submit a literature review generation request to the backend.
 * Returns a StreamHandler that processes the SSE response.
 */
export async function submitCreateReview(
  request: CreateReviewRequest,
  callbacks: StreamHandlerCallbacks
): Promise<StreamHandler> {
  const url = `${API_BASE_URL}/api/create_review`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });
  } catch (error) {
    throw unreachable(error);
  }

  if (!response.ok) {
    throw await errorFromResponse(response, "Failed to start review generation");
  }

  // Outside the try: a stream that drops part-way did reach the API, and the
  // handler has already reported it through onError.
  const streamHandler = new StreamHandler(callbacks);
  await keepApiAwakeDuring(streamHandler.processStream(response));
  return streamHandler;
}

/**
 * Compile LaTeX content to PDF
 * Sends LaTeX content to the backend and returns a PDF blob
 * 
 * @param latexContent - The LaTeX content to compile
 * @returns Promise that resolves with a Blob containing the PDF
 * 
 * @example
 * const pdf = await compileLatex("\\documentclass{article}...");
 * const url = URL.createObjectURL(pdf);
 */
export async function compileLatex(latexContent: string): Promise<Blob> {
  const url = `${API_BASE_URL}/api/latex/compile`;
  
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        latex_text: latexContent,
      }),
    });

    if (!response.ok) {
      throw await errorFromResponse(response, "Compilation failed");
    }

    return await response.blob();
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    
    throw unreachable(error);
  }
}
