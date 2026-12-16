import { useState } from "react";
import { Button, ReviewItemCard, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const initial: ReviewItem[] = [
  { id: "draft", kind: "Action", title: "整理评审意见", owner: "林夏",
    project: "产品手册", gate: "初稿", status: "In Progress", viewed: false,
    date: "2026-12-16", note: "汇总设计与研发反馈。" },
  { id: "cover", kind: "Support", title: "补充封面素材", owner: "周宁",
    project: "产品手册", gate: "排版", status: "Finished", viewed: true,
    date: "2026-12-15", note: "已交付横版和竖版封面。" },
];

export default function Example() {
  const [items, setItems] = useState(initial);
  const unread = items.filter(item => !item.viewed).length;
  return <div className="ui-kit" style={{ width: 620, maxWidth: "100%" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
      <strong aria-live="polite">我的事项 · {unread} 条未读</strong>
      <Button type="button" size="sm" variant="outline" disabled={unread === items.length}
        onClick={() => setItems(items.map(item => ({ ...item, viewed: false })))}>全部标为未读</Button>
    </div>
    <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
      {items.map(item => <ReviewItemCard key={item.id} item={item} today="2026-12-16"
        onOpen={row => setItems(items.map(entry => entry.id === row.id ? { ...entry, viewed: true } : entry))} />)}
    </div>
  </div>;
}
