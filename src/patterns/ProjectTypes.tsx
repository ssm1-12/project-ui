import { useMemo, useState } from "react";
import { distinctProjects, projectType } from "../domain/projects";
import type { PortfolioProject } from "../domain/types";
import { ChoiceButtons } from "./ChoiceButtons";

export function typeLabel(type: string) {
  return projectType(type) || "其他项目";
}

function projectTypes(projects: readonly PortfolioProject[]) {
  return [...new Set(distinctProjects(projects).map((project) => projectType(project.type)))];
}

export function useProjectType(projects: readonly PortfolioProject[]) {
  const [selected, setType] = useState<string>();
  const all = useMemo(() => distinctProjects(projects), [projects]);
  const type = selected !== undefined && all.some(p => projectType(p.type) === selected)
    ? selected : projectType(all[0]?.type);
  const scope = useMemo(() => all.filter(project => projectType(project.type) === type), [all, type]);
  return { type, setType, scope };
}

export function ProjectTypes({ projects, value, onChange }: {
  projects: readonly PortfolioProject[];
  value: string;
  onChange: (type: string) => void;
}) {
  const types = projectTypes(projects);
  if (types.length < 2) return null;
  return <ChoiceButtons label="项目类型" value={value} onChange={onChange}
    options={types.map((value) => ({ value, label: typeLabel(value) }))} />;
}
