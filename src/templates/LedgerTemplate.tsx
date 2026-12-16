import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { GateStatus, gateCodes, gateColor, normalizeGateCode, statusLabels } from "../domain/status";
import type { Gate, GateCode, ItemKind, PortfolioProject, ReviewItem } from "../domain/types";
import { PersonPicker } from "../patterns/PersonPicker";
import { ProjectTypes, useProjectType } from "../patterns/ProjectTypes";
import { ReviewGallery } from "../patterns/ReviewGallery";
import { SearchablePick } from "../patterns/SearchablePick";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { blankFilters, defaultStatuses, itemKinds, ledgerData, ledgerRows, openItemsByGate, type LedgerRow } from "./ledger";

export interface LedgerProps {
  projects: readonly PortfolioProject[];
  onOpenGate?: (project: PortfolioProject, gate: Gate) => void;
  items?: readonly ReviewItem[];
  today?: string;
  onOpenItem?: (item: ReviewItem) => void;
  /** Overrides the built-in single-item and gallery handling. */
  onOpenItems?: (items: readonly ReviewItem[]) => void;
}

export type LedgerView = { filters: typeof blankFilters; statuses: readonly GateCode[] };

interface LedgerReview {
  statuses: readonly GateCode[];
  onStatusesChange: (next: GateCode[]) => void;
  onManualChange: () => void;
  onReset: () => void;
  presets: ReactNode;
  matchesGate: (project: PortfolioProject, gate: Gate) => boolean;
}

const columns: ColumnDef<LedgerRow>[] = [
  { id: "project", header: "子项目名称 / 核心战役" }, { id: "owner", header: "Sub-project Owner" },
  { id: "gate", header: "阶段 / Gate" }, { id: "gateOwner", header: "Gate Owner" },
  { id: "status", header: "Gate 状态" }, { id: "end", header: "计划结束" },
];
const withItems = [...columns, ...itemKinds.map(id => ({ id, header: id }))];

const choices = [
  ["campaign", "核心战役"], ["owner", "Sub-project Owner"], ["stage", "阶段 / Gate"], ["gateOwner", "Gate Owner"],
] as const;

export function LedgerTemplate(props: LedgerProps) {
  const { type, setType, scope } = useProjectType(props.projects);
  const [views] = useState(() => new Map<string, LedgerView>());
  return <section className="pf-page pf-ledger-page" aria-label="项目列表">
    <div className="pf-page-head"><h2>项目列表</h2></div>
    <ProjectTypes projects={props.projects} value={type} onChange={setType} />
    <LedgerPanel key={type} {...props} type={type} views={views} projects={scope} />
  </section>;
}

