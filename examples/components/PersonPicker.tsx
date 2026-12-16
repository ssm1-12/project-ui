import { useState } from "react";
import { PersonPicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

const people = [
  { id: "u01", label: "周宁", email: "ning@example.test" },
  { id: "u02", label: "林夏", email: "xia@example.test" },
  { id: "u03", label: "沈舟", email: "zhou@example.test" },
];

export default function Example() {
  const [person, setPerson] = useState("");
  return <div className="ui-kit" style={{ width: 280, maxWidth: "100%" }}>
    <PersonPicker people={people} label="成员" placeholder="选择成员"
      value={person} onChange={setPerson} clearLabel="清空" />
  </div>;
}
