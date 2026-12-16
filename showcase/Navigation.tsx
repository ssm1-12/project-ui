import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Layers3, PanelsTopLeft, Workflow } from "lucide-react";
import {
  categoryIds, componentIds, components, exampleIds, isCategory, isComponent, pages, prototypeIds,
  type Category, type PageId,
} from "./catalog";
import { isSkillPage, skillIds } from "./skillCatalog";
import "./navigation.css";

const modules = [
  { id: "ui", name: "UI 组件库", en: "Components", icon: Layers3, count: componentIds.length,
    links: ["components", "foundations", ...categoryIds, "guide"] },
  { id: "examples", name: "页面示例", en: "Examples", icon: PanelsTopLeft, count: exampleIds.length + prototypeIds.length,
    links: ["examples", ...prototypeIds, ...exampleIds] },
  { id: "tools", name: "团队技能", en: "Skills", icon: Workflow, count: skillIds.length,
    links: ["skills"] },
] as const;

// Opening a group only changes navigation. Following a link resets the path to that page.
export function Navigation({ page, done }: { page: PageId; done?: () => void }) {
  const prefix = useId();
  const nav = useRef<HTMLElement>(null);
  const active = isSkillPage(page) ? "skills" : isComponent(page) ? components[page].group : page;
  const current = modules.find(group => group.links.some(link => link === active))?.id;
  const [opened, setOpened] = useState(current);
  const [category, setCategory] = useState<Category | undefined>(isCategory(active) ? active : undefined);

  useLayoutEffect(() => {
    const sidebar = nav.current?.closest(".lab-sidebar");
    const link = nav.current?.querySelector('[aria-current="page"]');
    if (link && sidebar?.clientHeight) {
      const rect = link.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > sidebar.clientHeight) link.scrollIntoView({ block: "nearest" });
    }
  }, [page]);

  function link(id: PageId) {
    const { label, icon: Icon } = pages[id];
    return <a href={"#" + id} key={id} aria-current={id === page || (id === "skills" && isSkillPage(page)) ? "page" : undefined}
      data-active={active === id} onClick={() => {
        if (isCategory(id)) setCategory(id);
        done?.();
      }}>
      {isComponent(id) ? <><span lang="en">{components[id].en}</span><span>{label}</span></> :
        <><Icon size={16} aria-hidden />{label}</>}
    </a>;
  }

  function entry(id: PageId) {
    if (id === prototypeIds[0] || id === exampleIds[0]) {
      return <div key={id}><div className="lab-nav-caption">{id === prototypeIds[0] ? "交互原型" : "React 示例"}</div>{link(id)}</div>;
    }
    if (!isCategory(id)) return link(id);
    const expanded = category === id;
    return <div className="lab-nav-category" key={id}>
      <div className="lab-category-row">
        {link(id)}
        <button type="button" aria-expanded={expanded} aria-controls={prefix + id}
          aria-label={(expanded ? "收起" : "展开") + pages[id].label}
          onClick={() => setCategory(expanded ? undefined : id)}>
          <ChevronRight size={14} />
        </button>
      </div>
      <div id={prefix + id} hidden={!expanded} className="lab-subnav">
        {expanded && componentIds.filter(key => components[key].group === id).map(link)}
      </div>
    </div>;
  }

  return <nav ref={nav} className="lab-navigation" aria-label="团队资源导航">
    {link("overview")}
    {modules.map(({ id, icon: Icon, name, en, count, links }) => {
      const expanded = id === opened;
      return <section key={id} className="lab-module" data-module={id}
        data-current={id === current} data-expanded={expanded}>
        <h2>
          <button type="button" className="lab-module-trigger" aria-expanded={expanded}
            aria-controls={prefix + id} onClick={() => setOpened(expanded ? undefined : id)}>
            <span className="lab-module-mark"><Icon size={19} strokeWidth={1.8} aria-hidden /></span>
            <span className="lab-module-title">{name}<small lang="en">{en}</small></span>
            <span className="lab-module-count">{count}</span>
            <ChevronDown size={15} aria-hidden />
          </button>
        </h2>
        <div className="lab-module-links" id={prefix + id} hidden={!expanded}>
          {expanded && links.map(entry)}
        </div>
      </section>;
    })}
  </nav>;
}
