import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Ellipsis, Folder, Plus, Search, TrendingUp, X, List, LayoutGrid, FileSpreadsheet } from "lucide-react";
import { version } from "../package.json";
import { Alert, Button, Empty, Progress, Skeleton, StatusTag, Steps, Input } from "../src";
import type { Theme } from "./theme";
import { advancedArt } from "./AdvancedArt";
import { searchPages } from "./search";
import { Artwork, SkillArtwork } from "./Artwork";
import { skillIds } from "./skillCatalog";
import { themes } from "./theme";
import { Reference } from "./Reference";
import { Preview, Title, UsedIn, Workspace } from "./TemplatePage";
import {
  categories, categoryIds, componentIds, components, templateIds, templateInfo, exampleIds, prototypeIds, prototypes, isPrototype, type PrototypeId,
  type Category, type ComponentId, type TemplateId,
} from "./catalog";

const featured: ComponentId[] = ["cascader", "datetime", "carousel", "metrics", "progress", "steps"];

function Specimen({ id }: { id: ComponentId }) {
  if (Object.hasOwn(advancedArt, id)) return advancedArt[id as keyof typeof advancedArt];
  switch (id) {
    case "alert": return <div className="lab-mini-state"><Alert title="更改已保存" tone="success" /></div>;
    case "empty": return <div className="lab-mini-empty"><Empty title="暂无文件" /></div>;
    case "progress": return <div className="lab-mini-progress">
      <Progress label="文件上传" value={72} variant="circle" />
      <div><Progress label="已处理" value={100} tone="success" /><Progress label="传输中" value={72} /></div>
    </div>;
    case "skeleton": return <div className="lab-mini-state"><Skeleton animated={false} rows={2} avatar /></div>;
    case "steps": return <div className="lab-mini-steps"><Steps label="设置" value="configure" items={[
      { id: "upload", title: "上传" }, { id: "configure", title: "配置" }, { id: "check", title: "核对" },
    ]} /></div>;
    case "tabs": return <div className="lab-mini-tabs"><b>概览</b><span>成员</span><span>历史</span><i /><i /></div>;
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
    case "item": return <div className="lab-mini-box"><Check size={21}/><span><b>整理评审意见</b><small>林夏 · 12月18日</small></span></div>;
    case "gallery": return <div className="lab-mini-box"><TrendingUp size={20} /><b>查看全部</b><ArrowUpRight size={15}/></div>;
  }
}

function ComponentGrid({ ids, list = false, large = false }: { ids: ComponentId[]; list?: boolean; large?: boolean }) {
  return <div className={"lab-grid" + (list ? " lab-list" : "")} data-large={large}>{ids.map(id => {
    const { label, en, summary, icon: Icon } = components[id];
    return <article className="lab-tile" key={id}>
      {!list && <div className={"lab-specimen ui-kit lab-" + id} data-illustrated={Object.hasOwn(advancedArt, id)} aria-hidden inert><Specimen id={id} /></div>}
      <div className="lab-tile-label">{list && <Icon size={18} />}<h3><a href={"#" + id}><span lang="en">{en}</span> <span>{label}</span></a></h3>{list && <p>{summary}</p>}<ArrowUpRight size={16} aria-hidden /></div>
    </article>;
  })}</div>;
}

const studios = {
  portfolio: lazy(() => import("./prototypes/PortfolioStudio").then(module => ({ default: module.PortfolioStudio }))),
  studio: lazy(() => import("./prototypes/BrandStudio").then(module => ({ default: module.BrandStudio }))),
};

function Prototype({ id }: { id: PrototypeId }) {
  const Studio = studios[id];
  return <Suspense fallback={<span className="lab-loading" role="status">正在加载原型…</span>}><Studio /></Suspense>;
}

export function PrototypePage({ id }: { id: PrototypeId }) {
  const { label, summary } = prototypes[id];
  return <>
    <header className="lab-prototype-heading">
      <h1>{label}</h1><p>{summary}</p>
    </header>
    <div className="lab-prototype-canvas"><Prototype id={id} /></div>
  </>;
}

function Thumbnail({ id }: { id: TemplateId | PrototypeId }) {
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
      {isPrototype(id) ? <Prototype id={id} /> : <Workspace id={id} miniature />}
    </div></div>
  </div>;
}

export function Overview() {
  const [category, setCategory] = useState<Category | "featured">("featured");
  const selection = category === "featured" ? featured : componentIds.filter(key => components[key].group === category);
  return <>
    <h1 className="lab-sr">团队资源库</h1>
    <div className="lab-resources">
      <section className="lab-resource kit-entry">
        <div className="lab-resource-copy">
          <div className="lab-resource-key"><i />Components <small>v{version}</small></div>
          <h2>UI 组件库</h2>
          <p>{componentIds.length} 个 React 组件，{exampleIds.length} 个 React 示例，<br/>{Object.keys(themes).length} 套主题可切换。</p>
          <div className="lab-resource-actions">
            <a className="lab-primary" href="#components">浏览组件<ArrowRight size={15}/></a>
            <a href="#guide">接入指南<ArrowUpRight size={14}/></a>
          </div>
        </div>
        <Artwork />
      </section>
      <section className="lab-resource skill-entry">
        <div className="lab-resource-copy">
          <div className="lab-resource-key"><i />Skills <small>{skillIds.length} 个技能</small></div>
          <h2>团队技能</h2>
          <p>从原型设计到迁移部署，<br/>也能整理摘要、制作产品宣传片。</p>
          <div className="lab-resource-actions">
            <a className="lab-primary" href="#skills">浏览技能<ArrowRight size={15}/></a>
            <a href="#skills/project-demo">快速原型<ArrowUpRight size={14}/></a>
          </div>
        </div>
        <SkillArtwork />
      </section>
    </div>
    <section className="lab-section">
      <div className="lab-section-heading"><h2>组件一览</h2>
        <a href="#components">全部 {componentIds.length} 个组件 <ArrowRight size={15} /></a>
      </div>
      <div className="lab-collections" role="group" aria-label="浏览分类">
        <button aria-pressed={category === "featured"} onClick={() => setCategory("featured")}>精选</button>
        {categoryIds.map(key => <button key={key} aria-pressed={category === key}
          onClick={() => setCategory(key)}>{categories[key].label}</button>)}
      </div>
      <ComponentGrid ids={selection} large={selection.length === 6} />
    </section>
    <Examples overview />
  </>;
}

