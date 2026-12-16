import { useState } from "react";
import { Alert, Button } from "@project-ui/react";
import "@project-ui/react/styles.css";

const memberIds = ["A017", "A023", "A040", "A023"];

export default function Example() {
  const [notice, setNotice] = useState(true);
  const [ids, setIds] = useState(memberIds);
  const unique = [...new Set(ids)];
  const repeated = ids.length - unique.length;
  return <div className="ui-kit" style={{ width: "min(520px, 100%)", display: "grid", gap: 10 }}>
    {notice && <Alert title="每个成员编号只需添加一次" onClose={() => setNotice(false)} />}
    <Alert tone="success" title={"已读取 " + ids.length + " 条记录"} description={ids.join("、")} />
    <Alert tone="warning" title="发送邀请前，请检查成员名单。" />
    <Alert tone={repeated ? "error" : "success"}
      title={repeated ? "发现 " + repeated + " 条重复记录" : "已移除重复记录"}
      action={<Button type="button" variant="outline" onClick={() => setIds(repeated ? unique : memberIds)}>
        {repeated ? "去重" : "撤销"}
      </Button>} />
  </div>;
}
