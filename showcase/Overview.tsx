import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Layers3 } from "lucide-react";
import { Demo, WindowBar } from "./Demos";
import { pages, templateIds, templateInfo, type TemplateId } from "./catalog";

function ColorDeck() {
  return <div className="lab-color-deck" aria-hidden="true">
    <div className="lab-deck-card deck-ink"><div className="deck-face"><img src={import.meta.env.BASE_URL + "fusion-mark.svg"} alt="" /></div>
      <div className="deck-caption"><b>Fusion Ink</b><code>#1B1B1B</code></div></div>
    <div className="lab-deck-card deck-yellow"><div className="deck-face"><Layers3 strokeWidth={1.3} /></div>
      <div className="deck-caption"><b>Fusion Yellow</b><code>#FBCE07</code></div></div>
  </div>;
}

function Thumbnail({ id }: { id: TemplateId }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    if (!frame.current) return;
    const outer = frame.current;
    const fit = () => setScale((outer.clientWidth - 2) / 1200);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);
  return <div className={"lab-thumbnail thumb-" + id} aria-hidden="true" inert>
    <div className="lab-thumb-window" ref={frame}><div className="lab-thumb-content" style={{ transform: "scale(" + scale + ")" }}>
      <WindowBar id={id} /><Demo id={id} miniature />
    </div></div>
  </div>;
}

export function Overview() {
  const catalog = useRef<HTMLElement>(null);
  return <>
    <section className="lab-hero"><div className="lab-hero-copy">
      <p className="lab-eyebrow"><span className="lab-kicker-line" />PROJECT FUSION</p>
      <h1>前端模板库</h1>
      <p className="lab-hero-intro">复用 Project Fusion 的组件和页面模板，搭建项目管理工作区。</p>
      <div className="lab-hero-actions"><button className="lab-primary" onClick={() => {
        catalog.current?.focus({ preventScroll: true }); catalog.current?.scrollIntoView({ block: "start", behavior: "instant" });
      }}>浏览页面模板 <ArrowDown size={15} /></button><a className="lab-text-action" href="#foundations">设计基础 <ArrowUpRight size={14} /></a></div>
    </div><ColorDeck /></section>
    <section className="lab-catalog" ref={catalog} tabIndex={-1}><div className="lab-section-heading">
      <h2>页面模板</h2><span>{templateIds.length} 个模板</span>
    </div><div className="lab-card-grid">{templateIds.map((id) => {
      const { label, en, icon: Icon } = pages[id];
      return <article key={id} className="lab-gallery-card">
        <Thumbnail id={id} />
        <div className="lab-gallery-body"><div className="lab-gallery-title"><span className="lab-card-icon"><Icon size={17} /></span>
          <h3><a href={"#" + id}>{label}</a></h3><span className="lab-card-arrow"><ArrowRight size={18} /></span></div>
          <p>{templateInfo[id].summary}</p><small>{en}</small></div>
      </article>;
    })}</div></section>
  </>;
}
