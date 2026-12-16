import type { ComponentId } from "./catalog";

const selection = [
  ["value / onChange", "单选时读写一个 ID，多选时读写 ID 数组。"],
  ["multiple", "设为 true 开启多选，并用 clearLabel 设置清空选项的名称。"],
  ["label", "用于朗读选择器及其搜索框的名称。"],
] as const;

const fields = {
  alert: [
    ["title / description", "标题概括结果，描述补充原因和处理建议。"],
    ["tone", "默认 info。success、warning、error 分别用于成功、警告和错误。"],
    ["action / onClose", "可插入后续操作。提供 onClose 后显示关闭按钮，由调用方隐藏提示。"],
  ],
  progress: [
    ["label / value / max", "传入名称、当前值和总量。总量默认 100，省略当前值或传 null 表示进度未知。"],
    ["variant / showValue", "line 为线形，circle 为环形。默认显示进度文字。"],
    ["tone", "normal 为默认进度，success 和 error 分别表示完成与失败。"],
  ],
  empty: [
    ["variant", "empty、search、error 分别表示暂无内容、未找到结果、加载出错。"],
    ["title / description", "传入简短标题和可选的说明文字。"],
    ["action", "可提供新建、清除条件或重试按钮。"],
  ],
  skeleton: [
    ["loading / children", "默认展示加载占位。设为 false 后显示子元素。"],
    ["rows / avatar", "正文默认三行，可设置 1 至 12 行，avatar 开启头像占位。"],
    ["animated / label", "可关闭动效，并为读屏用户提供加载说明。"],
  ],
  tabs: [
    ["items", "每一项包含唯一 id、标签 label、面板内容 content 和可选的 disabled。"],
    ["value / onChange", "受控模式下使用面板 ID。非受控时用 defaultValue 指定初始标签。"],
    ["activationMode", "默认跟随焦点自动切换。manual 需要按回车或空格确认。"],
  ],
  steps: [
    ["items / label", "步骤包括唯一 id、标题 title、可选的说明 description 和禁用标记 disabled。label 为流程名称。"],
    ["value", "用当前步骤的 ID 标明进度，之前的步骤显示已完成。"],
    ["onChange", "省略时只读。传入回调后点击可用步骤会返回目标 ID，调用方决定能否跳转。"],
  ],
  cascader: [
    ["options", "层级选项由 value、label 和可选的 children 组成。disabled 可禁用整个分支或单个选项。"],
    ["value / onChange", "从根到叶子的值路径，选定末级后回调。允许清空时返回空数组。"],
    ["expandTrigger", "默认 click 点击展开，hover 支持悬停展开。键盘方向键可在层级之间移动。"],
    ["searchable / clearable", "分别开启跨层级搜索和清空按钮。"],
  ],
  datetime: [
    ["value / onChange", "本地时间字符串 YYYY-MM-DDTHH:mm。点击确定后更新，取消保留原值。"],
    ["min / max", "可选的起止时间，包含边界分钟。可将一个选择器的值作为另一个的限制。"],
    ["clearable / disabled", "默认允许清空并返回空字符串。disabled 禁用整个控件。"],
  ],
  transfer: [
    ["options", "提供 id、label，设置 disabled 可锁定选项。"],
    ["value / onChange", "右侧列表的 ID 数组。搜索后批量移动只处理当前可见且可选的记录。"],
    ["titles / locale", "titles 分别设置两栏标题，locale 支持 zh 或 en。"],
  ],
  rate: [
    ["value / onChange", "分数为数字，0 表示尚未评分。默认满分 5 分，max 可设置 1 到 10 颗星。"],
    ["texts / showScore", "可传入从低到高的评价文案，或显示当前数值。"],
    ["allowHalf / clearable", "开启半星后每次调节 0.5 分。默认再次选择当前分数可清空。"],
    ["readOnly / disabled", "只读时可以聚焦并读取分数。禁用后跳过键盘焦点。"],
  ],
  carousel: [
    ["items", "每一页包含稳定的 id、描述 label 和可渲染内容 content。"],
    ["value / onChange", "受控模式下由外部维护当前页 ID。非受控模式可指定 defaultValue。"],
    ["indicatorTrigger", "默认点击指示器切换，hover 可在悬停时切换。左右方向键和滑动同样可用。"],
    ["autoPlay / interval / loop", "默认手动循环。可按毫秒指定自动切换间隔，默认 5000，最短 1500。"],
  ],
  collapse: [
    ["items", "每项传入 id、title 和 content，可用 disabled 禁止切换。"],
    ["accordion", "默认允许同时展开多项，开启后至多展开一项。"],
    ["value / onChange", "已展开面板的 ID 数组。非受控模式使用 defaultValue 设置初始项。"],
  ],
  button: [
    ["variant", "默认使用主题色。outline 为描边按钮，ghost 为透明按钮，destructive 用于危险操作。"],
    ["size", "常用尺寸为 xs、sm、default、lg。仅显示图标时使用 icon 并提供 aria-label。"],
    ["disabled", "禁用操作。表单中请明确指定 type 为 button 或 submit。"],
  ],
  input: [
    ["type", "支持原生输入类型，如 text、search、email、date。"],
    ["value / onChange", "传入字符串并在输入时更新。非受控场景可使用 defaultValue。"],
    ["aria-invalid", "校验失败时标记输入框，用 aria-describedby 关联错误说明。"],
  ],
  textarea: [
    ["rows", "设置文本框的初始行数。"],
    ["maxLength", "限制可输入的字符长度。"],
    ["value / onChange", "用当前文本同步计数、草稿和提交内容。"],
  ],
  card: [
    ["size", "使用 default 或 sm 调整内边距。"],
    ["CardHeader", "可放置 CardTitle、CardDescription 和 CardAction。"],
    ["CardContent / CardFooter", "分别承载主要内容和底部操作。"],
  ],
  choices: [
    ["options", "每项包含 value 和 label，value 在组内保持唯一。"],
    ["value / onChange", "传入当前值，点击选项时返回新的 value。"],
    ["variant", "pills 分开排列按钮，segmented 将它们放入一个分段控件。"],
  ],
  picker: [["items", "每项提供 id 和 label，空字符串保留给清空操作。"], ...selection],
  people: [["people", "传入可选人员，每人提供 id、label 和可选的 email。"], ...selection],
  status: [
    ["label", "设置状态文字，同一颜色可以搭配不同含义。"],
    ["color", "使用 CSS 颜色值或变量设置圆点颜色。"],
    ["variant", "neutral 使用中性背景，soft 根据圆点颜色生成浅色背景。"],
  ],
  metrics: [
    ["cards", "每项包含 id、label、count、icon，可用 detail 补充说明。"],
    ["tone", "使用 positive、attention、overdue、risk 或 support 区分类别。"],
    ["onClick / selected", "在需要交互的卡片上设置点击回调和选中状态。"],
  ],
  ring: [
    ["parts", "每项传入 id、label、count、color。组件汇总有效正数并计算占比。"],
    ["label / unit", "设置图表的可读名称和总数单位。"],
    ["layout", "legend 展示图例，segments 使用引导线在图上标出数量和比例。"],
  ],
  table: [
    ["TableHeader / TableBody", "按表头和内容分区，内部使用 TableRow 组织行。"],
    ["TableHead / TableCell", "使用原生表格属性 scope、rowSpan、colSpan 设置表头和合并单元格。"],
    ["aria-label", "为表格命名，窄屏下可聚焦外层区域横向滚动。"],
  ],
  header: [
    ["title / subtitle", "设置工作区名称和可选副标题。"],
    ["sections", "每个导航项提供稳定的 id 和显示文字 label。"],
    ["current / onNavigate", "由接入方控制当前页面，点击时返回目标 ID。"],
    ["account / end", "可选用账号信息弹窗，也可插入自己的工具栏。"],
  ],
  item: [
    ["item", "传入事项标题、状态、负责人和阅读标记。statusLabel 可覆盖状态文案。"],
    ["today", "传入 YYYY-MM-DD 用于计算到期提示，默认使用北京时间。"],
    ["onOpen", "点击时返回当前事项。未传回调时以只读内容展示。"],
  ],
  gallery: [
    ["title / items", "设置弹窗标题和记录数组。可搜索标题、项目、阶段和备注，每页显示六条。"],
    ["onOpenItem", "点击卡片时返回对应记录，阅读状态由接入方更新。"],
    ["onClose", "外部控制弹窗时传入关闭回调，并在关闭后卸载组件。省略时显示内置按钮。"],
  ],
} as const satisfies Record<ComponentId, readonly (readonly [string, string])[]>;

export function Reference({ id }: { id: ComponentId }) {
  return <section className="lab-contract lab-reference">
    <h2>常用参数</h2>
    {fields[id].map(([name, description]) =>
      <div key={name}><code>{name}</code><span>{description}</span></div>)}
  </section>;
}
