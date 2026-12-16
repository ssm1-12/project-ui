import { useId, useRef, useState } from "react";
import { AlarmClock, CirclePlay, ClockAlert, Grid3X3, TriangleAlert } from "lucide-react";
import { kindLabels, ReviewItemCard } from "../domain/ReviewItemCard";
import { businessDay, itemKey, openItems, unreadFirst, weeklyItems } from "../domain/reviews";
import { itemStatusLabels, statusLabels } from "../domain/status";
import type { ItemKind, ReviewItem } from "../domain/types";
import { ChoiceButtons } from "../patterns/ChoiceButtons";
import { MetricCards } from "../patterns/MetricCards";
import { ProjectTypes, useProjectType } from "../patterns/ProjectTypes";
import { ItemPanel } from "../patterns/ReviewGallery";
import { LedgerPanel, type LedgerProps, type LedgerView } from "./LedgerTemplate";
import { cadenceScope, changeFilters, initialSelection, selectCard, togglePreset, type Selection } from "./cadence";
import { templateLabels } from "./labels";

const kinds = ["Action", "Risk", "Support"] as const;
const presetNames = { focus: "本周关注", stale: "7 天未更新" };

export interface CadenceProps extends Partial<LedgerProps> {
  items: readonly ReviewItem[];
  onOpenItem?: (item: ReviewItem) => void;
  today?: string;
}

function WeeklyBoard({ items, today, onOpenItem, projects }: CadenceProps & { today: string }) {
  const [kind, choose] = useState<"all" | ItemKind>("all");
  const [unread, setUnread] = useState(false);
  const visible = unread ? items.filter(item => !item.viewed) : items;
  const week = weeklyItems(visible, today);
  // Without a portfolio, the caller supplies its own (possibly undated) action list.
  const actions = projects ? week.Action : visible.filter(i => i.kind === "Action").sort(unreadFirst);
  const groups = { Action: actions, Risk: week.Risk, Support: week.Support };
  const actionGroups = [
    { title: statusLabels.Delayed, rows: week.overdue }, { title: "本周到期", rows: week.due },
  ];
  return <>
    <div className="pf-review-controls">
      <ChoiceButtons label="事项类型" value={kind} onChange={choose}
        options={[{ value: "all", label: "全部事项" }, ...kinds.map(value => ({ value, label: kindLabels[value] }))]} />
      <label className="pf-check"><input type="checkbox" checked={unread} onChange={e => setUnread(e.target.checked)} />仅看未读</label>
    </div>
    <div className="pf-weekly-items" data-all={kind === "all"}>
      {kinds.filter(key => kind === "all" || kind === key).map(key =>
        <ItemPanel key={key} kind={key} title={kindLabels[key]} items={groups[key]} onOpenItem={onOpenItem} today={today}>
          {key === "Action" && projects ? <div className="pf-action-groups">
            {actionGroups.map(({ title, rows }) => <section key={title} aria-label={title}>
              <h4>{title} <b>{rows.length}</b></h4>
              <div className="pf-item-scroller">
                {rows.map(item => <ReviewItemCard key={itemKey(item)} item={item} onOpen={onOpenItem} today={today} />)}
                {!rows.length && <p className="pf-empty">暂无任务</p>}
              </div>
            </section>)}
          </div> : undefined}
        </ItemPanel>)}
    </div>
  </>;
}

export function CadenceTemplate({ title = "事项看板", labels, projects, items, today: asOf, ...callbacks }: CadenceProps) {
  const names = templateLabels(labels);
  const metrics = [
    { id: "all", label: "全部" + names.project, icon: Grid3X3, tone: undefined, tooltip: undefined },
    { id: "tracking", label: itemStatusLabels["In Progress"], icon: CirclePlay, tone: "positive", tooltip: undefined },
    { id: "focus", label: presetNames.focus, icon: TriangleAlert, tone: "attention",
      tooltip: "本周有" + names.stage + "开始或结束，排除已逾期的" + names.project },
    { id: "delay", label: statusLabels.Delayed, icon: ClockAlert, tone: "overdue", tooltip: names.project + "已逾期" },
    { id: "stale", label: presetNames.stale, icon: AlarmClock, tone: "overdue", tooltip: "至少 7 天未更新或暂无更新记录" },
  ] as const;
  const { type, setType, scope } = useProjectType(projects ?? []);
  const [views] = useState(() => new Map<string, LedgerView>());
  const [byType, setByType] = useState<Map<string, Selection>>(new Map());
  const selected = byType.get(type) ?? initialSelection;
  const update = (next: Selection) => setByType(previous => new Map(previous).set(type, next));
  const listId = useId();
  const list = useRef<HTMLDivElement>(null);
  const today = businessDay(asOf);
  const { counts, matches } = cadenceScope(scope, today);
  const rows = openItems(items, projects ? scope : undefined);
  return <section className="pf-page pf-weekly" aria-label={title}>
    <div className="pf-page-head"><h2>{title}</h2></div>
    {projects && <>
      <ProjectTypes projects={projects} label={names.project + "类型"} value={type} onChange={setType} />
      <MetricCards label={names.project + "统计"} cards={metrics.map(({ id, label, tone, icon: Icon, tooltip }) => ({
        id, label, tone, tooltip, icon: <Icon />, count: counts[id], controls: listId,
        selected: selected.card === id, onClick: () => {
          update(selectCard(id));
          list.current?.focus({ preventScroll: true });
          list.current?.scrollIntoView({ block: "start" });
        },
      }))} />
    </>}
    <WeeklyBoard key={type} items={rows} projects={projects} today={today} onOpenItem={callbacks.onOpenItem} />
    {projects && <div id={listId} className="pf-weekly-list" role="region" aria-label={names.project + "列表"} ref={list} tabIndex={-1}>
      <LedgerPanel key={type} type={type} views={views} labels={names} {...callbacks} projects={scope} items={rows} today={today} review={{
        statuses: selected.statuses,
        onStatusesChange: next => update(changeFilters(selected, next)),
        onManualChange: () => update(changeFilters(selected)),
        onReset: () => update(initialSelection),
        matchesGate: (project, gate) => matches(selected, project, gate),
        presets: <div role="group" aria-label={names.project + "快捷筛选"}>
          {(["focus", "stale"] as const).map(key => <label key={key}>
            <input type="checkbox" checked={selected.presets.includes(key)}
              onChange={() => update(togglePreset(selected, key))} />{presetNames[key]}
          </label>)}
        </div>,
      }} />
    </div>}
  </section>;
}
