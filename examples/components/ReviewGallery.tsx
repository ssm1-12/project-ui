import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardAction, ReviewGallery, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const titles = ["完善目录", "检查插图", "更新封面", "校对文案", "收集意见", "合并改动", "发布手册"];
const rows: ReviewItem[] = titles.map((title, index) => ({
  id: String(index), title, kind: "Action", project: "产品手册", gate: "发布",
  owner: index % 2 ? "林夏" : "周宁", status: "In Progress", viewed: index < 2, date: "2026-12-18",
}));

export default function Example() {
  const [items, setItems] = useState(rows);
  const unread = items.filter(item => !item.viewed).length;
  return <div className="ui-kit" style={{ width: 360, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>发布任务</CardTitle>
        <CardDescription aria-live="polite">共 {items.length} 条 · {unread} 条未读</CardDescription>
        <CardAction>
          <ReviewGallery title="发布任务" items={items} today="2026-12-16"
            onOpenItem={item => setItems(current => current.map(row =>
              row.id === item.id ? { ...row, viewed: true } : row))} />
        </CardAction>
      </CardHeader>
    </Card>
  </div>;
}
