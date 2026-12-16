import { isSkillPage, skillId, skillInfo, skillPages, type SkillPage } from "./skillCatalog";
import {
  Workflow, Paintbrush, ArrowLeftRight, CalendarClock, GalleryHorizontal, Bell, CircleAlert, CircleDashed, Files, FileSpreadsheet, Inbox, ListOrdered, PanelTopDashed, PanelsTopLeft, ListCollapse, Network, Star,
  AppWindow, BookOpen, ChartPie, ChartNoAxesColumn, Columns3, ContactRound, CreditCard,
  FilePlus2, GalleryVerticalEnd, LayoutDashboard, LayoutGrid, ListFilter, ListTodo,
  MenuSquare, MousePointerClick, PanelTop, Palette, SearchCheck, SquareStack,
  Table2, TextCursorInput, TextQuote, ToggleLeft,
} from "lucide-react";

export const categories = {
  basic: { label: "基础控件", icon: MousePointerClick, en: "Controls" },
  select: { label: "表单选择", icon: ListFilter, en: "Selection" },
  data: { label: "数据展示", icon: ChartNoAxesColumn, en: "Data display" },
  navigation: { label: "导航与切换", icon: PanelsTopLeft, en: "Navigation" },
  feedback: { label: "反馈与状态", icon: Bell, en: "Feedback" },
  patterns: { label: "组合组件", icon: SquareStack, en: "Patterns" },
} as const;

export type Category = keyof typeof categories;

export const components = {
  button: { label: "按钮", en: "Button", group: "basic", icon: MousePointerClick, summary: "用主按钮、次按钮和图标按钮区分操作的优先级。" },
  input: { label: "输入框", en: "Input", group: "basic", icon: TextCursorInput, summary: "接收单行文本，支持搜索、清空和输入校验。" },
  textarea: { label: "多行文本", en: "Textarea", group: "basic", icon: TextQuote, summary: "输入较长的内容，随文字换行调整高度。" },
  card: { label: "卡片", en: "Card", group: "basic", icon: CreditCard, summary: "用标题、内容和操作区组织一组相关信息。" },
  picker: { label: "搜索选择器", en: "SearchablePick", group: "select", icon: SearchCheck, summary: "搜索候选项，通过方向键和回车选择，可开启多选。" },
  people: { label: "人员选择", en: "PersonPicker", group: "select", icon: ContactRound, summary: "按姓名、邮箱或编号检索，使用人员 ID 记录选项。" },
  cascader: { label: "级联选择器", en: "Cascader", group: "select", icon: Network, summary: "按层级选择目录，支持点击或悬停展开，也可以搜索完整路径。" },
  datetime: { label: "日期时间选择器", en: "DateTimePicker", group: "select", icon: CalendarClock, summary: "在日历中选择日期和时分，用开始与结束时间限制可选范围。" },
  transfer: { label: "穿梭框", en: "Transfer", group: "select", icon: ArrowLeftRight, summary: "在两个列表间批量移动选项，按关键词筛选并选择需要展示的字段。" },
  rate: { label: "评分", en: "Rate", group: "select", icon: Star, summary: "用星级和辅助文字表达评价，支持半星、键盘调节和只读展示。" },
  status: { label: "状态标签", en: "StatusTag", group: "data", icon: GalleryVerticalEnd, summary: "通过文字和色点标识状态，可以使用自己的标签和颜色。" },
  metrics: { label: "指标卡", en: "MetricCards", group: "data", icon: ChartNoAxesColumn, summary: "把关键数字放在同一行，点击指标切换选中项。" },
  ring: { label: "环形图", en: "StatusRing", group: "data", icon: ChartPie, summary: "对比数量和占比，悬停或用键盘聚焦图例查看详情。" },
  table: { label: "表格", en: "Table", group: "data", icon: Table2, summary: "按行列展示结构化数据，窄屏下可在表格内横向滚动。" },
  tabs: { label: "标签页", en: "Tabs", group: "navigation", icon: Files, summary: "在同一区域切换相关内容，支持方向键导航和手动激活。" },
  steps: { label: "步骤条", en: "Steps", group: "navigation", icon: ListOrdered, summary: "展示任务进度，区分已完成、当前与待办步骤，允许回到指定步骤。" },
  choices: { label: "选项组", en: "ChoiceButtons", group: "navigation", icon: ToggleLeft, summary: "在一组互斥选项中切换当前条件。" },
  header: { label: "工作区导航", en: "WorkspaceHeader", group: "navigation", icon: PanelTop, summary: "组合标题、页面导航和账号信息，当前页面由外部状态控制。" },
  alert: { label: "提示条", en: "Alert", group: "feedback", icon: CircleAlert, summary: "说明当前操作的结果，提供关闭、重试或查看详情的入口。" },
  progress: { label: "进度条", en: "Progress", group: "feedback", icon: CircleDashed, summary: "用线条或圆环显示处理进度，也可以表示进度未知的任务。" },
  empty: { label: "空状态", en: "Empty", group: "feedback", icon: Inbox, summary: "在暂无内容、搜索无结果或加载失败时说明原因，并给出下一步操作。" },
  skeleton: { label: "骨架屏", en: "Skeleton", group: "feedback", icon: PanelTopDashed, summary: "数据加载时用占位图形预留版面，加载完成后显示内容。" },
  carousel: { label: "走马灯", en: "Carousel", group: "patterns", icon: GalleryHorizontal, summary: "用左右箭头、指示器或触屏滑动切换内容，支持循环与自动播放。" },
  collapse: { label: "折叠面板", en: "Collapse", group: "patterns", icon: ListCollapse, summary: "分组展示详细信息，可以同时展开多项，或只保留当前一项。" },
  item: { label: "事项卡片", en: "ReviewItemCard", group: "patterns", icon: ListTodo, summary: "集中展示事项、负责人和截止时间，点击可更新阅读状态。" },
  gallery: { label: "记录弹窗", en: "ReviewGallery", group: "patterns", icon: AppWindow, summary: "用可搜索、可分页的弹窗集中查看多条记录。" },
} as const;
export type ComponentId = keyof typeof components;
export const componentIds = Object.keys(components) as ComponentId[];
export const categoryIds = Object.keys(categories) as Category[];

