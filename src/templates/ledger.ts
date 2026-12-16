import { distinctProjects } from "../domain/projects";
import { dateOnly, openItems } from "../domain/reviews";
import { normalizeGateCode } from "../domain/status";
import type { Gate, GateCode, GateState, ItemKind, Option, PortfolioProject, ReviewItem } from "../domain/types";

export const defaultStatuses: readonly GateCode[] = ["On Track", "Need Attention", "Delayed"];
export const itemKinds = ["Risk", "Action", "Support"] as const;
export const blankFilters = { query: "", campaign: [] as string[], owner: [] as string[],
  stage: [] as string[], gateOwner: [] as string[], due: "" };

type GatePath = { gate: Gate; parents: Gate[] };
export interface LedgerRow {
  project: PortfolioProject;
  path?: GatePath;
  shaded: boolean;
  span: number;
  count: number;
}

function people(names: Set<string>): Option[] {
  return [...names].map(name => ({ id: name, label: name }));
}

export function ledgerData(projects: readonly PortfolioProject[]) {
  const campaigns = new Map<string, Option>();
  const owners = new Set<string>();
  const gateOwners = new Set<string>();
  const stages = new Map<string, string>();
  const parentNames = new Set<string>();
  const states = new Map<GateCode, GateState>();

  function visit(gates: readonly Gate[], parents: Gate[]): GatePath[] {
    return gates.flatMap(gate => {
      if (gate.children?.length) {
        parentNames.add(gate.name);
        return visit(gate.children, [...parents, gate]);
      }
      if (gate.owner) gateOwners.add(gate.owner);
      if (!stages.get(gate.name)) stages.set(gate.name, gate.description?.trim() ?? "");
      const code = normalizeGateCode(gate.status.code);
      if (!states.has(code) || gate.status.label || gate.status.color) states.set(code, gate.status);
      return [{ gate, parents }];
    });
  }

  const groups = distinctProjects(projects).map(project => {
    campaigns.set(project.campaign.id, project.campaign);
    if (project.owner) owners.add(project.owner);
    return { project, paths: visit(project.gates, []) };
  });
  // A historical standalone Gate can share its name with a current group.
  for (const name of parentNames) stages.delete(name);
  return {
    groups, states, campaign: [...campaigns.values()], owner: people(owners), gateOwner: people(gateOwners),
    stage: [...stages].map(([id, description]) => ({ id, label: description ? id + " · " + description : id })),
  };
}

export function ledgerRows(
  groups: ReturnType<typeof ledgerData>["groups"],
  filters: typeof blankFilters,
  statuses: ReadonlySet<GateCode>,
  collapsed: ReadonlySet<string>,
  matchesGate?: (project: PortfolioProject, gate: Gate) => boolean,
) {
  const query = filters.query.trim().toLowerCase();
  const contains = (value?: string) => value?.toLowerCase().includes(query);
  const accepts = (selected: string[], value?: string) => !selected.length || selected.includes(value ?? "");
  const rows: LedgerRow[] = [];
  let count = 0;
  for (const { project, paths } of groups) {
    if (!statuses.size || !accepts(filters.campaign, project.campaign.id) || !accepts(filters.owner, project.owner)) continue;
    const projectHit = [project.name, project.id, project.owner, project.campaign.label].some(contains);
    const selected = paths.filter(({ gate, parents }) =>
      statuses.has(normalizeGateCode(gate.status.code)) &&
      accepts(filters.stage, gate.name) && accepts(filters.gateOwner, gate.owner) &&
      (!filters.due || filters.due === dateOnly(gate.planEnd)) &&
      (projectHit || [gate.name, gate.description, gate.owner].some(contains) || parents.some(g => contains(g.name))) &&
      (!matchesGate || matchesGate(project, gate)),
    );
    // In weekly review every displayed row must resolve to a matching leaf Gate.
    if (!selected.length && (matchesGate || paths.length || filters.due || filters.gateOwner.length ||
      filters.stage.length || !projectHit)) continue;
    const group = { project, shaded: count % 2 === 1, count: selected.length };
    count++;
    if (!selected.length || collapsed.has(project.id)) {
      rows.push({ ...group, span: 1 });
    } else {
      selected.forEach((path, i) => rows.push({ ...group, path, span: i === 0 ? selected.length : 0 }));
    }
  }
  return { count, rows };
}

export function openItemsByGate(items: readonly ReviewItem[]) {
  const key = (projectId: string, gateId: string, kind: ItemKind) => JSON.stringify([projectId, gateId, kind]);
  const groups = new Map<string, ReviewItem[]>();
  for (const item of openItems(items)) {
    if (!item.projectId || !item.gateId) continue;
    const id = key(item.projectId, item.gateId, item.kind);
    const group = groups.get(id);
    if (group) group.push(item);
    else groups.set(id, [item]);
  }
  return (projectId: string, gateId: string, kind: ItemKind) => groups.get(key(projectId, gateId, kind)) ?? [];
}
