import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive"
  size?: "default" | "sm" | "lg" | "icon"
}

/**
 * `default` is teal and is the one primary action on a screen; `outline` is
 * a secondary action; `ghost` is for toolbars.
 */
export function buttonClasses({
  variant = "default",
  size = "default",
}: Pick<ButtonProps, "variant" | "size"> = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium",
    "transition-[background-color,color,border-color,box-shadow] duration-150 ease-out",
    "disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:size-4 [&_svg]:shrink-0",
    {
      "bg-accent text-on-accent hover:bg-accent-ink": variant === "default",
      "border border-line-strong bg-canvas text-ink hover:border-ink/30 hover:bg-surface-2":
        variant === "outline",
      "text-ink-2 hover:bg-surface-2 hover:text-ink": variant === "ghost",
      "bg-danger text-canvas hover:bg-danger/90": variant === "destructive",
    },
    {
      "h-9 px-4 text-sm": size === "default",
      "h-8 px-3 text-[0.8125rem]": size === "sm",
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
