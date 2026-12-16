import { useId, useState } from "react";

export interface RingPart {
  id: string;
  label: string;
  count: number;
  color: string;
}

export function StatusRing({ parts, label = "项目状态分布", unit = "个子项目", layout = "legend" }: {
  parts: readonly RingPart[];
  label?: string;
  unit?: string;
  layout?: "legend" | "segments";
}) {
  const id = useId();
  const [active, setActive] = useState<string | null>(null);
  const positive = parts.filter(p => Number.isFinite(p.count) && p.count > 0);
  const total = positive.reduce((count, part) => count + part.count, 0);
  const labels = layout === "segments" && total > 0;
  let offset = 0;
  const segments = positive.map(part => {
    const percent = part.count / total * 100;
    const start = offset;
    offset += percent;
    const angle = ((start + percent / 2) / 100 * 2 - 0.5) * Math.PI;
    const x = Math.cos(angle), y = Math.sin(angle);
    const gap = positive.length > 1 ? Math.min(0.6, percent * 0.16) : 0;
    const text = [part.label, part.count, Math.round(percent) + "%"].join(" · ");
    return { part, start, percent, gap, x, y, right: x >= 0, labelY: 136 + 105 * y, text };
  });
  // Push adjacent labels apart on each side of the ring, as in the V4 chart.
  for (const right of [true, false]) {
    const side = segments.filter(s => s.right === right).sort((a, b) => a.labelY - b.labelY);
    for (let i = 1; i < side.length; i++) side[i].labelY = Math.max(side[i].labelY, side[i - 1].labelY + 40);
    for (let i = side.length - 1; i >= 0; i--)
      side[i].labelY = Math.min(side[i].labelY, i === side.length - 1 ? 246 : side[i + 1].labelY - 40);
  }
  const top = Math.min(0, ...segments.map(s => s.labelY - 24));
  const tooltip = segments.find(s => s.part.id === active);
  const highlight = (key: string) => ({
    onFocus: () => setActive(key), onBlur: () => setActive(null),
    onPointerEnter: () => setActive(key), onPointerLeave: () => setActive(null),
  });
  return <figure className="pf-ring" data-layout={layout} aria-label={label}>
    <svg viewBox={labels ? "-20 " + top + " 340 " + (272 - top) : "56 42 188 188"}
      role={labels ? "group" : "img"} aria-label={label + "，共 " + total + " " + unit}>
      <defs>{segments.map(({ part }, i) =>
        <linearGradient key={part.id} id={id + "-" + i} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={part.color} />
          <stop offset="100%" stopColor={"color-mix(in srgb, " + part.color + ", white 24%)"} />
        </linearGradient>)}</defs>
      <circle cx="150" cy="136" r="69.5" fill="none" stroke="var(--fusion-field-line)" strokeWidth="22" />
      {segments.map(({ part, start, percent, gap, x, y, right, labelY, text }, i) => {
        const labelX = right ? 246 : 54;
        const textX = labelX + (right ? 4 : -4);
        return <g key={part.id} role={labels ? "img" : undefined} tabIndex={labels ? 0 : undefined}
          aria-label={text} {...highlight(part.id)}>
          <circle cx="150" cy="136" r="69.5" fill="none" pathLength="100"
            stroke={"url(#" + id + "-" + i + ")"} strokeWidth={active === part.id ? 26 : 22}
            strokeDasharray={(percent - gap) + " " + (100 - percent + gap)}
            strokeDashoffset={-start - gap / 2} transform="rotate(-90 150 136)" />
          {labels && <>
            <polyline points={[150 + 83*x, 136 + 83*y, 150 + 94*x, 136 + 94*y, labelX, labelY].join(" ")}
              fill="none" stroke="var(--fusion-muted)" strokeWidth="1.2" />
            <text x={textX} y={labelY - 5} textAnchor={right ? "start" : "end"} className="pf-segment-label">
              {part.count} 个<tspan x={textX} dy="16">{Math.round(percent)}%</tspan>
            </text>
          </>}
        </g>;
      })}
      <text className="pf-ring-total" textAnchor="middle" x="150" y="139">{total}</text>
      <text className="pf-ring-unit" textAnchor="middle" x="150" y="162">{unit}</text>
    </svg>
    {tooltip && <span className="pf-ring-tooltip" role="tooltip">{tooltip.text}</span>}
    {!labels && <figcaption>{positive.length ? <ul>{segments.map(({ part, percent }) =>
      <li key={part.id} tabIndex={0} {...highlight(part.id)}>
        <i style={{ backgroundColor: part.color }} aria-hidden /><span>{part.label}</span>
        <b>{part.count}</b><small>{Math.round(percent)}%</small>
      </li>,
    )}</ul> : <span className="pf-muted">暂无状态数据</span>}</figcaption>}
  </figure>;
}
