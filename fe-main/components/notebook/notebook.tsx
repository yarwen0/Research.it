import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A column with the notebook's red margin rule running down it. Each Entry
 * hangs its note (a number, a time, a stage name) in the margin to the left of
 * the rule and its content to the right.
 */
export function Notebook({
  as: Tag = "div",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { as?: "div" | "ol" | "ul" | "section" }) {
  return (
    <Tag className={cn("notebook", className)} {...props}>
      {children}
    </Tag>
  );
}

export function Entry({
  as: Tag = "div",
  note,
  noteClassName,
  className,
  children,
  ref,
  ...props
}: Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  as?: "div" | "li" | "section";
  note?: React.ReactNode;
  noteClassName?: string;
  ref?: React.Ref<HTMLElement>;
}) {
  return (
    <Tag ref={ref as React.Ref<never>} className={cn("notebook-row", className)} {...props}>
      <div className={cn("notebook-note", noteClassName)}>{note}</div>
      <div className="min-w-0">{children}</div>
    </Tag>
  );
}
