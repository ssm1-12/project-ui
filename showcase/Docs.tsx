import { version } from "../package.json";
import { useState } from "react";
import { Activity, ArrowRight, Check, Clock3, Folders, Layers3, Plus } from "lucide-react";
import {
  Button, ChoiceButtons, GateStatus, Input, ItemStatus, MetricCards, ReviewItemCard,
  StatusRing, Textarea, WorkspaceHeader, gateCodes, itemCodes, PersonPicker,
} from "../src";
import tokenSource from "../src/styles/tokens.css?raw";
import example from "../examples/DashboardExample.tsx?raw";
import { CodeBlock } from "./dialogs";
import { campaigns, reviewItems, today } from "./samples";

function DocTitle({ en, title, children }: { en: string; title: string; children: string }) {
  return <div className="lab-page-heading"><p className="lab-eyebrow">{en}</p><h1>{title}</h1><p>{children}</p></div>;
}

const palette = [
  ["品牌黄", "yellow", "导航与主要选择"], ["品牌黑", "brand-ink", "主操作与品牌文字"], ["新增红", "red", "新增与破坏性操作"],
  ["链接蓝", "link", "可打开的记录"], ["画布灰", "canvas", "工作区背景"], ["浅黄", "cream", "台账表头与强调面"],
];
const tokenValues = new Map(Array.from(tokenSource.matchAll(/--fusion-([\w-]+):\s*([^;]+);/g), (match) => [match[1], match[2]]));

export function Foundations() {
  return <>
    <DocTitle en="Foundations" title="设计基础">从 V4 工作区提取的颜色、状态、字体和尺寸，可在组件容器内覆盖。</DocTitle>
    <section className="lab-doc-section"><h2>品牌与界面色</h2><div className="lab-swatches fusion-ui">{palette.map(([label, key, note]) =>
      <div className="lab-swatch" key={key}><div className="lab-swatch-color" style={{ backgroundColor: "var(--fusion-" + key + ")" }} />
        <div><b>{label}</b><code>{tokenValues.get(key)?.toUpperCase()}</code><p>{note}</p><code>--fusion-{key}</code></div></div>,
    )}</div></section>
    <section className="lab-doc-section"><h2>业务状态</h2><div className="lab-doc-panel fusion-ui">
      <h3>项目与 Gate</h3><p>传入生效状态。战役模板可以配置常规状态的灯色，Delayed 固定使用红灯。</p>
      <div className="lab-flex">{gateCodes.map((code) => <GateStatus key={code} status={{ code }} />)}</div>
      <h3>周会事项</h3><p>Action 和 Support 共用执行状态，Risk 使用独立的风险状态。</p>
      <div className="lab-flex">{[...itemCodes.Action, ...itemCodes.Risk].map((code) => <ItemStatus key={code} code={code} />)}</div>
    </div></section>
    <section className="lab-doc-section"><h2>字号与形状</h2><div className="lab-contract"><dl>
      <dt>工作区正文</dt><dd>13 px / 1.5，Segoe UI、Microsoft YaHei 与系统无衬线字体。</dd>
      <dt>辅助信息</dt><dd>12 px 用于说明、图例与状态。指标数字使用等宽数字。</dd>
      <dt>圆角</dt><dd>控件 {tokenValues.get("control-radius")}，面板 {tokenValues.get("radius")}，状态胶囊 {tokenValues.get("pill-radius")}。</dd>
      <dt>键盘焦点</dt><dd>使用 2 px 蓝色轮廓。状态灯同时显示文字。</dd>
    </dl></div></section>
  </>;
}

