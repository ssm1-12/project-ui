import { useState } from "react";
import { Skeleton } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [loading, setLoading] = useState(true);
  const [animated, setAnimated] = useState(true);
  return <div className="ui-kit" style={{ width: "min(420px, 100%)", display: "grid", gap: 14 }}>
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <label><input type="checkbox" checked={loading} onChange={e => setLoading(e.target.checked)} /> 加载中</label>
      <label><input type="checkbox" checked={animated} disabled={!loading}
        onChange={e => setAnimated(e.target.checked)} /> 闪光效果</label>
    </div>
    <div style={{ padding: 20, background: "var(--ui-surface)", border: "1px solid var(--ui-border)",
      borderRadius: "var(--ui-radius)", minHeight: 136 }}>
      <Skeleton loading={loading} avatar rows={3} animated={animated} label="正在加载评审意见">
        <div style={{ display: "flex", gap: 14 }}>
          <strong style={{ display: "grid", placeItems: "center", borderRadius: "50%", flex: "none",
            width: 42, height: 42, background: "var(--ui-primary)", color: "var(--ui-on-primary)" }}>周</strong>
          <div>
            <strong>周宁 · 评审意见</strong>
            <p style={{ marginTop: 10, lineHeight: "24px" }}>分组后的文档目录更清晰了。建议在每个分组旁显示数量，方便大家快速了解资料的更新情况。</p>
          </div>
        </div>
      </Skeleton>
    </div>
  </div>;
}
