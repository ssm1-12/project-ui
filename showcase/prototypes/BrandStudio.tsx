import { useId, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Bookmark, Check, RotateCcw, Shuffle, X } from "lucide-react";
import "./brand-studio.css";

const characters = [
  { id: "fox", name: "栗栗", kind: "小狐狸" },
  { id: "rabbit", name: "桃桃", kind: "小兔子" },
  { id: "bear", name: "团团", kind: "小熊" },
] as const;
const palettes = [
  { name: "蜜橙", light: "#ffe594", base: "#ff8d36", shade: "#cb401b", ink: "#9b341c", paper: "#fff4d5", sun: "#ffd463" },
  { name: "青柚", light: "#ebf8a1", base: "#8fc966", shade: "#30855f", ink: "#20694e", paper: "#ecf7df", sun: "#c6eaa1" },
  { name: "蓝莓", light: "#dcdfff", base: "#8a9df8", shade: "#524ab9", ink: "#483b9a", paper: "#efefff", sun: "#c9cfff" },
  { name: "莓果", light: "#ffddda", base: "#ff8496", shade: "#c44063", ink: "#9b2854", paper: "#ffedef", sun: "#ffc6cb" },
] as const;
const scenes = [
  { id: "cup", name: "随行纸杯" },
  { id: "bag", name: "帆布手袋" },
  { id: "sticker", name: "手账贴纸" },
] as const;
type Design = { animal: number; color: number };
type Scene = typeof scenes[number]["id"];
const same = (a: Design, b: Design) => a.animal === b.animal && a.color === b.color;

