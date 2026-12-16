import { distinctProjects, projectType } from "../domain/projects";
import { dateOnly, openItems, unreadFirst, visitGates } from "../domain/reviews";
import { gateColor, normalizeGateCode, statusLabels } from "../domain/status";
import type { Gate, GateState, PortfolioProject, ReviewItem } from "../domain/types";
import type { RingPart } from "../patterns/StatusRing";

export type CampaignTypes = Readonly<Record<string, string>>;
const chartType = (type?: string) => projectType(type) || "项目状态分布";

export function dashboardProjects(projects: readonly PortfolioProject[], campaignTypes?: CampaignTypes) {
  return distinctProjects(projects).filter(project => {
    if (project.status.code === "Pause" || project.status.code === "Stopped") return false;
    if (!campaignTypes) return project.isStrategy !== false;
    const id = project.campaign.id;
    return project.isStrategy === true && !!project.type && Object.hasOwn(campaignTypes, id) &&
      chartType(campaignTypes[id]) === chartType(project.type);
  });
}

export function projectCount(rows: readonly ReviewItem[]) {
  return new Set(rows.map(row => row.projectId)).size;
}

export interface Deadline {
  project: PortfolioProject;
  gate: Gate;
  due: string;
  viewed: boolean;
}

export function dashboardRows(projects: readonly PortfolioProject[], items: readonly ReviewItem[], today: string) {
  const escalated = openItems(items, projects).filter(item => item.escalateToLLT).sort(unreadFirst);
  const risk = escalated.filter(item => item.kind === "Risk");
  const support = escalated.filter(item => item.kind === "Support");
  const late: Deadline[] = [];
  for (const project of projects) {
    if (normalizeGateCode(project.status.code) !== "Delayed") continue;
    visitGates(project.gates, gate => {
      const due = dateOnly(gate.delayedSince);
      if (!gate.children?.length && due && due <= today && normalizeGateCode(gate.status.code) === "Delayed")
        late.push({ project, gate, due, viewed: gate.viewed ?? false });
    });
  }
  late.sort((a, b) => a.due.localeCompare(b.due) || a.project.name.localeCompare(b.project.name));
  return { risk, support, late, delayed: new Set(late.map(row => row.project.id)).size };
}

function segment(status: GateState) {
  const label = status.label || statusLabels[status.code];
  const color = gateColor(status);
  const code = normalizeGateCode(status.code);
  return { id: JSON.stringify([code, label, color]), label, color, code, count: 0 };
}

export function statusParts(projects: readonly PortfolioProject[]): RingPart[] {
  const buckets = new Map<string, ReturnType<typeof segment>>();
  for (const { status } of projects) {
    const part = segment(status);
    const bucket = buckets.get(part.id) ?? part;
    bucket.count++;
    buckets.set(part.id, bucket);
  }
  return [...buckets.values()].sort((a, b) => Number(a.code === "Completed") - Number(b.code === "Completed"));
}

export function chartGroups(projects: readonly PortfolioProject[], campaignTypes?: CampaignTypes) {
  const groups = new Map<string, Map<string, PortfolioProject[]>>();
  function rowsFor(type: string) {
    const name = ["Compass", "Cost Saving"].includes(type) ? "Winning Portfolio" : type;
    const group = groups.get(name) ?? new Map<string, PortfolioProject[]>();
    if (!group.has(type)) group.set(type, []);
    groups.set(name, group);
    return group.get(type)!;
  }
  // Keep the authorized charts visible even when a campaign filter leaves zero rows.
  for (const type of Object.values(campaignTypes ?? {})) rowsFor(chartType(type));
  for (const project of projects) rowsFor(chartType(project.type)).push(project);
  return [...groups].sort(([, a], [, b]) => b.size - a.size).map(([label, group]) => ({
    label,
    charts: [...group].map(([type, rows]) => ({ type, rows, parts: statusParts(rows) })),
  }));
}
