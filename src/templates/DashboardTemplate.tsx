import { useId, useState } from "react";
import { CircleAlert, ClockAlert, Grid3X3, Heart, TrendingUp, TriangleAlert } from "lucide-react";
import { kindLabels, ReviewMark } from "../domain/ReviewItemCard";
import { businessDay, daysBetween } from "../domain/reviews";
import { GateStatus, normalizeGateCode, statusLabels } from "../domain/status";
import type { Gate, GateCode, PortfolioProject, ReviewItem } from "../domain/types";
import { MetricCards } from "../patterns/MetricCards";
import { typeLabel } from "../patterns/ProjectTypes";
import { Gallery, ItemPanel, ReviewCounts } from "../patterns/ReviewGallery";
import { StatusRing } from "../patterns/StatusRing";
import { Button } from "../ui/button";
import { chartGroups, dashboardProjects, dashboardRows, projectCount, statusParts, type CampaignTypes, type Deadline } from "./dashboard";
import { templateLabels, type TemplateOptions } from "./labels";

export interface DashboardProps extends TemplateOptions {
  projects: readonly PortfolioProject[];
  items?: readonly ReviewItem[];
  /** Legacy title fallback. Explicit title takes precedence. */
  sector?: string;
  /** Optional strict scope: authorized group ID → project type. */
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
function ProjectSummary({ projects, onOpenProject, projectLabel }: DashboardProps & { projectLabel: string }) {
  const [filter, setFilter] = useState<GateCode | "">("");
  const visible = projects.filter(p => !filter || normalizeGateCode(p.status.code) === filter);
  const metrics = [
    { code: "", label: "全部" + projectLabel, icon: Grid3X3, tone: undefined },
    { code: "On Track", label: statusLabels["On Track"], icon: TrendingUp, tone: "positive" },
    { code: "Need Attention", label: statusLabels["Need Attention"], icon: CircleAlert, tone: "attention" },
    { code: "Delayed", label: statusLabels.Delayed, icon: ClockAlert, tone: "overdue" },
  ] as const;
  return <>
    <MetricCards label={"按" + projectLabel + "状态筛选"} cards={metrics.map(({ code, label, icon: Icon, tone }) => ({
      id: code || "all", label, icon: <Icon />, tone, selected: filter === code,
      count: projects.filter(p => !code || normalizeGateCode(p.status.code) === code).length,
      onClick: () => setFilter(filter === code ? "" : code),
    }))} />
    <div className="pf-summary">
      <section className="pf-panel"><h3>{projectLabel}状态分布</h3>
        <StatusRing parts={statusParts(visible)} label={projectLabel + "状态分布"} unit={"个" + projectLabel} />
      </section>
      <section className="pf-panel"><h3>{projectLabel}明细</h3>
        <div className="pf-project-list">{visible.map(p => <ProjectRow key={p.id} project={p} onOpen={onOpenProject} />)}</div>
        {!visible.length && <p className="pf-empty" role="status">没有符合条件的{projectLabel}。</p>}
      </section>
    </div>
  </>;
}

function focusPanel(id: string) {
  const panel = document.getElementById(id);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView({ block: "start" });
}

function PortfolioBoard({ projects, items, projectLabel, campaignTypes, today: asOf, onOpenItem, onOpenGate, onOpenProject }: DashboardProps & {
  items: readonly ReviewItem[];
  projectLabel: string;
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
      <div>{gate.owner || project.owner || "未分配"} · {due}</div>
    </article>;
  }
  return <>
    <MetricCards label={projectLabel + "摘要"} cards={[
      { id: "total", label: projectLabel + "总数", icon: <Grid3X3 />, count: projects.length },
      { id: "late", label: statusLabels.Delayed, icon: <ClockAlert />, tone: "overdue", count: delayed,
        controls: prefix + "late", onClick: () => focusPanel(prefix + "late") },
      { id: "risk", label: kindLabels.Risk, icon: <TriangleAlert />, tone: "risk", count: projectCount(risk),
        controls: prefix + "risk", onClick: () => focusPanel(prefix + "risk") },
      { id: "support", label: kindLabels.Support, icon: <Heart />, tone: "support", count: projectCount(support),
        controls: prefix + "support", onClick: () => focusPanel(prefix + "support") },
    ]} />
    {groups.length ? <section className="pf-panel pf-chart-panel" aria-label={projectLabel + "状态分布"}>
      <ul className="pf-legend" aria-label={projectLabel + "状态颜色说明"}>
        {statusParts(projects).map(part => <li key={part.id}><i style={{ background: part.color }} />{part.label}</li>)}
      </ul>
      <div className="pf-chart-groups">
        {groups.map(({ type, rows, parts }) => {
          const label = typeLabel(type);
          const ids = new Set(rows.map(p => p.id));
          const count = (list: ReviewItem[]) => projectCount(list.filter(i => ids.has(i.projectId!)));
          return <article className="pf-chart" key={type}>
            <header><h3>{label}</h3>
              <Gallery title={label} rows={rows} text={p => [p.name, p.campaign.label, p.owner].join(" ")}
                render={project => <ProjectRow key={project.id} project={project} onOpen={onOpenProject} />} />
            </header>
            <div className="pf-chart-content">
              <StatusRing parts={parts} label={label} unit={"个" + projectLabel} layout="segments" />
              <div className="pf-issue-totals">
                <div data-tone="risk"><b>{count(risk)}</b>{kindLabels.Risk}</div>
                <div data-tone="support"><b>{count(support)}</b>{kindLabels.Support}</div>
              </div>
            </div>
          </article>;
        })}
      </div>
    </section> : <p className="pf-empty" role="status">没有符合条件的{projectLabel}。</p>}
    <section id={prefix + "late"} className="pf-review-group" aria-label={statusLabels.Delayed} tabIndex={-1}>
      <div className="pf-section-title"><h3>{statusLabels.Delayed}</h3><ReviewCounts rows={late} />
        <Gallery title={statusLabels.Delayed} rows={late} render={deadline} text={r => [r.project.name, r.gate.name, r.gate.owner].join(" ")} />
      </div>
      {late.length ? <div className="pf-deadlines">{late.slice(0, 3).map(deadline)}</div>
        : <p className="pf-empty">暂无逾期记录</p>}
    </section>
    <div className="pf-issue-panels">
      <ItemPanel id={prefix + "risk"} title={kindLabels.Risk} kind="Risk" items={risk} today={today} onOpenItem={onOpenItem} />
      <ItemPanel id={prefix + "support"} title={kindLabels.Support} kind="Support" items={support} today={today} onOpenItem={onOpenItem} />
    </div>
  </>;
}

export function DashboardTemplate({ projects, items, sector, title, labels, ...props }: DashboardProps) {
  const heading = title || sector || "数据看板";
  const names = templateLabels(labels);
  const [campaign, setCampaign] = useState("");
  const all = dashboardProjects(projects, props.campaignTypes);
  const campaigns = new Map(all.map(p => [p.campaign.id, p.campaign.label]));
  const selected = campaigns.has(campaign) ? campaign : "";
  const scope = all.filter(p => !selected || p.campaign.id === selected);
  return <section className="pf-page pf-dashboard" aria-label={heading}>
    <div className="pf-page-head"><h2>{heading}</h2>
      <label className="pf-inline-label">{names.group}
        <select aria-label={names.group} value={selected} onChange={e => setCampaign(e.target.value)}>
          <option value="">全部{names.group}</option>
          {Array.from(campaigns, ([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    {items ? <PortfolioBoard key={selected} projectLabel={names.project} projects={scope} items={items} {...props} />
      : <ProjectSummary projectLabel={names.project} projects={scope} onOpenProject={props.onOpenProject} />}
  </section>;
}
