import { useState } from "react";
import { ChoiceButtons, Collapse } from "@project-ui/react";
import "@project-ui/react/styles.css";

const items = [
  { id: "access", title: "如何设置成员权限？", content: "在成员列表中选择角色，可分别授予查看、评论或编辑权限。" },
  { id: "link", title: "共享链接可以设置有效期吗？", content: "可以。创建链接时选择截止日期，过期后访问者需要重新申请。" },
  { id: "history", title: "在哪里查看修改记录？", content: "打开文件的版本记录，选择两个时间点即可对比修改内容。" },
];

export default function Example() {
  const [mode, setMode] = useState("single");
  const [open, setOpen] = useState(["access"]);
  return <div className="ui-kit" style={{ display: "grid", width: 560, maxWidth: "100%", gap: 14 }}>
    <ChoiceButtons label="展开方式" variant="segmented" value={mode}
      options={[{ value: "single", label: "手风琴" }, { value: "many", label: "同时展开" }]}
      onChange={next => {
        setMode(next);
        if (next === "single") setOpen(open.slice(0, 1));
      }} />
    <Collapse label="常见问题" items={items} accordion={mode === "single"} value={open} onChange={setOpen} />
  </div>;
}
