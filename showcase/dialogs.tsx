import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { ArrowUpRight, Check, Copy, Search, X } from "lucide-react";
import { pages, isComponent, type PageId } from "./catalog";
import { searchPages } from "./search";

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const origin = useRef(document.activeElement instanceof HTMLElement ? document.activeElement : null);
  const openedOn = useRef(window.location.hash);
  const content = useRef<HTMLDivElement>(null);
  return <Dialog.Portal><Dialog.Overlay className="lab-overlay" />
    <Dialog.Content className="lab-modal" ref={content} aria-describedby={undefined}
      onKeyDown={event => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing &&
          (event.target as Element).closest('[role="dialog"]') === event.currentTarget) close();
      }}
      onOpenAutoFocus={(event) => {
        const target = content.current?.querySelector<HTMLElement>(
          '.lab-search-field input, .lab-navigation a[aria-current="page"]'
        );
        if (target) {
          event.preventDefault();
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "nearest" });
        }
      }}
      onCloseAutoFocus={(event) => {
        const trigger = origin.current;
        const target = trigger?.isConnected && trigger !== document.body && openedOn.current === window.location.hash
          ? trigger : document.querySelector<HTMLElement>(".sk-drawer-bar button") ?? document.getElementById("main-content");
        if (target) { event.preventDefault(); target.focus({ preventScroll: true }); }
      }}>
      <div className="lab-modal-head"><Dialog.Title>{title}</Dialog.Title>
        <button className="lab-icon-button" aria-label="关闭" onClick={close}><X size={18} /></button></div>
      {children}
    </Dialog.Content>
  </Dialog.Portal>;
}

export function SearchBody({ go }: { go: (page: PageId) => void }) {
  const list = useId();
  const [query, setQuery] = useState("");
  const [index, select] = useState(0);
  const entries = searchPages(query);
  const active = entries[index] && list + index;
  useEffect(() => {
    if (active) document.getElementById(active)?.scrollIntoView({ block: "nearest" });
  }, [active, query]);
  return <>
    <label className="lab-search-field"><Search size={18} />
      <input autoFocus aria-label="搜索团队资源" role="combobox" aria-expanded="true" aria-controls={list}
        aria-activedescendant={active} autoComplete="off" value={query} placeholder="搜索组件、页面或 Skill"
        onChange={e => { setQuery(e.target.value); select(0); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || !entries.length) return;
          if (e.key === "Enter") { e.preventDefault(); go(entries[index]); }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            select(current => (current + (e.key === "ArrowDown" ? 1 : -1) + entries.length) % entries.length);
          }
        }} />
    </label>
    <div id={list} className="lab-search-results" role="listbox" aria-label="搜索结果">
      {entries.map((id, i) => {
        const { icon: Icon, label, group } = pages[id];
        return <button key={id} id={list + i} role="option" tabIndex={-1} data-active={i === index}
          aria-selected={i === index} onPointerMove={() => select(i)} onClick={() => go(id)}>
          <Icon size={16} /><strong>{(isComponent(id) || id === "skills") && <span lang="en">{pages[id].en} </span>}{label}</strong><small>{group}</small><ArrowUpRight size={14} />
        </button>;
      })}
    </div>
    {!entries.length && <p className="lab-empty" role="status">没有匹配的组件、示例或 Skill。</p>}
  </>;
}

export function CodeBlock({ code, name = "TSX" }: { code: string; name?: string }) {
  const [result, setResult] = useState<"idle" | "done" | "error">("idle");
  useEffect(() => { setResult("idle"); }, [code]);
  useEffect(() => {
    if (result !== "done") return;
    const timeout = window.setTimeout(() => setResult("idle"), 1800);
    return () => window.clearTimeout(timeout);
  }, [result]);
  async function copy() {
    try { await navigator.clipboard.writeText(code); setResult("done"); }
    catch { setResult("error"); }
  }
  return <div className="lab-code"><div><span>{name}</span><button onClick={copy}>
    {result === "done" ? <Check size={14} /> : <Copy size={14} />}
    <span aria-live="polite">{result === "done" ? "已复制" : result === "error" ? "请选中下方代码复制" : "复制代码"}</span>
  </button></div><pre><code>{code.trim()}</code></pre></div>;
}
