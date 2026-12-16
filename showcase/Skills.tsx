import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Dialog, Tabs } from "radix-ui";
import {
  ArrowUpRight, BookOpen, Check, Copy, Download, FileText, GitCompareArrows,
  ChevronDown, ChevronRight, GitBranch, Maximize2, Play, RotateCcw, Search, X,
} from "lucide-react";
import example from "../skills/project-demo/references/example.json";
import { skillIds, skillInfo, skillKeywords, type SkillId, type SkillPage } from "./skillCatalog";
import { CollaborationArt, DesignArtwork, SkillArtwork } from "./Artwork";
import { SkillCover } from "./SkillCovers";
import { hasSample, SkillSample } from "./SkillSamples";
import { DesignExample } from "./DesignExample";
import { skillFiles } from "./skillFiles";
import "./skills.css";

const demoPrompts = [
  {
    label: "只有想法",
    text: "$project-demo 我们每周要跟进多个项目的进度。请先问我一个会影响演示的问题，再用虚构数据做一版可以更新进度、跟踪问题和查看周报的原型。",
  },
  {
    label: "已有材料",
    text: "$project-demo 请先读我附的跟踪表和会议纪要，找出每行代表什么、谁更新、哪些结论有冲突。材料里已有答案的不用再问。请用一条正常记录和一个例外做演示，列出待确认项。",
  },
  {
    label: "改上一版",
    text: "$project-demo 请沿用上一版的角色和样例，把首页统计改成未结事项的条数。同一项目有两条未结事项就算两条。保留旧版，在新目录生成下一版，列出改动前后的数字。",
  },
];

const designPrompts = [
  { label: "新建原型", text: "$prototype-design 请根据我的业务场景，画出用户完成核心任务所需的关键界面。标出首屏重点、主要操作和操作后的变化，缺少关键信息时先问一个具体问题。" },
  { label: "梳理流程", text: "$prototype-design 请梳理这项业务由谁发起、经过哪些判断、怎样完成。画出主流程和最容易走错的分支，用关键界面说明每一步的反馈和返回方式。" },
  { label: "原型改版", text: "$prototype-design 请根据现有页面和反馈，用同一个例子画出改版前后的操作路径，标出需要保留的选择、减少的步骤和异常时如何继续。" },
];

const previewWidth = 1120;
const tasks = example.projects.flatMap(project => project.items
  .filter(item => !item.closed)
  .map(item => ({ id: project.id, store: project.name, title: item.title })));

function PrototypePreview({ url, title }: { url: string; title: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const outer = frame.current;
    if (!outer) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / previewWidth));
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  // The thumbnail and the demo link use the same packaged HTML, including offline.
  return <div className="lab-skill-preview">
    <div className="lab-skill-window">
      <a className="lab-skill-bar" href={url} target="_blank" rel="noopener noreferrer">
        <i aria-hidden /><span><span className="lab-sr">打开</span>原型示例 · {title}</span><Maximize2 size={13} />
      </a>
      <div ref={frame} inert aria-hidden>
        <iframe src={url} sandbox="allow-scripts" title={title} tabIndex={-1}
          width={previewWidth} height={900} style={{ transform: "scale(" + scale + ")" }} />
      </div>
    </div>
  </div>;
}

