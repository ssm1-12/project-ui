import { useState } from "react";
import { LedgerTemplate, type PortfolioProject, type ReviewItem } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "仓配试点", type: "Compass",
  campaign: { id: "supply", label: "供应链提效" }, owner: "试点小组",
  status: { code: "Need Attention" },
  gates: [{ id: "g1", name: "G1", status: { code: "Need Attention" }, children: [
    { id: "g1-1", name: "G1-1", description: "现场验证", owner: "运营小组",
      status: { code: "On Track" }, planEnd: "2026-12-15" },
    { id: "g1-2", name: "G1-2", description: "交付确认", owner: "验收小组",
      status: { code: "Need Attention" }, planEnd: "2026-12-18" },
  ] }],
}];
const items: ReviewItem[] = [{
  id: "r1", kind: "Risk", title: "验收材料待补齐", status: "At Risk", viewed: false,
  projectId: "pilot", gateId: "g1-2", project: "仓配试点", gate: "G1-2",
}];

export default function LedgerExample() {
  const [detail, setDetail] = useState("");
  return <div className="fusion-ui">
    <LedgerTemplate projects={projects} items={items}
      onOpenGate={(project, gate) => setDetail(project.name + " / " + gate.name)}
      onOpenItem={item => setDetail(item.title)} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
