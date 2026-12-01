import { useState } from "react";
import { CadenceTemplate, type ReviewItem } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const initial: ReviewItem[] = [{
  id: "a1", kind: "Action", title: "确认试点范围", project: "渠道试点",
  gate: "G1", status: "On Track", viewed: false, note: "核对试点清单。",
}];

export default function CadenceExample() {
  const [items, setItems] = useState(initial);
  const [current, setCurrent] = useState<ReviewItem>();
  function open(item: ReviewItem) {
    setCurrent(item);
    setItems((rows) => rows.map((r) => r.id === item.id ? { ...r, viewed: true } : r));
  }
  return <div className="fusion-ui">
    <CadenceTemplate items={items} onOpenItem={open} />
    {current && <p role="status">{current.title} · {current.note}</p>}
  </div>;
}