function StoreComparison() {
  const [closed, setClosed] = useState<boolean[]>([]);
  const open = tasks.filter((_, i) => !closed[i]);
  const stores = new Set(open.map(task => task.id)).size;
  const versions = [
    { key: "V1", label: "有未结事项的门店", count: stores, unit: "家", url: skillFiles.v1 },
    { key: "V2", label: "未结事项", count: open.length, unit: "条", url: skillFiles.v2 },
  ];

  return <section className="lab-skill-compare" aria-label="门店开业案例">
    <div>
      <h2>从统计门店到统计事项</h2>
      <p>在「{example.title}」原型里，第一版首页显示还有几家店需要跟进。给 Codex 一条反馈，就可以用同一批数据核对新版。</p>
      <blockquote>“首页改成显示还有多少件事没办完。同一家店有两件事，就算两件。周会清单保持不变。”</blockquote>
      <p>两版原型都能切换角色、更新阶段和关闭事项。单独打开或刷新时，原型会恢复初始数据。</p>
    </div>
    <div className="lab-skill-panel">
      <div className="lab-skill-row">
        <h3>勾选已处理的事项</h3>
        <button type="button" className="lab-tool" onClick={() => setClosed([])} disabled={open.length === tasks.length}>
          <RotateCcw size={14} />重置示例
        </button>
      </div>
      <div className="lab-skill-tasks">
        {tasks.map((task, i) => <label key={i}>
          <input type="checkbox" checked={!!closed[i]} onChange={event => {
            const next = [...closed];
            next[i] = event.target.checked;
            setClosed(next);
          }} />
          <span>{task.title}</span><small>{task.store}</small>
        </label>)}
      </div>
      <div className="lab-skill-outcomes">
        {versions.map(({ key, label, count, unit, url }) =>
          <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="lab-skill-version">
            <span>{label}</span>
            <strong>{count}<small>{unit}</small></strong>
            <span>打开 {key}<ArrowUpRight size={14} /></span>
          </a>
        )}
      </div>
      <p role="status" aria-atomic="true">
        <span className="lab-sr">V1 涉及 {stores} 家门店，V2 有 {open.length} 条未结事项。</span>
        两版周会清单均有 {open.length} 条未结事项
      </p>
    </div>
  </section>;
}

type Drafts = Partial<Record<SkillId, { current: number; texts: string[] }>>;

type Prompt = { label: string; text: string; output?: string; requirements?: string };

function PromptEditor({ id, prompts, cache }: {
  id: SkillId; prompts: Prompt[]; cache: MutableRefObject<Drafts>;
}) {
  const [{ current, texts: drafts }, update] = useState(() =>
    cache.current[id] ?? { current: 0, texts: prompts.map(p => p.text) });
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const editor = useRef<HTMLTextAreaElement>(null);
  const value = drafts[current];
  const prompt = prompts[current];
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function choose(index: number, texts = drafts) {
    cache.current[id] = { current: index, texts };
    update(cache.current[id]);
    setStatus("idle");
  }
  function edit(text: string) {
    choose(current, drafts.map((draft, i) => i === current ? text : draft));
  }
  async function copy() {
    const field = editor.current;
    try {
      await navigator.clipboard.writeText(value);
      if (field?.value === value) setStatus("copied");
    } catch {
      if (field?.value !== value) return;
      field.focus();
      field.select();
      setStatus("manual");
    }
  }

  return <section className="lab-skill-panel lab-skill-editor">
    <div className="lab-skill-row">
      <h2>启动语模板</h2>
      {prompts.length > 1 && <div className="lab-preview-switch" role="group" aria-label="选择启动场景">
        {prompts.map((p, i) => <button type="button" key={p.label} aria-pressed={i === current}
          onClick={() => choose(i)}>{p.label}</button>)}
      </div>}
    </div>
    {prompt.output && <dl className="sk-output">
      <dt>交付内容</dt><dd>{prompt.output}</dd>
      <dt>使用条件</dt><dd>{prompt.requirements}</dd>
    </dl>}
    <textarea ref={editor} rows={4} aria-label="可编辑的启动语" value={value} spellCheck={false}
      onChange={event => edit(event.target.value)} />
    <div className="lab-skill-row">
      <button type="button" className="lab-tool" onClick={() => edit(prompts[current].text)}
        disabled={prompts[current].text === value}><RotateCcw size={14} />恢复原文</button>
      <span role="status">{status === "manual" && "已选中，请手动复制"}</span>
      <button type="button" className="lab-skill-copy" aria-live="polite" disabled={!value.trim()} onClick={copy}>
        {status === "copied" ? <Check size={15}/> : <Copy size={15}/>}
        {status === "copied" ? "已复制" : "复制启动语"}
      </button>
    </div>
  </section>;
}

