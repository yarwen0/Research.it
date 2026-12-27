import { isFatal, StatusType, type SSEUpdate } from "@/lib/stream_handler";
import { cn } from "@/lib/utils";

type LoggedUpdate = SSEUpdate & { timestamp?: number };

/** Minutes and seconds since the run started. */
function since(start: number | undefined, at: number | undefined): string {
  if (!start || !at) return "";
  const s = Math.max(0, Math.round((at - start) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Everything the run reported, each line timed from the run's start. */
export function LogTab({ updates }: { updates: LoggedUpdate[] }) {
  if (updates.length === 0) {
    return (
      <p className="max-w-[62ch] rounded-xl border border-line bg-surface px-6 py-8 text-ink-2">
        This run&apos;s log was not saved.
      </p>
    );
  }
  const start = updates.find((u) => u.timestamp)?.timestamp;
  return (
    <ol className="max-w-4xl divide-y divide-line overflow-hidden rounded-xl border border-line">
      {updates.map((u, i) => {
        const error = u.status === StatusType.ERROR;
        const fatal = error && isFatal(u);
        return (
          <li
            key={i}
            className={cn(
              "grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 px-4 py-2 text-sm leading-6",
              fatal ? "bg-danger-bg" : error ? "bg-warn-bg/60" : "",
            )}
          >
            <span className="tabular-nums text-ink-3">{since(start, u.timestamp) || i + 1}</span>
            <p
              className={cn(
                fatal ? "font-medium text-danger" : error ? "text-warn" : u.status === StatusType.COMPLETED ? "font-medium text-ink" : "text-ink-2",
              )}
            >
              {fatal ? "Ended the run: " : error ? "Noted and carried on: " : ""}
              {u.message}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
