import { CircleCheck, CircleX } from "lucide-react";

export interface ProgressProps {
  label: string;
  /** A missing or non-finite value indicates indeterminate progress. */
  value?: number | null;
  max?: number;
  variant?: "line" | "circle";
  tone?: "normal" | "success" | "error";
  showValue?: boolean;
}

export function Progress({ label, value, max = 100, variant = "line", tone = "normal", showValue = true }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const current = value != null && Number.isFinite(value) ? Math.min(limit, Math.max(0, value)) : undefined;
  const percent = current === undefined ? undefined : current / limit * 100;
  const text = percent === undefined ? undefined : (percent === 100 ? 100 : Math.min(99, Math.round(percent))) + "%";
  const state = tone === "success" ? "已完成" : tone === "error" ? "失败" : "";
  const valueText = [text, state].filter(Boolean).join("，") || "进行中";

  return <div className="ui-progress" data-variant={variant} data-tone={tone} data-unknown={current === undefined}
    role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={limit}
    aria-valuenow={current} aria-valuetext={valueText}>
    <span className="ui-progress-label">
      {tone === "success" && <CircleCheck size={16} aria-hidden />}
      {tone === "error" && <CircleX size={16} aria-hidden />}
      {label}
    </span>
    {showValue && <strong>{text ?? (state || "进行中")}</strong>}
    {variant === "line"
      ? <div className="ui-progress-track"><div style={{ width: (percent ?? 35) + "%" }} /></div>
      : <svg viewBox="0 0 100 100" fill="none" strokeWidth={8} aria-hidden>
          <circle cx={50} cy={50} r={44} stroke="var(--ui-field-line)" />
          <circle cx={50} cy={50} r={44} stroke="currentColor" pathLength={100}
            strokeDasharray={100} strokeDashoffset={100 - (percent ?? 35)}
            strokeLinecap={percent === 0 ? "butt" : "round"} transform="rotate(-90 50 50)" />
        </svg>}
  </div>;
}
