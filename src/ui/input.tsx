import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "fu:h-8 fu:w-full fu:min-w-0 fu:rounded-lg fu:border fu:border-input fu:bg-card fu:px-2.5 fu:py-1 fu:text-base fu:transition-colors fu:outline-none fu:file:inline-flex fu:file:h-6 fu:file:border-0 fu:file:bg-transparent fu:file:text-sm fu:file:font-medium fu:file:text-foreground fu:placeholder:text-muted-foreground fu:focus-visible:border-ring fu:focus-visible:ring-3 fu:focus-visible:ring-ring/50 fu:disabled:pointer-events-none fu:disabled:cursor-not-allowed fu:disabled:bg-input/50 fu:disabled:opacity-50 fu:aria-invalid:border-destructive fu:aria-invalid:ring-3 fu:aria-invalid:ring-destructive/20 fu:md:text-sm fu:dark:bg-input/30 fu:dark:disabled:bg-input/80 fu:dark:aria-invalid:border-destructive/50 fu:dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