function Mascot({ design, portrait = false }: { design: Design; portrait?: boolean }) {
  const id = useId();
  const kind = characters[design.animal].id;
  const tone = palettes[design.color];
  const fur = "url(#" + id + "-fur)";
  const cream = "url(#" + id + "-cream)";
  const eye = "url(#" + id + "-eye)";
  const sides = [0, 1];
  const ear = {
    fox: "M79 145C67 121 61 53 79 42C96 31 147 68 158 91Z",
    rabbit: "M106 112C80 77 76 22 98 15C125 6 152 61 149 102Z",
    bear: "M91 137C42 108 79 31 128 60C148 71 149 91 150 100Z",
  }[kind];
  return <svg viewBox={portrait ? "36 5 288 260" : "0 0 360 360"} aria-hidden="true" className="grove-mascot">
    <defs>
      <radialGradient id={id + "-fur"} cx=".37" cy=".09" r=".93">
        <stop stopColor={tone.light}/><stop offset=".51" stopColor={tone.base}/><stop offset="1" stopColor={tone.shade}/>
      </radialGradient>
      <radialGradient id={id + "-cream"} cx=".39" cy=".25" r=".83">
        <stop stopColor="#fff"/><stop offset=".7" stopColor="#fff6e4"/><stop offset="1" stopColor="#f1ceac"/>
      </radialGradient>
      <linearGradient id={id + "-eye"} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#2a171e"/><stop offset=".6" stopColor="#482223"/><stop offset="1" stopColor="#b96939"/>
      </linearGradient>
    </defs>
    {!portrait && <g stroke={tone.ink} strokeWidth="2.6" strokeLinejoin="round">
      {kind === "fox" && <g>
        <path fill={fur} d="M204 279C296 299 256 211 325 177C296 212 352 235 312 293C288 327 228 326 204 299Z"/>
        <path fill={cream} d="M284 232Q294 196 325 177C305 201 322 221 325 247L308 235L302 249Z"/>
      </g>}
      <path fill={fur} d="M125 230C97 268 116 320 179 320S262 274 229 229Z"/>
      <ellipse cx="179" cy="273" rx="40" ry="37" stroke="none" fill={cream}/>
      {sides.map(right => <g key={right} transform={right ? "translate(360 0) scale(-1 1)" : undefined}>
        <ellipse cx="137" cy="309" rx="32" ry="20" transform="rotate(-12 137 309)" fill={cream}/>
        <path d="M120 310q7 -8 14 -3" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none"/>
      </g>)}
      <path d="M145 229C111 214 94 211 72 191L54 214C71 248 93 264 123 263" fill={fur}/>
      <path d="M54 225C41 220 29 212 31 201Q32 194 42 195C31 180 43 173 52 182C51 167 65 165 70 183C78 171 89 181 83 194C99 198 83 228 54 225Z" fill={cream}/>
      <g fill="#f5a599" stroke="none" transform="rotate(-15 60 205)">
        <ellipse cx="60" cy="208" rx="10" ry="7"/><circle cx="48" cy="195" r="3.3"/>
        <circle cx="60" cy="190" r="3.5"/><circle cx="72" cy="195" r="3.3"/>
      </g>
      <path d="M221 226C262 234 277 286 246 288C233 289 225 278 218 257" fill={fur}/>
      <ellipse cx="244" cy="280" rx="18" ry="16" fill={cream}/>
      <path fill="#26694e" stroke="#174532" d="M193 241L230 266L223 279L210 277L209 286L181 246Z"/>
      <path fill="#428361" stroke="#174532" d="M119 215Q180 237 233 215L234 239Q180 264 118 240Z"/>
      <circle cx="200" cy="246" r="11" fill="#ffd348" stroke="#87501d"/>
      <path d="M196 246h8M200 242v8" fill="none" stroke="white" strokeLinecap="round"/>
    </g>}
    <g transform="rotate(-5 180 171)" strokeLinejoin="round" strokeLinecap="round">
      {sides.map(right => <g key={right} transform={right ? "translate(360 0) scale(-1 1)" : undefined}>
        <path d={ear} fill={fur} stroke={tone.ink} strokeWidth="3"/>
        <path d={ear} fill="#ffb399" stroke="#cd634e" strokeWidth="3" transform="translate(112 98) scale(.60 .7) translate(-112 -98)"/>
      </g>)}
      <path fill={fur} stroke={tone.ink} strokeWidth="3" d="M81 133C94 93 133 77 180 77S267 93 279 133C286 156 309 169 292 200C273 233 228 241 180 241S87 233 68 200C51 169 74 156 81 133Z"/>
      <path d="M98 134Q116 94 167 94" stroke="#fff" strokeOpacity=".36" strokeWidth="7" fill="none"/>
      <path d={kind === "fox"
        ? "M70 174C74 138 121 116 163 149Q180 166 197 149C239 116 286 138 290 174C291 222 231 236 180 236C129 236 69 222 70 174"
        : "M82 177C82 133 139 121 180 121S278 133 278 177C278 219 232 236 180 236S82 219 82 177"} fill={cream}/>
      <g fill="#66a45b" stroke="#316343" strokeWidth="2">
        <path d="M179 84Q147 86 139 54Q175 51 179 84"/>
        <path d="M180 84Q175 41 218 40Q219 80 180 84" fill="#3f8f5e"/>
        <path d="M180 90Q180 72 201 56" strokeWidth="3" fill="none"/>
      </g>
      {[128,232].map((x,i)=><g key={x} transform={"translate(" + x + " 172)"}>
        <path d="M-11 -28q9 -8 21 -1" stroke="#77392d" strokeWidth="4" fill="none"/>
        <ellipse rx="14" ry="19" fill={eye}/>
        <circle cx="-5" cy="-8" r="5" fill="white"/><circle cx="6" cy="9" r="2.5" fill="#ffe8b6"/>
        <ellipse cx={i ? 12 : -12} cy="23" rx="14" ry="7" fill="#ff9b89" opacity=".85"/>
      </g>)}
      <path fill={eye} d="M171 177Q180 172 189 177C191 184 183 188 180 188S169 183 171 177"/>
      <path fill="#642628" d="M165 194Q180 201 195 194Q192 214 180 214Q168 214 165 194"/>
      <path fill="#ff9185" d="M171 206Q180 200 189 206Q180 219 171 206"/>
    </g>
  </svg>;
}

