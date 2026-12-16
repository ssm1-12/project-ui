import { useState } from "react";
import { Cascader, type CascaderOption } from "@project-ui/react";
import "@project-ui/react/styles.css";

const options: CascaderOption[] = [
  { value: "design", label: "设计", children: [
    { value: "styles", label: "基础样式", children: [
      { value: "color", label: "色彩" },
      { value: "type", label: "字体" },
      { value: "motion", label: "动效", disabled: true },
    ] },
    { value: "components", label: "组件规范", children: [
      { value: "button", label: "按钮" },
      { value: "input", label: "输入框" },
    ] },
  ] },
  { value: "dev", label: "研发", children: [
    { value: "react", label: "React", children: [
      { value: "button", label: "按钮" },
      { value: "table", label: "表格" },
    ] },
    { value: "tools", label: "开发工具", children: [
      { value: "tokens", label: "变量生成器" },
      { value: "icons", label: "图标库" },
    ] },
  ] },
  { value: "archive", label: "归档", disabled: true, children: [
    { value: "legacy", label: "旧版资源" },
  ] },
];

export default function Example() {
  const [clicked, setClicked] = useState(["design", "styles", "color"]);
  const [hovered, setHovered] = useState<string[]>([]);
  return <div className="ui-kit" style={{ display: "grid", width: 580, maxWidth: "100%", gap: 20,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>点击触发</strong>
      <Cascader label="点击触发" options={options} value={clicked} onChange={setClicked}
        placeholder="请选择资源" clearable searchable />
    </div>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>悬停触发</strong>
      <Cascader label="悬停触发" options={options} value={hovered} onChange={setHovered}
        placeholder="请选择资源" expandTrigger="hover" clearable searchable />
    </div>
  </div>;
}
