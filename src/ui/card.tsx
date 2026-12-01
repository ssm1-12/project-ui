import * as React from "react"
import { cn } from "cn"

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "fu:group/card fu:flex fu:flex-col fu:gap-(--card-spacing) fu:overflow-hidden fu:rounded-xl fu:bg-card fu:py-(--card-spacing) fu:text-sm fu:text-card-foreground fu:ring-1 fu:ring-foreground/10 fu:[--card-spacing:--spacing(4)] fu:has-data-[slot=card-footer]:pb-0 fu:has-[>img:first-child]:pt-0 fu:data-[size=sm]:[--card-spacing:--spacing(3)] fu:data-[size=sm]:has-data-[slot=card-footer]:pb-0 fu:*:[img:first-child]:rounded-t-xl fu:*:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "fu:group/card-header fu:@container/card-header fu:grid fu:auto-rows-min fu:items-start fu:gap-1 fu:rounded-t-xl fu:px-(--card-spacing) fu:has-data-[slot=card-action]:grid-cols-[1fr_auto] fu:has-data-[slot=card-description]:grid-rows-[auto_auto] fu:[.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "fu:font-heading fu:text-base fu:leading-snug fu:font-semibold fu:group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("fu:text-sm fu:text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "fu:col-start-2 fu:row-span-2 fu:row-start-1 fu:self-start fu:justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("fu:px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "fu:flex fu:items-center fu:rounded-b-xl fu:border-t fu:bg-muted/50 fu:p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
