import { useState } from "react";
import { WorkspaceHeader } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sections = [
  { id: "recent", label: "最近使用", files: ["产品手册", "会议纪要", "组件清单"] },
  { id: "shared", label: "团队共享", files: ["设计规范", "产品手册"] },
  { id: "pinned", label: "我的收藏", files: ["组件清单"] },
];

export default function Example() {
  const [current, setCurrent] = useState("recent");
  const active = sections.find(section => section.id === current)!;
  return <div className="ui-kit" style={{ width: 840, maxWidth: "100%", overflow: "hidden",
    background: "var(--ui-surface)", border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius)" }}>
    <WorkspaceHeader title="资料中心" sections={sections} current={current} onNavigate={setCurrent}
      account={{ name: "林夏", email: "xia@example.test", role: "编辑" }} />
    <div aria-live="polite" style={{ padding: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
      {active.files.map(file =>
        <span key={file} style={{ padding: "8px 12px", background: "var(--ui-field)",
          borderRadius: "var(--ui-control-radius)" }}>{file}</span>)}
    </div>
  </div>;
}
