import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Folder, RotateCcw } from "lucide-react";
import { version } from "../package.json";
import { Button, Card, CardContent, CardHeader, CardTitle, Input, StatusTag } from "../src";
import { categories, categoryIds, componentIds, components, type ComponentId } from "./catalog";
import { CodeBlock } from "./dialogs";
import { Title } from "./TemplatePage";
import { themes, type Theme } from "./theme";
import "./docs.css";

const ExampleSource = lazy(() => import("./ExampleSource"));
const presets = Object.keys(themes) as Theme[];
const colors = [
  ["主题色", "primary"], ["强调色", "accent"], ["浅色背景", "primary-soft"], ["主色文字", "on-primary"],
  ["正文", "ink"], ["辅助文字", "muted"], ["链接", "link"], ["焦点", "focus"],
  ["画布", "canvas"], ["面板", "surface"], ["输入底色", "field"], ["边框", "border"],
];
const status = [
  ["正常", "green"], ["提醒", "yellow"], ["异常", "red"], ["完成", "blue"], ["未开始", "gray"],
];
const defaultRadii = { control: 8, panel: 12 };
const radiusLimits = { control: 16, panel: 28 };
type Radii = typeof defaultRadii;

function Swatch({ label, token, theme }: { label: string; token: string; theme: Theme }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [color, setColor] = useState("");
  const [result, setResult] = useState("");
  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(""), 1800);
    return () => window.clearTimeout(timer);
  }, [result]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const context = document.createElement("canvas").getContext("2d");
    if (!context) return;
    context.fillStyle = getComputedStyle(ref.current).backgroundColor;
    context.fillRect(0, 0, 1, 1);
    const channels = context.getImageData(0, 0, 1, 1).data;
    setColor("#" + [...channels.slice(0, 3)].map(c => c.toString(16).padStart(2, "0")).join("").toUpperCase());
    setResult("");
  }, [theme]);
  return <button className="lab-swatch" title={"复制 " + color} disabled={!color} onClick={async () => {
    try { await navigator.clipboard.writeText(color); setResult("已复制"); }
    catch { setResult("复制失败"); }
  }}>
    <span ref={ref} className="lab-swatch-color" style={{ background: "var(--ui-" + token + ")" }} />
    <span className="lab-swatch-name"><b>{label}</b><code>{color}</code>{result === "已复制" ? <Check size={14}/> : <Copy size={14}/>}</span>
    <code aria-live="polite">{result || "--ui-" + token}</code>
  </button>;
}

function themeCode(theme: Theme, radii: Radii) {
  const preset = themes[theme];
  return `/* <div className="ui-kit project-theme" data-ui-theme="${theme}"> */
.ui-kit.project-theme {
  --ui-primary: ${preset.color};
  --ui-on-primary: ${preset.ink};
  --ui-accent: ${preset.accent};
  --ui-control-radius: ${radii.control}px;
  --ui-radius: ${radii.panel}px;
}`;
}

function ThemeSample() {
  const original = "设计资源";
  const [name, setName] = useState(original);
  const [draft, setDraft] = useState("新版设计资源");
  const changed = draft.trim() !== name;
  return <Card className="lab-theme-card">
    <CardHeader>
      <CardTitle>
        <Folder size={18} aria-hidden />
        <span aria-live="polite">{name}</span>
        <StatusTag variant="soft" label={changed ? "待保存" : "已保存"}
          color={changed ? "var(--ui-light-yellow)" : "var(--ui-light-green)"} />
      </CardTitle>
    </CardHeader>
    <CardContent>
      <form onSubmit={event => {
        event.preventDefault();
        if (draft.trim()) { setName(draft.trim()); setDraft(draft.trim()); }
      }}>
        <label>文件夹名称
          <Input maxLength={32} placeholder="输入名称" value={draft} onChange={event => setDraft(event.target.value)} />
        </label>
        <div>
          <Button type="button" variant="outline" disabled={!changed && draft === name} onClick={() => setDraft(name)}>取消</Button>
          <Button type="submit" disabled={!changed || !draft.trim()}>保存名称</Button>
        </div>
      </form>
    </CardContent>
  </Card>;
}

