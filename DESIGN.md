# Project Fusion 设计规范

本版取材于 Project Fusion 的 V4 React 工作区，源码基线为 `977203842135a7e5c497759f5cf77bc07262c0b4`。展示站的侧栏、色卡插画和代码面板属于文档界面。产品模板沿用 Fusion Tracker 的黄色顶栏、浅灰画布、白色面板和业务状态灯。[上游源码基线](https://github.com/lukaixin/projectfusion/tree/977203842135a7e5c497759f5cf77bc07262c0b4/frontend/src)

## 设计基础

变量在 [tokens.css](./src/styles/tokens.css) 中定义。宿主可在自己的 `.fusion-ui` 容器上覆盖品牌变量，组件工具类统一使用 `fu:` 前缀。

| 视觉决策 | 使用方式 | 对应变量 |
| --- | --- | --- |
| 主品牌黄 | 工作区顶栏与当前筛选选项。黑字配黄底。 | `--fusion-yellow` |
| 工作区主操作 | 黑底黄字，用于提交、确认操作。 | `--fusion-brand-ink`、`--fusion-yellow` |
| 新增与删除 | 红色按钮，“新增”“删除”等动词明确区分动作。删除确认由宿主流程负责。 | `--fusion-red` |
| 可钻取记录 | 蓝色下划线链接或链接式按钮，获得焦点时显示轮廓。 | `--fusion-link`、`--fusion-focus` |
| 信息密度 | 界面正文 14 px，辅助信息约 12 px，指标使用等宽数字。组件按可用容器宽度调整列数。 | `--fusion-font` |
| 面板与控件 | 白色面板、浅灰画布、浅色边框。常规面板 12 px，控件 10 px，胶囊 22 px。 | `--fusion-surface`、`--fusion-canvas`、`--fusion-radius`、`--fusion-control-radius`、`--fusion-pill-radius` |

## 两套状态语义

项目与 Gate 使用宿主提供的生效状态。普通状态允许传入模板配置的名称和颜色。自动 Delay 显示固定红灯。事项卡的状态语义由周会事项类型定义。

| 语义码 | 项目 / Gate 默认灯色 | 事项灯色 |
| --- | --- | --- |
| Not Started | 灰 | — |
| On Track | 绿 | 绿 |
| Need Attention | 黄 | 黄 |
| Delay | 红 | — |
| Pause | 灰 | 红 |
| Completed | 蓝 | 蓝 |
| Stopped | 灰 | 灰 |

状态旁保留文字。灯色、数字、项目 ID 和阶段 ID 分别传递。看板按项目 ID 去重，环图和明细共用当前筛选。Gate 的自动超期及项目汇总由业务侧根据生效规则计算。时间基准、模板版本和权限范围一并由宿主确定。[V4 状态契约](https://github.com/lukaixin/projectfusion/blob/977203842135a7e5c497759f5cf77bc07262c0b4/backend/API_CONTRACT.md)

## 复用路径

| 模板库资产 | 上游位置，相对 frontend/src | 接入要点 |
| --- | --- | --- |
| 基础控件、颜色、字体 | `components/ui/`、`index.css` | 复用 shadcn 的组件结构、变体、Radix Slot 和无障碍属性，应用只需加载预编译 CSS。 |
| WorkspaceHeader | `app/v4/WorkspaceFrame.tsx`、`app/v4/native.css` | 当前导航项由宿主路由传入，末端插槽用于账号或工具。 |
| ChoiceButtons | `components/business/choice-buttons.tsx` | 用真实按钮和 aria-pressed 标明选择，变化通过回调传出。 |
| MetricCards 与 StatusRing | `features/v4-boards/BoardMetricCards.tsx`、`StatusRing.tsx` | 指标可以只读或可点击。环图按一组数量生成扇区、图例和总数。 |
| GateStatus 与 ItemStatus | `app/v4/lights.ts`、`features/v4-boards/BoardItemStatus.tsx` | 项目和事项分别调用对应状态组件，GateState 可附带 display label 与色值。 |
| DashboardTemplate | `features/v4-boards/Boards.tsx` | 战役筛选、指标卡与明细联动。 |
| LedgerTemplate | `features/v4-portfolio/Ledger.tsx` | TanStack Table 组织行数据，shadcn Table 展示。子项目单元格跨行，子 Gate 保留层级，窄屏在表格内部横向滚动。 |
| ReviewItemCard 与 CadenceTemplate | `features/v4-boards/CadenceItems.tsx`、`BoardItemCard.tsx` | 先展示项目与 Gate 上下文，再呈现事项、状态、责任人和阅读记录。 |
| IntakeTemplate | `features/v4-intake/NativeIntake.tsx`、`Fields.tsx`、`PeoplePicker.tsx` | 提取在线建项中的项目归属、负责人和目标字段。切换战役清除之前的负责人，提交失败可继续编辑。 |

## 接入与扩展

1. 先从 [公开入口](./src/index.ts) 查找现成模板、业务组件或基础控件。对照 [examples](./examples) 确认必需的属性和回调。
2. 接入方把已授权的数据映射成公开类型。对象用稳定 ID 标识，项目状态由业务服务传入，日期按宿主的业务日历解释。
3. 新增通用样式时，先检查 tokens，再核对组件在键盘导航、空数据、长文本和窄容器下的表现。全局品牌调整在 tokens 中实现。
4. 增加可复用资产时，同时更新公开入口、一个可操作的示例以及此处的上游映射。生产应用与模板库可以按各自发布节奏更新。
