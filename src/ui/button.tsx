import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot, Tooltip } from "radix-ui"

const redButtonStyle = "fu:bg-(--fusion-red) fu:text-white fu:focus-visible:border-destructive/40 fu:focus-visible:ring-destructive/20 fu:dark:focus-visible:ring-destructive/40"

const buttonVariants = cva(
  "fu:group/button fu:inline-flex fu:shrink-0 fu:items-center fu:justify-center fu:rounded-lg fu:border fu:border-transparent fu:bg-clip-padding fu:text-sm fu:font-medium fu:whitespace-nowrap fu:transition-all fu:outline-none fu:select-none fu:focus-visible:border-ring fu:focus-visible:ring-3 fu:focus-visible:ring-ring/50 fu:active:not-aria-[haspopup]:translate-y-px fu:disabled:pointer-events-none fu:disabled:opacity-50 fu:aria-invalid:border-destructive fu:aria-invalid:ring-3 fu:aria-invalid:ring-destructive/20 fu:dark:aria-invalid:border-destructive/50 fu:dark:aria-invalid:ring-destructive/40 fu:[&_svg]:pointer-events-none fu:[&_svg]:shrink-0 fu:[&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        red: redButtonStyle,
        add: redButtonStyle,
        "workspace-primary": "fu:bg-(--fusion-brand-ink) fu:text-(--fusion-yellow) fu:hover:bg-black",
        default: "fu:bg-primary fu:text-primary-foreground fu:hover:bg-primary/80",
        outline:
          "fu:border-input fu:bg-card fu:hover:bg-muted fu:hover:text-foreground fu:aria-expanded:bg-muted fu:aria-expanded:text-foreground fu:dark:border-input fu:dark:bg-input/30 fu:dark:hover:bg-input/50",
        secondary:
          "fu:bg-secondary fu:text-secondary-foreground fu:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] fu:aria-expanded:bg-secondary fu:aria-expanded:text-secondary-foreground",
        ghost:
          "fu:hover:bg-muted fu:hover:text-foreground fu:aria-expanded:bg-muted fu:aria-expanded:text-foreground fu:dark:hover:bg-muted/50",
        destructive: redButtonStyle,
        link: "fu:text-foreground fu:underline-offset-4 fu:hover:underline",
      },
      size: {
        default:
          "fu:h-8 fu:gap-1.5 fu:px-2.5 fu:has-data-[icon=inline-end]:pr-2 fu:has-data-[icon=inline-start]:pl-2",
        xs: "fu:h-6 fu:gap-1 fu:rounded-[min(var(--fusion-radius-md),10px)] fu:px-2 fu:text-xs fu:in-data-[slot=button-group]:rounded-lg fu:has-data-[icon=inline-end]:pr-1.5 fu:has-data-[icon=inline-start]:pl-1.5 fu:[&_svg:not([class*='size-'])]:size-3",
        sm: "fu:h-7 fu:gap-1 fu:rounded-[min(var(--fusion-radius-md),12px)] fu:px-2.5 fu:text-[0.8rem] fu:in-data-[slot=button-group]:rounded-lg fu:has-data-[icon=inline-end]:pr-1.5 fu:has-data-[icon=inline-start]:pl-1.5 fu:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "fu:h-9 fu:gap-1.5 fu:px-2.5 fu:has-data-[icon=inline-end]:pr-2 fu:has-data-[icon=inline-start]:pl-2",
        icon: "fu:size-8",
        "icon-xs":
          "fu:size-6 fu:rounded-[min(var(--fusion-radius-md),10px)] fu:in-data-[slot=button-group]:rounded-lg fu:[&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "fu:size-7 fu:rounded-[min(var(--fusion-radius-md),12px)] fu:in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "fu:size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function buttonText(children: React.ReactNode): string {
  return React.Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number") return String(child).trim()
    if (!React.isValidElement<React.HTMLAttributes<HTMLElement>>(child)) return ""
    if (child.props["aria-hidden"] === true || child.props["aria-hidden"] === "true") return ""
    return buttonText(child.props.children)
  }).filter(Boolean).join(" ")
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  children,
  disabled,
  title,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"
  const red = variant === "red" || variant === "add" || variant === "destructive"
  const label = red ? title?.trim() || props["aria-label"]?.trim() || buttonText(children) : undefined
  // Keep server markup consistent with modern browsers. Older clients retain the native title.
  const tooltip = typeof window === "undefined" || typeof ResizeObserver !== "undefined" ? label : undefined

  const button = (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled}
      title={tooltip ? undefined : label || title}
      {...props}
    >
      {children}
    </Comp>
  )
  if (!tooltip) return button
  return (
    <Tooltip.Provider delayDuration={250}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <span className="pf-button-trigger" tabIndex={disabled ? 0 : undefined}>{button}</span>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content className="fusion-ui pf-button-tooltip" side="top" sideOffset={6} collisionPadding={8}>
            {tooltip}
            <Tooltip.Arrow />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}

export { Button, buttonVariants }