export function Foundations({ theme, changeTheme }: { theme: Theme; changeTheme?: (theme: Theme) => void }) {
  const [radii, setRadii] = useState(defaultRadii);
  const shape = { "--ui-control-radius": radii.control + "px", "--ui-radius": radii.panel + "px" } as CSSProperties;
  return <>
    <Title title="样式基础" summary="选择主题，试调控件和面板的圆角，再复制当前配置到项目中。" />
    <section className="lab-theme-editor" aria-label="主题试用">
      <div className="lab-theme-settings">
        <div className="lab-doc-row"><h2>主题预设</h2><span>{themes[theme].name}</span></div>
        <div className="lab-theme-options" role="group" aria-label="选择主题预设">
          {presets.map(key => <button key={key} type="button" aria-label={"使用" + themes[key].name + "主题"}
            aria-pressed={theme === key} disabled={!changeTheme} onClick={() => changeTheme?.(key)}>
            <i style={{ background: `linear-gradient(120deg, ${themes[key].color} 68%, ${themes[key].accent} 68%)` }}>
              {theme === key && <Check size={16} strokeWidth={3} color={themes[key].ink} />}
            </i>{themes[key].name}
          </button>)}
        </div>
        <div className="lab-doc-row"><h2>圆角</h2>
          <button className="lab-tool" type="button" onClick={() => setRadii(defaultRadii)}><RotateCcw size={13}/>重置圆角</button>
        </div>
        {(["control", "panel"] as const).map(key => <label className="lab-theme-range" key={key}>
          {key === "control" ? "控件" : "面板"}
          <input type="range" min={0} max={radiusLimits[key]} value={radii[key]}
            style={{ "--fill": (100 * radii[key] / radiusLimits[key]) + "%" } as CSSProperties}
            aria-label={key === "control" ? "控件圆角" : "面板圆角"} aria-valuetext={radii[key] + " 像素"}
            onChange={event => setRadii({ ...radii, [key]: event.target.valueAsNumber })} />
          <code>{radii[key]} px</code>
        </label>)}
      </div>
      <div className="lab-theme-stage ui-kit" data-ui-theme={theme} style={shape}><ThemeSample /></div>
      <details className="lab-theme-export">
        <summary>查看并复制主题 CSS<ChevronDown size={16} /></summary>
        <CodeBlock name="theme.css" code={themeCode(theme, radii)} />
      </details>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>界面颜色</h2><span className="lab-doc-note">点击色卡复制色值</span></div>
      <div className="lab-swatches ui-kit" data-ui-theme={theme}>{colors.map(([label, token]) =>
        <Swatch key={token} label={label} token={token} theme={theme} />)}
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>状态颜色</h2></div>
      <div className="lab-status-row ui-kit">{status.map(([label, tone]) =>
        <div key={tone}><StatusTag color={"var(--ui-light-" + tone + ")"} label={label} /><code>--ui-light-{tone}</code></div>)}
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>排版与间距</h2></div>
      <div className="lab-style-grid ui-kit">
        <div>{[["页面标题", 20], ["区域标题", 16], ["正文", 13], ["辅助文字", 12]].map(([text, size], i) =>
          <div className="lab-type" key={text}><span style={{ fontSize: size, fontWeight: i < 2 ? 700 : 400 }}>{text}</span><code>{size} px</code></div>)}</div>
        <div className="lab-spacing">{[4, 8, 12, 16, 24, 32].map(size =>
          <div className="lab-type" key={size}><i aria-hidden style={{ width: size }} /><code>{size} px</code></div>)}</div>
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>圆角</h2></div>
      <div className="lab-shapes lab-status-row ui-kit" style={shape}>{["control-radius", "radius", "pill-radius"].map((key, i) =>
        <div key={key}><i style={{ borderRadius: "var(--ui-" + key + ")" }} />{["控件", "面板", "选项"][i]}
          <code>--ui-{key}</code><code>{[radii.control, radii.panel, 22][i]} px</code></div>)}</div>
    </section>
  </>;
}

export function Guide({ theme }: { theme: Theme }) {
  const [component, select] = useState<ComponentId>("button");
  const archive = "project-ui-react-" + version + ".tgz";
  return <>
    <Title title="接入指南" summary="适用于 React 19 项目。组件样式已编译，使用时无需配置 Tailwind。" />
    <nav className="lab-parts" aria-label="其他接入方式">
      <strong>先用业务数据验证流程</strong>
      <a href="#skills/project-demo">项目管理快速原型 <ArrowUpRight size={13} /></a>
    </nav>
    <div className="lab-doc-steps">
      <section className="lab-step"><h2>安装组件库</h2>
        <div className="lab-install">
          <div><p>在组件库源码目录运行打包命令。已有安装包可跳过。</p>
            <CodeBlock name="组件库目录" code={"npm ci\nnpm pack"} /></div>
          <div><p>将 <code>{archive}</code> 复制到目标项目根目录后安装。</p>
            <CodeBlock name="目标项目" code={"npm install ./" + archive} /></div>
        </div>
      </section>
      <section className="lab-step"><h2>引入组件和样式</h2>
        <p>在 <code>ui-kit</code> 容器内使用组件。多个示例共用样式时，只需在入口引入一次 CSS。</p>
        <div className="lab-doc-row">
          <div className="ui-kit">
            <select aria-label="选择组件示例" value={component} onChange={event => select(event.target.value as ComponentId)}>
              {categoryIds.map(group => <optgroup label={categories[group].label} key={group}>
                {componentIds.filter(id => components[id].group === group).map(id =>
                  <option key={id} value={id}>{components[id].en} {components[id].label}</option>)}
              </optgroup>)}
            </select>
          </div>
          <a href={"#" + component}>打开交互预览<ArrowUpRight size={14} /></a>
        </div>
        <Suspense fallback={<p role="status">正在加载示例…</p>}>
          <ExampleSource key={component} file={"components/" + components[component].en + ".tsx"} theme={theme} />
        </Suspense>
      </section>
      <section className="lab-step"><h2>设置主题</h2>
        <p>在页面根节点或单个组件容器上设置 <code>data-ui-theme</code>。当前选择为 {themes[theme].name}，切换顶部主题后，示例代码会同步更新。</p>
        <ul className="lab-doc-presets">{presets.map(key => <li key={key} data-selected={key === theme}>
          <i style={{ background: themes[key].color }}/> {themes[key].name} <code>{key}</code></li>)}</ul>
        <CodeBlock name="App.tsx" code={'<div className="ui-kit" data-ui-theme="' + theme + '">\n  <Button>保存</Button>\n</div>'} />
        <p>组件库默认使用琥珀黄。需要调整颜色和圆角时，在 <a href="#foundations">样式基础</a> 复制主题 CSS，放在组件库样式之后，并给目标容器加上 <code>project-theme</code> 类名。</p>
      </section>
    </div>
  </>;
}
