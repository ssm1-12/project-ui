import { useMemo, useState } from "react";
import { distinctProjects, projectType } from "../domain/projects";
import type { PortfolioProject } from "../domain/types";
import { ChoiceButtons } from "./ChoiceButtons";

export function typeLabel(type: string) {
  return projectType(type) || "未分类";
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

export function ProjectTypes({ projects, label, value, onChange }: {
  projects: readonly PortfolioProject[];
  label: string;
  value: string;
  onChange: (type: string) => void;
}) {
  const types = projectTypes(projects);
  if (types.length < 2) return null;
  return <ChoiceButtons label={label} value={value} onChange={onChange}
    options={types.map((value) => ({ value, label: typeLabel(value) }))} />;
}