function ExampleCards({ ids }: { ids: (TemplateId | PrototypeId)[] }) {
  return <div className="lab-examples">{ids.map(id => {
    const { label, summary, icon: Icon } = isPrototype(id) ? prototypes[id] : templateInfo[id];
    return <article className="lab-tile" key={id}>
      <Thumbnail id={id} />
      <div className="lab-example-body">
        <div className="lab-tile-label"><Icon size={17} /><h3><a href={"#" + id}>{label}</a></h3><ArrowUpRight size={16} /></div>
        <p>{summary}</p>
      </div>
    </article>;
  })}</div>;
}

export function Examples({ overview = false }: { overview?: boolean }) {
  return <>
    {!overview && <Title title="页面示例" english="Examples" />}
    <section className="lab-section">
      <div className="lab-section-heading">
        <h2>交互原型</h2>
        {overview && <a href="#examples">全部 {prototypeIds.length + exampleIds.length} 个示例 <ArrowRight size={15} /></a>}
      </div>
      <ExampleCards ids={prototypeIds} />
    </section>
    <section className="lab-section">
      <div className="lab-section-heading"><h2>React 示例</h2></div>
      <a href="#report" className="lab-report-link">
        <span><FileSpreadsheet size={23}/></span>
        <div><b>报表配置</b><p>用步骤条串起目录筛选、字段选择与 CSV 导出。</p></div>
        <div className="lab-report-path" aria-hidden><span>筛选数据</span><i /><span>选择字段</span><i /><span>预览报表</span></div>
        <ArrowUpRight size={18} />
      </a>
      <ExampleCards ids={templateIds} />
    </section>
  </>;
}

export function ComponentIndex({ category }: { category?: Category }) {
  const [query, setQuery] = useState("");
  const [list, setList] = useState(false);
  const filter = useRef<HTMLInputElement>(null);
  function clearFilter() {
    setQuery("");
    filter.current?.focus();
  }
  const results = searchPages(query, "components").filter((id): id is ComponentId =>
    Object.hasOwn(components, id) && (!category || components[id as ComponentId].group === category));
  const count = category ? componentIds.filter(id => components[id].group === category).length : componentIds.length;
  return <>
    <div className="lab-index-title">
      <Title title={category ? categories[category].label : "全部组件"} english={category ? categories[category].en : "Components"} />
      <div className="lab-index-tools">
        <label className="lab-search-field"><Search size={16} />
          <input ref={filter} aria-label="筛选组件" type="text" placeholder="名称或用途，如「轮播」" value={query}
            onChange={e => setQuery(e.target.value)} onKeyDown={e => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape") setQuery("");
              if (e.key === "Enter" && query && results.length) window.location.hash = results[0];
            }} />
          {query && <button aria-label="清空关键词" onClick={clearFilter}><X size={14}/></button>}
        </label>
        <div className="lab-preview-switch" role="group" aria-label="展示方式">
          <button aria-label="卡片视图" title="卡片视图" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={16}/></button>
          <button aria-label="列表视图" title="列表视图" aria-pressed={list} onClick={() => setList(true)}><List size={16}/></button>
        </div>
      </div>
    </div>
    <nav className="lab-categories" aria-label="组件分类">
      <a href="#components" aria-current={!category ? "page" : undefined}>全部</a>
      {categoryIds.map(key => <a key={key} href={"#" + key} aria-current={key === category ? "page" : undefined}>{categories[key].label}</a>)}
    </nav>
    {query && <p className="lab-empty" role="status">{count} 个组件中匹配 {results.length} 个</p>}
    {!results.length ? <div className="ui-kit">
      <Empty variant="search" title="未找到组件" description="试试组件名或用途，或切换到全部分类。"
        action={<Button type="button" variant="outline" onClick={clearFilter}>清除筛选</Button>} />
    </div> : (category || query) ? <ComponentGrid ids={results} list={list} large={!list && results.length === 6} /> :
      categoryIds.map(key => <section className="lab-section" key={key}>
        <div className="lab-section-heading"><h2>{categories[key].label}</h2></div>
        <ComponentGrid ids={componentIds.filter(id => components[id].group === key)} list={list} large={!list && key === "select"} />
      </section>)}
  </>;
}

export function ComponentPage({ id, theme }: { id: ComponentId; theme: Theme }) {
  const { label, en, summary, group } = components[id];
  const file = "components/" + en + ".tsx";
  return <>
    <Title title={label} english={en} summary={summary} />
    <Preview file={file} theme={theme} compact />
    <UsedIn id={id} />
    <Reference id={id} />
    <section className="lab-section">
      <div className="lab-section-heading"><h2>{categories[group].label}</h2><a href="#components">全部组件 <ArrowRight size={15} /></a></div>
      <ComponentGrid ids={componentIds.filter(key => key !== id && components[key].group === group)} />
    </section>
  </>;
}
