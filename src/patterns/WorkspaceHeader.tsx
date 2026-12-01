import type { ReactNode } from "react";

export interface WorkspaceHeaderProps {
  title: string;
  subtitle?: string;
  mark?: ReactNode;
  sections: readonly { id: string; label: string }[];
  current: string;
  onNavigate: (id: string) => void;
  end?: ReactNode;
}

export function WorkspaceHeader({ title, subtitle, mark, sections, current, onNavigate, end }: WorkspaceHeaderProps) {
  return <header className="pf-workspace-header">
    <div className="pf-brand">{mark}<div><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</div></div>
    <nav aria-label="工作区导航">{sections.map(({ id, label }) =>
      <button key={id} type="button" aria-current={id === current ? "page" : undefined}
        onClick={() => onNavigate(id)}>{label}</button>,
    )}</nav>
    {end && <div className="pf-header-end">{end}</div>}
  </header>;
}
