import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, ClipboardList, Coffee, Palette, Store } from "lucide-react";
import "./design-example.css";

// A small slice of each case keeps the decision and its result visible together.
const cases = [
  { label: "看板下钻", target: "#portfolio", reason: "保留板块和状态，省去二次筛选。" },
  { label: "方案试选", target: "#studio", reason: "固定形象和场景，方便比较配色。" },
];
const statuses = [
  { label: "已延期", projects: ["南桥体验店开业", "社区提货点扩容"] },
  { label: "需关注", projects: ["湖滨店空间改造"] },
];
const palettes = [
  { label: "蜜橙", color: "#ff8d36" },
  { label: "青柚", color: "#8fc966" },
];

function Cup({ color }: { color: string }) {
  return <svg className="sk-cup" viewBox="0 0 72 72" aria-hidden="true" strokeLinejoin="round">
    <ellipse cx="36" cy="66" rx="22" ry="3" fill="#e6e9ec" />
    <path d="M13 12h46l-6 50q-17 6-34 0Z" fill="#fffdf7" stroke="#bfc4ca" />
    <path d="M14 22q22 5 44 0l-4 30q-18 5-36 0Z" fill={color} fillOpacity=".34" />
    <path d="M23 30l7 4q6-2 12 0l7-4-1 10q0 10-12 10T24 40Z" fill={color} stroke="#55402b" />
    <path d="M25 41q5-5 11 1 6-6 11-1-1 8-11 8t-11-8" fill="white" />
    <path d="M31 39v1m10-1v1m-6 4h2" stroke="#382f28" strokeLinecap="round" strokeWidth="2" />
    <path d="M10 10h4l3-6h38l3 6h4v5H10Z" fill="#31594b" />
  </svg>;
}

export function DesignExample() {
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState(statuses[0]);
  const [palette, setPalette] = useState(palettes[0]);
  const item = cases[index];
  const dashboard = item.target === "#portfolio";

  return <section className="sk-design-example" aria-label="原型设计示例">
    <div className="lab-skill-row">
      <h2>设计示例</h2>
      <div className="lab-preview-switch" role="group" aria-label="设计示例">
        {cases.map((c, i) => <button key={c.target} type="button" aria-pressed={index === i}
          onClick={() => setIndex(i)}>{c.label}</button>)}
      </div>
    </div>
    <div className="sk-wireflow">
      {dashboard ? <div role="group" aria-label="选择项目状态">
        <strong><Store size={14} />零售拓展</strong>
        {statuses.map(s => <button key={s.label} type="button" aria-pressed={s === status}
          onClick={() => setStatus(s)}>
          {s.label}<b>{s.projects.length}</b>
        </button>)}
      </div> : <div role="group" aria-label="选择小狐狸配色">
        <strong><Palette size={14} />小狐狸</strong>
        {palettes.map(p => <button key={p.label} type="button" aria-pressed={p === palette}
          onClick={() => setPalette(p)}>
          <i style={{ backgroundColor: p.color }} />{p.label}{p === palette && <Check size={14} />}
        </button>)}
      </div>}
      <ArrowRight size={19} aria-hidden />
      <div role="status" aria-atomic="true">
        {dashboard ? <>
          <strong><ClipboardList size={14} />项目清单<b>{status.projects.length}</b></strong>
          {status.projects.map(name => <span key={name}>{name}</span>)}
        </> : <>
          <strong><Coffee size={14} />随行纸杯<span className="lab-sr">小狐狸 · {palette.label}</span></strong>
          <Cup color={palette.color} />
        </>}
      </div>
    </div>
    <div className="lab-skill-row">
      <p>{item.reason}</p>
      <a href={item.target}>查看案例<ArrowUpRight size={14} /></a>
    </div>
  </section>;
}
