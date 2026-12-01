import { BookOpen, Columns3, FilePlus2, LayoutDashboard, LayoutGrid, Layers3, Palette, Table2 } from "lucide-react";

export const pages = {
  overview: { label: "模板总览", group: "设计系统", icon: LayoutGrid, en: "Overview" },
  foundations: { label: "设计基础", group: "设计系统", icon: Palette, en: "Foundations" },
  components: { label: "组件展台", group: "设计系统", icon: Layers3, en: "Components" },
  dashboard: { label: "管理看板", group: "页面模板", icon: LayoutDashboard, en: "Dashboard" },
  ledger: { label: "项目台账", group: "页面模板", icon: Table2, en: "Project ledger" },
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
  dashboard: { api: "DashboardTemplate", summary: "按战役查看项目状态，用指标卡筛选对应的子项目。", path: "features/v4-boards/Boards.tsx", inputs: "projects 提供已授权的项目和生效状态。相同项目 ID 只计一次。", event: "onOpenProject 接收被选中的项目，由宿主打开详情。" },
  ledger: { api: "LedgerTemplate", summary: "在同一张表中展开项目与 Gate，对照负责人、状态和计划日期。", path: "features/v4-portfolio/Ledger.tsx", inputs: "projects[].gates 提供阶段树。children 代表子 Gate，各层保留各自的负责人和状态。", event: "onOpenGate 同时返回项目和 Gate，可连接详情页或侧栏。" },
  cadence: { api: "CadenceTemplate", summary: "按行动、风险和支持分组复盘，跟踪本次会议的未读事项。", path: "features/v4-boards/BoardItemCard.tsx", inputs: "items 使用稳定的事项 ID。kind 区分 Action、Risk 和 Support，viewed 由宿主传入。", event: "onOpenItem 打开事项。阅读记录的持久化和回写由接入方处理。" },
  intake: { api: "IntakeTemplate", summary: "选择核心战役，填写子项目资料，联动负责人范围与必填校验。", path: "features/v4-intake/NativeIntake.tsx", inputs: "campaigns 传入可建项的战役及各自可选的负责人。initial 可用于回填草稿。", event: "onSubmit 接收 ProjectDraft，可返回 Promise。提交失败时保留输入，允许重试。" },
} as const;

export const workspaceNav = templateIds.map((id) => ({ id, label: pages[id].label }));
