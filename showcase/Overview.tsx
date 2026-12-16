import { useEffect, useRef, useState, type ComponentType } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Ellipsis, Folder, Plus, Search, TrendingUp } from "lucide-react";
import { version } from "../package.json";
import { Button, StatusTag, Input } from "../src";
import type { Theme } from "./theme";
import { Artwork } from "./Artwork";
import { Reference } from "./Reference";
import { Demo } from "./Demos";
import { Preview, Title } from "./TemplatePage";
import {
  categories, categoryIds, componentIds, components, templateIds, templateInfo,
  type Category, type ComponentId, type TemplateId,
} from "./catalog";

// Both tabs use the same TSX file, so the snippet cannot drift from the demo.
const demos = import.meta.glob<{ default: ComponentType }>("../examples/components/*.tsx", { eager: true });

const featured: ComponentId[] = ["button", "input", "choices", "status", "ring", "people", "table", "metrics"];

function Specimen({ id }: { id: ComponentId }) {
  switch (id) {
    case "button": return <div className="lab-mini-buttons">
      <Button type="button"><Plus size={15} />新增</Button><Button type="button" variant="outline">取消</Button>
      <Button type="button" size="icon" variant="outline" aria-label="更多"><Ellipsis /></Button>
    </div>;
    case "input": return <div className="lab-mini-input">
      <Search size={16} /><Input readOnly placeholder="搜索关键词" aria-label="搜索关键词" />
    </div>;
    case "textarea": return <div className="lab-mini-note">输入备注内容…<small>0 / 120</small></div>;
    case "card": return <div className="lab-mini-box"><Folder size={24} /><span><b>设计资料</b><small>12 个文件</small></span></div>;
    case "choices": return <div className="lab-mini-choices"><span>今日</span><b>本周</b><span>本月</span></div>;
    case "picker": return <div className="lab-mini-picker"><span>设计</span><span>研发</span><ChevronDown size={14} /></div>;
    case "people": return <div className="lab-mini-people"><span>周</span><span>林</span><span>沈</span><b>+3</b></div>;
    case "table": return <div className="lab-mini-table">{[0, 1, 2, 3].map(row =>
      <div key={row}><i /><i /><i /></div>)}</div>;
    case "status": return <div className="lab-mini-tags">
      <StatusTag variant="soft" label="进行中" color="var(--ui-light-green)" />
      <StatusTag variant="soft" label="待确认" color="var(--ui-light-yellow)" />
      <StatusTag variant="soft" label="已完成" color="var(--ui-light-blue)" />
    </div>;
    case "ring": return <div className="lab-mini-ring"><b>48</b></div>;
    case "metrics": return <div className="lab-mini-metrics">
      <div><span>访问量</span><strong>12,480</strong></div>
      <svg viewBox="0 0 82 40" width="82" height="40" fill="none">
        <path d="M1 33 14 20 26 24 40 11 54 18 69 5 81 2V40H1Z" fill="var(--lab-accent)" fillOpacity=".18" />
        <path d="M1 33 14 20 26 24 40 11 54 18 69 5 81 2" stroke="var(--art-edge)" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    </div>;
    case "header": return <div className="lab-mini-header"><i/>首页<b>资料</b>成员<span /></div>;
    case "item": return <div className="lab-mini-box"><Check size={21}/><span><b>整理评审意见</b><small>林夏 · 12 月 18 日</small></span></div>;
    case "gallery": return <div className="lab-mini-box"><TrendingUp size={20} /><b>查看全部</b><ArrowUpRight size={15}/></div>;
  }
}

function ComponentGrid({ ids }: { ids: ComponentId[] }) {
  return <div className="lab-grid">{ids.map(id => {
    const { label, en } = components[id];
    return <article className="lab-tile" key={id}>
      <div className={"lab-specimen ui-kit lab-" + id} aria-hidden="true" inert><Specimen id={id} /></div>
      <div className="lab-tile-label"><h3><a href={"#" + id}>{label}</a></h3><small>{en}</small><ArrowUpRight size={16} aria-hidden /></div>
    </article>;
  })}</div>;
}

function Thumbnail({ id }: { id: TemplateId }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const outer = frame.current;
    if (!outer) return;
    const fit = () => setScale(outer.clientWidth / 1200);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);
  return <div className={"lab-thumbnail thumb-" + id} aria-hidden inert>
    <div className="lab-thumb-window" ref={frame}><div className="lab-thumb-content" style={{ transform: "scale(" + scale + ")" }}>
      <Demo id={id} miniature />
    </div></div>
  </div>;
}

export function Overview() {
  return <>
    <section className="lab-hero">
      <div className="lab-hero-copy">
        <div className="lab-hero-stack"><span />React 19<i />TypeScript</div>
        <h1>UI 组件库<small>v{version}</small></h1>
        <p>从基础控件到完整页面，预览交互并复制示例代码。</p>
        <div className="lab-hero-actions">
          <a className="lab-primary" href="#components">浏览组件<ArrowRight size={16} /></a>
          <a className="lab-secondary" href="#guide">快速接入<ArrowUpRight size={15} /></a>
        </div>
      </div>
      <Artwork />
    </section>
    <section className="lab-section">
      <div className="lab-section-heading"><h2>常用组件</h2>
        <a href="#components">全部 {componentIds.length} 个组件 <ArrowRight size={15} /></a>
      </div>
      <ComponentGrid ids={featured} />
    </section>
    <section className="lab-section">
      <div className="lab-section-heading"><h2>页面示例</h2></div>
      <div className="lab-examples">{templateIds.map(id => {
        const { label, summary, icon: Icon } = templateInfo[id];
        return <article className="lab-tile" key={id}>
          <Thumbnail id={id} />
          <div className="lab-example-body">
            <div className="lab-tile-label"><Icon size={17} /><h3><a href={"#" + id}>{label}</a></h3><ArrowUpRight size={16} /></div>
            <p>{summary}</p>
          </div>
        </article>;
      })}</div>
    </section>
  </>;
}

export function ComponentIndex({ category }: { category?: Category }) {
  return <>
    <Title title={category ? categories[category].label : "全部组件"} />
    <nav className="lab-categories" aria-label="组件分类">
      <a href="#components" aria-current={!category ? "page" : undefined}>全部</a>
      {categoryIds.map(key => <a key={key} href={"#" + key} aria-current={key === category ? "page" : undefined}>{categories[key].label}</a>)}
    </nav>
    {category ? <ComponentGrid ids={componentIds.filter(id => components[id].group === category)} /> :
      categoryIds.map(key => <section className="lab-section" key={key}>
        <div className="lab-section-heading"><h2>{categories[key].label}</h2></div>
        <ComponentGrid ids={componentIds.filter(id => components[id].group === key)} />
      </section>)}
  </>;
}

export function ComponentPage({ id, theme }: { id: ComponentId; theme: Theme }) {
  const { label, en, summary, group } = components[id];
  const file = "components/" + en + ".tsx";
  const Example = demos["../examples/" + file].default;
  return <>
    <Title title={label} english={en} summary={summary} />
    <Preview file={file} theme={theme} compact><Example /></Preview>
    <Reference id={id} />
    <section className="lab-section">
      <div className="lab-section-heading"><h2>{categories[group].label}</h2><a href="#components">全部组件 <ArrowRight size={15} /></a></div>
      <ComponentGrid ids={componentIds.filter(key => key !== id && components[key].group === group)} />
    </section>
  </>;
}
