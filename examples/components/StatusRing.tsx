import { StatusRing } from "@project-ui/react";
import "@project-ui/react/styles.css";

const parts = [
  { id: "docs", label: "文档", count: 24, color: "var(--ui-primary)" },
  { id: "images", label: "图片", count: 16, color: "#353d54" },
  { id: "others", label: "其他", count: 8, color: "#87c9b2" },
];

export default function Example() {
  return <div className="ui-kit" style={{ width: 400, maxWidth: "100%" }}>
    <StatusRing label="文件分布" unit="个文件" parts={parts} />
  </div>;
}
