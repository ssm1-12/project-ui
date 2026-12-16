import { useState } from "react";
import { Button, ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sizes = [
  { value: "sm", label: "小号" }, { value: "default", label: "默认" }, { value: "lg", label: "大号" },
] as const;

export default function Example() {
  const [size, setSize] = useState<"sm" | "default" | "lg">("default");
  const [draft, setDraft] = useState("未保存");
  const deleted = draft === "已删除";
  return <div className="ui-kit" style={{ display: "grid", gap: 18, maxWidth: "100%" }}>
    <ChoiceButtons label="按钮尺寸" variant="segmented" options={sizes} value={size} onChange={setSize} />
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      <Button type="button" size={size} disabled={draft !== "未保存"} onClick={() => setDraft("已保存")}>保存</Button>
      <Button type="button" size={size} variant="outline" onClick={() => setDraft("未保存")}>重置</Button>
      <Button type="button" size={size} variant="destructive" disabled={deleted}
        onClick={() => setDraft("已删除")}>删除草稿</Button>
      <Button type="button" size={size} variant="ghost" disabled>分享</Button>
    </div>
    <span role="status" style={{ color: "var(--ui-muted)" }}>草稿状态 · {draft}</span>
  </div>;
}
