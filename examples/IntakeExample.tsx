import { useState } from "react";
import { IntakeTemplate, type ProjectDraft } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const campaigns = [
  { id: "supply", label: "供应链提效", initiativeOwner: "许安", owners: [
    { id: "ops-01", label: "张宁", email: "ning@example.test" },
    { id: "ops-02", label: "陈青", email: "qing@example.test" },
  ] },
  { id: "channel", label: "渠道协同", initiativeOwner: "杨帆", owners: [
    { id: "sales-01", label: "林晓", email: "xiao@example.test" },
  ] },
];

export default function IntakeExample() {
  const [submitted, setSubmitted] = useState<ProjectDraft>();
  return <div className="fusion-ui">
    <IntakeTemplate campaigns={campaigns} onSubmit={setSubmitted} />
    {submitted && <p>当前示例草稿 · {submitted.name}</p>}
  </div>;
}
