import { StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  return <div className="ui-kit" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
    <StatusTag variant="soft" label="进行中" color="var(--ui-light-green)" />
    <StatusTag variant="soft" label="待确认" color="var(--ui-light-yellow)" />
    <StatusTag variant="soft" label="已完成" color="var(--ui-light-blue)" />
  </div>;
}
