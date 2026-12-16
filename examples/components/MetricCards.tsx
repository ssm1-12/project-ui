import { useId, useState } from "react";
import { MetricCards, StatusTag, type Metric } from "@project-ui/react";
import "@project-ui/react/styles.css";

const tasks = [
  { name: "完善设计规范", done: true }, { name: "更新示例代码", done: false },
  { name: "整理图标资源", done: true }, { name: "复核发布清单", done: false },
];
const completed = tasks.filter(task => task.done).length;
const cards: Metric[] = [
  { id: "all", label: "全部任务", count: tasks.length, icon: "Σ" },
  { id: "done", label: "已完成", count: completed, tone: "positive", icon: "✓" },
  { id: "todo", label: "待处理", count: tasks.length - completed, tone: "attention", icon: "…" },
];

export default function Example() {
  const list = useId();
  const [active, setActive] = useState("all");
  const visible = tasks.filter(task => active === "all" || task.done === (active === "done"));
  return <div className="ui-kit" style={{ width: 680, maxWidth: "100%" }}>
    <MetricCards label="任务统计" cards={cards.map(card => ({
      ...card, selected: active === card.id, controls: list, onClick: () => setActive(card.id),
    }))} />
    <div id={list} aria-live="polite" style={{ display: "grid", gap: 12, padding: 16, marginTop: 12,
      background: "var(--ui-surface)", border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius)" }}>
      {visible.map(task => <div key={task.name} style={{ display: "flex", justifyContent: "space-between" }}>
        {task.name}
        <StatusTag label={task.done ? "已完成" : "待处理"}
          color={task.done ? "var(--ui-light-green)" : "var(--ui-light-yellow)"} />
      </div>)}
    </div>
  </div>;
}
