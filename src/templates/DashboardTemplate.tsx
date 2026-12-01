import { useState } from "react";
import { CircleAlert, Clock3, Folders, TrendingUp } from "lucide-react";
import { distinctProjects } from "../domain/projects";
import { GateStatus, gateColor, statusLabels } from "../domain/status";
import type { GateCode, PortfolioProject } from "../domain/types";
import { MetricCards } from "../patterns/MetricCards";
import { StatusRing, type RingPart } from "../patterns/StatusRing";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export interface DashboardProps {
  projects: readonly PortfolioProject[];
  onOpenProject?: (project: PortfolioProject) => void;
}

const metrics = [
  { code: "", label: "全部子项目", icon: Folders, tone: undefined },
  { code: "On Track", label: "按计划", icon: TrendingUp, tone: "positive" },
  { code: "Need Attention", label: "需关注", icon: CircleAlert, tone: "attention" },
  { code: "Delay", label: "超期项目", icon: Clock3, tone: "overdue" },
] as const;

export function DashboardTemplate({ projects, onOpenProject }: DashboardProps) {
  const [campaignId, setCampaignId] = useState("");
  const [filter, setFilter] = useState<GateCode | "">("");
  const all = distinctProjects(projects);
  const campaigns = new Map(all.map(({ campaign }) => [campaign.id, campaign.label]));
  const scopeId = campaigns.has(campaignId) ? campaignId : "";
  const scope = all.filter((project) => !scopeId || project.campaign.id === scopeId);
  const visible = scope.filter((project) => !filter || project.status.code === filter);
  const buckets = new Map<string, RingPart>();
  for (const { status } of visible) {
    const label = status.label || statusLabels[status.code];
    const color = gateColor(status);
    const id = JSON.stringify([status.code, label, color]);
    const existing = buckets.get(id);
    if (existing) existing.count += 1;
    else buckets.set(id, { id, label, color, count: 1 });
  }

  return <section className="pf-page" aria-label="管理看板">
    <div className="pf-page-head"><h2>管理看板</h2>
      <label className="pf-inline-label">核心战役
        <select value={scopeId} onChange={(e) => setCampaignId(e.target.value)}>
          <option value="">全部战役</option>
          {Array.from(campaigns, ([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    <MetricCards label="按项目状态筛选" cards={metrics.map(({ code, label, icon: Icon, tone }) => ({
      id: code || "all", label, icon: <Icon />, tone,
      count: code ? scope.filter((p) => p.status.code === code).length : scope.length,
      selected: filter === code,
      onClick: () => setFilter(filter === code ? "" : code),
    }))} />
    <div className="pf-dashboard-grid">
      <Card className="pf-panel"><CardHeader><CardTitle>项目状态分布</CardTitle></CardHeader>
        <CardContent><StatusRing parts={[...buckets.values()]} /></CardContent></Card>
      <Card className="pf-panel"><CardHeader><CardTitle>子项目明细</CardTitle><span className="pf-count">{visible.length} 个项目</span></CardHeader>
        <CardContent><ul className="pf-project-list">{visible.map((project) =>
          <li key={project.id}><span>{onOpenProject
            ? <Button variant="link" onClick={() => onOpenProject(project)}>{project.name}</Button>
            : <b>{project.name}</b>}<small>{project.campaign.label} · {project.owner || "未分配"}</small></span>
            <GateStatus status={project.status} /></li>,
        )}</ul>{!visible.length && <p className="pf-empty" role="status">当前筛选下没有子项目。</p>}</CardContent>
      </Card>
    </div>
  </section>;
}
