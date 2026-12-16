import { useState } from "react";
import { Button } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [saved, setSaved] = useState(false);
  return <div className="ui-kit" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
    <Button type="button" disabled={saved} onClick={() => setSaved(true)}>
      {saved ? "已保存" : "保存"}
    </Button>
    <Button type="button" variant="outline" onClick={() => setSaved(false)}>重置</Button>
    <Button type="button" disabled>禁用</Button>
  </div>;
}
