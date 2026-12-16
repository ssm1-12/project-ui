import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarDays, Check, ClipboardList, Copy, Download, RotateCcw, Store } from "lucide-react";
import example from "../skills/project-demo/references/example.json";
import { skillFiles } from "./skillFiles";
import "./skills.css";

const prompts = [
  {
    label: "只有想法",
    text: "$project-demo 我们要跟踪新店开业。请从最近一次开业周会问起，一次只问一个会影响演示的问题。用虚构数据做出能更新进展、跟踪问题、查看周会结果的原型。",
  },
  {
    label: "已有材料",
    text: "$project-demo 请先读我附的跟踪表和会议纪要，找出每行代表什么、谁更新、哪些结论有冲突。材料里已有答案的不用再问。请用一条正常记录和一个例外做演示，列出待确认项。",
  },
  {
    label: "改上一版",
    text: "$project-demo 沿用我提供的上一版目录。首页改看未结事项条数，同一家店的两条事项分别计数。周会清单、角色和样例保持不变。请新建下一版，保留旧版，让我能核对改前改后的数字。",
  },
];

const tasks = example.projects.flatMap(project => project.items
  .filter(item => !item.closed)
  .map(item => ({ id: project.id, store: project.name, title: item.title })));

function StoreComparison() {
  const [closed, setClosed] = useState<boolean[]>([]);
  const open = tasks.filter((_, i) => !closed[i]);
  const stores = new Set(open.map(task => task.id)).size;
  const versions = [
    { key: "V1", label: "有未结事项的门店", count: stores, unit: "家", icon: Store, url: skillFiles.v1 },
    { key: "V2", label: "未结事项", count: open.length, unit: "条", icon: ClipboardList, url: skillFiles.v2 },
  ];

  return <section className="lab-skill-compare" aria-label="门店开业案例">
    <div className="lab-skill-inputs">
      <div className="lab-skill-row">
        <h2>{example.title}</h2>
        <button type="button" className="lab-tool" onClick={() => setClosed([])} disabled={open.length === tasks.length}>
          <RotateCcw size={14} />重置示例
        </button>
      </div>
      <p>勾选已处理的事项，看看两版首页的统计如何变化。</p>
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
    </div>
    <div className="lab-skill-outcomes">
      {versions.map(({ key, label, count, unit, icon: Icon, url }) =>
        <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="lab-skill-version">
          <div><Icon size={18} aria-hidden /><b>{key}</b></div>
          <span>{label}</span>
          <strong>{count}<small>{unit}</small></strong>
          <footer>打开 {key} 演示 <ArrowUpRight size={15} aria-hidden /></footer>
        </a>
      )}
      <div className="lab-skill-sync" role="status" aria-atomic="true">
        <CalendarDays size={15} aria-hidden />
        <span className="lab-skill-sr">V1 涉及 {stores} 家门店，V2 有 {open.length} 条未结事项。</span>
        两版周会均有 {open.length} 条未结事项
      </div>
    </div>
  </section>;
}

function PromptEditor() {
  const [current, setCurrent] = useState(0);
  const [drafts, setDrafts] = useState(() => prompts.map(p => p.text));
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const editor = useRef<HTMLTextAreaElement>(null);
  const value = drafts[current];
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function edit(text: string) {
    setDrafts(drafts.map((draft, i) => i === current ? text : draft));
    setStatus("idle");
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

  return <section className="lab-skill-editor">
    <div className="lab-skill-row">
      <h2>准备启动语</h2>
      <button type="button" className="lab-tool" onClick={() => edit(prompts[current].text)}
        disabled={prompts[current].text === value}><RotateCcw size={14} />恢复原文</button>
    </div>
    <div className="lab-preview-switch" role="group" aria-label="选择启动场景">
      {prompts.map((p, i) => <button type="button" key={p.label} aria-pressed={i === current}
        onClick={() => { setStatus("idle"); setCurrent(i); }}>{p.label}</button>)}
    </div>
    <textarea ref={editor} rows={4} aria-label="可编辑的启动语" value={value} spellCheck={false}
      onChange={event => edit(event.target.value)} />
    <div className="lab-skill-row">
      <span role="status">{status === "manual" ? "已选中文字，请手动复制。" : "按实际情况改写，再粘贴到 Codex。"}</span>
      <button type="button" className="lab-primary" disabled={!value.trim()} onClick={copy}>
        {status === "copied" ? <Check size={15}/> : <Copy size={15}/>}
        {status === "copied" ? "已复制" : "复制启动语"}
      </button>
    </div>
  </section>;
}

export function Skills() {
  return <div className="lab-skill">
    <header className="lab-page-heading">
      <div>
        <h1>项目管理快速原型 <code>$project-demo</code></h1>
        <p>从一句业务描述、跟踪表或会议纪要开始。先问清关键问题，再生成可操作的原型。改版时沿用上一版数据。</p>
      </div>
      <a className="lab-primary" href={skillFiles.archive} download="project-demo.zip"><Download size={16}/>下载 Skill</a>
    </header>
    <StoreComparison />
    <p className="lab-skill-footnote">完整演示使用初始样例，可切换模拟角色、更新阶段和关闭事项。刷新后恢复原状。</p>
    <div className="lab-skill-start">
      <section className="lab-skill-install">
        <h2>在 Codex 中使用</h2>
        <ol>
          <li><b>解压安装</b>
            <p>将 <code>project-demo</code> 文件夹放入 <code>~/.codex/skills/</code>，确认入口为</p>
            <code className="lab-skill-path">~/.codex/skills/project-demo/SKILL.md</code>
          </li>
          <li><b>新建会话</b>
            <p>输入 <code>$project-demo</code> 和你的业务描述。有表格或上一版目录时一并附上。</p>
          </li>
          <li><b>查看结果</b>
            <p>打开 <code>index.html</code> 试用原型。保留 <code>brief.json</code> 和 <code>review.md</code>，供下一轮改版核对。</p>
          </li>
        </ol>
        <p className="lab-skill-footnote">生成原型需 Python 3.9 或更高版本。浏览示例无需安装。</p>
      </section>
      <PromptEditor />
    </div>
    <nav className="lab-parts" aria-label="从原型到 React 页面">
      <strong>用 React 搭建类似页面</strong>
      <a href="#metrics">指标卡 <ArrowUpRight size={13}/></a>
      <a href="#ledger">分组表格 <ArrowUpRight size={13}/></a>
      <a href="#cadence">事项看板 <ArrowUpRight size={13}/></a>
      <a href="#guide">组件接入指南 <ArrowUpRight size={13}/></a>
    </nav>
  </div>;
}
