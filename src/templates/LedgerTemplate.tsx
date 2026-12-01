import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, CornerDownRight, Search } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { GateStatus, gateCodes, statusLabels } from "../domain/status";
import { distinctProjects } from "../domain/projects";
import type { Gate, PortfolioProject } from "../domain/types";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

export interface LedgerProps {
  projects: readonly PortfolioProject[];
  onOpenGate?: (project: PortfolioProject, gate: Gate) => void;
}

interface LedgerRow {
  project: PortfolioProject;
  gate?: Gate;
  depth: number;
  span: number;
  gateCount: number;
}
const columns: ColumnDef<LedgerRow>[] = [
  { id: "project", header: "子项目 / 核心战役" }, { id: "gate", header: "Gate 阶段" },
  { id: "owner", header: "负责人" }, { id: "status", header: "Gate 状态" }, { id: "end", header: "计划结束" },
];

function rowsFor(project: PortfolioProject, query: string, status: string, collapsed: boolean): LedgerRow[] {
  const groupMatches = [project.name, project.owner, project.campaign.label].some((value) => value.toLowerCase().includes(query));
  const matches: LedgerRow[] = [];
  function visit(gates: readonly Gate[], depth: number) {
    for (const gate of gates) {
      const textMatches = groupMatches || [gate.name, gate.owner || ""].some((value) => value.toLowerCase().includes(query));
      if (textMatches && (!status || gate.status.code === status))
        matches.push({ project, gate, depth, span: 0, gateCount: 0 });
      if (gate.children) visit(gate.children, depth + 1);
    }
  }
  visit(project.gates, 0);
  if (!matches.length && (status || !groupMatches)) return [];
  if (collapsed || !matches.length) return [{ project, span: 1, depth: 0, gateCount: matches.length }];
  matches[0].span = matches.length;
  matches[0].gateCount = matches.length;
  return matches;
}

export function LedgerTemplate({ projects, onOpenGate }: LedgerProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const rows = useMemo(() => distinctProjects(projects).flatMap((p) =>
    rowsFor(p, search.trim().toLowerCase(), status, collapsed.has(p.id)),
  ), [projects, search, status, collapsed]);
  const table = useReactTable({ columns, data: rows, getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => JSON.stringify([row.project.id, row.gate?.id ?? null]),
  });
  function toggle(id: string) {
    const next = new Set(collapsed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsed(next);
  }

  return <section className="pf-page" aria-label="项目台账">
    <div className="pf-page-head"><h2>项目台账</h2><span className="pf-count">{rows.filter((r) => r.span).length} 个子项目</span></div>
    <div className="pf-ledger-panel">
      <div className="pf-filters">
        <label className="pf-search"><Search size={16} aria-hidden="true" />
          <Input aria-label="搜索项目、Gate 或负责人" placeholder="搜索项目、Gate 或负责人" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="pf-inline-label">Gate 状态<select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">全部状态</option>{gateCodes.map((code) => <option key={code} value={code}>{statusLabels[code]}</option>)}
        </select></label>
        {(search || status) && <Button type="button" variant="ghost" onClick={() => { setSearch(""); setStatus(""); }}>清除筛选</Button>}
      </div>
      <Table className="pf-ledger" aria-label="项目与 Gate 明细">
        <TableHeader><TableRow>{table.getHeaderGroups()[0].headers.map((h) =>
          <TableHead key={h.id} scope="col">{String(h.column.columnDef.header)}</TableHead>,
        )}</TableRow></TableHeader>
        <TableBody>{table.getRowModel().rows.map(({ id, original: row }) => {
          const { project, gate, span, gateCount, depth } = row;
          return <TableRow key={id}>
            {span > 0 && <TableCell rowSpan={span} className="pf-project-cell">
              {gateCount ? <button className="pf-tree-toggle" type="button" aria-expanded={!collapsed.has(project.id)}
                aria-label={(collapsed.has(project.id) ? "展开 " : "收起 ") + project.name} onClick={() => toggle(project.id)}>
                {collapsed.has(project.id) ? <ChevronRight size={15} /> : <ChevronDown size={15} />}{project.name}</button>
                : <b>{project.name}</b>}
              <small>{project.campaign.label}</small>
            </TableCell>}
            {gate ? <>
              <TableCell><span className="pf-gate-name" style={{ paddingInlineStart: Math.min(depth, 5) * 10 }}>
                {depth > 0 && <CornerDownRight size={13} aria-hidden="true" />}
                {onOpenGate ? <Button variant="link" size="sm" onClick={() => onOpenGate(project, gate)}>{gate.name}</Button> : gate.name}
              </span></TableCell>
              <TableCell>{gate.owner || "—"}</TableCell><TableCell><GateStatus status={gate.status} /></TableCell>
              <TableCell className="pf-date">{gate.planEnd || "—"}</TableCell>
            </> : <TableCell colSpan={4} className="pf-muted">{gateCount ? gateCount + " 个 Gate 已收起" : "尚无 Gate"}</TableCell>}
          </TableRow>;
        })}</TableBody>
      </Table>
      {!rows.length && <p className="pf-empty" role="status">没有符合条件的项目或 Gate。</p>}
    </div>
  </section>;
}
