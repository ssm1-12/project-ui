# Project Fusion 设计规范

本版 `@project-fusion/ui 0.2.0` 从 [Project Fusion V4 工作区](https://github.com/lukaixin/projectfusion/tree/5336d27e98b2ddedb40b1e9ccb4a6c42245ec179/frontend/src) 提取，基线为 `5336d27e98b2ddedb40b1e9ccb4a6c42245ec179`，上版为 `9772038`。范围是四个现有页面模板和它们使用的公共组件。展示站的侧栏、缩略图和代码面板独立于产品模板。

## 视觉基础

[颜色变量](./src/styles/tokens.css) 作用于 `.fusion-ui`。组件工具类使用 `fu:` 前缀，模板按容器宽度改变列数。浮层使用独立的 `.fusion-ui` 根节点，若要覆盖浮层主题，请让覆盖规则匹配所有这些根节点。宿主的 body 和 html 不需要全局缩放。

| 视觉决策 | 用法 |
| --- | --- |
| 工作区顶栏 | 品牌黄 #FBCE07 配深色文字，当前页白底黑色下划线。账号按钮使用姓名首字，窄屏折叠角色与副标题。 |
| 页面与控件 | 工作区正文 13 px，辅助信息 12 px，标题 19 至 22 px。面板圆角 12 px、控件 10 px、筛选按钮 22 px。 |
| 操作 | 主操作黑底黄字，新增和删除统一红色，图标按钮需要可读名称。链接使用蓝色下划线，键盘焦点有 2 px 轮廓。 |
| 指标与环图 | 卡顶用细色带区分类别，Risk 与 Support Needed 使用深浅不同的黄底。数字使用等宽数字，环图和图例共用一组记录。 |
| 已读与未读 | 未读卡为浅黄渐变，已读为白底。眼睛图标带文字标签，打开时由宿主按用户、页面和记录标识更新。 |
| 台账与表单 | 按项目交替底色，同一项目合并单元格；窄屏在表格内滚动。表单输入白底，正式负责人只读。 |

## 状态与范围

项目和 Gate 直接使用宿主提供的生效状态。普通状态可传入自定义显示名和颜色，筛选始终比较状态码。Delayed 使用固定红灯。库内不重算项目状态，不推断用户的授权范围。

| 使用位置 | 允许的标准状态 |
| --- | --- |
| 项目、Gate | Not Started 灰、On Track 绿、Need Attention 黄、Delayed 红、Pause 灰、Stopped 灰、Completed 蓝 |
| Action、Support | Not Started 灰、In Progress 绿、Finished 蓝、Delayed 红 |
| Risk | At Risk 黄、Resolved 蓝 |

- **总体战略进展** 按项目 ID 去重，剔除非战略、暂停、停止的项目。展示站按战役 ID 与类型成对限定范围，接入时用 `campaignTypes` 提供这份可见清单。Compass 和 Cost Saving 归入 Winning Portfolio，渠道显示为 Channel Excellence。Completed 在图例末尾。Delayed 只计算汇总状态为 Delayed 且有已确认超期日期的末级 Gate 所属项目。Risk 和 Support Needed 只计算升级至 LLT 的未关闭事项涉及的项目，同一项目的多条记录在明细逐条显示。
- **项目列表** 默认选择 On Track、Need Attention、Delayed。只以末级 Gate 作为阶段筛选项。台账统计所有未关闭事项，包括下周到期或没有日期的行动。0 条禁用，1 条直开，多条分页，每页 6 条。
- **Cadence 周会** 顶部卡固定统计当前类型的可见项目。In Progress 包含 On Track、Need Attention 和 Delayed，联动筛选只选前两类 Gate。This Week's Focus 取本周有 Gate 开始或结束的非 Delayed 项目，父级日期可命中子级。No Updates in 7 Days 包含最近活动已满七天及无活动日期的项目。周会默认还勾选 Pause。手动调整下方条件会解除卡片联动，不影响上方计数与事项栏。
- **周会事项** 展示未关闭的 Risk 和 Support，Action 只展示已逾期及今天到本周日到期的记录。周一为一周起点，默认按北京时间取今天。按项目、Gate、事项的 ID 组合区分记录，名称仅用于展示。风险显示创建日期，行动与支持显示负责人、截止日期及可选的改期原因。
- **项目建档** 战役限定候选人，切换战役时清空 Sub-project Owner。Initiative Owner 来自所选战役。提交成功前保留输入，失败时允许重试。

## 复用来源

以下路径相对上游 `frontend/src/`，接入示例见 [examples](./examples)。

| 本库资产 | 上游依据 |
| --- | --- |
| Button、Input、Textarea、Card、Table、品牌变量 | `components/ui/`、`index.css` |
| WorkspaceHeader | `app/v4/WorkspaceFrame.tsx`、`app/v4/native.css` |
| PersonPicker、SearchablePick、ChoiceButtons | `components/business/person-picker.tsx`、`searchable-pick.tsx`、`choice-buttons.tsx` |
| GateStatus、ItemStatus | `app/v4/lights.ts`、`app/v4/model.ts`、`features/v4-boards/BoardItemStatus.tsx` |
| MetricCards、StatusRing、ReviewItemCard、ReviewGallery | `features/v4-boards/` 内的 BoardMetricCards、StatusRing、BoardItemCard、BoardReviewHeader、CadenceItemGallery |
| DashboardTemplate | `features/v4-boards/Boards.tsx`、`DashboardGallery.tsx`、`DashboardDeadlineCards.tsx` |
| LedgerTemplate | `features/v4-portfolio/Ledger.tsx`、`ProjectFilters.tsx`、`ledger-filters.ts` |
| CadenceTemplate | `features/v4-boards/Boards.tsx`、`CadenceProjectCounts.tsx`、`CadenceItems.tsx`、`review.ts` |
| IntakeTemplate | `features/v4-intake/NativeIntake.tsx`、`Fields.tsx`、`PeoplePicker.tsx` |

保留了模板库的战役筛选、事项分类与仅看未读开关。四个模板使用统一的简化数据模型，宿主映射已授权数据，负责路由、版本冲突、状态计算和持久化。上游的后台管理、邮件规则、登录、Excel 导入以及各项目类型的专用全量字段不随组件库交付。
