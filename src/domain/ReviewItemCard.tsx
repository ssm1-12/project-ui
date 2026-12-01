import { CalendarDays, Check, UserRound } from "lucide-react";
import { Button } from "../ui/button";
import { ItemStatus } from "./status";
import type { ItemKind, ReviewItem } from "./types";

export const kindLabels: Record<ItemKind, string> = { Action: "行动", Risk: "风险", Support: "支持" };

export function ReviewItemCard({ item, onOpen }: { item: ReviewItem; onOpen?: (item: ReviewItem) => void }) {
  const body = <>
    <span className="pf-item-context"><span>{item.project} · {item.gate}</span><ItemStatus code={item.status} /></span>
    <strong>{item.title}</strong>
    {item.note && <span className="pf-item-note">{item.note}</span>}
    <span className="pf-item-footer">
      {item.owner && <span><UserRound size={13} aria-hidden="true" />{item.owner}</span>}
      {item.date && <span><CalendarDays size={13} aria-hidden="true" />{item.dateLabel || "日期"} {item.date}</span>}
      <span className="pf-read-mark">{item.viewed ? <Check size={13} aria-hidden="true" /> : <i />} {item.viewed ? "已查看" : "未查看"}</span>
    </span>
  </>;
  return onOpen
    ? <Button className="pf-item-card" type="button" variant="outline" data-viewed={item.viewed}
        onClick={() => onOpen(item)}>{body}</Button>
    : <article className="pf-item-card" data-viewed={item.viewed}>{body}</article>;
}
