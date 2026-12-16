import type { ReactNode } from "react";

export interface EmptyProps {
  title: ReactNode;
  variant?: "empty" | "search" | "error";
  description?: ReactNode;
  action?: ReactNode;
}

function Illustration({ variant }: Pick<EmptyProps, "variant">) {
  return <svg width="132" viewBox="0 0 132 88" fill="none" strokeWidth="2.5" strokeLinecap="round"
    strokeLinejoin="round" aria-hidden>
    <ellipse cx="65" cy="78" rx="45" ry="5" fill="var(--ui-field-line)" />
    <path d="M13 39h8m-4-4v8m89-21h10m-5-5v10" stroke="var(--ui-accent)" />
    <circle cx="29" cy="14" r="4" fill="var(--ui-primary)" />
    <g stroke="var(--ui-ink)">
      <g transform="rotate(-8 63 46)">
        <rect x="40" y="11" width="50" height="62" rx="7" fill="var(--ui-surface)" />
        <path d="M50 25h17" stroke="var(--ui-primary)" strokeWidth="6" />
        <path d="M50 37h30m-30 9h21m-21 9h24" stroke="var(--ui-border)" />
      </g>
      {variant === "empty" && <>
        <path d="M29 51h22l6 8h18l6-8h22v19q0 6-6 6H35q-6 0-6-6z" fill="var(--ui-primary)" />
        <path d="M57 67h18" stroke="var(--ui-on-primary)" />
      </>}
      {variant === "search" && <>
        <path d="m90 60 15 15" strokeWidth="9" />
        <circle cx="78" cy="48" r="19" fill="var(--ui-primary)" />
        <path d="M68 47q2-8 10-9" stroke="var(--ui-on-primary)" />
      </>}
      {variant === "error" && <>
        <circle cx="87" cy="56" r="20" fill="var(--ui-primary)" />
        <path d="M87 46v12m0 8v.1" strokeWidth="4" stroke="var(--ui-on-primary)" />
      </>}
    </g>
  </svg>;
}

export function Empty({ title, variant = "empty", description, action }: EmptyProps) {
  return <div className="ui-empty">
    <Illustration variant={variant} />
    <div role="status" aria-atomic="true">
      <div className="ui-empty-title">{title}</div>
      {description != null && <div className="ui-empty-description">{description}</div>}
    </div>
    {action != null && <div className="ui-state-action">{action}</div>}
  </div>;
}
