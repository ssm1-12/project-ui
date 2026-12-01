import { useId, useState } from "react";

export interface RingPart {
  id: string;
  label: string;
  count: number;
  color: string;
}

/** Counts and legend share one input, including the empty state. */
export function StatusRing({ parts, label = "项目状态分布", unit = "个子项目" }: {
  parts: readonly RingPart[];
  label?: string;
  unit?: string;
}) {
  const id = useId();
  const [active, setActive] = useState<string | null>(null);
  const positive = parts.filter((part) => Number.isFinite(part.count) && part.count > 0);
  const total = positive.reduce((count, part) => count + part.count, 0);
  let offset = 0;
  return <figure className="pf-ring" aria-label={label}>
    <svg viewBox="0 0 160 160" role="img" aria-labelledby={id}>
      <title id={id}>{label}，共 {total} {unit}</title>
      <circle cx="80" cy="80" r="59" fill="none" stroke="var(--fusion-field-line)" strokeWidth="17" />
      {positive.map((part) => {
        const percent = part.count / total * 100;
        const start = offset;
        offset += percent;
        const gap = positive.length > 1 ? Math.min(0.8, percent * 0.16) : 0;
        return <circle key={part.id} cx="80" cy="80" r="59" fill="none" pathLength="100"
          stroke={part.color} strokeWidth={active === part.id ? 21 : 17}
          strokeDasharray={(percent - gap) + " " + (100 - percent + gap)} strokeDashoffset={-start - gap / 2}
          transform="rotate(-90 80 80)" onMouseEnter={() => setActive(part.id)} onMouseLeave={() => setActive(null)}>
          <title>{part.label} · {part.count} · {Math.round(percent)}%</title>
        </circle>;
      })}
      <text className="pf-ring-total" textAnchor="middle" x="80" y="83">{total}</text>
      <text className="pf-ring-unit" textAnchor="middle" x="80" y="103">{unit}</text>
    </svg>
    <figcaption>{positive.length ? <ul>{positive.map((part) =>
      <li key={part.id} tabIndex={0} onFocus={() => setActive(part.id)} onBlur={() => setActive(null)}
        onMouseEnter={() => setActive(part.id)} onMouseLeave={() => setActive(null)}>
        <i style={{ backgroundColor: part.color }} aria-hidden="true" /><span>{part.label}</span>
        <b>{part.count}</b><small>{Math.round(part.count / total * 100)}%</small>
      </li>,
    )}</ul> : <span className="pf-muted">暂无状态数据</span>}</figcaption>
  </figure>;
}
