import { useLayoutEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { version } from "../package.json";
import { StatusTag } from "../src";
import example from "../examples/components/Button.tsx?raw";
import { CodeBlock } from "./dialogs";
import { Title } from "./TemplatePage";
import { themes, withTheme, type Theme } from "./theme";

const colors = [
  ["主题色", "primary"], ["浅色背景", "primary-soft"], ["焦点", "focus"], ["链接", "link"],
  ["正文", "ink"], ["辅助文字", "muted"], ["边框", "border"], ["画布", "canvas"],
];
const status = [
  ["正常", "green"], ["提醒", "yellow"], ["异常", "red"], ["完成", "blue"], ["未开始", "gray"],
];

function Swatch({ label, token, theme }: { label: string; token: string; theme: Theme }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [color, setColor] = useState("");
  const [result, setResult] = useState("");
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
  return <button className="lab-swatch" title={"复制 " + color} onClick={async () => {
    try { await navigator.clipboard.writeText(color); setResult("已复制"); }
    catch { setResult("复制失败"); }
  }}>
    <span ref={ref} className="lab-swatch-color" style={{ background: "var(--ui-" + token + ")" }} />
    <span className="lab-swatch-name"><b>{label}</b><code>{color}</code>{result === "已复制" ? <Check size={14}/> : <Copy size={14}/>}</span>
    <code aria-live="polite">{result || "--ui-" + token}</code>
  </button>;
}

export function Foundations({ theme }: { theme: Theme }) {
  return <>
    <Title title="样式基础" summary="切换顶部主题色预览不同搭配，点击色卡复制色值。" />
    <section className="lab-section"><div className="lab-section-heading"><h2>界面颜色</h2></div>
      <div className="lab-swatches ui-kit" data-ui-theme={theme}>{colors.map(([label, token]) =>
        <Swatch key={token} label={label} token={token} theme={theme} />)}
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>状态颜色</h2></div>
      <div className="lab-status-row ui-kit">{status.map(([label, tone]) =>
        <div key={tone}><StatusTag color={"var(--ui-light-" + tone + ")"} label={label} /><code>--ui-light-{tone}</code></div>)}
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>字号与圆角</h2></div>
      <div className="lab-style-grid ui-kit">
        <div>{[["页面标题", 20], ["区域标题", 16], ["正文", 13], ["辅助文字", 12]].map(([text, size], i) =>
          <div className="lab-type" key={text}><span style={{ fontSize: size, fontWeight: i < 2 ? 700 : 400 }}>{text}</span><code>{size} px</code></div>)}</div>
        <div className="lab-shapes">{["control-radius", "radius", "pill-radius"].map((key, i) =>
          <div key={key}><i style={{ borderRadius: "var(--ui-" + key + ")" }} />{["控件", "面板", "选项"][i]}<code>{[8, 12, 22][i]} px</code></div>)}</div>
      </div>
    </section>
    <section className="lab-section"><div className="lab-section-heading"><h2>主题配置</h2></div>
      <CodeBlock name="theme.css" code={themeCode(theme)} />
    </section>
  </>;
}

function themeCode(theme: Theme) {
  return ".ui-kit {\n  --ui-primary: " + themes[theme].color + ";\n  --ui-on-primary: " +
    (theme === "amber" ? "#1c2028" : "#ffffff") + ";\n  --ui-control-radius: 8px;\n  --ui-radius: 12px;\n}";
}

export function Guide({ theme }: { theme: Theme }) {
  return <>
    <Title title="接入指南" summary="在 React 19 项目中按需引入组件。样式已编译，无需配置 Tailwind。" />
    <section className="lab-step"><h2>安装组件库</h2>
      <p>在源码目录运行以下命令，生成本地安装包。</p>
      <CodeBlock name="组件库目录" code={"npm ci\nnpm pack"} />
      <p>将安装包复制到目标项目根目录，再执行安装。</p>
      <CodeBlock name="目标项目" code={"npm install ./project-ui-react-" + version + ".tgz"} />
    </section>
    <section className="lab-step"><h2>引入组件和样式</h2>
      <p>在入口引入一次样式，使用 <code>ui-kit</code> 容器包裹组件。</p>
      <CodeBlock name="App.tsx" code={withTheme(example, theme)} />
    </section>
    <section className="lab-step"><h2>设置主题</h2>
      <p>在页面或组件容器上设置 <code>data-ui-theme</code>，可选 amber、blue、teal、violet。</p>
      <CodeBlock name="App.tsx" code={'<div className="ui-kit" data-ui-theme="' + theme + '">\n  <Button>保存</Button>\n</div>'} />
      <p>需要自定义颜色或圆角时，在组件库样式之后覆盖对应变量。</p>
      <CodeBlock name="theme.css" code={themeCode(theme)} />
    </section>
  </>;
}
