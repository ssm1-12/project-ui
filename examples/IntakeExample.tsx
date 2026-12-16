import { useState } from "react";
import { IntakeTemplate, type ProjectDraft } from "@project-ui/react";
import "@project-ui/react/styles.css";

const campaigns = [
  { id: "help", label: "帮助中心", initiativeOwner: "杨雪", owners: [
    { id: "li.qing", label: "李晴", email: "li.qing@example.test" },
    { id: "xu.yan", label: "许言", email: "xu.yan@example.test" },
  ] },
  { id: "community", label: "社区专栏", initiativeOwner: "罗宁", owners: [
    { id: "song.yu", label: "宋雨", email: "song.yu@example.test" },
    { id: "gu.bai", label: "顾白", email: "gu.bai@example.test" },
  ] },
];

export default function IntakeExample() {
  const [submitted, setSubmitted] = useState<ProjectDraft>();
  return <div className="ui-kit">
    <IntakeTemplate title="新建文章" campaigns={campaigns}
      labels={{ project: "文章", group: "栏目", owner: "编辑", groupOwner: "主编" }}
      onSubmit={setSubmitted} />
    {submitted && <p>上次提交的文章 · {submitted.name}</p>}
  </div>;
}
