import { useState } from "react";
import { ChoiceButtons, StatusRing } from "@project-ui/react";
import "@project-ui/react/styles.css";

const parts = [
  { id: "docs", label: "文档", count: 24, color: "var(--ui-primary)" },
  { id: "images", label: "图片", count: 16, color: "var(--ui-ink)" },
  { id: "others", label: "其他", count: 8, color: "var(--ui-accent)" },
];

export default function Example() {
  const [mode, setMode] = useState("legend");
  return <div className="ui-kit" style={{ display: "grid", gap: 14, width: 420, maxWidth: "100%" }}>
    <div style={{ justifySelf: "center" }}>
      <ChoiceButtons label="图表展示" variant="segmented" value={mode} onChange={setMode}
        options={[{ value: "legend", label: "图例" }, { value: "segments", label: "引导线" },
          { value: "empty", label: "无数据" }]} />
    </div>
    <StatusRing label="文件分布" unit="个文件" parts={mode === "empty" ? [] : parts}
      layout={mode === "segments" ? "segments" : "legend"} />
  </div>;
}
