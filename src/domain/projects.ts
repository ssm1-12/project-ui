import type { PortfolioProject } from "./types";

export function distinctProjects(projects: readonly PortfolioProject[]) {
  const seen = new Set<string>();
  return projects.filter(({ id }) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export function projectType(type?: string) {
  // Legacy aliases must identify the same type for both filtering and chart grouping.
  return type === "Channel Excellence" ? "渠道" : type ?? "";
}
