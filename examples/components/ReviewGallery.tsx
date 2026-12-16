import { useState } from "react";
import { ReviewGallery, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const titles = ["完善目录", "检查插图", "更新封面", "校对文案", "收集意见", "合并改动", "发布手册"];
const rows: ReviewItem[] = titles.map((title, index) => ({
  id: String(index), title, kind: "Action", project: "产品手册", gate: "发布",
  owner: "周宁", status: "In Progress", viewed: false,
}));

export default function Example() {
  const [items, setItems] = useState(rows);
  return <div className="ui-kit">
    <ReviewGallery title="发布任务" items={items}
      onOpenItem={item => setItems(current => current.map(row =>
        row.id === item.id ? { ...row, viewed: true } : row))} />
  </div>;
}