export function LedgerPanel({
  type, views, projects, items, today, onOpenGate, onOpenItem, onOpenItems, review,
}: LedgerProps & { type: string; views: Map<string, LedgerView>; review?: LedgerReview }) {
  const prefix = useId();
  const [savedFilters, setFilters] = useState(() => views.get(type)?.filters ?? blankFilters);
  const [localStatuses, setLocalStatuses] = useState(() => views.get(type)?.statuses ?? defaultStatuses);
  useEffect(() => {
    views.set(type, { filters: savedFilters, statuses: localStatuses });
  }, [views, type, savedFilters, localStatuses]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [gallery, setGallery] = useState<{ projectId: string; gateId: string; kind: ItemKind }>();
  const model = useMemo(() => ledgerData(projects), [projects]);
  // A host refresh may remove a previously selected owner, campaign or leaf.
  // Never apply a filter that the current options can no longer display.
  let filters = savedFilters;
  for (const [key] of choices) {
    const selected = filters[key].filter(id => model[key].some(option => option.id === id));
    if (selected.length !== filters[key].length) filters = { ...filters, [key]: selected };
  }
  if (filters !== savedFilters) setFilters(filters);
  const itemsFor = useMemo(() => openItemsByGate(items ?? []), [items]);
  const statuses = new Set<GateCode>((review?.statuses ?? localStatuses).map(normalizeGateCode));
  const all = gateCodes.every(code => statuses.has(code));
  const changeStatuses = review?.onStatusesChange ?? setLocalStatuses;
  const { count, rows } = ledgerRows(model.groups, filters, statuses, collapsed, review?.matchesGate);
  const selected = gallery && rows.some(row => row.project.id === gallery.projectId && row.path?.gate.id === gallery.gateId)
    ? itemsFor(gallery.projectId, gallery.gateId, gallery.kind) : [];
  if (gallery && (!selected.length || !onOpenItem || onOpenItems)) setGallery(undefined);
  const fields = items ? withItems : columns;
  const table = useReactTable({ columns: fields, data: rows, getCoreRowModel: getCoreRowModel(), autoResetPageIndex: false,
    getRowId: row => JSON.stringify([row.project.id, row.span ? null : row.path?.gate.id]),
  });

  function update(patch: Partial<typeof blankFilters>) {
    setFilters(previous => ({ ...previous, ...patch }));
    review?.onManualChange();
  }
  function reset() {
    setFilters(blankFilters);
    setLocalStatuses(defaultStatuses);
    setCollapsed(new Set());
    review?.onReset();
  }
  function toggle(id: string) {
    const next = new Set(collapsed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCollapsed(next);
  }
  function gateName(project: PortfolioProject, gate: Gate) {
    return onOpenGate
      ? <Button variant="link" type="button" size="sm" onClick={() => onOpenGate(project, gate)}>{gate.name}</Button>
      : gate.name;
  }

  return <div className="pf-ledger-panel">
    <section className="pf-filters" aria-label="项目筛选">
      <div className="pf-filter-row">
        <label>搜索项目<Input type="search" placeholder="项目名称、关键词" value={filters.query}
          onChange={event => update({ query: event.target.value })} /></label>
        {choices.map(([key, label]) => {
          const field = { label, id: prefix + key, value: filters[key], multiple: true, clearLabel: "不限", placeholder: "不限",
            onChange: (ids: string[]) => update({ [key]: ids }) } as const;
          return <div key={key}>
            <label htmlFor={field.id}>{label}</label>
            {key === "owner" || key === "gateOwner"
              ? <PersonPicker {...field} people={model[key]} />
              : <SearchablePick {...field} items={model[key]} />}
          </div>;
        })}
        <label>截止日期<Input type="date" value={filters.due} onChange={event => update({ due: event.target.value })} /></label>
        <Button type="button" variant="outline" size="sm" onClick={reset}><RotateCcw aria-hidden />重置</Button>
      </div>
      <div className="pf-filter-bottom">
        <div className="pf-filter-statuses" role="group" aria-label="Gate 状态">
          <span>Gate 状态</span>
          {gateCodes.map(code => {
            const state = model.states.get(code) ?? { code };
            return <label key={code}>
              <input type="checkbox" checked={statuses.has(code)} onChange={event => changeStatuses(
                event.target.checked ? [...statuses, code] : [...statuses].filter(value => value !== code),
              )} />
              <i aria-hidden style={{ backgroundColor: gateColor(state) }} />{state.label || statusLabels[code]}
            </label>;
          })}
          <label><input type="checkbox" checked={all}
            ref={node => { if (node) node.indeterminate = statuses.size > 0 && !all; }}
            onChange={event => changeStatuses(event.target.checked ? [...gateCodes] : [])} />全选</label>
        </div>
        {review?.presets}
        <span className="pf-count" aria-live="polite">项目总数：{count} 个项目</span>
      </div>
    </section>
    <Table className="pf-ledger" aria-label="项目与 Gate 明细">
      <TableHeader><TableRow>{table.getHeaderGroups()[0].headers.map(h =>
        <TableHead key={h.id} scope="col">{String(h.column.columnDef.header)}</TableHead>,
      )}</TableRow></TableHeader>
      <TableBody>{table.getRowModel().rows.map(({ id, original: row }) => {
        const { project, path, span } = row;
        const expanded = !collapsed.has(project.id);
        return <TableRow key={id} data-shaded={row.shaded}>
          {span > 0 && <>
            <TableCell rowSpan={span} className="pf-project-cell">
              {row.count ? <button className="pf-tree-toggle" type="button" aria-expanded={expanded}
                aria-label={(expanded ? "收起 " : "展开 ") + project.name} onClick={() => toggle(project.id)}>
                {expanded ? <ChevronDown size={15} aria-hidden /> : <ChevronRight size={15} aria-hidden />}
                {project.name}
              </button> : <b>{project.name}</b>}
              <small>{project.campaign.label}</small>
            </TableCell>
            <TableCell rowSpan={span}>{project.owner || "—"}</TableCell>
          </>}
          {path ? <>
            <TableCell className="pf-ledger-stage">
              {!review && path.parents.map(parent =>
                <span key={parent.id}>{gateName(project, parent)} / </span>)}
              {gateName(project, path.gate)}
              {path.gate.description && <small>{path.gate.description}</small>}
            </TableCell>
            <TableCell>{path.gate.owner || "—"}</TableCell>
            <TableCell><GateStatus status={path.gate.status} /></TableCell>
            <TableCell className="pf-date">{path.gate.planEnd || "—"}</TableCell>
            {items && itemKinds.map(kind => {
              const group = itemsFor(project.id, path.gate.id, kind);
              return <TableCell key={kind} className="pf-ledger-count">
                {onOpenItems || onOpenItem ? <Button variant="outline" size="xs" type="button" disabled={!group.length}
                  aria-label={[project.name, path.gate.name, kind, group.length].join(" ")}
                  aria-haspopup={!onOpenItems && group.length > 1 ? "dialog" : undefined}
                  onClick={() => {
                    if (onOpenItems) onOpenItems(group);
                    else if (group.length === 1) onOpenItem?.(group[0]);
                    else setGallery({ projectId: project.id, gateId: path.gate.id, kind });
                  }}>{group.length}</Button> : group.length}
              </TableCell>;
            })}
          </> : <TableCell colSpan={fields.length - 2} className="pf-muted">
            {row.count ? row.count + " 个 Gate 已收起" : "尚无 Gate"}
          </TableCell>}
        </TableRow>;
      })}</TableBody>
    </Table>
    {!count && <p className="pf-empty" role="status">没有符合条件的项目或 Gate。</p>}
    {gallery && <ReviewGallery title={gallery.kind} items={selected} today={today}
      onOpenItem={onOpenItem} onClose={() => setGallery(undefined)} />}
  </div>;
}
