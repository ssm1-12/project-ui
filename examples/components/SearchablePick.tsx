import { useState } from "react";
import { SearchablePick } from "@project-ui/react";
import "@project-ui/react/styles.css";

const items = [
  { id: "design", label: "设计" },
  { id: "dev", label: "研发" },
  { id: "ops", label: "运营" },
];

export default function Example() {
  const [value, setValue] = useState<string[]>([]);
  return <div className="ui-kit" style={{ width: 300, maxWidth: "100%" }}>
    <SearchablePick multiple label="分组" items={items} placeholder="选择分组"
      value={value} onChange={setValue} clearLabel="清空选择" />
  </div>;
}
