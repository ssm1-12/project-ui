import { useState } from "react";
import { PersonPicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

const people = [
  { id: "u01", label: "周宁", email: "ning@example.test" },
  { id: "u02", label: "林夏", email: "xia@example.test" },
  { id: "u03", label: "沈舟", email: "zhou@example.test" },
];

export default function Example() {
  const [members, setMembers] = useState(["u01", "u02"]);
  return <div className="ui-kit" style={{ display: "grid", gap: 12, width: 320, maxWidth: "100%" }}>
    <strong>评审成员</strong>
    <PersonPicker multiple people={people} label="评审成员" placeholder="搜索姓名或邮箱"
      value={members} onChange={setMembers} clearLabel="清空成员" />
    <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
      {people.filter(person => members.includes(person.id)).map(person =>
        <div key={person.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <b aria-hidden style={{ display: "grid", placeItems: "center", borderRadius: "50%",
            width: 32, height: 32, background: "var(--ui-primary-soft)", color: "var(--ui-primary-ink)" }}>
            {person.label[0]}
          </b>
          <strong>{person.label}</strong>
          <span style={{ color: "var(--ui-muted)" }}>{person.email}</span>
        </div>)}
      {!members.length && <span style={{ color: "var(--ui-muted)" }}>暂未选择成员</span>}
    </div>
  </div>;
}