function Product({ design, scene }: { design: Design; scene: Scene }) {
  const color = palettes[design.color];
  const id = useId();
  const paper = "url(#" + id + ")";
  return <svg className="grove-product" viewBox="0 0 360 360" aria-hidden="true">
    <defs>
      <linearGradient id={id}>
        <stop stopColor="#eddfc8"/><stop offset=".22" stopColor="#fffef6"/>
        <stop offset=".7" stopColor="#fff8e8"/><stop offset="1" stopColor="#dfc8aa"/>
      </linearGradient>
    </defs>
    {scene === "cup" && <g transform="rotate(8 180 180)">
      <path d="M82 80L111 316Q180 335 249 316L278 80Z" fill={paper} stroke="#cbad8a" strokeWidth="2"/>
      <path d="M90 139Q180 160 270 139L254 273Q180 295 106 273Z" fill={color.sun}/>
      <path d="M88 69L96 40Q180 16 264 40L272 69" fill="#3c7055"/>
      <rect x="73" y="60" width="214" height="29" rx="10" fill="#224d3b"/>
      <path d="M83 89H277L275 98H85" opacity=".13"/>
      <g transform="translate(100 126) scale(.45)"><Mascot design={design}/></g>
    </g>}
    {scene === "bag" && <g transform="rotate(-6 180 180)">
      <path d="M130 123C105 -17 255 -17 230 123" fill="none" stroke="#b09a77" strokeWidth="18"/>
      <path d="M130 123C105 -17 255 -17 230 123" fill="none" stroke="#f9ebce" strokeWidth="14"/>
      <path d="M59 103H302L319 302Q311 325 283 325H77Q49 326 41 302Z" stroke="#beac92" strokeWidth="2" fill={paper}/>
      <path d="M60 119H300M57 303H303" stroke="#bba178" strokeDasharray="4 4" fill="none"/>
      <g transform="translate(87 118) scale(.52)"><Mascot design={design}/></g>
    </g>}
    {scene === "sticker" && <g transform="rotate(-9 180 180)">
      <rect x="48" y="48" width="264" height="264" rx="76" fill={color.sun} stroke="#fff" strokeWidth="20"/>
      <g transform="translate(46 44) scale(.75)"><Mascot design={design}/></g>
    </g>}
  </svg>;
}

