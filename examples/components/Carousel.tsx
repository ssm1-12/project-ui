import { useState } from "react";
import { Carousel, ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const topics = [
  { title: "色彩搭配", caption: "Color", background: "var(--ui-primary)", ink: "var(--ui-on-primary)" },
  { title: "字号层级", caption: "Typography", background: "#202329", ink: "#ffffff" },
  { title: "栅格布局", caption: "Layout", background: "var(--ui-accent)", ink: "#ffffff" },
];

export default function Example() {
  const [mode, setMode] = useState("hover");
  const items = topics.map(({ title, caption, background, ink }, index) => ({
    id: caption, label: title,
    content: <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
      minHeight: 186, padding: "6%", background, color: ink }}>
      <div>
        <span style={{ fontFamily: "monospace" }}>0{index + 1} / 03</span>
        <h3 style={{ margin: "16px 0 4px", fontSize: "clamp(20px, 4vw, 32px)" }}>{title}</h3>
        {caption}
      </div>
      <svg viewBox="0 0 160 120" width="45%" aria-hidden>
        {index === 0 && <>
          <circle cx="62" cy="60" r="55" fill="white" />
          <circle cx="98" cy="60" r="55" fill="var(--ui-accent)" />
          <path d="M80 8 A55 55 0 0 0 80 112 A55 55 0 0 0 80 8" fill="#242832"/>
        </>}
        {index === 1 && <text x="3" y="97" fill="var(--ui-primary)" fontSize="104" fontWeight="bold">Aa</text>}
        {index === 2 && Array.from({ length: 12 }, (_, i) => <rect key={i}
          x={6 + i % 4 * 38} y={6 + Math.floor(i / 4) * 38} width="32" height="32" rx="5"
          fill={i % 3 ? "white" : "var(--ui-primary)"} />)}
      </svg>
    </div>,
  }));
  return <div className="ui-kit" style={{ display: "grid", gap: 12, width: 620, maxWidth: "100%" }}>
    <ChoiceButtons label="播放方式" variant="segmented" value={mode} onChange={setMode}
      options={[{ value: "hover", label: "悬停" }, { value: "click", label: "点击" }, { value: "auto", label: "自动播放" }]} />
    <Carousel key={mode} label="样式基础" items={items} indicatorTrigger={mode === "hover" ? "hover" : "click"}
      autoPlay={mode === "auto"} interval={3000} />
  </div>;
}
