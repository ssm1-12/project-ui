import { useState } from "react";
import { LedgerTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const projects: PortfolioProject[] = [{
  id: "share", name: "文档共享", type: "产品研发", owner: "陈青",
  campaign: { id: "tools", label: "协作工具" }, status: { code: "On Track" },
  gates: [{ id: "release", name: "发布准备", status: { code: "On Track" }, children: [
    { id: "test", name: "权限测试", description: "检查访客和成员的可见范围", owner: "林舟",
      status: { code: "On Track" }, planEnd: "2026-12-18" },
    { id: "guide", name: "操作指引", description: "补充链接分享示例", owner: "陈青",
      status: { code: "On Track" }, planEnd: "2026-12-23" },
  ] }],
}];
const items: ReviewItem[] = [{
  id: "guest", kind: "Action", title: "验证访客权限", status: "Delayed", viewed: false,
  projectId: "share", gateId: "test", project: "文档共享", gate: "权限测试",
  owner: "林舟", date: "2026-12-14", note: "检查访客能否编辑只读文档。",
}];

export default function LedgerExample() {
  const [detail, setDetail] = useState("");
  return <div className="ui-kit">
    <LedgerTemplate projects={projects} items={items} today="2026-12-16"
      onOpenGate={(project, gate) => setDetail(project.name + " / " + gate.name)}
      onOpenItem={item => setDetail([item.title, item.note].filter(Boolean).join(" · "))} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