export function BrandStudio() {
  const [design, setDesign] = useState<Design>({ animal: 0, color: 0 });
  const [scene, setScene] = useState<Scene>();
  const [saved, setSaved] = useState<Design[]>([]);
  const [opened, setOpened] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const savedToggle = useRef<HTMLButtonElement>(null);
  const collection = useId();
  const person = characters[design.animal];
  const palette = palettes[design.color];
  const collected = saved.some(s => same(s, design));
  const sceneName = scenes.find(s => s.id === scene)?.name;
  function applyScene(next?: Scene) {
    setScene(next);
    stage.current?.scrollIntoView({ block: "nearest" });
  }
  function shuffle() {
    const index = design.animal * palettes.length + design.color;
    const size = characters.length * palettes.length;
    const next = (index + 1 + Math.floor(Math.random() * (size - 1))) % size;
    setDesign({ animal: Math.floor(next / palettes.length), color: next % palettes.length });
  }
  return <div className="grove" style={{
    "--grove-ink": palette.ink, "--grove-sun": palette.sun, "--grove-paper": palette.paper,
  } as CSSProperties}>
    <div className="grove-bar">
      <span className="grove-sign">
        <svg viewBox="0 0 32 36" width="28" height="32" aria-hidden="true">
          <path d="M16 12Q5 13 4 2Q16 2 16 12M16 12Q17 0 30 1Q29 13 16 12" fill="#417658"/>
          <path d="M16 14C-4 7 -2 35 16 35S36 8 16 14" fill="#ef7035"/>
          <path d="M8 23Q12 32 22 28" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        </svg>
        果屿 <span>品牌共创室</span>
      </span>
      <button type="button" ref={savedToggle} aria-controls={collection} aria-expanded={opened} onClick={() => setOpened(!opened)}>
        <Bookmark size={15} />我的方案 <b>{saved.length}</b>
      </button>
    </div>
    <div id={collection} className="grove-saved" hidden={!opened}>
      {!saved.length && <span>还没有收藏的方案</span>}
      {saved.map(s => {
        const label = characters[s.animal].name + " · " + palettes[s.color].name;
        return <div key={label}>
          <button type="button" aria-pressed={same(s, design)} onClick={() => setDesign(s)}>
            <Mascot design={s} portrait/>{label}
          </button>
          <button type="button" aria-label={"移除" + label} onClick={() => {
            setSaved(saved.filter(d => !same(s, d)));
            savedToggle.current?.focus({ preventScroll: true });
          }}>
            <X size={14}/>
          </button>
        </div>;
      })}
    </div>
    <div className="grove-canvas">
      <div className="grove-hero">
        <div className="grove-studio">
          <span className="grove-eyebrow">GUOYU · MASCOT STUDIO</span>
          <h2>嗨，我是<em>{person.name}</em></h2>
          <div className="grove-options" role="group" aria-label="选择形象">
            {characters.map((c, animal) => <button type="button" key={c.id} aria-pressed={design.animal === animal}
              onClick={() => setDesign({ ...design, animal })}>
              <Mascot design={{ animal, color: design.color }} portrait/>{c.kind}
            </button>)}
          </div>
          <div className="grove-colors" role="group" aria-label="切换配色">
            {palettes.map((p, color) => <button type="button" key={p.name} aria-pressed={design.color === color}
              aria-label={p.name} title={p.name} style={{ color: p.ink }} onClick={() => setDesign({ ...design, color })}>
              <span style={{ backgroundColor: p.base }}>{design.color === color && <Check size={15}/>}</span>
            </button>)}
            <span>{palette.name}</span>
          </div>
          <div className="grove-actions">
            <button type="button" aria-pressed={collected}
              onClick={() => setSaved(collected ? saved.filter(s => !same(s, design)) : [...saved, design])}>
              <Bookmark size={16} fill={collected ? "currentColor" : "none"}/>{collected ? "取消收藏" : "收藏方案"}
            </button>
            <button type="button" onClick={shuffle}><Shuffle size={16}/>随机搭配</button>
          </div>
        </div>
        <div className="grove-stage" ref={stage}>
          <div className="grove-orbit" aria-hidden="true"/>
          <svg className="grove-glints" viewBox="0 0 420 360" aria-hidden="true" fill="currentColor">
            <path d="M49 52Q50 70 69 72Q50 73 49 92Q47 74 29 72Q47 70 49 52M378 245Q378 259 392 260Q378 262 378 275Q376 262 364 260Q376 259 378 245"/>
            <circle cx="358" cy="86" r="6"/><circle cx="67" cy="275" r="4"/>
            <path fill="#fff" d="M344 113Q344 128 359 129Q344 129 344 145Q342 130 329 129Q342 127 344 113M92 282L96 292L106 295L96 298L92 308L88 298L78 295L88 292Z"/>
          </svg>
          <div className="grove-visual" role="img" aria-label={person.name + " · " + palette.name + " · " + (sceneName ?? "吉祥物")}>
            {scene ? <Product design={design} scene={scene}/> : <Mascot design={design}/>}
          </div>
          {scene && <button type="button" className="grove-back" onClick={() => applyScene()}><RotateCcw size={14}/>返回形象</button>}
        </div>
      </div>
      <h3>应用场景</h3>
      <div className="grove-scenes">
        {scenes.map(s => <button type="button" key={s.id} aria-pressed={scene === s.id}
          onClick={() => applyScene(scene === s.id ? undefined : s.id)}>
          <Product design={design} scene={s.id}/><span>{s.name}</span>
          {scene === s.id ? <Check size={17}/> : <ArrowUpRight size={17}/>}
        </button>)}
      </div>
    </div>
  </div>;
}
