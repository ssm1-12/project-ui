import { lazy, Suspense, useState, type ReactNode } from "react";
import { ArrowUpRight, Code2, Maximize, Monitor, PanelTop, RotateCcw, Smartphone, Tablet } from "lucide-react";
import { components, exampleIds, pageParts, pages, templateInfo, type ComponentId, type TemplateId } from "./catalog";
import type { Theme } from "./theme";

const Demo = lazy(() => import("./Demos"));
const ExampleSource = lazy(() => import("./ExampleSource"));
const LiveDemo = lazy(() => import("./LiveDemo"));
const examples = {
  dashboard: "DashboardExample.tsx", ledger: "LedgerExample.tsx",
  cadence: "TaskBoardExample.tsx", intake: "IntakeExample.tsx",
};

export function Title({ title, english, summary }: { title: string; english?: string; summary?: string }) {
  return <div className="lab-page-heading">
    <h1>{english ? <><b lang="en">{english}</b> <span>{title}</span></> : title}</h1>
    {summary && <p>{summary}</p>}
  </div>;
}

const widths = [
  { size: 0, icon: Maximize, name: "自适应" },
  { size: 768, icon: Tablet, name: "平板宽度 768 像素" },
  { size: 375, icon: Smartphone, name: "手机宽度 375 像素" },
];
const pending = <span className="lab-loading" role="status">正在加载示例…</span>;

export function Workspace({ id, miniature }: { id: TemplateId; miniature?: boolean }) {
  return <Suspense fallback={miniature ? null : pending}>
    <Demo id={id} miniature={miniature} navigate={miniature ? undefined : page => { window.location.hash = page; }} />
  </Suspense>;
}

export function Preview({ workspace, file, theme, compact }: {
  workspace?: ReactNode; file: string; theme: Theme; compact?: boolean;
}) {
  const [view, setView] = useState<"workspace" | "live" | "code">(workspace ? "workspace" : "live");
  const [revision, setRevision] = useState(0);
  const [width, setWidth] = useState(0);
  const [opened, setOpened] = useState(!workspace);
  return <section className="lab-preview-panel">
    <div className="lab-preview-bar">
      <div className="lab-preview-switch" role="group" aria-label="示例视图">
        {workspace && <button aria-pressed={view === "workspace"} onClick={() => setView("workspace")}><PanelTop size={15} />完整页面</button>}
        <button aria-pressed={view === "live"} onClick={() => { setOpened(true); setView("live"); }}>
          <Monitor size={15} />{workspace ? "独立示例" : "交互预览"}</button>
        <button aria-pressed={view === "code"} onClick={() => setView("code")}><Code2 size={16} />{workspace ? "示例代码" : "使用代码"}</button>
      </div>
      {view !== "code" && <div className="lab-preview-tools">
        <div role="group" aria-label="预览容器宽度">
          {widths.map(({ size, icon: Icon, name }) => <button key={size} type="button"
            title={name} aria-label={name} aria-pressed={size === width} onClick={() => setWidth(size)}>
            <Icon size={15} />
          </button>)}
        </div>
        <button className="lab-tool" onClick={() => setRevision(n => n + 1)}><RotateCcw size={14} />重置示例</button>
      </div>}
    </div>
    <div className="lab-preview-stage" hidden={view === "code"}>
      <div className="lab-screen" style={{ maxWidth: width || "100%" }} key={revision}>
        {workspace && <div hidden={view !== "workspace"} className="lab-workspace-preview">{workspace}</div>}
        {opened && <div hidden={view !== "live"}>
          <div className={compact ? "lab-compact-preview" : "lab-workspace-preview"}>
            <Suspense fallback={pending}><LiveDemo file={file} /></Suspense>
          </div>
        </div>}
      </div>
    </div>
    {view === "code" && <Suspense fallback={pending}><ExampleSource file={file} theme={theme} /></Suspense>}
  </section>;
}

function Parts({ id }: { id: keyof typeof pageParts }) {
  return <nav className="lab-parts" aria-label="示例所用组件">
    <strong>用到的组件</strong>
    {pageParts[id].map(key => <a key={key} href={"#" + key} title={components[key].en}>
      {components[key].label}<ArrowUpRight size={13} />
    </a>)}
  </nav>;
}

export function UsedIn({ id }: { id: ComponentId }) {
  const links = exampleIds.filter(key => pageParts[key].includes(id));
  if (!links.length) return null;
  return <nav className="lab-parts" aria-label="使用这个组件的页面">
    <strong>在页面中查看</strong>
    {links.map(key => <a key={key} href={"#" + key}>{pages[key].label}<ArrowUpRight size={13} /></a>)}
  </nav>;
}

export function ReportPage({ theme }: { theme: Theme }) {
  return <>
    <Title title={pages.report.label} english={pages.report.en} summary={"summary" in pages.report ? pages.report.summary : undefined} />
    <Preview file="ReportExample.tsx" theme={theme} compact />
    <Parts id="report" />
    <section className="lab-contract"><h2>替换为自己的数据</h2><dl>
      <dt>目录与记录</dt><dd>用 <code>folders</code> 设置两级目录。每行的 <code>folder</code> 保存从根到末级的完整路径，更新时间按本地分钟筛选。</dd>
      <dt>字段</dt><dd>用 <code>columns</code> 定义列名和顺序，锁定的文件名称列始终保留。预览和下载使用相同的行列。</dd>
      <dt>下载</dt><dd>示例直接生成小型 CSV 文件。接入外部数据时，应在导出前校验可访问的字段和内容。</dd>
    </dl></section>
  </>;
}

export function TemplatePage({ id, theme }: { id: TemplateId; theme: Theme }) {
  const info = templateInfo[id];
  return <>
    <Title title={info.label} english={info.en} summary={info.summary} />
    <Preview file={examples[id]} theme={theme}
      workspace={<Workspace id={id} />} />
    <Parts id={id} />
    <section className="lab-contract"><h2>接入说明</h2><dl>
      <dt>组件</dt><dd><code>{info.api}</code></dd>
      <dt>输入数据</dt><dd>{info.inputs}</dd>
      <dt>交互回调</dt><dd>{info.event}</dd>
      <dt>自定义</dt><dd>使用 <code>title</code> 设置标题，用 <code>labels</code> 替换项目、分组、阶段和负责人的名称。</dd>
    </dl></section>
  </>;
}
