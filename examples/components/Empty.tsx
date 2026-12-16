import { useState } from "react";
import { Button, ChoiceButtons, Empty } from "@project-ui/react";
import "@project-ui/react/styles.css";

const scenes = {
  empty: { title: "还没有文档", description: "从一份示例文档开始。", action: "载入示例" },
  search: { title: "找不到相关文档", description: "没有匹配「报价」的文档。", action: "清空搜索" },
  error: { title: "无法读取文档", description: "网络连接中断，可先查看本地副本。", action: "打开副本" },
};

export default function Example() {
  const [scene, setScene] = useState<keyof typeof scenes>("empty");
  const [opened, setOpened] = useState(false);
  const { title, description, action } = scenes[scene];
  return <div className="ui-kit" style={{ width: "min(460px, 100%)", display: "grid", gap: 14 }}>
    <ChoiceButtons label="空状态类型" value={scene} variant="segmented"
      options={[{ value: "empty", label: "暂无" }, { value: "search", label: "无结果" }, { value: "error", label: "失败" }]}
      onChange={next => { setScene(next); setOpened(false); }} />
    <div style={{ background: "var(--ui-surface)", borderRadius: "var(--ui-radius)", border: "1px solid var(--ui-border)" }}>
      {opened ? <div style={{ display: "grid", justifyItems: "start", gap: 14, padding: 24 }}>
        <h3>设计评审记录</h3>
        <p>团队确定了首页布局，下一步将测试手机端的导航体验。</p>
        <Button type="button" variant="outline" onClick={() => setOpened(false)}>返回示例</Button>
      </div> : <Empty variant={scene} title={title} description={description}
        action={<Button type="button" onClick={() => setOpened(true)}>{action}</Button>} />}
    </div>
  </div>;
}
