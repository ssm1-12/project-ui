import { useState } from "react";
import { ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const options = [
  { value: "day", label: "今日" },
  { value: "week", label: "本周" },
  { value: "month", label: "本月" },
];

export default function Example() {
  const [period, setPeriod] = useState("week");
  return <div className="ui-kit">
    <ChoiceButtons variant="segmented" label="时间范围" options={options} value={period} onChange={setPeriod} />
  </div>;
}
