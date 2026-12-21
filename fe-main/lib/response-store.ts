/**
 * Response Store - Persistent storage for research responses using localStorage
 */

export interface ResearchResponse {
  id: string;
  prompt: string;
  timestamp: number;
  // Timing information
  startTime?: number; // When research started
  endTime?: number; // When research completed
  duration?: number; // Total duration in milliseconds
  // Backend response data (raw from API)
  user_prompt: string;
  topics: string[]; // Generated research topics
  total_papers: number;
  processed_papers: any[]; // Raw backend papers with paper_id, extraction, normalized, etc.
  suggested_papers: any[]; // Papers in frontend format (title, keywords, abstract) - ready for display
  saved_filepath?: string;
  project_id?: string;
  trends: any; // Research metrics and analysis data
  datasets?: any; // Dataset information from backend
  // Research progress details (all SSE updates)
  progressUpdates?: any[];
  // Legacy/UI fields
  papers?: any[]; // Fallback field for backward compatibility
  metrics?: any; // Alias for trends
  graphData?: any; // Full result object
  speedMode: 'fast' | 'medium' | 'slow';
}

const STORAGE_KEY = 'research_responses';
const MAX_RESPONSES = 50; // Limit stored responses

/** Fired on this window whenever the stored runs change. */
export const RESPONSES_CHANGED = 'research-responses-changed';

function announceChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(RESPONSES_CHANGED));
  }
}

/**
 * Call `onChange` whenever the stored runs change, in this tab or another.
 * Returns the unsubscribe function.
 */
export function subscribeToResponses(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(RESPONSES_CHANGED, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(RESPONSES_CHANGED, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/**
 * Get all stored responses from localStorage
 */
export function getStoredResponses(): ResearchResponse[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

/**
 * Drop what a saved run never reads back.
 *
 * A finished run arrives with each paper's full reference list and raw
 * extraction, and progress events that each carry a whole paper. Kept as-is,
 * a 50-paper run alone can pass localStorage's ~5 MB quota, and the save
 * used to fail with nothing but a console line.
 */
export function slimForStorage<T extends Omit<ResearchResponse, 'id' | 'timestamp'>>(response: T): T {
  return {
    ...response,
    processed_papers: (response.processed_papers || []).map((paper) => {
      if (!paper || typeof paper !== 'object') return paper;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { references, extraction, ...kept } = paper;
      return kept;
    }),
    progressUpdates: response.progressUpdates?.map((update) => ({
      status: update.status,
      message: update.message,
      timestamp: update.timestamp,
      ...(update.result?.fatal ? { result: { fatal: true } } : {}),
    })),
    // Copies of fields already stored above, kept only by older saves.
    papers: undefined,
    metrics: undefined,
    graphData: undefined,
  };
}

function write(responses: ResearchResponse[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(responses));
}

/**
 * Save a new response to localStorage.
 *
 * When the browser's quota is full, older runs are dropped until the new one
 * fits: losing the run the visitor just waited for is the worse outcome.
 */
export function saveResponse(response: Omit<ResearchResponse, 'id' | 'timestamp'>): ResearchResponse {
  const newResponse: ResearchResponse = {
    ...slimForStorage(response),
    id: generateId(),
    timestamp: Date.now(),
  };

  try {
    const older = getStoredResponses().slice(0, MAX_RESPONSES - 1);
    for (let keep = older.length; keep >= 0; keep--) {
      try {
        write([newResponse, ...older.slice(0, keep)]);
        break;
      } catch (error) {
        if (keep === 0) throw error;
      }
    }
    announceChange();
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
  return newResponse;
}

/**
 * The record to save for a run that just completed.
 */
export function responseFromResult(
  prompt: string,
  result: Record<string, any> | null | undefined,
  run: {
    startTime: number;
    endTime: number;
    speedMode: ResearchResponse['speedMode'];
    progressUpdates: any[];
  },
): Omit<ResearchResponse, 'id' | 'timestamp'> {
  return {
    prompt,
    user_prompt: result?.user_prompt || prompt,
    topics: result?.topics || [],
    total_papers: result?.total_papers || 0,
    processed_papers: result?.processed_papers || [],
    suggested_papers: result?.suggested_papers || [],
    saved_filepath: result?.saved_filepath,
    project_id: result?.project_id,
    trends: result?.trends || null,
    datasets: result?.datasets || null,
    progressUpdates: run.progressUpdates,
    startTime: run.startTime,
    endTime: run.endTime,
    duration: run.endTime - run.startTime,
    speedMode: run.speedMode,
  };
}

/**
 * Get a specific response by ID
 */
export function getResponseById(id: string): ResearchResponse | null {
  const responses = getStoredResponses();
  return responses.find(r => r.id === id) || null;
}

/**
 * Delete a response by ID
 */
export function deleteResponse(id: string): void {
  try {
    const responses = getStoredResponses();
    const filtered = responses.filter(r => r.id !== id);
    write(filtered);
    announceChange();
  } catch (error) {
    console.error('Error deleting from localStorage:', error);
  }
}

/**
 * Clear all stored responses
 */
export function clearAllResponses(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    announceChange();
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
}

/**
 * Generate a unique ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

/**
 * Format timestamp to readable date
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  } else if (diffInHours < 48) {
    return 'Yesterday';
  } else if (diffInHours < 168) { // 7 days
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  } else {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  }
}

/**
 * Format duration in milliseconds to readable string
 */
export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
}
