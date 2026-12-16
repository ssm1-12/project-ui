import { Clapperboard, Database, FileText, GitPullRequestArrow, PenTool, PanelsTopLeft, Workflow } from "lucide-react";
import { entries } from "../skills/registry.json";

export type SkillId = keyof typeof entries;
export type SkillPage = `skills/${SkillId}`;
export const skillIds = Object.keys(entries) as SkillId[];
export const skillPages = skillIds.map(id => `skills/${id}` as const);

const icons = {
  "project-demo": Workflow,
  "prototype-design": PenTool,
  "antigravity-codex": GitPullRequestArrow,
  "databricks-sp-migration": Database,
  "ai-summary-toolkit": FileText,
  "rapid-app-engineering": PanelsTopLeft,
  "shell-promo": Clapperboard,
};

export function isSkillPage(page: string): page is SkillPage {
  return page.startsWith("skills/") && Object.hasOwn(entries, page.slice(7));
}

export function skillId(page: SkillPage) {
  return page.slice(7) as SkillId;
}

export function skillInfo(id: SkillId) {
  const base = {
    en: "$" + id, group: "团队技能", icon: icons[id],
    archive: import.meta.env.BASE_URL + "project-demo/" + id + ".zip",
  };
  const entry = entries[id];
  if (!("source" in entry)) return { ...base, ...entry, source: null };
  const { repo, revision, directory } = entry.source;
  const root = "https://github.com/" + repo;
  return {
    ...base, ...entry,
    source: {
      ...entry.source, url: root + "/tree/" + revision + "/" + directory,
      readme: root + "/blob/" + revision + "/README.md",
    },
  };
}

export function skillKeywords(id: SkillId) {
  const entry = entries[id];
  if (id === "prototype-design") return entry.stage + " 用户流程 业务流程 信息架构 线框图 线框稿 原型图 交互稿 设计稿 布局 界面设计 用户体验 状态反馈 看板下钻 方案试选 方案比选 低保真 高保真 评审 改版 wireframe UX";
  if (!("workflows" in entry)) return entry.stage + " 团队自研 Demo 访谈 业务逻辑 提示词 门店 开业 离线 演示 迭代";
  return [entry.stage, "source" in entry ? "https://github.com/" + entry.source.repo : entry.keywords,
    ...entry.workflows.flatMap(flow => [flow.label, "upstream" in flow ? flow.upstream : "", flow.output, flow.requirements])].join(" ");
}
