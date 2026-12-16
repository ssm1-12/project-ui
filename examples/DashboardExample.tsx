import { DashboardTemplate, type PortfolioProject, type ReviewItem } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "渠道试点", type: "Compass", owner: "渠道小组",
  campaign: { id: "channels", label: "渠道协同" },
  status: { code: "Delayed" },
  gates: [{ id: "g1", name: "D1", status: { code: "Delayed" },
    planEnd: "2026-12-12", delayedSince: "2026-12-12" }],
}];
const items: ReviewItem[] = [{
  id: "r1", kind: "Risk", title: "交付时间待确认", status: "At Risk",
  projectId: "pilot", gateId: "g1", project: "渠道试点", gate: "D1",
  escalateToLLT: true, date: "2026-12-08", viewed: false,
}];

export default function DashboardExample() {
  return <div className="fusion-ui">
    <DashboardTemplate projects={projects} items={items} today="2026-12-16" />
  </div>;
}
