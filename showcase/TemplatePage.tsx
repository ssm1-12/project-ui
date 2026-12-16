import { lazy, Suspense, useState, type ReactNode } from "react";
import { Code2, Monitor, RotateCcw } from "lucide-react";
import { templateInfo, type TemplateId } from "./catalog";
import type { Theme } from "./theme";
import { Demo } from "./Demos";

const ExampleSource = lazy(() => import("./ExampleSource"));
const examples = {
  dashboard: "DashboardExample.tsx", ledger: "LedgerExample.tsx",
  cadence: "TaskBoardExample.tsx", intake: "IntakeExample.tsx",
};

export function Title({ title, english, summary }: { title: string; english?: string; summary?: string }) {
  return <div className="lab-page-heading">
    <h1>{title}{english && <span>{english}</span>}</h1>
    {summary && <p>{summary}</p>}
  </div>;
}

export function Preview({ children, file, theme, compact }: {
  children: ReactNode; file: string; theme: Theme; compact?: boolean;
}) {
  const [showCode, setShowCode] = useState(false);
  const [revision, setRevision] = useState(0);
  return <section className="lab-preview-panel">
    <div className="lab-preview-bar">
      <div className="lab-preview-switch" role="group" aria-label="示例视图">
        <button aria-pressed={!showCode} onClick={() => setShowCode(false)}><Monitor size={15} />交互预览</button>
        <button aria-pressed={showCode} onClick={() => setShowCode(true)}><Code2 size={16} />使用代码</button>
      </div>
      {!showCode && <button className="lab-tool" onClick={() => setRevision(n => n + 1)}><RotateCcw size={14} />重置示例</button>}
    </div>
    <div hidden={showCode}>
      <div className={compact ? "lab-compact-preview" : "lab-workspace-preview"} key={revision}>{children}</div>
    </div>
    {showCode && <Suspense fallback={null}><ExampleSource file={file} theme={theme} /></Suspense>}
  </section>;
}

export function TemplatePage({ id, theme }: { id: TemplateId; theme: Theme }) {
  const info = templateInfo[id];
  return <>
    <Title title={info.label} summary={info.summary} />
    <Preview file={examples[id]} theme={theme}>
      <Demo id={id} navigate={page => { window.location.hash = page; }} />
    </Preview>
    <section className="lab-contract"><h2>接入说明</h2><dl>
      <dt>组件</dt><dd><code>{info.api}</code></dd>
      <dt>输入数据</dt><dd>{info.inputs}</dd>
      <dt>交互回调</dt><dd>{info.event}</dd>
      <dt>自定义</dt><dd>使用 <code>title</code> 设置标题，用 <code>labels</code> 替换项目、分组、阶段和负责人的名称。</dd>
    </dl></section>
  </>;
}
