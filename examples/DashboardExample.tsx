import { DashboardTemplate, type PortfolioProject } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "渠道试点", owner: "渠道小组",
  campaign: { id: "channels", label: "渠道协同" },
  status: { code: "On Track" }, gates: [],
}];

export default function DashboardExample() {
  return <div className="fusion-ui"><DashboardTemplate projects={projects} /></div>;
}
