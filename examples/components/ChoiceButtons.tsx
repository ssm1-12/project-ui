import { useState } from "react";
import { ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const periods = [
  { value: "day", label: "今日" },
  { value: "week", label: "本周" },
  { value: "month", label: "本月" },
];
const groups = [
  { value: "all", label: "全部" },
  { value: "design", label: "设计" },
  { value: "dev", label: "研发" },
];

export default function Example() {
  const [period, setPeriod] = useState("week");
  const [group, setGroup] = useState("all");
  return <div className="ui-kit" style={{ display: "grid", gap: 20, maxWidth: "100%" }}>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>时间范围</strong>
      <ChoiceButtons variant="segmented" label="时间范围" options={periods} value={period} onChange={setPeriod} />
    </div>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>所属团队</strong>
      <ChoiceButtons variant="pills" label="所属团队" options={groups} value={group} onChange={setGroup} />
    </div>
  </div>;
}
