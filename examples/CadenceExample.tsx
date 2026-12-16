import { useState } from "react";
import { CadenceTemplate, type PortfolioProject, type ReviewItem } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "渠道试点", type: "Compass", owner: "渠道小组",
  campaign: { id: "channels", label: "渠道协同" },
  status: { code: "On Track" }, lastActivity: "2026-12-15",
  gates: [{ id: "g1", name: "D1", status: { code: "On Track" }, planEnd: "2026-12-18" }],
}];
const initial: ReviewItem[] = [{
  id: "a1", kind: "Action", title: "确认试点范围", status: "In Progress",
  projectId: "pilot", gateId: "g1", project: "渠道试点", gate: "D1",
  owner: "渠道小组", date: "2026-12-17", viewed: false, note: "核对试点清单。",
}];

export default function CadenceExample() {
  const [items, setItems] = useState(initial);
  const [current, setCurrent] = useState<ReviewItem>();
  function open(item: ReviewItem) {
    setCurrent(item);
    setItems(rows => rows.map(row =>
      row.projectId === item.projectId && row.gateId === item.gateId && row.id === item.id
        ? { ...row, viewed: true } : row));
  }
  return <div className="fusion-ui">
    <CadenceTemplate projects={projects} items={items} today="2026-12-16" onOpenItem={open} />
    {current && <p role="status">{current.title} · {current.note}</p>}
  </div>;
}
