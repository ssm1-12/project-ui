import { useState } from "react";
import { TaskBoardTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const projects: PortfolioProject[] = [{
  id: "intro", name: "新手教程", type: "内容运营", owner: "李晴",
  campaign: { id: "help", label: "帮助中心" },
  status: { code: "Need Attention" }, lastActivity: "2026-12-16",
  gates: [{ id: "draft", name: "初稿校对", owner: "许言",
    status: { code: "Need Attention" }, planEnd: "2026-12-18" }],
}];
const initial: ReviewItem[] = [{
  id: "chapter", kind: "Action", title: "更新第一章截图", status: "In Progress",
  projectId: "intro", gateId: "draft", project: "新手教程", gate: "初稿校对",
  owner: "许言", date: "2026-12-18", viewed: false, note: "替换旧版菜单和按钮。",
}];

export default function TaskBoardExample() {
  const [items, setItems] = useState(initial);
  const [detail, setDetail] = useState("");
  function open(item: ReviewItem) {
    setDetail([item.title, item.note].filter(Boolean).join(" · "));
    setItems(rows => rows.map(row =>
      row.projectId === item.projectId && row.gateId === item.gateId && row.id === item.id
        ? { ...row, viewed: true } : row));
  }
  return <div className="ui-kit">
    <TaskBoardTemplate projects={projects} items={items} today="2026-12-16" onOpenItem={open}
      onOpenGate={(project, gate) => setDetail(project.name + " / " + gate.name)} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
