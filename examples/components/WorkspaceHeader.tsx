import { useState } from "react";
import { WorkspaceHeader } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sections = [
  { id: "recent", label: "最近使用" },
  { id: "shared", label: "团队共享" },
  { id: "pinned", label: "我的收藏" },
];

export default function Example() {
  const [current, setCurrent] = useState("recent");
  return <div className="ui-kit" style={{ width: "100%" }}>
    <WorkspaceHeader title="资料中心" sections={sections} current={current}
      onNavigate={setCurrent} account={{ name: "林夏", email: "xia@example.test" }} />
  </div>;
}
