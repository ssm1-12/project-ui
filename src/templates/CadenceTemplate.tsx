import { useState } from "react";
import { CheckSquare, LifeBuoy, TriangleAlert } from "lucide-react";
import { kindLabels, ReviewItemCard } from "../domain/ReviewItemCard";
import type { ItemKind, ReviewItem } from "../domain/types";
import { ChoiceButtons } from "../patterns/ChoiceButtons";

const kinds = ["Action", "Risk", "Support"] as const;
const kindIcons = { Action: CheckSquare, Risk: TriangleAlert, Support: LifeBuoy };

export interface CadenceProps {
  items: readonly ReviewItem[];
  onOpenItem?: (item: ReviewItem) => void;
}

export function CadenceTemplate({ items, onOpenItem }: CadenceProps) {
  const [kind, setKind] = useState<ItemKind | "all">("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const groups = kinds.filter((key) => kind === "all" || key === kind);
  const filtered = items.filter((item) => (kind === "all" || item.kind === kind) && (!unreadOnly || !item.viewed));
  return <section className="pf-page" aria-label="Cadence 周会">
    <div className="pf-page-head"><h2>Cadence 周会</h2><span className="pf-count" aria-live="polite">{filtered.length} 项会议事项</span></div>
    <div className="pf-review-controls">
      <ChoiceButtons label="周会事项类型" value={kind} onChange={setKind}
        options={[{ value: "all", label: "全部事项" }, ...kinds.map((value) => ({ value, label: kindLabels[value] }))]} />
      <label className="pf-check"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />仅看未查看</label>
    </div>
    <div className="pf-review-grid">{groups.map((group) => {
      const Icon = kindIcons[group];
      const matches = filtered.filter((item) => item.kind === group);
      return <section className="pf-review-group" key={group}>
        <div className="pf-section-title"><span className="pf-kind-icon" data-kind={group}><Icon size={17} aria-hidden="true" /></span>
          <h3>{kindLabels[group]} <small>{group}</small></h3><span className="pf-count">{matches.length}</span></div>
        {matches.map((item) => <ReviewItemCard key={item.id} item={item} onOpen={onOpenItem} />)}
        {!matches.length && <p className="pf-empty">当前没有{unreadOnly ? "未查看的" : ""}{kindLabels[group]}。</p>}
      </section>;
    })}</div>
  </section>;
}
