import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Dialog } from "radix-ui";
import { ArrowUpRight, BookOpen, ChevronRight, Menu, PanelLeft, Search } from "lucide-react";
import { Foundations, Guide } from "./Docs";
import { Overview, ComponentIndex, ComponentPage, Examples, PrototypePage } from "./Overview";
import { Skills } from "./Skills";
import { TemplatePage, ReportPage } from "./TemplatePage";
import { isSkillPage, skillId } from "./skillCatalog";
import { components, isPrototype, exampleIds, isCategory, isComponent, isPage, isTemplate, pages, type PageId } from "./catalog";
import { Navigation } from "./Navigation";
import { Modal, SearchBody } from "./dialogs";
import { applyTheme, initialTheme, ThemeSwitcher } from "./theme";
import "../src/styles/index.css";
import "./site.css";
import "./advanced.css";
import "./resources.css";

const skillRedirects = new Map<string, PageId>([
  ["#skills/html-prototype", "skills/prototype-design"],
  ["#skills/rapid-engineering", "skills/rapid-app-engineering"],
]);

function currentPage(): PageId {
  // Keep old bookmarks working without adding extra catalog entries or history steps.
  const redirect = skillRedirects.get(window.location.hash);
  if (redirect) window.history.replaceState(window.history.state, "", "#" + redirect);
  const value = window.location.hash.slice(1);
  return isPage(value) ? value : "overview";
}

const initialPage = currentPage();

function Brand() {
  return <a className="lab-brand" href="#overview">
    <img src={import.meta.env.BASE_URL + "ui-mark.svg"} alt="" width="34" height="34" /><b>团队资源库</b>
  </a>;
}

function Breadcrumb({ page }: { page: PageId }) {
  const parent = isComponent(page) ? components[page].group : isCategory(page) ? "components" :
    isPrototype(page) || exampleIds.some(id => id === page) ? "examples" : isSkillPage(page) ? "skills" : "overview";
  return <div className="lab-crumb">
    <a href={"#" + parent}>{page === "overview" ? "团队资源库" : pages[parent].label}</a>
    <ChevronRight size={14} /><b>{pages[page].label}</b>
  </div>;
}

function App() {
  const [page, setPage] = useState(initialPage);
  const [dialog, setDialog] = useState<"search" | "nav" | null>(null);
  const [wide, setWide] = useState(false);
  const [theme, setTheme] = useState(initialTheme);
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const hash = () => {
      const next = currentPage();
      setPage(next);
      setDialog(null);
      if ((page === "skills" || isSkillPage(page)) && (next === "skills" || isSkillPage(next))) return;
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector('[role=dialog]:not([data-docked=true])') && !dialog) return;
        e.preventDefault();
        setDialog(d => d === "search" ? null : "search");
      }
    }
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", shortcut);
    return () => { window.removeEventListener("hashchange", hash); window.removeEventListener("keydown", shortcut); };
  }, [dialog, page]);
  useEffect(() => { document.title = (isComponent(page) ? components[page].en + " " : "") + pages[page].label + " · 团队资源库"; }, [page]);
  const close = () => setDialog(null);
  const go = (id: PageId) => {
    // Only a history entry opened from the catalog may go back when the drawer closes.
    if (isSkillPage(id) && (page === "skills" || isSkillPage(page))) {
      if (page === "skills") window.history.pushState({ fromSkillGallery: true }, "", "#" + id);
      else window.history.replaceState(window.history.state, "", "#" + id);
      setPage(id);
    } else window.location.hash = id;
    close();
  };
  return <div className="lab-layout" data-wide={wide}>
    <a className="lab-skip" href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus(); }}>跳转到内容</a>
    <aside className="lab-sidebar"><Brand />
      <button className="lab-search-trigger" onClick={() => setDialog("search")}>
        <Search size={16} /><span>搜索团队资源</span><kbd>{/Mac/i.test(navigator.platform) ? "⌘" : "Ctrl"} K</kbd>
      </button>
      <Navigation key={page} page={page} />
    </aside>
    <div className="lab-frame" data-skill-open={isSkillPage(page)}>
      <header className="lab-topbar">
        <button className="lab-mobile-menu lab-icon-button" onClick={() => setDialog("nav")} aria-label="打开导航"><Menu size={19} /></button>
        <button className="lab-sidebar-toggle lab-icon-button" aria-expanded={!wide} aria-label={wide ? "展开侧栏" : "收起侧栏"}
          onClick={() => setWide(!wide)}><PanelLeft size={17} /></button>
        <Breadcrumb page={page} />
        <div className="lab-tools">
          <ThemeSwitcher value={theme} change={setTheme} />
          <a className="lab-top-link" href="#guide"><BookOpen size={16} />接入指南<ArrowUpRight size={14} /></a>
          <button className="lab-mobile-search lab-icon-button" onClick={() => setDialog("search")} aria-label="搜索团队资源"><Search size={18} /></button>
        </div>
      </header>
      <main className="lab-main" id="main-content" ref={main} tabIndex={-1}>
        {page === "overview" && <Overview />}
        {(page === "skills" || isSkillPage(page)) && <Skills selectSkill={go} selected={isSkillPage(page) ? skillId(page) : undefined} />}
        {page === "examples" && <Examples />}
        {isPrototype(page) && <PrototypePage key={page} id={page} />}
        {page === "foundations" && <Foundations theme={theme} changeTheme={setTheme} />}
        {page === "guide" && <Guide theme={theme} />}
        {(page === "components" || isCategory(page)) && <ComponentIndex category={isCategory(page) ? page : undefined} />}
        {isComponent(page) && <ComponentPage key={page} id={page} theme={theme} />}
        {page === "report" && <ReportPage theme={theme} />}
        {isTemplate(page) && <TemplatePage key={page} id={page} theme={theme} />}
      </main>
    </div>
    <Dialog.Root open={dialog !== null} onOpenChange={open => { if (!open) close(); }}>
      {dialog && <Modal title={dialog === "search" ? "搜索团队资源" : "团队资源导航"} close={close}>
        {dialog === "search" ? <SearchBody go={go} /> : <Navigation key={page} page={page} done={close} />}
      </Modal>}
    </Dialog.Root>
  </div>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
