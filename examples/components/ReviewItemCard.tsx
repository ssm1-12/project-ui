import { useState } from "react";
import { ReviewItemCard, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const initial: ReviewItem = {
  id: "draft", kind: "Action", title: "整理评审意见", owner: "林夏",
  project: "产品手册", gate: "初稿", status: "In Progress", viewed: false,
  date: "2026-12-18", note: "汇总设计与研发反馈。",
};

export default function Example() {
  const [item, setItem] = useState(initial);
  return <div className="ui-kit" style={{ width: 340, maxWidth: "100%" }}>
    <ReviewItemCard item={item} today="2026-12-16"
      onOpen={row => setItem({ ...row, viewed: true })} />
  </div>;
}
