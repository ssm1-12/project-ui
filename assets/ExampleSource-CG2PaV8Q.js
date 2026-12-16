import{n as e,t}from"./index-CNHN50hY.js";import{j as n}from"./x-C3_e0EkU.js";var r=`import { useState } from "react";
import { DashboardTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const project: PortfolioProject = {
  id: "contrast", name: "深色主题", type: "设计协作", owner: "沈帆",
  campaign: { id: "system", label: "界面规范" }, isStrategy: true,
  status: { code: "Delayed" },
  gates: [{ id: "colors", name: "对比度检查", owner: "余禾", status: { code: "Delayed" },
    planEnd: "2026-12-15", delayedSince: "2026-12-15" }],
};
const risk: ReviewItem = {
  id: "light", kind: "Risk", title: "弱光下提示不清晰", status: "At Risk",
  projectId: project.id, gateId: "colors", project: project.name, gate: "对比度检查",
  date: "2026-12-15", escalated: true, viewed: false, note: "错误提示与普通说明难以区分。",
};

export default function DashboardExample() {
  const [current, setCurrent] = useState(project);
  const [item, setItem] = useState(risk);
  const [detail, setDetail] = useState("");
  return <div className="ui-kit">
    <DashboardTemplate title="设计进度" projects={[current]} items={[item]}
      campaignTypes={{ system: "设计协作" }} today="2026-12-16"
      onOpenProject={row => setDetail(row.name + " · " + row.owner)}
      onOpenGate={(row, gate) => {
        setDetail([row.name, gate.name, gate.planEnd].filter(Boolean).join(" · "));
        setCurrent({ ...row, gates: row.gates.map(g => g.id === gate.id ? { ...g, viewed: true } : g) });
      }}
      onOpenItem={row => {
        setDetail([row.title, row.note].filter(Boolean).join(" · "));
        setItem({ ...row, viewed: true });
      }} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
`,i=`import { useState } from "react";
import { IntakeTemplate, type ProjectDraft } from "@project-ui/react";
import "@project-ui/react/styles.css";

const campaigns = [
  { id: "help", label: "帮助中心", initiativeOwner: "杨雪", owners: [
    { id: "li.qing", label: "李晴", email: "li.qing@example.test" },
    { id: "xu.yan", label: "许言", email: "xu.yan@example.test" },
  ] },
  { id: "community", label: "社区专栏", initiativeOwner: "罗宁", owners: [
    { id: "song.yu", label: "宋雨", email: "song.yu@example.test" },
    { id: "gu.bai", label: "顾白", email: "gu.bai@example.test" },
  ] },
];

export default function IntakeExample() {
  const [submitted, setSubmitted] = useState<ProjectDraft>();
  return <div className="ui-kit">
    <IntakeTemplate title="新建文章" campaigns={campaigns}
      labels={{ project: "文章", group: "栏目", owner: "编辑", groupOwner: "主编" }}
      onSubmit={setSubmitted} />
    {submitted && <p>上次提交的文章 · {submitted.name}</p>}
  </div>;
}
`,a=`import { useState } from "react";
import { LedgerTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const projects: PortfolioProject[] = [{
  id: "share", name: "文档共享", type: "产品研发", owner: "陈青",
  campaign: { id: "tools", label: "协作工具" }, status: { code: "On Track" },
  gates: [{ id: "release", name: "发布准备", status: { code: "On Track" }, children: [
    { id: "test", name: "权限测试", description: "检查访客和成员的可见范围", owner: "林舟",
      status: { code: "On Track" }, planEnd: "2026-12-18" },
    { id: "guide", name: "操作指引", description: "补充链接分享示例", owner: "陈青",
      status: { code: "On Track" }, planEnd: "2026-12-23" },
  ] }],
}];
const items: ReviewItem[] = [{
  id: "guest", kind: "Action", title: "验证访客权限", status: "Delayed", viewed: false,
  projectId: "share", gateId: "test", project: "文档共享", gate: "权限测试",
  owner: "林舟", date: "2026-12-14", note: "检查访客能否编辑只读文档。",
}];

export default function LedgerExample() {
  const [detail, setDetail] = useState("");
  return <div className="ui-kit">
    <LedgerTemplate projects={projects} items={items} today="2026-12-16"
      onOpenGate={(project, gate) => setDetail(project.name + " / " + gate.name)}
      onOpenItem={item => setDetail([item.title, item.note].filter(Boolean).join(" · "))} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
`,o=`import { useRef, useState } from "react";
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
  const csv = [headings, ...cells].map(row => row.map(v => '"' + String(v).replaceAll('"', '""') + '"').join(",")).join("\\r\\n");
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
        : <Button asChild><a href={"data:text/csv;charset=utf-8," + encodeURIComponent("\\uFEFF" + csv)}
          download={folder?.label + ".csv"}>下载 CSV</a></Button>}
    </footer>
  </div>;
}
`,s=`import { useState } from "react";
import { TaskBoardTemplate, type PortfolioProject, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const projects: PortfolioProject[] = [{
  id: "intro", name: "新手教程", type: "内容运营", owner: "李晴",
  campaign: { id: "help", label: "帮助中心" },
  status: { code: "Need Attention" }, lastActivity: "2026-12-16",
  gates: [{ id: "draft", name: "初稿校对", owner: "许言",
    status: { code: "Need Attention" }, planEnd: "2026-12-18" }],
}];
const initial: ReviewItem[] = [{
  id: "chapter", kind: "Action", title: "更新第一章截图", status: "In Progress",
  projectId: "intro", gateId: "draft", project: "新手教程", gate: "初稿校对",
  owner: "许言", date: "2026-12-18", viewed: false, note: "替换旧版菜单和按钮。",
}];

export default function TaskBoardExample() {
  const [items, setItems] = useState(initial);
  const [detail, setDetail] = useState("");
  function open(item: ReviewItem) {
    setDetail([item.title, item.note].filter(Boolean).join(" · "));
    setItems(rows => rows.map(row =>
      row.projectId === item.projectId && row.gateId === item.gateId && row.id === item.id
        ? { ...row, viewed: true } : row));
  }
  return <div className="ui-kit">
    <TaskBoardTemplate projects={projects} items={items} today="2026-12-16" onOpenItem={open}
      onOpenGate={(project, gate) => setDetail(project.name + " / " + gate.name)} />
    {detail && <p role="status">{detail}</p>}
  </div>;
}
`,c=`import { useState } from "react";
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
`,l=`import { useState } from "react";
import { Button, ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sizes = [
  { value: "sm", label: "小号" }, { value: "default", label: "默认" }, { value: "lg", label: "大号" },
] as const;

export default function Example() {
  const [size, setSize] = useState<"sm" | "default" | "lg">("default");
  const [draft, setDraft] = useState("未保存");
  const deleted = draft === "已删除";
  return <div className="ui-kit" style={{ display: "grid", gap: 18, maxWidth: "100%" }}>
    <ChoiceButtons label="按钮尺寸" variant="segmented" options={sizes} value={size} onChange={setSize} />
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      <Button type="button" size={size} disabled={draft !== "未保存"} onClick={() => setDraft("已保存")}>保存</Button>
      <Button type="button" size={size} variant="outline" onClick={() => setDraft("未保存")}>重置</Button>
      <Button type="button" size={size} variant="destructive" disabled={deleted}
        onClick={() => setDraft("已删除")}>删除草稿</Button>
      <Button type="button" size={size} variant="ghost" disabled>分享</Button>
    </div>
    <span role="status" style={{ color: "var(--ui-muted)" }}>草稿状态 · {draft}</span>
  </div>;
}
`,u=`import { useState } from "react";
import {
  Button, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, StatusTag,
} from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [pinned, setPinned] = useState(false);
  return <div className="ui-kit" style={{ width: 340, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>界面设计规范</CardTitle>
        <CardDescription>12 个文件 · 今天更新</CardDescription>
      </CardHeader>
      <CardContent>
        <div style={{ display: "flex", gap: 6 }} aria-hidden>
          {["primary", "accent", "ink", "border"].map(token =>
            <div key={token} style={{ flex: 1, height: 52, borderRadius: "var(--ui-control-radius)",
              background: "var(--ui-" + token + ")" }} />)}
        </div>
      </CardContent>
      <CardFooter style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8, borderColor: "var(--ui-border)" }}>
        <StatusTag label="已发布" color="var(--ui-light-green)" variant="soft" />
        <Button type="button" size="sm" variant={pinned ? "outline" : "default"}
          aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
          {pinned ? "取消收藏" : "收藏"}
        </Button>
      </CardFooter>
    </Card>
  </div>;
}
`,d=`import { useState } from "react";
import { Carousel, ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const topics = [
  { title: "色彩搭配", caption: "Color", background: "var(--ui-primary)", ink: "var(--ui-on-primary)" },
  { title: "字号层级", caption: "Typography", background: "#202329", ink: "#ffffff" },
  { title: "栅格布局", caption: "Layout", background: "var(--ui-accent)", ink: "#ffffff" },
];

export default function Example() {
  const [mode, setMode] = useState("hover");
  const items = topics.map(({ title, caption, background, ink }, index) => ({
    id: caption, label: title,
    content: <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
      minHeight: 186, padding: "6%", background, color: ink }}>
      <div>
        <span style={{ fontFamily: "monospace" }}>0{index + 1} / 03</span>
        <h3 style={{ margin: "16px 0 4px", fontSize: "clamp(20px, 4vw, 32px)" }}>{title}</h3>
        {caption}
      </div>
      <svg viewBox="0 0 160 120" width="45%" aria-hidden>
        {index === 0 && <>
          <circle cx="62" cy="60" r="55" fill="white" />
          <circle cx="98" cy="60" r="55" fill="var(--ui-accent)" />
          <path d="M80 8 A55 55 0 0 0 80 112 A55 55 0 0 0 80 8" fill="#242832"/>
        </>}
        {index === 1 && <text x="3" y="97" fill="var(--ui-primary)" fontSize="104" fontWeight="bold">Aa</text>}
        {index === 2 && Array.from({ length: 12 }, (_, i) => <rect key={i}
          x={6 + i % 4 * 38} y={6 + Math.floor(i / 4) * 38} width="32" height="32" rx="5"
          fill={i % 3 ? "white" : "var(--ui-primary)"} />)}
      </svg>
    </div>,
  }));
  return <div className="ui-kit" style={{ display: "grid", gap: 12, width: 620, maxWidth: "100%" }}>
    <ChoiceButtons label="播放方式" variant="segmented" value={mode} onChange={setMode}
      options={[{ value: "hover", label: "悬停" }, { value: "click", label: "点击" }, { value: "auto", label: "自动播放" }]} />
    <Carousel key={mode} label="样式基础" items={items} indicatorTrigger={mode === "hover" ? "hover" : "click"}
      autoPlay={mode === "auto"} interval={3000} />
  </div>;
}
`,f=`import { useState } from "react";
import { Cascader, type CascaderOption } from "@project-ui/react";
import "@project-ui/react/styles.css";

const options: CascaderOption[] = [
  { value: "design", label: "设计", children: [
    { value: "styles", label: "基础样式", children: [
      { value: "color", label: "色彩" },
      { value: "type", label: "字体" },
      { value: "motion", label: "动效", disabled: true },
    ] },
    { value: "components", label: "组件规范", children: [
      { value: "button", label: "按钮" },
      { value: "input", label: "输入框" },
    ] },
  ] },
  { value: "dev", label: "研发", children: [
    { value: "react", label: "React", children: [
      { value: "button", label: "按钮" },
      { value: "table", label: "表格" },
    ] },
    { value: "tools", label: "开发工具", children: [
      { value: "tokens", label: "变量生成器" },
      { value: "icons", label: "图标库" },
    ] },
  ] },
  { value: "archive", label: "归档", disabled: true, children: [
    { value: "legacy", label: "旧版资源" },
  ] },
];

export default function Example() {
  const [clicked, setClicked] = useState(["design", "styles", "color"]);
  const [hovered, setHovered] = useState<string[]>([]);
  return <div className="ui-kit" style={{ display: "grid", width: 580, maxWidth: "100%", gap: 20,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>点击触发</strong>
      <Cascader label="点击触发" options={options} value={clicked} onChange={setClicked}
        placeholder="请选择资源" clearable searchable />
    </div>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>悬停触发</strong>
      <Cascader label="悬停触发" options={options} value={hovered} onChange={setHovered}
        placeholder="请选择资源" expandTrigger="hover" clearable searchable />
    </div>
  </div>;
}
`,p=`import { useState } from "react";
import { ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const periods = [
  { value: "day", label: "今日" },
  { value: "week", label: "本周" },
  { value: "month", label: "本月" },
];
const groups = [
  { value: "all", label: "全部" },
  { value: "design", label: "设计" },
  { value: "dev", label: "研发" },
];

export default function Example() {
  const [period, setPeriod] = useState("week");
  const [group, setGroup] = useState("all");
  return <div className="ui-kit" style={{ display: "grid", gap: 20, maxWidth: "100%" }}>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>时间范围</strong>
      <ChoiceButtons variant="segmented" label="时间范围" options={periods} value={period} onChange={setPeriod} />
    </div>
    <div style={{ display: "grid", gap: 8 }}>
      <strong>所属团队</strong>
      <ChoiceButtons variant="pills" label="所属团队" options={groups} value={group} onChange={setGroup} />
    </div>
  </div>;
}
`,m=`import { useState } from "react";
import { ChoiceButtons, Collapse } from "@project-ui/react";
import "@project-ui/react/styles.css";

const items = [
  { id: "access", title: "如何设置成员权限？", content: "在成员列表中选择角色，可分别授予查看、评论或编辑权限。" },
  { id: "link", title: "共享链接可以设置有效期吗？", content: "可以。创建链接时选择截止日期，过期后访问者需要重新申请。" },
  { id: "history", title: "在哪里查看修改记录？", content: "打开文件的版本记录，选择两个时间点即可对比修改内容。" },
];

export default function Example() {
  const [mode, setMode] = useState("single");
  const [open, setOpen] = useState(["access"]);
  return <div className="ui-kit" style={{ display: "grid", width: 560, maxWidth: "100%", gap: 14 }}>
    <ChoiceButtons label="展开方式" variant="segmented" value={mode}
      options={[{ value: "single", label: "手风琴" }, { value: "many", label: "同时展开" }]}
      onChange={next => {
        setMode(next);
        if (next === "single") setOpen(open.slice(0, 1));
      }} />
    <Collapse label="常见问题" items={items} accordion={mode === "single"} value={open} onChange={setOpen} />
  </div>;
}
`,h=`import { useId, useState } from "react";
import { DateTimePicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const startId = useId();
  const endId = useId();
  const [start, setStart] = useState("2026-12-16T09:30");
  const [end, setEnd] = useState("2026-12-16T11:00");
  const field = { display: "grid", gap: 8, minWidth: 0, fontWeight: 600 };

  return <div className="ui-kit" style={{
    display: "grid", width: 480, maxWidth: "100%", gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 215px), 1fr))",
  }}>
    <div style={field}>
      <label htmlFor={startId}>开始时间</label>
      <DateTimePicker id={startId} label="开始时间" value={start} onChange={setStart} max={end} />
    </div>
    <div style={field}>
      <label htmlFor={endId}>结束时间</label>
      <DateTimePicker id={endId} label="结束时间" value={end} onChange={setEnd} min={start} />
    </div>
  </div>;
}
`,g=`import { useState } from "react";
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
`,_=`import { useId, useState } from "react";
import { Input } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const hint = useId();
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);
  const field = { display: "grid", gap: 8, minWidth: 0 };
  return <div className="ui-kit" style={{ display: "grid", width: 540, maxWidth: "100%", gap: 18,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))" }}>
    <div style={field}>
      <label htmlFor={hint + "-email"}><b>联系邮箱</b></label>
      <Input type="email" id={hint + "-email"} placeholder="name@example.com" value={email}
        aria-invalid={invalid} aria-describedby={hint}
        onChange={event => {
          setEmail(event.target.value);
          setInvalid(!event.target.validity.valid);
        }} />
      <span id={hint} role="status" style={{ color: invalid ? "var(--ui-red)" : "var(--ui-muted)" }}>
        {invalid ? "请输入有效的邮箱地址" : email ? "邮箱格式正确" : "用于接收更新通知"}
      </span>
    </div>
    <label style={field}>
      <b>账号编号</b>
      <Input disabled value="ID-8206" />
      <span style={{ color: "var(--ui-muted)" }}>由系统生成</span>
    </label>
  </div>;
}
`,v=`import { useId, useState } from "react";
import { MetricCards, StatusTag, type Metric } from "@project-ui/react";
import "@project-ui/react/styles.css";

const tasks = [
  { name: "完善设计规范", done: true }, { name: "更新示例代码", done: false },
  { name: "整理图标资源", done: true }, { name: "复核发布清单", done: false },
];
const completed = tasks.filter(task => task.done).length;
const cards: Metric[] = [
  { id: "all", label: "全部任务", count: tasks.length, icon: "Σ" },
  { id: "done", label: "已完成", count: completed, tone: "positive", icon: "✓" },
  { id: "todo", label: "待处理", count: tasks.length - completed, tone: "attention", icon: "…" },
];

export default function Example() {
  const list = useId();
  const [active, setActive] = useState("all");
  const visible = tasks.filter(task => active === "all" || task.done === (active === "done"));
  return <div className="ui-kit" style={{ width: 680, maxWidth: "100%" }}>
    <MetricCards label="任务统计" cards={cards.map(card => ({
      ...card, selected: active === card.id, controls: list, onClick: () => setActive(card.id),
    }))} />
    <div id={list} aria-live="polite" style={{ display: "grid", gap: 12, padding: 16, marginTop: 12,
      background: "var(--ui-surface)", border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius)" }}>
      {visible.map(task => <div key={task.name} style={{ display: "flex", justifyContent: "space-between" }}>
        {task.name}
        <StatusTag label={task.done ? "已完成" : "待处理"}
          color={task.done ? "var(--ui-light-green)" : "var(--ui-light-yellow)"} />
      </div>)}
    </div>
  </div>;
}
`,y=`import { useState } from "react";
import { PersonPicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

const people = [
  { id: "u01", label: "周宁", email: "ning@example.test" },
  { id: "u02", label: "林夏", email: "xia@example.test" },
  { id: "u03", label: "沈舟", email: "zhou@example.test" },
];

export default function Example() {
  const [members, setMembers] = useState(["u01", "u02"]);
  return <div className="ui-kit" style={{ display: "grid", gap: 12, width: 320, maxWidth: "100%" }}>
    <strong>评审成员</strong>
    <PersonPicker multiple people={people} label="评审成员" placeholder="搜索姓名或邮箱"
      value={members} onChange={setMembers} clearLabel="清空成员" />
    <div aria-live="polite" style={{ display: "grid", gap: 10 }}>
      {people.filter(person => members.includes(person.id)).map(person =>
        <div key={person.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <b aria-hidden style={{ display: "grid", placeItems: "center", borderRadius: "50%",
            width: 32, height: 32, background: "var(--ui-primary-soft)", color: "var(--ui-primary-ink)" }}>
            {person.label[0]}
          </b>
          <strong>{person.label}</strong>
          <span style={{ color: "var(--ui-muted)" }}>{person.email}</span>
        </div>)}
      {!members.length && <span style={{ color: "var(--ui-muted)" }}>暂未选择成员</span>}
    </div>
  </div>;
}
`,b=`import { useState } from "react";
import { Button, Progress } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [count, setCount] = useState(6);
  const [unknown, setUnknown] = useState(false);
  const props = { value: unknown ? null : count, max: 10, tone: count === 10 && !unknown ? "success" : "normal" } as const;
  return <div className="ui-kit" style={{ width: "min(530px, 100%)", padding: 20,
    background: "var(--ui-surface)", borderRadius: "var(--ui-radius)", border: "1px solid var(--ui-border)" }}>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center", justifyContent: "center" }}>
      <div style={{ flex: "1 1 240px", display: "grid", gap: 16 }}>
        <Progress label="整理素材" tone="success" value={100} />
        <Progress label="生成预览" {...props} />
        <Progress label="同步失败" tone="error" value={35} />
      </div>
      <Progress label="预览进度" {...props} variant="circle" />
    </div>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 22 }}>
      <Button type="button" variant="outline" disabled={unknown || !count} onClick={() => setCount(count - 1)}>−10%</Button>
      <Button type="button" disabled={unknown || count === 10} onClick={() => setCount(count + 1)}>+10%</Button>
      <Button type="button" variant="outline" aria-pressed={unknown} onClick={() => setUnknown(!unknown)}>不定进度</Button>
    </div>
  </div>;
}
`,x=`import { useState } from "react";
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
`,S=`import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardAction, ReviewGallery, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const titles = ["完善目录", "检查插图", "更新封面", "校对文案", "收集意见", "合并改动", "发布手册"];
const rows: ReviewItem[] = titles.map((title, index) => ({
  id: String(index), title, kind: "Action", project: "产品手册", gate: "发布",
  owner: index % 2 ? "林夏" : "周宁", status: "In Progress", viewed: index < 2, date: "2026-12-18",
}));

export default function Example() {
  const [items, setItems] = useState(rows);
  const unread = items.filter(item => !item.viewed).length;
  return <div className="ui-kit" style={{ width: 360, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>发布任务</CardTitle>
        <CardDescription aria-live="polite">共 {items.length} 条 · {unread} 条未读</CardDescription>
        <CardAction>
          <ReviewGallery title="发布任务" items={items} today="2026-12-16"
            onOpenItem={item => setItems(current => current.map(row =>
              row.id === item.id ? { ...row, viewed: true } : row))} />
        </CardAction>
      </CardHeader>
    </Card>
  </div>;
}
`,C=`import { useState } from "react";
import { Button, ReviewItemCard, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const initial: ReviewItem[] = [
  { id: "draft", kind: "Action", title: "整理评审意见", owner: "林夏",
    project: "产品手册", gate: "初稿", status: "In Progress", viewed: false,
    date: "2026-12-16", note: "汇总设计与研发反馈。" },
  { id: "cover", kind: "Support", title: "补充封面素材", owner: "周宁",
    project: "产品手册", gate: "排版", status: "Finished", viewed: true,
    date: "2026-12-15", note: "已交付横版和竖版封面。" },
];

export default function Example() {
  const [items, setItems] = useState(initial);
  const unread = items.filter(item => !item.viewed).length;
  return <div className="ui-kit" style={{ width: 620, maxWidth: "100%" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
      <strong aria-live="polite">我的事项 · {unread} 条未读</strong>
      <Button type="button" size="sm" variant="outline" disabled={unread === items.length}
        onClick={() => setItems(items.map(item => ({ ...item, viewed: false })))}>全部标为未读</Button>
    </div>
    <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
      {items.map(item => <ReviewItemCard key={item.id} item={item} today="2026-12-16"
        onOpen={row => setItems(items.map(entry => entry.id === row.id ? { ...entry, viewed: true } : entry))} />)}
    </div>
  </div>;
}
`,w=`import { useState } from "react";
import { SearchablePick } from "@project-ui/react";
import "@project-ui/react/styles.css";

const teams = [
  { id: "design", label: "设计" }, { id: "dev", label: "研发" },
  { id: "ops", label: "运营" }, { id: "qa", label: "测试" },
];

export default function Example() {
  const [lead, setLead] = useState("design");
  const [partners, setPartners] = useState(["dev", "ops"]);
  return <div className="ui-kit" style={{ display: "grid", width: 540, maxWidth: "100%", gap: 18,
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))" }}>
    <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
      <strong>牵头团队 · 单选</strong>
      <SearchablePick label="牵头团队" items={teams} value={lead} placeholder="选择团队" clearLabel="清空"
        onChange={id => {
          setLead(id);
          setPartners(partners.filter(team => team !== id));
        }} />
    </div>
    <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
      <strong>协作团队 · 多选</strong>
      <SearchablePick multiple label="协作团队" items={teams.filter(team => team.id !== lead)}
        value={partners} onChange={setPartners} placeholder="选择协作团队" clearLabel="清空选择" />
    </div>
  </div>;
}
`,T=`import { useState } from "react";
import { Skeleton } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [loading, setLoading] = useState(true);
  const [animated, setAnimated] = useState(true);
  return <div className="ui-kit" style={{ width: "min(420px, 100%)", display: "grid", gap: 14 }}>
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <label><input type="checkbox" checked={loading} onChange={e => setLoading(e.target.checked)} /> 加载中</label>
      <label><input type="checkbox" checked={animated} disabled={!loading}
        onChange={e => setAnimated(e.target.checked)} /> 闪光效果</label>
    </div>
    <div style={{ padding: 20, background: "var(--ui-surface)", border: "1px solid var(--ui-border)",
      borderRadius: "var(--ui-radius)", minHeight: 136 }}>
      <Skeleton loading={loading} avatar rows={3} animated={animated} label="正在加载评审意见">
        <div style={{ display: "flex", gap: 14 }}>
          <strong style={{ display: "grid", placeItems: "center", borderRadius: "50%", flex: "none",
            width: 42, height: 42, background: "var(--ui-primary)", color: "var(--ui-on-primary)" }}>周</strong>
          <div>
            <strong>周宁 · 评审意见</strong>
            <p style={{ marginTop: 10, lineHeight: "24px" }}>分组后的文档目录更清晰了。建议在每个分组旁显示数量，方便大家快速了解资料的更新情况。</p>
          </div>
        </div>
      </Skeleton>
    </div>
  </div>;
}
`,E=`import { useState } from "react";
import { ChoiceButtons, StatusRing } from "@project-ui/react";
import "@project-ui/react/styles.css";

const parts = [
  { id: "docs", label: "文档", count: 24, color: "var(--ui-primary)" },
  { id: "images", label: "图片", count: 16, color: "var(--ui-ink)" },
  { id: "others", label: "其他", count: 8, color: "var(--ui-accent)" },
];

export default function Example() {
  const [mode, setMode] = useState("legend");
  return <div className="ui-kit" style={{ display: "grid", gap: 14, width: 420, maxWidth: "100%" }}>
    <div style={{ justifySelf: "center" }}>
      <ChoiceButtons label="图表展示" variant="segmented" value={mode} onChange={setMode}
        options={[{ value: "legend", label: "图例" }, { value: "segments", label: "引导线" },
          { value: "empty", label: "无数据" }]} />
    </div>
    <StatusRing label="文件分布" unit="个文件" parts={mode === "empty" ? [] : parts}
      layout={mode === "segments" ? "segments" : "legend"} />
  </div>;
}
`,D=`import { StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

const statuses = [
  ["未开始", "gray"], ["进行中", "green"], ["待确认", "yellow"], ["已逾期", "red"], ["已完成", "blue"],
];

export default function Example() {
  return <div className="ui-kit" style={{ display: "grid", gap: 20, maxWidth: "100%" }}>
    {(["neutral", "soft"] as const).map(variant =>
      <div key={variant}>
        <strong>{variant === "neutral" ? "中性背景" : "浅色背景"}</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
          {statuses.map(([label, color]) =>
            <StatusTag key={color} variant={variant} label={label} color={"var(--ui-light-" + color + ")"} />)}
        </div>
      </div>)}
  </div>;
}
`,O=`import { useState } from "react";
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
`,k=`import { useState } from "react";
import {
  Button, Input, Table, TableHeader, TableHead, TableBody, TableCell, TableRow, StatusTag,
} from "@project-ui/react";
import "@project-ui/react/styles.css";

const rows = [
  { id: "01", name: "设计规范", owner: "周宁", ready: true, views: 824 },
  { id: "02", name: "产品手册", owner: "林夏", ready: false, views: 26 },
  { id: "03", name: "使用指南", owner: "沈舟", ready: true, views: 368 },
];

export default function Example() {
  const [query, setQuery] = useState("");
  const [descending, setDescending] = useState(true);
  const visible = rows.filter(row => (row.name + row.owner).includes(query.trim()))
    .sort((a, b) => descending ? b.views - a.views : a.views - b.views);
  return <div className="ui-kit" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)",
    width: 560, maxWidth: "100%", gap: 12 }}>
    <Input type="search" aria-label="搜索资料" placeholder="搜索名称或作者" value={query}
      style={{ maxWidth: 260 }} onChange={event => setQuery(event.target.value)} />
    <div style={{ background: "var(--ui-surface)", border: "1px solid var(--ui-border)",
      borderRadius: "var(--ui-radius)", overflow: "hidden" }}>
      <Table aria-label="资料列表" style={{ minWidth: 345 }}>
        <TableHeader><TableRow>
          <TableHead scope="col">名称</TableHead><TableHead scope="col">作者</TableHead>
          <TableHead scope="col" aria-sort={descending ? "descending" : "ascending"}>
            <Button type="button" variant="ghost" size="xs" onClick={() => setDescending(!descending)}>
              浏览量 {descending ? "↓" : "↑"}
            </Button>
          </TableHead>
          <TableHead scope="col">状态</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {visible.map(row => <TableRow key={row.id}>
            <TableCell>{row.name}</TableCell><TableCell>{row.owner}</TableCell>
            <TableCell>{row.views}</TableCell>
            <TableCell><StatusTag label={row.ready ? "已发布" : "草稿"}
              color={row.ready ? "var(--ui-light-green)" : "var(--ui-light-gray)"} /></TableCell>
          </TableRow>)}
          {!visible.length && <TableRow><TableCell colSpan={4}>未找到相关资料</TableCell></TableRow>}
        </TableBody>
      </Table>
    </div>
  </div>;
}
`,A=`import { Tabs, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  return <div className="ui-kit" style={{ width: 440, maxWidth: "100%" }}>
    <Tabs label="文件信息" items={[
      { id: "detail", label: "概览", content: <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <b>组件使用手册</b><StatusTag variant="soft" label="已发布" color="var(--ui-light-green)" />
      </div> },
      { id: "members", label: "成员", content: "周宁（所有者）、沈舟（编辑）" },
      { id: "records", label: "历史", content: "本周更新了 3 次，最近一次修改了表单示例。" },
      { id: "access", label: "权限", disabled: true, content: null },
    ]} />
  </div>;
}
`,j=`import { useId, useState } from "react";
import { Button, Textarea } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const counter = useId();
  const [note, setNote] = useState("建议在目录中增加按名称搜索。");
  const [saved, setSaved] = useState("");
  const limit = 120;
  return <div className="ui-kit" style={{ display: "grid", width: 420, maxWidth: "100%", gap: 10 }}>
    <label htmlFor={counter + "-note"}><b>评审意见</b></label>
    <Textarea id={counter + "-note"} rows={3} value={note} maxLength={limit} placeholder="填写修改建议"
      aria-describedby={counter} onChange={event => setNote(event.target.value)}
      style={{ minHeight: 100, resize: "vertical" }} />
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span id={counter} style={{ marginRight: "auto", color: "var(--ui-muted)" }}>
        {note.length} / {limit}
      </span>
      <Button type="button" variant="ghost" disabled={note === saved} onClick={() => setNote(saved)}>
        {saved ? "还原" : "清空"}
      </Button>
      <Button type="button" disabled={!note.trim() || note === saved} onClick={() => setSaved(note)}>
        {saved && saved === note ? "已保存" : "保存草稿"}
      </Button>
    </div>
  </div>;
}
`,M=`import { useState } from "react";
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
`,N=`import { useState } from "react";
import { WorkspaceHeader } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sections = [
  { id: "recent", label: "最近使用", files: ["产品手册", "会议纪要", "组件清单"] },
  { id: "shared", label: "团队共享", files: ["设计规范", "产品手册"] },
  { id: "pinned", label: "我的收藏", files: ["组件清单"] },
];

export default function Example() {
  const [current, setCurrent] = useState("recent");
  const active = sections.find(section => section.id === current)!;
  return <div className="ui-kit" style={{ width: 840, maxWidth: "100%", overflow: "hidden",
    background: "var(--ui-surface)", border: "1px solid var(--ui-border)", borderRadius: "var(--ui-radius)" }}>
    <WorkspaceHeader title="资料中心" sections={sections} current={current} onNavigate={setCurrent}
      account={{ name: "林夏", email: "xia@example.test", role: "编辑" }} />
    <div aria-live="polite" style={{ padding: 18, display: "flex", flexWrap: "wrap", gap: 10 }}>
      {active.files.map(file =>
        <span key={file} style={{ padding: "8px 12px", background: "var(--ui-field)",
          borderRadius: "var(--ui-control-radius)" }}>{file}</span>)}
    </div>
  </div>;
}
`,P=n(),F=Object.assign({"../examples/DashboardExample.tsx":r,"../examples/IntakeExample.tsx":i,"../examples/LedgerExample.tsx":a,"../examples/ReportExample.tsx":o,"../examples/TaskBoardExample.tsx":s,"../examples/components/Alert.tsx":c,"../examples/components/Button.tsx":l,"../examples/components/Card.tsx":u,"../examples/components/Carousel.tsx":d,"../examples/components/Cascader.tsx":f,"../examples/components/ChoiceButtons.tsx":p,"../examples/components/Collapse.tsx":m,"../examples/components/DateTimePicker.tsx":h,"../examples/components/Empty.tsx":g,"../examples/components/Input.tsx":_,"../examples/components/MetricCards.tsx":v,"../examples/components/PersonPicker.tsx":y,"../examples/components/Progress.tsx":b,"../examples/components/Rate.tsx":x,"../examples/components/ReviewGallery.tsx":S,"../examples/components/ReviewItemCard.tsx":C,"../examples/components/SearchablePick.tsx":w,"../examples/components/Skeleton.tsx":T,"../examples/components/StatusRing.tsx":E,"../examples/components/StatusTag.tsx":D,"../examples/components/Steps.tsx":O,"../examples/components/Table.tsx":k,"../examples/components/Tabs.tsx":A,"../examples/components/Textarea.tsx":j,"../examples/components/Transfer.tsx":M,"../examples/components/WorkspaceHeader.tsx":N});function I({file:n,theme:r}){return(0,P.jsx)(e,{name:n.split(`/`).pop(),code:t(F[`../examples/`+n],r)})}export{I as default};