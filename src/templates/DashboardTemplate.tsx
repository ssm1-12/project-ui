import { useId, useState } from "react";
import { CircleAlert, ClockAlert, Grid3X3, Heart, TrendingUp, TriangleAlert } from "lucide-react";
import { ReviewMark } from "../domain/ReviewItemCard";
import { businessDay, daysBetween } from "../domain/reviews";
import { GateStatus, normalizeGateCode } from "../domain/status";
import type { Gate, GateCode, PortfolioProject, ReviewItem } from "../domain/types";
import { MetricCards } from "../patterns/MetricCards";
import { typeLabel } from "../patterns/ProjectTypes";
import { Gallery, ItemPanel, ReviewCounts } from "../patterns/ReviewGallery";
import { StatusRing } from "../patterns/StatusRing";
import { Button } from "../ui/button";
import { chartGroups, dashboardProjects, dashboardRows, projectCount, statusParts, type CampaignTypes, type Deadline } from "./dashboard";

export interface DashboardProps {
  projects: readonly PortfolioProject[];
  items?: readonly ReviewItem[];
  sector?: string;
  /** Optional strict scope: authorized core campaign ID → project type. */
  campaignTypes?: CampaignTypes;
  today?: string;
  onOpenProject?: (project: PortfolioProject) => void;
  onOpenGate?: (project: PortfolioProject, gate: Gate) => void;
  onOpenItem?: (item: ReviewItem) => void;
}

function ProjectRow({ project, onOpen }: { project: PortfolioProject; onOpen?: DashboardProps["onOpenProject"] }) {
  return <div className="pf-project-row"><span>{onOpen
    ? <Button type="button" variant="link" onClick={() => onOpen(project)}>{project.name}</Button>
    : <b>{project.name}</b>}<small>{project.campaign.label} · {project.owner || "未分配"}</small></span>
    <GateStatus status={project.status} />
  </div>;
}

// Preserve the project-only view when the host supplies no review data.
function ProjectSummary({ projects, onOpenProject }: DashboardProps) {
  const [filter, setFilter] = useState<GateCode | "">("");
  const visible = projects.filter(p => !filter || normalizeGateCode(p.status.code) === filter);
  const metrics = [
    { code: "", label: "全部子项目", icon: Grid3X3, tone: undefined },
    { code: "On Track", label: "按计划", icon: TrendingUp, tone: "positive" },
    { code: "Need Attention", label: "需关注", icon: CircleAlert, tone: "attention" },
    { code: "Delayed", label: "Delayed", icon: ClockAlert, tone: "overdue" },
  ] as const;
  return <>
    <MetricCards label="按项目状态筛选" cards={metrics.map(({ code, label, icon: Icon, tone }) => ({
      id: code || "all", label, icon: <Icon />, tone, selected: filter === code,
      count: projects.filter(p => !code || normalizeGateCode(p.status.code) === code).length,
      onClick: () => setFilter(filter === code ? "" : code),
    }))} />
    <div className="pf-summary">
      <section className="pf-panel"><h3>项目状态分布</h3><StatusRing parts={statusParts(visible)} /></section>
      <section className="pf-panel"><h3>子项目明细</h3>
        <div className="pf-project-list">{visible.map(p => <ProjectRow key={p.id} project={p} onOpen={onOpenProject} />)}</div>
        {!visible.length && <p className="pf-empty" role="status">当前筛选下没有子项目。</p>}
      </section>
    </div>
  </>;
}

function focusPanel(id: string) {
  const panel = document.getElementById(id);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView({ block: "start" });
}

