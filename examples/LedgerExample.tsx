import { LedgerTemplate, type PortfolioProject } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "仓配试点", campaign: { id: "supply", label: "供应链提效" },
  owner: "运营小组", status: { code: "On Track" },
  gates: [{ id: "g1", name: "G1 · 方案确认", owner: "运营小组",
    status: { code: "On Track" }, planEnd: "2026-12-15",
    children: [{ id: "g1-1", name: "现场验证", status: { code: "Not Started" } }],
  }],
}];

export default function LedgerExample() {
  return <div className="fusion-ui"><LedgerTemplate projects={projects} /></div>;
}
