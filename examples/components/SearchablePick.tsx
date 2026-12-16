import { useState } from "react";
import { SearchablePick } from "@project-ui/react";
import "@project-ui/react/styles.css";

const teams = [
  { id: "design", label: "设计" }, { id: "dev", label: "研发" },
  { id: "ops", label: "运营" }, { id: "qa", label: "测试" },
];

export default function Example() {
  const [lead, setLead] = useState("design");
  const [partners, setPartners] = useState(["dev", "ops"]);
  return <div className="ui-kit" style={{ display: "grid", width: 540, maxWidth: "100%", gap: 18,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}>
    <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
      <strong>牵头团队 · 单选</strong>
      <SearchablePick label="牵头团队" items={teams} value={lead} placeholder="选择团队" clearLabel="清空"
        onChange={id => {
          setLead(id);
          setPartners(partners.filter(team => team !== id));
        }} />
    </div>
    <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
      <strong>协作团队 · 多选</strong>
      <SearchablePick multiple label="协作团队" items={teams.filter(team => team.id !== lead)}
        value={partners} onChange={setPartners} placeholder="选择协作团队" clearLabel="清空选择" />
    </div>
  </div>;
}
