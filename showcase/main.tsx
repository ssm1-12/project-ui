import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Dialog } from "radix-ui";
import { ArrowUpRight, BookOpen, ChevronRight, Menu, PanelLeft, Search } from "lucide-react";
import { Foundations, Guide } from "./Docs";
import { Overview, ComponentIndex, ComponentPage } from "./Overview";
import { TemplatePage, ReportPage } from "./TemplatePage";
import {
  categoryIds, componentIds, components, isCategory, isComponent, isPage, isTemplate,
  pages, exampleIds, type PageId, type Category,
} from "./catalog";
import { Modal, SearchBody } from "./dialogs";
import { applyTheme, initialTheme, ThemeSwitcher } from "./theme";
import "../src/styles/index.css";
import "./site.css";
import "./advanced.css";

function currentPage(): PageId {
  const value = window.location.hash.slice(1);
  return isPage(value) ? value : "overview";
}

function Navigation({ page, done }: { page: PageId; done?: () => void }) {
  const active = isComponent(page) ? components[page].group : isCategory(page) ? page : null;
  const navigation = useRef<HTMLElement>(null);
  const [overrides, setOverrides] = useState<Partial<Record<Category, boolean>>>({});
  const expanded = (id: Category) => overrides[id] ?? (active === id || (page === "overview" && id === "select"));
  useLayoutEffect(() => {
    if (active && overrides[active] === false) {
      setOverrides(previous => ({ ...previous, [active]: undefined }));
    }
    const nav = navigation.current;
    const scroll = nav?.closest(".lab-sidebar");
    const link = nav?.querySelector('[aria-current="page"]');
    if (link && scroll) {
      const rect = link.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > scroll.clientHeight) link.scrollIntoView({ block: "nearest" });
    }
  }, [page, active]);

  function link(id: PageId) {
    const { label, icon: Icon } = pages[id];
    return <a href={"#" + id} key={id} aria-current={id === page ? "page" : undefined}
      data-open={active === id} onClick={() => {
        if (isCategory(id)) setOverrides(previous => ({ ...previous, [id]: undefined }));
        done?.();
      }}>
      <Icon size={17} aria-hidden />{isComponent(id) ? <><span lang="en">{components[id].en}</span><span>{label}</span></> : label}
      {id === "components" && <small>{componentIds.length}</small>}
    </a>;
  }
  return <nav ref={navigation} className="lab-navigation" aria-label="组件库导航">
    <section>{link("overview")}{link("foundations")}</section>
    <section><h2>组件</h2>{link("components")}
      {categoryIds.map(id => <div key={id}>
        <div className="lab-nav-group">{link(id)}
          <button type="button" aria-expanded={expanded(id)} aria-label={(expanded(id) ? "收起" : "展开") + pages[id].label}
            onClick={() => setOverrides({ ...overrides, [id]: !expanded(id) })}>
            <ChevronRight size={14} />
          </button>
        </div>
        {expanded(id) && <div className="lab-subnav">{componentIds.filter(key => components[key].group === id).map(link)}</div>}
      </div>)}
    </section>
    <section><h2>页面示例</h2>{exampleIds.map(link)}</section>
    <section><h2>开发</h2>{link("guide")}</section>
  </nav>;
}

function Brand() {
  return <a className="lab-brand" href="#overview">
    <img src={import.meta.env.BASE_URL + "ui-mark.svg"} alt="" width="34" height="34" /><b>UI 组件库</b>
  </a>;
}

function Breadcrumb({ page }: { page: PageId }) {
  const parent = isComponent(page) ? components[page].group : isCategory(page) ? "components" : "overview";
  return <div className="lab-crumb">
    <a href={"#" + parent}>{page === "overview" ? "组件库" : pages[parent].label}</a>
    <ChevronRight size={14} /><b>{pages[page].label}</b>
  </div>;
}

function App() {
  const [page, setPage] = useState(currentPage);
  const [dialog, setDialog] = useState<"search" | "nav" | null>(null);
  const [wide, setWide] = useState(false);
  const [theme, setTheme] = useState(initialTheme);
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => applyTheme(theme), [theme]);
  useEffect(() => {
    const hash = () => {
      setPage(currentPage());
      setDialog(null);
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (document.querySelector('[role=dialog]') && !dialog) return;
        e.preventDefault();
        setDialog(d => d === "search" ? null : "search");
      }
    }
    window.addEventListener("hashchange", hash);
    window.addEventListener("keydown", shortcut);
    return () => { window.removeEventListener("hashchange", hash); window.removeEventListener("keydown", shortcut); };
  }, [dialog]);
  useEffect(() => { document.title = (isComponent(page) ? components[page].en + " " : "") + pages[page].label + " · UI 组件库"; }, [page]);
  const close = () => setDialog(null);
  const go = (id: PageId) => { window.location.hash = id; close(); };
  return <div className="lab-layout" data-wide={wide}>
    <a className="lab-skip" href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus(); }}>跳转到内容</a>
    <aside className="lab-sidebar"><Brand />
      <button className="lab-search-trigger" onClick={() => setDialog("search")}>
        <Search size={16} /><span>搜索组件和示例</span><kbd>{/Mac/i.test(navigator.platform) ? "⌘" : "Ctrl"} K</kbd>
      </button>
      <Navigation page={page} />
    </aside>
    <div className="lab-frame">
      <header className="lab-topbar">
        <button className="lab-mobile-menu lab-icon-button" onClick={() => setDialog("nav")} aria-label="打开导航"><Menu size={19} /></button>
        <button className="lab-sidebar-toggle lab-icon-button" aria-expanded={!wide} aria-label={wide ? "展开侧栏" : "收起侧栏"}
          onClick={() => setWide(!wide)}><PanelLeft size={17} /></button>
        <Breadcrumb page={page} />
        <div className="lab-tools">
          <ThemeSwitcher value={theme} change={setTheme} />
          <a className="lab-top-link" href="#guide"><BookOpen size={16} />接入指南<ArrowUpRight size={14} /></a>
          <button className="lab-mobile-search lab-icon-button" onClick={() => setDialog("search")} aria-label="搜索组件和示例"><Search size={18} /></button>
        </div>
      </header>
      <main className="lab-main" id="main-content" ref={main} tabIndex={-1}>
        {page === "overview" && <Overview />}
        {page === "foundations" && <Foundations theme={theme} changeTheme={setTheme} />}
        {page === "guide" && <Guide theme={theme} />}
        {(page === "components" || isCategory(page)) && <ComponentIndex category={isCategory(page) ? page : undefined} />}
        {isComponent(page) && <ComponentPage key={page} id={page} theme={theme} />}
        {page === "report" && <ReportPage theme={theme} />}
        {isTemplate(page) && <TemplatePage key={page} id={page} theme={theme} />}
      </main>
    </div>
    <Dialog.Root open={dialog !== null} onOpenChange={open => { if (!open) close(); }}>
      {dialog && <Modal title={dialog === "search" ? "搜索组件和示例" : "组件库导航"} close={close}>
        {dialog === "search" ? <SearchBody go={go} /> : <Navigation page={page} done={close} />}
      </Modal>}
    </Dialog.Root>
  </div>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
