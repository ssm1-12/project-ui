import type { Gate, PortfolioProject, ReviewItem } from "./types";

const calendar = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" });
const day = 86_400_000;

export function dateOnly(value?: string) {
  const date = value?.slice(0, 10);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const time = Date.parse(date);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(date) ? date : "";
}

export function businessDay(asOf?: string) {
  return dateOnly(asOf) || calendar.format(new Date());
}

export function daysBetween(later: string, earlier: string) {
  return (Date.parse(later) - Date.parse(earlier)) / day;
}

export function weekOf(today: string) {
  const time = Date.parse(today);
  const start = time - ((new Date(time).getUTCDay() + 6) % 7) * day;
  const iso = (value: number) => new Date(value).toISOString().slice(0, 10);
  return { today, start: iso(start), end: iso(start + 6 * day) };
}

export function itemKey(item: ReviewItem) {
  return item.projectId && item.gateId
    ? JSON.stringify([item.projectId, item.gateId, item.id])
    : JSON.stringify([item.projectId, item.gateId, item.kind, item.id]);
}

export function isClosed(item: ReviewItem) {
  return ["Finished", "Resolved", "Completed", "Stopped"].includes(item.status);
}

export function openItems(items: readonly ReviewItem[], projects?: readonly PortfolioProject[]) {
  const gates = new Map<string, Set<string>>();
  for (const project of projects ?? []) {
    const ids = new Set<string>();
    visitGates(project.gates, (gate) => ids.add(gate.id));
    gates.set(project.id, ids);
  }
  const seen = new Set<string>();
  return items.filter((item) => {
    if (isClosed(item)) return false;
    if (projects && (!item.projectId || !item.gateId || !gates.get(item.projectId)?.has(item.gateId))) return false;
    const key = itemKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function visitGates(gates: readonly Gate[], visit: (gate: Gate) => void) {
  for (const gate of gates) {
    visit(gate);
    if (gate.children?.length) visitGates(gate.children, visit);
  }
}

export function unreadFirst(a: ReviewItem, b: ReviewItem) {
  return Number(a.viewed) - Number(b.viewed);
}

export function weeklyItems(items: readonly ReviewItem[], today: string) {
  const { end } = weekOf(today);
  const actions = items.filter((i) => i.kind === "Action" && dateOnly(i.date) && dateOnly(i.date) <= end)
    .sort((a, b) => unreadFirst(a, b) || dateOnly(a.date).localeCompare(dateOnly(b.date)));
  const overdue = actions.filter((i) => dateOnly(i.date) < today);
  const due = actions.filter((i) => dateOnly(i.date) >= today);
  return {
    Action: [...overdue, ...due], overdue, due,
    Risk: items.filter((i) => i.kind === "Risk").sort((a, b) =>
      unreadFirst(a, b) || dateOnly(b.date).localeCompare(dateOnly(a.date))),
    Support: items.filter((i) => i.kind === "Support").sort(unreadFirst),
  };
}
