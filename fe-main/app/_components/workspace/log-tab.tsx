import { Entry, Notebook } from "@/components/notebook/notebook";
import { isFatal, StatusType, type SSEUpdate } from "@/lib/stream_handler";
import { cn } from "@/lib/utils";

type LoggedUpdate = SSEUpdate & { timestamp?: number };

/** Minutes and seconds since the run started, for the margin. */
function since(start: number | undefined, at: number | undefined): string {
  if (!start || !at) return "";
  const s = Math.max(0, Math.round((at - start) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Everything the run reported, timed from its start in the margin. */
export function LogTab({ updates }: { updates: LoggedUpdate[] }) {
  if (updates.length === 0) {
    return <p className="notebook-indent py-10 text-ink-2">This run&apos;s log was not saved.</p>;
  }
  const start = updates.find((u) => u.timestamp)?.timestamp;
  return (
    <Notebook as="ol" className="max-w-4xl">
      {updates.map((u, i) => {
        const error = u.status === StatusType.ERROR;
        const fatal = error && isFatal(u);
        return (
          <Entry
            as="li"
            key={i}
            note={since(start, u.timestamp) || i + 1}
            noteClassName={cn(!error && "text-ink-3")}
            className="py-1"
          >
            <p
              className={cn(
                "text-sm leading-6",
                fatal ? "font-semibold text-danger" : error ? "text-warn" : u.status === StatusType.COMPLETED ? "font-semibold" : "text-ink-2",
              )}
            >
              {fatal ? "Ended the run: " : error ? "Noted and carried on: " : ""}
              {u.message}
            </p>
          </Entry>
        );
      })}
    </Notebook>
  );
}
