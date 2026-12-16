import { dateOnly, daysBetween, weekOf } from "../domain/reviews";
import { gateCodes, normalizeGateCode } from "../domain/status";
import type { Gate, GateCode, PortfolioProject } from "../domain/types";

export type Preset = "focus" | "stale";
export type MetricId = "all" | "tracking" | "delay" | Preset;
export interface Selection {
  card?: MetricId;
  presets: Preset[];
  statuses: readonly GateCode[];
}
const tracking: readonly GateCode[] = ["On Track", "Need Attention"];
export const initialSelection: Selection = { presets: [], statuses: [...tracking, "Pause", "Delayed"] };

export function selectCard(card: MetricId): Selection {
  return {
    card,
    presets: card === "focus" || card === "stale" ? [card] : [],
    statuses: card === "tracking" ? tracking : card === "delay" ? ["Delayed"] : gateCodes,
  };
}

export function changeFilters(current: Selection, statuses?: readonly GateCode[]): Selection {
  if (!current.card) return statuses ? { ...current, statuses } : current;
  return { presets: [], statuses: statuses ?? gateCodes };
}

export function togglePreset(current: Selection, preset: Preset): Selection {
  const next = changeFilters(current);
  const presets = current.presets.includes(preset)
    ? next.presets.filter(key => key !== preset) : [...next.presets, preset];
  return { ...next, presets };
}

/** Stable metrics cover the full visible type. Only the lower ledger sees the selection. */
export function cadenceScope(projects: readonly PortfolioProject[], today: string) {
  const week = weekOf(today);
  const delayed = new Set<string>();
  const progress = new Set<string>();
  const focus = new Map<string, Set<string>>();
  const stale = new Set<string>();
  const inWeek = (value?: string) => {
    const date = dateOnly(value);
    return date >= week.start && date <= week.end;
  };
  for (const project of projects) {
    const code = normalizeGateCode(project.status.code);
    if (code === "Delayed") delayed.add(project.id);
    if (tracking.includes(code) || code === "Delayed") progress.add(project.id);
    const latest = dateOnly(project.lastActivity);
    if (!latest || daysBetween(today, latest) >= 7) stale.add(project.id);
    if (code === "Delayed") continue;
    const matching = new Set<string>();
    function visit(gates: readonly Gate[], parent = false) {
      for (const gate of gates) {
        const included = parent || inWeek(gate.planStart) || inWeek(gate.planEnd);
        if (included) matching.add(gate.id);
        if (gate.children) visit(gate.children, included);
      }
    }
    visit(project.gates);
    if (matching.size) focus.set(project.id, matching);
  }
  return {
    counts: { all: projects.length, tracking: progress.size, focus: focus.size, delay: delayed.size, stale: stale.size },
    matches: ({ card, presets }: Selection, project: PortfolioProject, gate: Gate) =>
      (card !== "tracking" || progress.has(project.id)) &&
      (card !== "delay" || delayed.has(project.id)) &&
      (!presets.includes("focus") || !!focus.get(project.id)?.has(gate.id)) &&
      (!presets.includes("stale") || stale.has(project.id)),
  };
}
