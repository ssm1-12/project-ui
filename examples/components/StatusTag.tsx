import { StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

const statuses = [
  ["未开始", "gray"], ["进行中", "green"], ["待确认", "yellow"], ["已逾期", "red"], ["已完成", "blue"],
];

export default function Example() {
  return <div className="ui-kit" style={{ display: "grid", gap: 20, maxWidth: "100%" }}>
    {(["neutral", "soft"] as const).map(variant =>
      <div key={variant}>
        <strong>{variant === "neutral" ? "中性背景" : "浅色背景"}</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
          {statuses.map(([label, color]) =>
            <StatusTag key={color} variant={variant} label={label} color={"var(--ui-light-" + color + ")"} />)}
        </div>
      </div>)}
  </div>;
}