export const templateInfo = {
  dashboard: {
    label: "数据看板", icon: LayoutDashboard, en: "Dashboard", api: "DashboardTemplate",
    summary: "用指标、环形图和明细列表对照不同分组的数据。",
    inputs: "projects 提供项目及状态。传入 items 后可展示需要关注的事项。",
    event: "onOpenProject、onOpenGate 和 onOpenItem 分别打开项目、阶段和事项。",
  },
  ledger: {
    label: "分组表格", icon: Table2, en: "Grouped table", api: "LedgerTemplate",
    summary: "组合条件筛选、分组折叠和跨行单元格，查看层级数据。",
    inputs: "projects[].gates 提供阶段树，children 表达子阶段。传入 items 可展示事项数量。",
    event: "onOpenGate 返回项目和阶段。onOpenItem 打开单条事项，onOpenItems 可接管整组记录。",
  },
  cadence: {
    label: "事项看板", icon: Columns3, en: "Task board", api: "TaskBoardTemplate",
    summary: "按类别和到期时间整理事项，联动下方列表查看进度。",
    inputs: "items 提供事项和阅读状态。传入 projects 启用统计与表格，today 指定参考日期。",
    event: "onOpenItem 和 onOpenGate 打开详情。接入方负责保存阅读记录。",
  },
  intake: {
    label: "新建表单", icon: FilePlus2, en: "Create form", api: "IntakeTemplate",
    summary: "在表单中组合人员搜索、字段联动、必填校验和提交反馈。",
    inputs: "campaigns 提供分组和可选负责人。initial 用于回填草稿。",
    event: "onSubmit 接收 ProjectDraft，可返回 Promise。提交失败时保留输入，允许重试。",
  },
} as const;
export type TemplateId = keyof typeof templateInfo;
export const templateIds = Object.keys(templateInfo) as TemplateId[];
export const workspaceNav = templateIds.map(id => ({ id, label: templateInfo[id].label }));

