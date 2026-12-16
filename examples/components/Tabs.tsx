import { Tabs, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  return <div className="ui-kit" style={{ width: 440, maxWidth: "100%" }}>
    <Tabs label="文件信息" items={[
      { id: "detail", label: "概览", content: <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <b>组件使用手册</b><StatusTag variant="soft" label="已发布" color="var(--ui-light-green)" />
      </div> },
      { id: "members", label: "成员", content: "周宁（所有者）、沈舟（编辑）" },
      { id: "records", label: "历史", content: "本周更新了 3 次，最近一次修改了表单示例。" },
      { id: "access", label: "权限", disabled: true, content: null },
    ]} />
  </div>;
}
