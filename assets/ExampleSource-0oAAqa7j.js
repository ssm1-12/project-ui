import{i as e,n as t,r as n,t as r}from"./index-wzi9DO9a.js";var i=`import { useState } from "react";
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
`,a=`import { useState } from "react";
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
`,o=`import { useState } from "react";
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
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [pinned, setPinned] = useState(false);
  return <div className="ui-kit" style={{ width: 300, maxWidth: "100%" }}>
    <Card>
      <CardHeader>
        <CardTitle>设计资料</CardTitle>
        <CardDescription>12 个文件 · 今天更新</CardDescription>
      </CardHeader>
      <CardContent>
        <Button type="button" variant="outline" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
          {pinned ? "取消收藏" : "收藏"}
        </Button>
      </CardContent>
    </Card>
  </div>;
}
`,l=`import { useState } from "react";
import { ChoiceButtons } from "@project-ui/react";
import "@project-ui/react/styles.css";

const options = [
  { value: "day", label: "今日" },
  { value: "week", label: "本周" },
  { value: "month", label: "本月" },
];

export default function Example() {
  const [period, setPeriod] = useState("week");
  return <div className="ui-kit">
    <ChoiceButtons variant="segmented" label="时间范围" options={options} value={period} onChange={setPeriod} />
  </div>;
}
`,u=`import { useState } from "react";
import { Input } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [query, setQuery] = useState("");
  return <div className="ui-kit" style={{ width: 300, maxWidth: "100%" }}>
    <Input type="search" aria-label="搜索" placeholder="输入关键词搜索"
      value={query} onChange={event => setQuery(event.target.value)} />
  </div>;
}
`,d=`import { useState } from "react";
import { MetricCards, type Metric } from "@project-ui/react";
import "@project-ui/react/styles.css";

const cards: Metric[] = [
  { id: "all", label: "全部任务", count: 48, icon: "Σ" },
  { id: "done", label: "已完成", count: 32, tone: "positive", icon: "✓" },
  { id: "todo", label: "待处理", count: 16, tone: "attention", icon: "…" },
];

export default function Example() {
  const [active, setActive] = useState("all");
  return <div className="ui-kit" style={{ width: 700, maxWidth: "100%" }}>
    <MetricCards label="任务统计" cards={cards.map(card => ({
      ...card, selected: active === card.id, onClick: () => setActive(card.id),
    }))} />
  </div>;
}
`,f=`import { useState } from "react";
import { PersonPicker } from "@project-ui/react";
import "@project-ui/react/styles.css";

const people = [
  { id: "u01", label: "周宁", email: "ning@example.test" },
  { id: "u02", label: "林夏", email: "xia@example.test" },
  { id: "u03", label: "沈舟", email: "zhou@example.test" },
];

export default function Example() {
  const [person, setPerson] = useState("");
  return <div className="ui-kit" style={{ width: 280, maxWidth: "100%" }}>
    <PersonPicker people={people} label="成员" placeholder="选择成员"
      value={person} onChange={setPerson} clearLabel="清空" />
  </div>;
}
`,p=`import { useState } from "react";
import { ReviewGallery, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const titles = ["完善目录", "检查插图", "更新封面", "校对文案", "收集意见", "合并改动", "发布手册"];
const rows: ReviewItem[] = titles.map((title, index) => ({
  id: String(index), title, kind: "Action", project: "产品手册", gate: "发布",
  owner: "周宁", status: "In Progress", viewed: false,
}));

export default function Example() {
  const [items, setItems] = useState(rows);
  return <div className="ui-kit">
    <ReviewGallery title="发布任务" items={items}
      onOpenItem={item => setItems(current => current.map(row =>
        row.id === item.id ? { ...row, viewed: true } : row))} />
  </div>;
}
`,m=`import { useState } from "react";
import { ReviewItemCard, type ReviewItem } from "@project-ui/react";
import "@project-ui/react/styles.css";

const initial: ReviewItem = {
  id: "draft", kind: "Action", title: "整理评审意见", owner: "林夏",
  project: "产品手册", gate: "初稿", status: "In Progress", viewed: false,
  date: "2026-12-18", note: "汇总设计与研发反馈。",
};

export default function Example() {
  const [item, setItem] = useState(initial);
  return <div className="ui-kit" style={{ width: 340, maxWidth: "100%" }}>
    <ReviewItemCard item={item} today="2026-12-16"
      onOpen={row => setItem({ ...row, viewed: true })} />
  </div>;
}
`,h=`import { useState } from "react";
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
`,g=`import { StatusRing } from "@project-ui/react";
import "@project-ui/react/styles.css";

const parts = [
  { id: "docs", label: "文档", count: 24, color: "var(--ui-primary)" },
  { id: "images", label: "图片", count: 16, color: "#353d54" },
  { id: "others", label: "其他", count: 8, color: "#87c9b2" },
];

export default function Example() {
  return <div className="ui-kit" style={{ width: 400, maxWidth: "100%" }}>
    <StatusRing label="文件分布" unit="个文件" parts={parts} />
  </div>;
}
`,_=`import { StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  return <div className="ui-kit" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
    <StatusTag variant="soft" label="进行中" color="var(--ui-light-green)" />
    <StatusTag variant="soft" label="待确认" color="var(--ui-light-yellow)" />
    <StatusTag variant="soft" label="已完成" color="var(--ui-light-blue)" />
  </div>;
}
`,v=`import { Table, TableHeader, TableHead, TableBody, TableCell, TableRow, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

const rows = [
  { id: "01", name: "设计规范", owner: "周宁", ready: true },
  { id: "02", name: "产品手册", owner: "林夏", ready: false },
  { id: "03", name: "使用指南", owner: "沈舟", ready: true },
];

export default function Example() {
  return <div className="ui-kit" style={{ width: 500, maxWidth: "100%" }}>
    <Table aria-label="资料列表">
      <TableHeader><TableRow>
        <TableHead>名称</TableHead><TableHead>作者</TableHead><TableHead>状态</TableHead>
      </TableRow></TableHeader>
      <TableBody>{rows.map(row => <TableRow key={row.id}>
        <TableCell>{row.name}</TableCell><TableCell>{row.owner}</TableCell>
        <TableCell><StatusTag label={row.ready ? "已发布" : "草稿"}
          color={row.ready ? "var(--ui-light-green)" : "var(--ui-light-gray)"} /></TableCell>
      </TableRow>)}</TableBody>
    </Table>
  </div>;
}
`,y=`import { useState } from "react";
import { Textarea } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Example() {
  const [note, setNote] = useState("");
  return <div className="ui-kit" style={{ width: 360, maxWidth: "100%" }}>
    <Textarea aria-label="备注" rows={3} value={note} maxLength={120}
      placeholder="填写备注" onChange={event => setNote(event.target.value)} />
    <div style={{ marginTop: 6, textAlign: "right" }}>{note.length} / 120</div>
  </div>;
}
`,b=`import { useState } from "react";
import { WorkspaceHeader } from "@project-ui/react";
import "@project-ui/react/styles.css";

const sections = [
  { id: "recent", label: "最近使用" },
  { id: "shared", label: "团队共享" },
  { id: "pinned", label: "我的收藏" },
];

export default function Example() {
  const [current, setCurrent] = useState("recent");
  return <div className="ui-kit" style={{ width: "100%" }}>
    <WorkspaceHeader title="资料中心" sections={sections} current={current}
      onNavigate={setCurrent} account={{ name: "林夏", email: "xia@example.test" }} />
  </div>;
}
`,x=e(),S=Object.assign({"../examples/DashboardExample.tsx":i,"../examples/IntakeExample.tsx":a,"../examples/LedgerExample.tsx":o,"../examples/TaskBoardExample.tsx":s,"../examples/components/Button.tsx":n,"../examples/components/Card.tsx":c,"../examples/components/ChoiceButtons.tsx":l,"../examples/components/Input.tsx":u,"../examples/components/MetricCards.tsx":d,"../examples/components/PersonPicker.tsx":f,"../examples/components/ReviewGallery.tsx":p,"../examples/components/ReviewItemCard.tsx":m,"../examples/components/SearchablePick.tsx":h,"../examples/components/StatusRing.tsx":g,"../examples/components/StatusTag.tsx":_,"../examples/components/Table.tsx":v,"../examples/components/Textarea.tsx":y,"../examples/components/WorkspaceHeader.tsx":b});function C({file:e,theme:n}){return(0,x.jsx)(t,{name:e.split(`/`).pop(),code:r(S[`../examples/`+e],n)})}export{C as default};