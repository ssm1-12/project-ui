import { useState } from "react";
import { Steps, Button } from "@project-ui/react";
import "@project-ui/react/styles.css";

const items = [
  { id: "select", title: "选择文件", description: "支持表格文件" },
  { id: "map", title: "匹配字段", description: "确认列名和格式" },
  { id: "review", title: "核对数据", description: "检查异常行" },
];

export default function Example() {
  const [index, setIndex] = useState(1);
  return <div className="ui-kit" style={{ width: 620, maxWidth: "100%", display: "grid", gap: 24 }}>
    <Steps label="导入步骤" items={items} value={items[index].id}
      onChange={id => setIndex(items.findIndex(item => item.id === id))} />
    <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
      <Button type="button" variant="outline" disabled={!index} onClick={() => setIndex(index - 1)}>上一步</Button>
      <Button type="button" onClick={() => setIndex((index + 1) % items.length)}>
        {index < items.length - 1 ? "下一步" : "重新开始"}
      </Button>
    </div>
  </div>;
}
