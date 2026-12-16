import { useState } from "react";
import { Rate } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [service, setService] = useState(4);
  const [design, setDesign] = useState(3.5);
  return <div className="ui-kit" style={{ display: "grid", gap: 20, width: 320, maxWidth: "100%" }}>
    <div>
      <b style={{ display: "block", marginBottom: 4 }}>服务体验</b>
      <Rate label="服务体验" value={service} onChange={setService}
        texts={["很不满意", "不满意", "一般", "满意", "很满意"]} />
    </div>
    <div>
      <b style={{ display: "block", marginBottom: 4 }}>设计评分</b>
      <Rate label="设计评分" allowHalf showScore value={design} onChange={setDesign} />
    </div>
  </div>;
}
