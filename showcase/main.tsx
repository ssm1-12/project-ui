import { version } from "../package.json";
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Dialog } from "radix-ui";
import { ArrowUpRight, BookOpen, ChevronRight, Layers, Menu, Search } from "lucide-react";
import { Components, Foundations, Guide } from "./Docs";
import { Overview } from "./Overview";
import { TemplatePage } from "./TemplatePage";
import { isPage, isTemplate, pages, type PageId } from "./catalog";
import { Modal, SearchBody } from "./dialogs";
import "../src/styles/index.css";
import "./site.css";

function currentPage(): PageId {
  const value = window.location.hash.slice(1);
  return isPage(value) ? value : "overview";
}
const groups = ["设计系统", "页面模板", "开发"] as const;
function Navigation({ page, done }: { page: PageId; done?: () => void }) {
  return <nav className="lab-navigation" aria-label="模板库导航">{groups.map((group) =>
    <div key={group}><h2>{group}</h2>{(Object.keys(pages) as PageId[]).filter((id) => pages[id].group === group).map((id) => {
      const { label, icon: Icon } = pages[id];
      return <a href={"#" + id} key={id} aria-current={id === page ? "page" : undefined} onClick={done}><Icon size={17} />{label}</a>;
    })}</div>,
  )}</nav>;
}
function Brand() {
  return <a className="lab-brand" href="#overview"><img src={import.meta.env.BASE_URL + "fusion-mark.svg"} alt="" />
    <span><b>Fusion UI</b><small>Project Fusion 设计系统</small></span></a>;
}
function App() {
  const [page, setPage] = useState(currentPage);
  const [dialog, setDialog] = useState<"search" | "nav" | null>(null);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const hash = () => { setPage(currentPage()); setDialog(null); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); };
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setDialog((d) => d === "search" ? null : "search"); }
    }
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", shortcut);
    return () => { window.removeEventListener("hashchange", hash); window.removeEventListener("keydown", shortcut); };
  }, []);
  useEffect(() => { document.title = pages[page].label + " · Fusion UI"; }, [page]);
  const close = () => setDialog(null);
  const go = (id: PageId) => { window.location.hash = id; close(); };
  return <div className="lab-layout">
    <a className="lab-skip" href="#main-content" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>跳转到内容</a>
    <aside className="lab-sidebar"><Brand /><button className="lab-search-trigger" onClick={() => setDialog("search")}>
      <Search size={15} /><span>搜索资产</span><kbd>{/Mac/i.test(navigator.platform) ? "⌘" : "Ctrl"} K</kbd></button>
      <Navigation page={page} /><div className="lab-release"><span className="lab-release-mark" />本地组件库 <code>v{version}</code></div>
    </aside>
    <div className="lab-frame"><header className="lab-topbar">
      <button className="lab-mobile-menu lab-icon-button" onClick={() => setDialog("nav")} aria-label="打开导航"><Menu size={20} /></button>
      <div className="lab-crumb"><Layers size={16} /><span>{pages[page].group}</span><ChevronRight size={13} /><b>{pages[page].label}</b></div>
      <a className="lab-top-link" href="#guide"><BookOpen size={15} />接入指南<ArrowUpRight size={13} /></a>
      <button className="lab-mobile-search lab-icon-button" onClick={() => setDialog("search")} aria-label="搜索资产"><Search size={18} /></button>
    </header>
      <main className="lab-main" id="main-content" ref={main} tabIndex={-1}>
        {page === "overview" && <Overview />}{page === "foundations" && <Foundations />}{page === "components" && <Components />}
        {page === "guide" && <Guide />}{isTemplate(page) && <TemplatePage key={page} id={page} />}
      </main>
    </div>
    <Dialog.Root open={dialog !== null} onOpenChange={(open) => { if (!open) close(); }}>
      {dialog && <Modal title={dialog === "search" ? "搜索资产" : "模板库导航"} close={close}>
        {dialog === "search" ? <SearchBody go={go} /> : <Navigation page={page} done={close} />}
      </Modal>}
    </Dialog.Root>
  </div>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
