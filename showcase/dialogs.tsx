import { useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { ArrowUpRight, Check, Copy, Search, X } from "lucide-react";
import { pages, type PageId } from "./catalog";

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
        const input = content.current?.querySelector<HTMLInputElement>(".lab-search-field input");
        if (input) { event.preventDefault(); input.focus(); }
      }}
      onCloseAutoFocus={(event) => {
        const trigger = origin.current;
        const target = trigger?.isConnected && trigger !== document.body && openedOn.current === window.location.hash
          ? trigger : document.getElementById("main-content");
        if (target) { event.preventDefault(); target.focus({ preventScroll: true }); }
      }}>
      <div className="lab-modal-head"><Dialog.Title>{title}</Dialog.Title>
        <button className="lab-icon-button" aria-label="关闭" onClick={close}><X size={18} /></button></div>
      {children}
    </Dialog.Content>
  </Dialog.Portal>;
}

export function SearchBody({ go }: { go: (page: PageId) => void }) {
  const [query, setQuery] = useState("");
  const entries = (Object.keys(pages) as PageId[]).filter((id) => {
    const page = pages[id];
    return [id, page.label, page.en, page.group].join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  return <>
    <label className="lab-search-field"><Search size={18} /><input aria-label="搜索模板、组件或指南" value={query}
      onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && entries[0]) go(entries[0]); }}
      placeholder="搜索模板、组件或指南…" /></label>
    <div className="lab-search-results">{entries.map((id) => {
      const { icon: Icon, label, group } = pages[id];
      return <button key={id} onClick={() => go(id)}><Icon size={16} /><strong>{label}</strong><small>{group}</small><ArrowUpRight size={14} /></button>;
    })}{!entries.length && <p>没有找到匹配的资产。</p>}</div>
  </>;
}

export function CodeBlock({ code, name = "TSX" }: { code: string; name?: string }) {
  const [result, setResult] = useState<"idle" | "done" | "error">("idle");
  async function copy() {
    try { await navigator.clipboard.writeText(code); setResult("done"); }
    catch { setResult("error"); }
  }
  return <div className="lab-code"><div><span>{name}</span><button onClick={copy}>
    {result === "done" ? <Check size={14} /> : <Copy size={14} />}
    <span aria-live="polite">{result === "done" ? "已复制" : result === "error" ? "请选中下方代码复制" : "复制代码"}</span>
  </button></div><pre><code>{code.trim()}</code></pre></div>;
}
