import type { ReactNode } from "react";
import { Button } from "../ui/button";

export interface Metric {
  id: string;
  label: string;
  count: number;
  icon: ReactNode;
  tone?: "positive" | "attention" | "overdue" | "risk" | "support";
  detail?: string;
  selected?: boolean;
  controls?: string;
  tooltip?: string;
  onClick?: () => void;
}

export function MetricCards({ label, cards }: { label: string; cards: readonly Metric[] }) {
  return <div className="pf-metrics" role="group" aria-label={label} data-count={cards.length}>
    {cards.map(({ id, label, count, icon, detail, selected, tone, controls, tooltip, onClick }) => {
      const content = <>
        <span className="pf-metric-icon" aria-hidden="true">{icon}</span>
        <span className="pf-metric-label"><b>{label}</b>{detail && <small>{detail}</small>}</span>
        <strong>{count}</strong>
      </>;
      return onClick
        ? <Button className="pf-metric" type="button" variant="outline" key={id} data-tone={tone}
            title={tooltip} aria-description={tooltip} aria-controls={controls} aria-pressed={selected} onClick={onClick}>{content}</Button>
        : <div className="pf-metric" key={id} data-tone={tone} title={tooltip}>{content}</div>;
    })}
  </div>;
}
