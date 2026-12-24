import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive"
  size?: "default" | "sm" | "lg" | "icon"
}

/**
 * The notebook's buttons. `default` is written in ink and is the one primary
 * action on a screen; `outline` sits on the sheet; `ghost` is for toolbars.
 */
export function buttonClasses({
  variant = "default",
  size = "default",
}: Pick<ButtonProps, "variant" | "size"> = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold",
    "transition-[background-color,color,border-color,box-shadow,transform] duration-150 ease-out",
    "disabled:pointer-events-none disabled:opacity-45 active:translate-y-px",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    {
      "bg-ink text-sheet shadow-sheet hover:bg-ink/90": variant === "default",
      "border border-rule-strong bg-sheet text-ink hover:border-ink/40 hover:bg-sheet-2":
        variant === "outline",
      "text-ink-2 hover:bg-ink/[0.06] hover:text-ink": variant === "ghost",
      "bg-danger text-sheet shadow-sheet hover:bg-danger/90": variant === "destructive",
    },
    {
      "h-9 px-4 text-sm": size === "default",
      "h-8 px-3 text-xs": size === "sm",
      "h-11 px-5 text-base": size === "lg",
      "h-9 w-9": size === "icon",
    },
  )
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => {
    return (
      <button
        type={type}
        className={cn(buttonClasses({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
