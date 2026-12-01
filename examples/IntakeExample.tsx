import { useState } from "react";
import { IntakeTemplate, type ProjectDraft } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const campaigns = [{ id: "supply", label: "供应链提效",
  owners: [{ id: "ops", label: "运营小组" }] }];

export default function IntakeExample() {
  const [submitted, setSubmitted] = useState<ProjectDraft>();
  return <div className="fusion-ui">
    <IntakeTemplate campaigns={campaigns} onSubmit={setSubmitted} />
    {submitted && <p>当前示例草稿 · {submitted.name}</p>}
  </div>;
}