export function Components() {
  const [choice, setChoice] = useState("all");
  const [action, setAction] = useState("");
  const [section, setSection] = useState("board");
  const [read, setRead] = useState(false);
  const [owner, setOwner] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const people = campaigns.flatMap(campaign => campaign.owners);
  return <>
    <DocTitle en="Components" title="组件展台">单独试用项目里的基础控件、组合组件和业务卡片。</DocTitle>
    <div className="fusion-ui lab-component-stack">
      <section className="lab-doc-panel"><h2>操作与输入</h2><div className="lab-flex">
        <Button onClick={() => setAction("已选择保存")}>保存</Button><Button variant="workspace-primary" onClick={() => setAction("已选择确认")}>确认</Button>
        <Button variant="red" onClick={() => setAction("已选择新增")}><Plus size={14} />新增</Button><Button variant="outline" onClick={() => setAction("已选择取消")}>取消</Button>
        <Button disabled>禁用</Button><span className="lab-feedback" role="status">{action}</span>
      </div><div className="lab-example-fields"><label>名称<Input placeholder="填写名称" /></label><label>说明<Textarea placeholder="补充说明" rows={1} /></label></div></section>
      <section className="lab-doc-panel"><h2>人员选择</h2>
        <div className="lab-example-fields">
          <div><label htmlFor="example-owner">Sub-project Owner</label>
            <PersonPicker id="example-owner" label="Sub-project Owner" people={people} value={owner} onChange={setOwner} clearLabel="清空" /></div>
          <div><label htmlFor="example-owners">Gate Owner</label>
            <PersonPicker id="example-owners" multiple label="Gate Owner" people={people} value={selected} onChange={setSelected} clearLabel="不限" placeholder="不限" /></div>
        </div>
      </section>
      <section className="lab-doc-panel"><h2>筛选按钮组</h2><ChoiceButtons label="示例范围" value={choice} onChange={setChoice}
        options={[{ value: "all", label: "全部项目" }, { value: "mine", label: "我的项目" }]} /></section>
      <section className="lab-doc-panel"><h2>指标卡</h2><MetricCards label="指标卡示例" cards={[
        { id: "total", label: "子项目", count: 12, icon: <Folders /> }, { id: "track", tone: "positive", label: "按计划", count: 8, icon: <Activity /> },
        { id: "delay", tone: "overdue", label: "Delayed", count: 2, icon: <Clock3 /> },
      ]} /></section>
      <div className="lab-component-pair"><section className="lab-doc-panel"><h2>状态环图</h2><StatusRing parts={[
        { id: "track", label: "按计划", count: 8, color: "var(--fusion-light-green)" },
        { id: "delay", label: "Delayed", count: 2, color: "var(--fusion-light-red)" },
      ]} /></section><section className="lab-doc-panel"><h2>周会事项卡</h2>
        <ReviewItemCard today={today} item={{ ...reviewItems[0], viewed: read }} onOpen={() => setRead(true)} />
        {read && <p role="status"><Check size={14} /> 此事项已查看</p>}
      </section></div>
      <section className="lab-doc-panel"><h2>工作区导航</h2><WorkspaceHeader title="Fusion Tracker" mark={<Layers3 />}
        current={section} onNavigate={setSection} sections={[{ id: "board", label: "总体战略进展" }, { id: "ledger", label: "项目列表" }]} />
        <p role="status">当前页面为{section === "board" ? "总体战略进展" : "项目列表"}。</p></section>
    </div>
  </>;
}

export function Guide() {
  return <>
    <DocTitle en="Integration" title="接入指南">适用于 React 19 与 TypeScript 项目。组件与样式可以通过本地 npm 包一起交付。</DocTitle>
    <section className="lab-doc-section"><h2>打包与安装</h2><p>在模板库根目录生成安装包，然后把压缩包复制到目标项目目录。</p>
      <CodeBlock name="模板库终端" code={"npm ci\nnpm pack"} />
      <CodeBlock name="目标项目终端" code={"npm install ./project-fusion-ui-" + version + ".tgz"} /></section>
    <section className="lab-doc-section"><h2>挂载第一个页面</h2><p>引入预编译样式，在组件外包一层 fusion-ui，即可传入项目数据。</p>
      <CodeBlock name="App.tsx" code={example} /></section>
    <section className="lab-doc-section"><h2>接入业务数据</h2><div className="lab-contract"><dl>
      <dt>范围与身份</dt><dd>由宿主完成登录和授权，只传入当前用户可见的记录及候选人。</dd>
      <dt>状态与灯色</dt><dd>从业务服务读取项目与 Gate 的生效状态，把显示名和配置色一并传给组件。</dd>
      <dt>提交与已读</dt><dd>在 onSubmit 和 onOpenItem 中接入应用服务，再用确认后的结果更新页面。</dd>
      <dt>源码与示例</dt><dd>本地包包含 src 与 examples。每个页面模板的“使用代码”都可以直接复制。</dd>
    </dl></div><a className="lab-text-action" href="#dashboard">打开总体战略进展示例 <ArrowRight size={15}/></a></section>
  </>;
}
