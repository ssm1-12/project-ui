import { useState } from "react";
import { Code2, Monitor, RotateCcw } from "lucide-react";
import dashboardCode from "../examples/DashboardExample.tsx?raw";
import ledgerCode from "../examples/LedgerExample.tsx?raw";
import cadenceCode from "../examples/CadenceExample.tsx?raw";
import intakeCode from "../examples/IntakeExample.tsx?raw";
import { pages, templateInfo, type TemplateId } from "./catalog";
import { CodeBlock } from "./dialogs";
import { Demo } from "./Demos";

const examples = { dashboard: dashboardCode, ledger: ledgerCode, cadence: cadenceCode, intake: intakeCode };

export function TemplatePage({ id }: { id: TemplateId }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [revision, setRevision] = useState(0);
  const info = templateInfo[id];
  return <>
    <div className="lab-page-heading"><p className="lab-eyebrow">{pages[id].en}</p><h1>{pages[id].label}</h1><p>{info.summary}</p></div>
    <section className="lab-preview-panel">
      <div className="lab-preview-bar"><div className="lab-preview-switch" role="group" aria-label="模板示例视图">
        <button aria-pressed={tab === "preview"} onClick={() => setTab("preview")}><Monitor size={15} />交互预览</button>
        <button aria-pressed={tab === "code"} onClick={() => setTab("code")}><Code2 size={15} />使用代码</button>
      </div>{tab === "preview" && <button className="lab-tool" onClick={() => setRevision((n) => n + 1)}><RotateCcw size={14} />重置示例</button>}</div>
      <div hidden={tab !== "preview"}><Demo id={id} key={revision} navigate={(page) => { window.location.hash = page; }} /></div>
      {tab === "code" && <CodeBlock name={info.api + ".tsx"} code={examples[id]} />}
    </section>
    <p className="lab-demo-note">示例使用虚构数据，操作仅在本次预览中生效。</p>
    <section className="lab-contract"><h2>接入约定</h2><dl>
      <dt>公开组件</dt><dd><code>{info.api}</code></dd><dt>输入数据</dt><dd>{info.inputs}</dd>
      <dt>交互回调</dt><dd>{info.event}</dd><dt>提取来源</dt><dd><code>{info.path}</code></dd>
    </dl></section>
  </>;
}
