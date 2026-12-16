import { useRef, useState } from "react";
import {
  Alert, Button, Cascader, DateTimePicker, Steps, Transfer,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@project-ui/react";
import "@project-ui/react/styles.css";

const steps = [
  { id: "filter", title: "筛选数据" },
  { id: "fields", title: "选择字段" },
  { id: "preview", title: "预览报表" },
];
const folders = [
  { value: "design", label: "设计", children: [
    { value: "system", label: "设计规范" }, { value: "review", label: "评审记录" },
  ] },
  { value: "content", label: "运营", children: [{ value: "docs", label: "使用手册" }] },
];
const columns = [
  { id: "name", label: "文件名称", disabled: true }, { id: "author", label: "作者" },
  { id: "updated", label: "更新时间" }, { id: "views", label: "浏览量" },
  { id: "stars", label: "收藏数" }, { id: "type", label: "格式" },
] as const;
const records = [
  { folder: ["design", "system"], name: "颜色与排版", author: "陈青", updated: "2026-12-16 09:15", views: 376, stars: 23, type: "PDF" },
  { folder: ["design", "system"], name: "图标库", author: "林夏", updated: "2026-12-15 15:30", views: 218, stars: 49, type: "SVG" },
  { folder: ["design", "system"], name: "表单布局", author: "沈舟", updated: "2026-12-14 11:00", views: 192, stars: 19, type: "FIG" },
  { folder: ["design", "review"], name: "首页改版", author: "周宁", updated: "2026-12-16 12:00", views: 64, stars: 6, type: "PDF" },
  { folder: ["content", "docs"], name: "新手指南", author: "林夏", updated: "2026-12-12 10:30", views: 948, stars: 85, type: "PDF" },
  { folder: ["content", "docs"], name: "常见问题", author: "沈舟", updated: "2026-12-15 14:30", views: 827, stars: 31, type: "PDF" },
];

export default function ReportExample() {
  const [step, setStep] = useState(0);
  const panel = useRef<HTMLElement>(null);
  function go(next: number) {
    setStep(next);
    requestAnimationFrame(() => panel.current?.focus());
  }
  const [path, setPath] = useState(["design", "system"]);
  const [until, setUntil] = useState("2026-12-16T18:00");
  const [fields, setFields] = useState(["name", "author", "views", "stars"]);
  const active = fields.flatMap(id => columns.find(column => column.id === id) ?? []);
  const rows = records.filter(row => row.folder.length === path.length &&
    row.folder.every((id, i) => id === path[i]) && row.updated <= until.replace("T", " "));
  const folder = folders.find(entry => entry.value === path[0])?.children.find(entry => entry.value === path[1]);
  const headings = active.map(column => column.label);
  const cells = rows.map(row => active.map(column => row[column.id]));
  // The sample contains only the fixed records above. The file stays in the browser.
  const csv = [headings, ...cells].map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  return <div className="ui-kit" style={{ width: 760, maxWidth: "100%", display: "grid",
    gridTemplateColumns: "minmax(0,1fr)", gap: 22, background: "var(--ui-surface)",
    border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius)", padding: "clamp(14px, 3%, 28px)" }}>
    <Steps label="报表配置" items={steps} value={steps[step].id} />
    <section ref={panel} tabIndex={-1} aria-label={steps[step].title} style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0,1fr)" }}>
      {step === 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))", gap: 16 }}>
        <div style={{ display: "grid", gap: 6 }}><b>资料目录</b>
          <Cascader label="资料目录" searchable options={folders} value={path} onChange={setPath} />
        </div>
        <div style={{ display: "grid", gap: 6 }}><b>更新截止时间</b>
          <DateTimePicker label="更新截止时间" value={until} onChange={setUntil} clearable={false} />
        </div>
      </div>}
      {step === 1 && <Transfer label="报表字段" titles={["可选字段", "展示字段"]}
        options={columns} value={fields} onChange={setFields} />}
      {step === 2 && <Table aria-label="资料报表预览">
        <TableHeader><TableRow>{headings.map(label => <TableHead scope="col" key={label}>{label}</TableHead>)}</TableRow></TableHeader>
        <TableBody>{cells.map(row => <TableRow key={String(row[0])}>
          {row.map((cell, i) => <TableCell key={fields[i]}>{cell}</TableCell>)}
        </TableRow>)}</TableBody>
      </Table>}
      {rows.length ? <div role="status" style={{ color: "var(--ui-muted)" }}>
        {folder?.label} · {rows.length} 条记录 · {active.length} 个字段</div>
        : <Alert tone="warning" title="该时间范围内没有记录" description="换一个目录，或将截止时间调到 2026 年 12 月 16 日之后。" />}
    </section>
    <footer style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
      {step > 0 && <Button variant="outline" type="button" onClick={() => go(step - 1)}>上一步</Button>}
      {step < 2 ? <Button type="button" disabled={!rows.length} onClick={() => go(step + 1)}>下一步</Button>
        : <Button asChild><a href={"data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv)}
          download={folder?.label + ".csv"}>下载 CSV</a></Button>}
    </footer>
  </div>;
}
