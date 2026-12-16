import { Eye, EyeClosed } from "lucide-react";
import { Button } from "../ui/button";
import { ItemStatus } from "./status";
import { businessDay, dateOnly, daysBetween, isClosed } from "./reviews";
import type { ItemKind, ReviewItem } from "./types";

export const kindLabels: Record<ItemKind, string> = { Action: "任务", Risk: "风险", Support: "协助" };

export function ReviewMark({ viewed, count }: { viewed: boolean; count?: number }) {
  const label = (viewed ? "已读" : "未读") + (count === undefined ? "" : " " + count);
  const Icon = viewed ? Eye : EyeClosed;
  return <span role="img" className="pf-read-mark" title={label} aria-label={label} data-viewed={viewed}>
    <Icon size={14} aria-hidden />{count !== undefined && <b>{count}</b>}
  </span>;
}

export function ReviewItemCard({ item, onOpen, today }: {
  item: ReviewItem;
  onOpen?: (item: ReviewItem) => void;
  today?: string;
}) {
  const risk = item.kind === "Risk";
  const date = dateOnly(item.date);
  const elapsed = !risk && !isClosed(item) && date ? daysBetween(businessDay(today), date) : -1;
  const dateLabel = item.dateLabel || (risk ? "创建日期" : "截止日期");
  const body = <>
    <span className="pf-item-context" title={[item.project, item.gate].filter(Boolean).join(" | ")}>
      {item.project}{item.gate && " | " + item.gate}
    </span>
    <ItemStatus code={item.status} label={item.statusLabel} />
    <strong title={item.title}>{item.title}</strong>
    {!risk && <span className="pf-item-owner" title={item.owner}>{item.owner || "未分配"}</span>}
    {item.note && <span className="pf-item-note" title={item.note}>{item.note}</span>}
    {!risk && item.dateChangeReason && <span className="pf-item-change" title={item.dateChangeReason}>时间变更 · {item.dateChangeReason}</span>}
    <span className="pf-item-footer">
      <span title={dateLabel}>{dateLabel} {item.date || "—"}</span>
      {elapsed >= 0 && <b>{elapsed === 0 ? "今日到期" : "逾期 " + elapsed + " 天"}</b>}
      <ReviewMark viewed={item.viewed} />
    </span>
  </>;
  const attrs = { className: "pf-item-card", "data-viewed": item.viewed, "data-kind": item.kind };
  return onOpen
    ? <Button {...attrs} type="button" variant="outline" onClick={() => onOpen(item)}>{body}</Button>
    : <article {...attrs}>{body}</article>;
}
