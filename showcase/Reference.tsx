import type { ComponentId } from "./catalog";

const selection = [
  ["value / onChange", "单选时读写一个 ID，多选时读写 ID 数组。"],
  ["multiple", "设为 true 开启多选，并用 clearLabel 设置清空选项的名称。"],
  ["label", "用于朗读选择器及其搜索框的名称。"],
] as const;

const fields = {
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
