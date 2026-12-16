import { useState } from "react";
import { Transfer } from "@project-ui/react";
import "@project-ui/react/styles.css";

const columns = [
  { id: "code", label: "项目编号", disabled: true },
  { id: "name", label: "项目名称" },
  { id: "type", label: "项目类型" },
  { id: "stage", label: "项目阶段" },
  { id: "team", label: "所属部门" },
  { id: "owner", label: "负责人" },
  { id: "status", label: "当前状态" },
  { id: "start", label: "开始日期" },
  { id: "due", label: "计划完成日期" },
  { id: "updated", label: "更新时间" },
  { id: "budget", label: "预算金额", disabled: true },
];

export default function Example() {
  const [value, setValue] = useState(["code", "name", "owner", "status", "due"]);
  return <div className="ui-kit" style={{ width: 680, maxWidth: "100%" }}>
    <Transfer label="报表列" titles={["可选列", "已选列"]}
      options={columns} value={value} onChange={setValue} />
  </div>;
}
