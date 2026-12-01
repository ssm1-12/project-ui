import type { PortfolioProject } from "./types";

export function distinctProjects(projects: readonly PortfolioProject[]) {
  const seen = new Set<string>();
  return projects.filter(({ id }) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