function PortfolioBoard({ projects, items, campaignTypes, today: asOf, onOpenItem, onOpenGate, onOpenProject }: DashboardProps & {
  items: readonly ReviewItem[];
}) {
  const prefix = useId();
  const today = businessDay(asOf);
  const { risk, support, late, delayed } = dashboardRows(projects, items, today);
  const groups = chartGroups(projects, campaignTypes);
  function deadline({ project, gate, due, viewed }: Deadline) {
    const open = onOpenGate ? () => onOpenGate(project, gate) : onOpenProject && (() => onOpenProject(project));
    return <article className="pf-deadline" key={JSON.stringify([project.id, gate.id])} data-viewed={viewed}>
      <div>{project.type && <span>{typeLabel(project.type)} · </span>}{gate.name}
        <b>逾期 {daysBetween(today, due)} 天</b></div>
      <div><ReviewMark viewed={viewed} />{open
        ? <Button type="button" variant="link" onClick={open}>{project.name}</Button>
        : <strong>{project.name}</strong>}</div>
      <div>{gate.owner || project.owner} · {due}</div>
    </article>;
  }
  return <>
    <MetricCards label="项目摘要" cards={[
      { id: "total", label: "项目总数", icon: <Grid3X3 />, count: projects.length },
      { id: "late", label: "Delayed", icon: <ClockAlert />, tone: "overdue", count: delayed,
        controls: prefix + "late", onClick: () => focusPanel(prefix + "late") },
      { id: "risk", label: "Risk", icon: <TriangleAlert />, tone: "risk", count: projectCount(risk),
        controls: prefix + "risk", onClick: () => focusPanel(prefix + "risk") },
      { id: "support", label: "Support Needed", icon: <Heart />, tone: "support", count: projectCount(support),
        controls: prefix + "support", onClick: () => focusPanel(prefix + "support") },
    ]} />
    {groups.length ? <section className="pf-panel pf-chart-panel" aria-label="项目状态分布">
      <ul className="pf-legend" aria-label="子项目状态颜色说明">
        {statusParts(projects).map(part => <li key={part.id}><i style={{ background: part.color }} />{part.label}</li>)}
      </ul>
      <div className="pf-chart-groups" data-paired={groups.length === 2 && groups[0].charts.length === 2}>
        {groups.map(({ label, charts }) => <section className="pf-chart-group" key={label}>
          <h3>{label}<b>{charts.reduce((n, chart) => n + chart.rows.length, 0)}</b></h3>
          <div className="pf-charts">{charts.map(({ type, rows, parts }) => {
            const ids = new Set(rows.map(p => p.id));
            const count = (list: ReviewItem[]) => projectCount(list.filter(i => ids.has(i.projectId!)));
            return <article className="pf-chart" key={type}>
              <header><h4>{type}</h4>
                <Gallery title={type} rows={rows} text={p => [p.name, p.campaign.label, p.owner].join(" ")}
                  render={project => <ProjectRow key={project.id} project={project} onOpen={onOpenProject} />} />
              </header>
              <div className="pf-chart-content">
                <StatusRing parts={parts} label={type} unit="子项目" layout="segments" />
                <div className="pf-issue-totals">
                  <div data-tone="risk"><b>{count(risk)}</b>Risk</div>
                  <div data-tone="support"><b>{count(support)}</b>Support Needed</div>
                </div>
              </div>
            </article>;
          })}</div>
        </section>)}
      </div>
    </section> : <p className="pf-empty" role="status">当前筛选下没有子项目。</p>}
    <section id={prefix + "late"} className="pf-review-group" aria-label="Delayed" tabIndex={-1}>
      <div className="pf-section-title"><h3>Delayed</h3><ReviewCounts rows={late} />
        <Gallery title="Delayed" rows={late} render={deadline} text={r => [r.project.name, r.gate.name, r.gate.owner].join(" ")} />
      </div>
      {!!late.length && <div className="pf-deadlines">{late.slice(0, 3).map(deadline)}</div>}
    </section>
    <div className="pf-issue-panels">
      <ItemPanel id={prefix + "risk"} title="Risk" kind="Risk" items={risk} today={today} onOpenItem={onOpenItem} />
      <ItemPanel id={prefix + "support"} title="Support Needed" kind="Support" items={support} today={today} onOpenItem={onOpenItem} />
    </div>
  </>;
}

export function DashboardTemplate({ projects, items, sector, ...props }: DashboardProps) {
  const [campaign, setCampaign] = useState("");
  const all = dashboardProjects(projects, props.campaignTypes);
  const campaigns = new Map(all.map(p => [p.campaign.id, p.campaign.label]));
  const selected = campaigns.has(campaign) ? campaign : "";
  const scope = all.filter(p => !selected || p.campaign.id === selected);
  return <section className="pf-page pf-dashboard" aria-label="总体战略进展">
    <div className="pf-page-head"><h2>{sector || "总体战略进展"}</h2>
      <label className="pf-inline-label">核心战役
        <select value={selected} onChange={e => setCampaign(e.target.value)}>
          <option value="">全部战役</option>
          {Array.from(campaigns, ([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    {items ? <PortfolioBoard key={selected} projects={scope} items={items} {...props} />
      : <ProjectSummary projects={scope} onOpenProject={props.onOpenProject} />}
  </section>;
}
