import { useState } from "react";
import { Button, Progress } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [count, setCount] = useState(6);
  const [unknown, setUnknown] = useState(false);
  const props = { value: unknown ? null : count, max: 10, tone: count === 10 && !unknown ? "success" : "normal" } as const;
  return <div className="ui-kit" style={{ width: "min(530px, 100%)", padding: 20,
    background: "var(--ui-surface)", borderRadius: "var(--ui-radius)", border: "1px solid var(--ui-border)" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "center" }}>
      <div style={{ flex: "1 1 240px", display: "grid", gap: 16 }}>
        <Progress label="整理素材" tone="success" value={100} />
        <Progress label="生成预览" {...props} />
        <Progress label="同步失败" tone="error" value={35} />
      </div>
      <Progress label="预览进度" {...props} variant="circle" />
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 22 }}>
      <Button type="button" variant="outline" disabled={unknown || !count} onClick={() => setCount(count - 1)}>−10%</Button>
      <Button type="button" disabled={unknown || count === 10} onClick={() => setCount(count + 1)}>+10%</Button>
      <Button type="button" variant="outline" aria-pressed={unknown} onClick={() => setUnknown(!unknown)}>不定进度</Button>
    </div>
  </div>;
}