function Install({ id }: { id: SkillId }) {
  return <details className="lab-skill-install">
    <summary><FileText size={15}/>在 Codex 中安装<ChevronDown size={15}/></summary>
    <p>解压后把 <code>{id}</code> 文件夹放入 <code>~/.codex/skills/</code>，检查入口文件。</p>
    <code className="lab-skill-path">~/.codex/skills/{id}/SKILL.md</code>
    <p>在新会话中粘贴启动语，并附上相关材料。</p>
    {id === "rapid-app-engineering" && <>
      <p>辅助脚本需要 Python 3.9 或更高版本。在技能目录运行以下命令可检查安装内容。</p>
      <code className="lab-skill-path">python3 scripts/validate_skill.py</code>
    </>}
    {id === "antigravity-codex" && <p>一个命令包含四种工作流。下载包仅含技能说明和参考文件，自动派单与归档需另行接入原版插件。</p>}
    {id === "project-demo" && <p>生成原型需 Python 3.9 或更高版本。打开 <code>index.html</code> 试用，保留 <code>brief.json</code> 和 <code>review.md</code> 供下一轮改版使用。</p>}
  </details>;
}

function SkillMark({ id }: { id: SkillId }) {
  const { icon: Icon } = skillInfo(id);
  return <span className="sk-mark" data-skill={id}>
    <Icon size={21} strokeWidth={1.85} aria-hidden/>
  </span>;
}

export function SkillDetail({ id, drafts }: { id: SkillId; drafts: MutableRefObject<Drafts> }) {
  const info = skillInfo(id);
  const [expanded, setExpanded] = useState(false);
  return <article className="lab-skill">
    <header className="lab-skill-intro">
      <div className="sk-identity"><SkillMark id={id}/>
        <div><h2>{info.label}</h2><code>{info.en}</code></div>
      </div>
      <p>{id !== "project-demo" ? info.summary : "把业务描述、跟踪表或会议纪要交给 Codex。它会先问清关键规则，再生成能更新进度、跟踪事项的原型。改版时沿用原有数据。"}</p>
      <div className="lab-skill-actions">
        <a className="lab-primary" href={info.archive} download={id + ".zip"}><Download size={16}/>下载 Skill</a>
        {info.source
          ? <a className="lab-secondary" href={info.source.url} target="_blank" rel="noopener noreferrer">GitHub 源码<ArrowUpRight size={14}/></a>
          : id === "prototype-design"
          ? <a className="lab-secondary" href={skillFiles.designBoard} target="_blank" rel="noopener noreferrer"><Maximize2 size={15}/>查看设计稿</a>
          : id === "project-demo"
          ? <a className="lab-secondary" href={skillFiles.v1} target="_blank" rel="noopener noreferrer"><Play size={15}/>体验原型</a>
          : hasSample(id) && <button type="button" className="lab-secondary" aria-expanded={expanded} aria-controls={"example-" + id}
              onClick={() => setExpanded(!expanded)}><BookOpen size={15}/>{expanded ? "收起示例" : "查看示例"}</button>}
      </div>
    </header>
    {hasSample(id) && <SkillSample id={id} hidden={!expanded}/>}
    {"workflows" in info ? <>
      <Install id={id} />
      <PromptEditor id={id} cache={drafts} prompts={info.workflows.map(flow => ({
        ...flow, text: info.en + " " + flow.prompt,
      }))}/>
      {info.source && <footer className="sk-source">
        <a href={info.source.readme} target="_blank" rel="noopener noreferrer"><GitBranch size={14}/>{info.source.repo}<ArrowUpRight size={13}/></a>
        <span>{info.source.license} · {info.source.revision.slice(0, 7)}</span>
      </footer>}
    </> : id === "prototype-design" ? <>
      <DesignExample />
      <Install id={id} />
      <PromptEditor id={id} prompts={designPrompts} cache={drafts} />
    </> : <>
      <PrototypePreview url={skillFiles.v1} title={example.title} />
      <Tabs.Root defaultValue="start">
        <Tabs.List className="lab-skill-tabs" aria-label="技能用法">
          <Tabs.Trigger value="start"><BookOpen size={16}/>快速开始</Tabs.Trigger>
          <Tabs.Trigger value="compare"><GitCompareArrows size={16}/>改版示例</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="start" forceMount>
          <Install id={id} />
          <PromptEditor id={id} prompts={demoPrompts} cache={drafts}/>
        </Tabs.Content>
        <Tabs.Content value="compare" forceMount><StoreComparison /></Tabs.Content>
      </Tabs.Root>
      <nav className="lab-parts" aria-label="从原型到 React 页面">
        <strong>用 React 搭建类似页面</strong>
        <a href="#metrics">指标卡 <ArrowUpRight size={13}/></a>
        <a href="#ledger">分组表格 <ArrowUpRight size={13}/></a>
        <a href="#cadence">事项看板 <ArrowUpRight size={13}/></a>
        <a href="#guide">组件接入指南 <ArrowUpRight size={13}/></a>
      </nav>
    </>}
  </article>;
}

