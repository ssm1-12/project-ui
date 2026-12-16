import { useState } from "react";
import { MetricCards, type Metric } from "@project-ui/react";
import "@project-ui/react/styles.css";

const cards: Metric[] = [
  { id: "all", label: "全部任务", count: 48, icon: "Σ" },
  { id: "done", label: "已完成", count: 32, tone: "positive", icon: "✓" },
  { id: "todo", label: "待处理", count: 16, tone: "attention", icon: "…" },
];

export default function Example() {
  const [active, setActive] = useState("all");
  return <div className="ui-kit" style={{ width: 700, maxWidth: "100%" }}>
    <MetricCards label="任务统计" cards={cards.map(card => ({
      ...card, selected: active === card.id, onClick: () => setActive(card.id),
    }))} />
  </div>;
}
