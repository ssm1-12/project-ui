import { Check } from "lucide-react";

export const themes = {
  amber: { name: "琥珀黄", color: "#ffcf32" },
  blue: { name: "蓝色", color: "#3666e9" },
  teal: { name: "青绿", color: "#087f73" },
  violet: { name: "紫色", color: "#7652d6" },
} as const;
export type Theme = keyof typeof themes;
const themeKeys = Object.keys(themes) as Theme[];

export function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem("ui-kit.theme");
    return themeKeys.find(theme => theme === saved) ?? "amber";
  } catch { return "amber"; }
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.uiTheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themes[theme].color);
  try { localStorage.setItem("ui-kit.theme", theme); } catch { /* The preview works without storage. */ }
}

export function ThemeSwitcher({ value, change }: { value: Theme; change: (theme: Theme) => void }) {
  return <div className="lab-themes" role="group" aria-label="主题色">
    <span>主题色</span>{themeKeys.map(key => (
      <button type="button" key={key} title={themes[key].name} aria-label={themes[key].name}
        aria-pressed={key === value} onClick={() => change(key)}>
        <i style={{ background: themes[key].color }}>
          {key === value && <Check size={13} strokeWidth={3} color={key === "amber" ? "#212328" : "white"} />}
        </i>
      </button>
    ))}
  </div>;
}

export function withTheme(code: string, theme: Theme) {
  return theme === "amber" ? code : code.replace('className="ui-kit"', 'className="ui-kit" data-ui-theme="' + theme + '"');
}
