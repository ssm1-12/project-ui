import { useState } from "react";
import { DashboardTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const project: PortfolioProject = {
  id: "contrast", name: "深色主题", type: "设计协作", owner: "沈帆",
  campaign: { id: "system", label: "界面规范" }, isStrategy: true,
  status: { code: "Delayed" },
  gates: [{ id: "colors", name: "对比度检查", owner: "余禾", status: { code: "Delayed" },
    planEnd: "2026-12-15", delayedSince: "2026-12-15" }],
};
const risk: ReviewItem = {
  id: "light", kind: "Risk", title: "弱光下提示不清晰", status: "At Risk",
  projectId: project.id, gateId: "colors", project: project.name, gate: "对比度检查",
  date: "2026-12-15", escalated: true, viewed: false, note: "错误提示与普通说明难以区分。",
};

export default function DashboardExample() {
  const [current, setCurrent] = useState(project);
  const [item, setItem] = useState(risk);
  const [detail, setDetail] = useState("");
  return <div className="ui-kit">
    <DashboardTemplate title="设计进度" projects={[current]} items={[item]}
      campaignTypes={{ system: "设计协作" }} today="2026-12-16"
      onOpenProject={row => setDetail(row.name + " · " + row.owner)}
      onOpenGate={(row, gate) => {
        setDetail([row.name, gate.name, gate.planEnd].filter(Boolean).join(" · "));
        setCurrent({ ...row, gates: row.gates.map(g => g.id === gate.id ? { ...g, viewed: true } : g) });
      }}
      onOpenItem={row => {
        setDetail([row.title, row.note].filter(Boolean).join(" · "));
        setItem({ ...row, viewed: true });
      }} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