const desktop = "(min-width: 1200px)";
function useDock() {
  const [docked, setDocked] = useState(() => typeof window !== "undefined" && window.matchMedia(desktop).matches);
  useEffect(() => {
    const media = window.matchMedia(desktop);
    const resize = () => setDocked(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  return docked;
}

function matches(id: SkillId, term: string) {
  const entry = skillInfo(id);
  const fields = [entry.label, entry.en, entry.summary, skillKeywords(id)];
  const text = fields.join(" ").toLowerCase();
  return term.trim().normalize("NFKC").toLowerCase().split(/\s+/).every(word => text.includes(word));
}

export function Skills({ selected, selectSkill }: { selected?: SkillId; selectSkill: (page: SkillPage) => void }) {
  const [query, setQuery] = useState("");
  const drafts = useRef<Drafts>({});
  const lastLink = useRef<HTMLAnchorElement | null>(null);
  const docked = useDock();
  const cards = skillIds.filter(id => matches(id, query));

  function close() {
    if (window.history.state?.fromSkillGallery === true) window.history.back();
    else window.location.replace("#skills");
  }

  return <div className="sk-catalog">
    <div className="lab-index-title">
      <div className="lab-page-heading"><h1><b lang="en">Skills</b><span>团队技能</span></h1></div>
      <div className="lab-index-tools"><label className="lab-search-field">
        <Search size={16} /><input type="search" aria-label="筛选技能" placeholder="搜索技能、用途或命令" value={query}
          onChange={e => setQuery(e.target.value)} />
      </label></div>
    </div>
    <div className="sk-grid">
      {cards.map(id => {
        const info = skillInfo(id);
        return <a key={id} href={"#skills/" + id} className="sk-card" aria-current={selected === id ? "page" : undefined}
          aria-haspopup="dialog" onClick={event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            lastLink.current = event.currentTarget;
            selectSkill(`skills/${id}`);
          }}>
          <div className="sk-cover" data-skill={id} aria-hidden="true">
            {id === "prototype-design" ? <DesignArtwork /> : id === "antigravity-codex" ? <CollaborationArt />
              : id === "project-demo" ? <SkillArtwork /> : <SkillCover id={id} />}
          </div>
          <div className="sk-identity">
            <SkillMark id={id}/>
            <div><h2>{info.label}</h2><code>{info.en}</code></div>
            <ChevronRight size={16} aria-hidden />
          </div>
          <p>{info.summary}</p>
        </a>;
      })}
    </div>
    {!cards.length && <div className="lab-empty" role="status">没有匹配的技能
      <button className="lab-secondary" onClick={() => setQuery("")}>清除筛选</button>
    </div>}
    <Dialog.Root open={!!selected} modal={!docked} onOpenChange={open => { if (!open) close(); }}>
      {selected && <Dialog.Portal>
        {!docked && <Dialog.Overlay className="lab-overlay" />}
        <Dialog.Content className="sk-drawer" data-docked={docked} aria-describedby={undefined}
          onInteractOutside={event => { if (docked) event.preventDefault(); }}
          onCloseAutoFocus={event => {
            event.preventDefault();
            if (window.location.hash !== "#skills") return;
            const target = lastLink.current;
            lastLink.current = null;
            if (target?.isConnected) target.focus({ preventScroll: true });
            else document.querySelector<HTMLInputElement>(".sk-catalog input")?.focus({ preventScroll: true });
          }}>
          <div className="sk-drawer-bar">
            <Dialog.Title>技能详情<span className="lab-sr"> · {skillInfo(selected).label}</span></Dialog.Title>
            <Dialog.Close className="lab-icon-button" aria-label="关闭技能详情"><X size={18}/></Dialog.Close>
          </div>
          <div className="sk-scroll" key={selected}>
            <SkillDetail id={selected} drafts={drafts} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>}
    </Dialog.Root>
  </div>;
}
