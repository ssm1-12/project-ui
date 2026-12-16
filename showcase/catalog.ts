import {
  AppWindow, BookOpen, ChartPie, ChartNoAxesColumn, Columns3, ContactRound, CreditCard,
  FilePlus2, GalleryVerticalEnd, LayoutDashboard, LayoutGrid, ListFilter, ListTodo,
  MenuSquare, MousePointerClick, PanelTop, Palette, SearchCheck, SquareStack,
  Table2, TextCursorInput, TextQuote, ToggleLeft,
} from "lucide-react";

export const categories = {
  basic: { label: "基础控件", icon: MousePointerClick, en: "Controls" },
  select: { label: "选择与筛选", icon: ListFilter, en: "Selection" },
  data: { label: "数据展示", icon: ChartNoAxesColumn, en: "Data display" },
  patterns: { label: "组合组件", icon: SquareStack, en: "Patterns" },
} as const;

export type Category = keyof typeof categories;

export const components = {
  button: { label: "按钮", en: "Button", group: "basic", icon: MousePointerClick, summary: "用主按钮、次按钮和图标按钮区分操作的优先级。" },
  input: { label: "输入框", en: "Input", group: "basic", icon: TextCursorInput, summary: "接收单行文本，支持搜索、清空和输入校验。" },
  textarea: { label: "多行文本", en: "Textarea", group: "basic", icon: TextQuote, summary: "输入较长的内容，随文字换行调整高度。" },
  card: { label: "卡片", en: "Card", group: "basic", icon: CreditCard, summary: "用标题、内容和操作区组织一组相关信息。" },
  choices: { label: "选项组", en: "ChoiceButtons", group: "select", icon: ToggleLeft, summary: "在一组互斥选项中切换当前条件。" },
  picker: { label: "搜索选择器", en: "SearchablePick", group: "select", icon: SearchCheck, summary: "搜索候选项，通过方向键和回车选择，可开启多选。" },
  people: { label: "人员选择", en: "PersonPicker", group: "select", icon: ContactRound, summary: "按姓名、邮箱或编号检索，使用人员 ID 记录选项。" },
  status: { label: "状态标签", en: "StatusTag", group: "data", icon: GalleryVerticalEnd, summary: "通过文字和色点标识状态，可以使用自己的标签和颜色。" },
  metrics: { label: "指标卡", en: "MetricCards", group: "data", icon: ChartNoAxesColumn, summary: "把关键数字放在同一行，点击指标切换选中项。" },
  ring: { label: "环形图", en: "StatusRing", group: "data", icon: ChartPie, summary: "对比数量和占比，悬停或用键盘聚焦图例查看详情。" },
  table: { label: "表格", en: "Table", group: "data", icon: Table2, summary: "按行列展示结构化数据，窄屏下可在表格内横向滚动。" },
  header: { label: "工作区导航", en: "WorkspaceHeader", group: "patterns", icon: PanelTop, summary: "组合标题、页面导航和账号信息，当前页面由外部状态控制。" },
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

const base = {
  overview: { label: "总览", icon: LayoutGrid, en: "Overview", group: "开始" },
  foundations: { label: "样式基础", icon: Palette, en: "Foundations", group: "开始" },
  components: { label: "全部组件", icon: MenuSquare, en: "Components", group: "组件" },
  guide: { label: "接入指南", icon: BookOpen, en: "Quick start", group: "开发" },
} as const;

export type PageId = keyof typeof base | ComponentId | TemplateId | Category;
export function isComponent(id: PageId): id is ComponentId { return Object.hasOwn(components, id); }
export function isCategory(id: PageId): id is Category { return Object.hasOwn(categories, id); }
export function isTemplate(id: PageId): id is TemplateId { return Object.hasOwn(templateInfo, id); }
export const pageIds: PageId[] = ["overview", "foundations", "components", ...categoryIds, ...componentIds, ...templateIds, "guide"];
export const isPage = (value: string): value is PageId => pageIds.some(id => id === value);

export function pageInfo(id: PageId) {
  if (isComponent(id)) return { ...components[id], group: categories[components[id].group].label };
  if (isCategory(id)) return { ...categories[id], group: "组件" };
  if (isTemplate(id)) return { ...templateInfo[id], group: "页面示例" };
  return base[id];
}
export const pages = Object.fromEntries(pageIds.map(id => [id, pageInfo(id)])) as Record<PageId, ReturnType<typeof pageInfo>>;
