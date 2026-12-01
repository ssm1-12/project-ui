import type { ReactNode } from "react";
import { Button } from "../ui/button";

export interface Metric {
  id: string;
  label: string;
  count: number;
  icon: ReactNode;
  tone?: "positive" | "attention" | "overdue" | "risk";
  detail?: string;
  selected?: boolean;
  onClick?: () => void;
}

export function MetricCards({ label, cards }: { label: string; cards: readonly Metric[] }) {
  return <div className="pf-metrics" role="group" aria-label={label}>
    {cards.map(({ id, label, count, icon, detail, selected, tone, onClick }) => {
      const content = <>
        <span className="pf-metric-icon" aria-hidden="true">{icon}</span>
        <span className="pf-metric-label"><b>{label}</b>{detail && <small>{detail}</small>}</span>
        <strong>{count}</strong>
      </>;
      return onClick
        ? <Button className="pf-metric" type="button" variant="outline" key={id} data-tone={tone}
            aria-pressed={selected} onClick={onClick}>{content}</Button>
        : <div className="pf-metric" key={id} data-tone={tone}>{content}</div>;
    })}
  </div>;
}