// Examples use these public components. Derive reverse links from the same list.
export const pageParts: Record<TemplateId | "report", readonly ComponentId[]> = {
  dashboard: ["metrics", "ring", "gallery", "button", "header"],
  ledger: ["table", "picker", "people", "input", "gallery", "header"],
  cadence: ["choices", "metrics", "item", "gallery", "table", "header"],
  intake: ["input", "textarea", "picker", "people", "button", "header"],
  report: ["steps", "cascader", "datetime", "transfer", "table", "alert", "button"],
};
export const exampleIds = ["report", ...templateIds] as const;

export const prototypes = {
  portfolio: {
    label: "项目组合看板", icon: ChartNoAxesColumn, en: "Project Portfolio", group: "交互原型",
    summary: "切换业务板块，对照目标和进度，从异常指标追到具体项目。",
  },
  studio: {
    label: "品牌共创室", icon: Paintbrush, en: "Brand Studio", group: "交互原型",
    summary: "为吉祥物搭配配色，在纸杯、手袋和贴纸上预览并收藏方案。",
  },
} as const;
export type PrototypeId = keyof typeof prototypes;
export const prototypeIds = Object.keys(prototypes) as PrototypeId[];
export const isPrototype = (page: string): page is PrototypeId => Object.hasOwn(prototypes, page);

const base = {
  examples: { label: "全部示例", icon: PanelsTopLeft, en: "Examples", group: "页面示例" },
  report: { label: "报表配置", icon: FileSpreadsheet, en: "Report Builder", group: "页面示例", summary: "按目录和时间筛选资料，选择要显示的字段，再预览和下载 CSV。示例数据仅在浏览器中处理。" },
  skills: { label: "全部技能", icon: Workflow, en: "Skills", group: "团队技能", summary: "浏览 Codex 技能、安装说明和启动语。" },
  overview: { label: "总览", icon: LayoutGrid, en: "Overview", group: "开始" },
  foundations: { label: "样式基础", icon: Palette, en: "Foundations", group: "开始" },
  components: { label: "全部组件", icon: MenuSquare, en: "Components", group: "组件" },
  guide: { label: "接入指南", icon: BookOpen, en: "Quick start", group: "开发" },
} as const;

export type PageId = keyof typeof base | SkillPage | PrototypeId | ComponentId | TemplateId | Category;
export function isComponent(id: PageId): id is ComponentId { return Object.hasOwn(components, id); }
export function isCategory(id: PageId): id is Category { return Object.hasOwn(categories, id); }
export function isTemplate(id: PageId): id is TemplateId { return Object.hasOwn(templateInfo, id); }
export const pageIds: PageId[] = ["overview", "skills", "foundations", "components", ...categoryIds, ...componentIds, "examples", ...prototypeIds, ...exampleIds, ...skillPages, "guide"];
export const isPage = (value: string): value is PageId => pageIds.some(id => id === value);

export function pageInfo(id: PageId) {
  if (isPrototype(id)) return prototypes[id];
  if (isSkillPage(id)) return skillInfo(skillId(id));
  if (isComponent(id)) return { ...components[id], group: categories[components[id].group].label };
  if (isCategory(id)) return { ...categories[id], group: "组件" };
  if (isTemplate(id)) return { ...templateInfo[id], group: "页面示例" };
  return base[id];
}
export const pages = Object.fromEntries(pageIds.map(id => [id, pageInfo(id)])) as Record<PageId, ReturnType<typeof pageInfo>>;
