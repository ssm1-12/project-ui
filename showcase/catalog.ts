import { BookOpen, Columns3, FilePlus2, LayoutDashboard, LayoutGrid, Layers3, Palette, Table2 } from "lucide-react";

export const pages = {
  overview: { label: "模板总览", group: "设计系统", icon: LayoutGrid, en: "Overview" },
  foundations: { label: "设计基础", group: "设计系统", icon: Palette, en: "Foundations" },
  components: { label: "组件展台", group: "设计系统", icon: Layers3, en: "Components" },
  dashboard: { label: "总体战略进展", group: "页面模板", icon: LayoutDashboard, en: "Dashboard" },
  ledger: { label: "项目列表", group: "页面模板", icon: Table2, en: "Project ledger" },
  cadence: { label: "Cadence 周会", group: "页面模板", icon: Columns3, en: "Cadence review" },
  intake: { label: "项目建档", group: "页面模板", icon: FilePlus2, en: "Project intake" },
  guide: { label: "接入指南", group: "开发", icon: BookOpen, en: "Integration" },
} as const;

export type PageId = keyof typeof pages;
export const templateIds = ["dashboard", "ledger", "cadence", "intake"] as const;
export type TemplateId = (typeof templateIds)[number];
export const isPage = (value: string): value is PageId => Object.hasOwn(pages, value);
export const isTemplate = (page: PageId): page is TemplateId => templateIds.some((id) => id === page);
export const templateInfo = {
  dashboard: {
    api: "DashboardTemplate", summary: "按战役对照项目类型的状态分布，查看超期 Gate 和升级至 LLT 的风险与支持事项。",
    path: "features/v4-boards/Boards.tsx", inputs: "projects 提供已授权的项目和生效状态，items 通过 projectId 和 gateId 关联。超期明细使用末级 Gate 的 delayedSince。",
    event: "onOpenProject、onOpenGate 和 onOpenItem 分别打开项目、阶段和事项。",
  },
  ledger: {
    api: "LedgerTemplate", summary: "按负责人、阶段和状态筛选项目，在末级 Gate 查看未关闭事项。",
    path: "features/v4-portfolio/Ledger.tsx", inputs: "projects[].gates 提供阶段树，children 表达子 Gate。传入 items 后显示事项数量。",
    event: "onOpenGate 返回项目和 Gate。onOpenItem 打开单条事项，onOpenItems 可接管整组事项。",
  },
  cadence: {
    api: "CadenceTemplate", summary: "按项目类型回顾周会事项，用五张指标卡定位下方台账中的项目和阶段。",
    path: "features/v4-boards/Boards.tsx", inputs: "items 提供事项和阅读标记。传入 projects 展示统计与台账，today 指定复盘日期。",
    event: "onOpenItem 和 onOpenGate 打开对应详情。接入方负责按页面分别更新阅读记录。",
  },
  intake: {
    api: "IntakeTemplate", summary: "按战役带出 Initiative Owner，搜索项目负责人并校验建档资料。",
    path: "features/v4-intake/NativeIntake.tsx", inputs: "campaigns 提供战役、正式负责人及可选的项目负责人。initial 可回填草稿。",
    event: "onSubmit 接收 ProjectDraft，可返回 Promise。提交失败时保留输入，允许重试。",
  },
} as const;

export const workspaceNav = templateIds.map((id) => ({ id, label: pages[id].label }));
