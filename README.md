# Project Fusion 前端模板库

`@project-fusion/ui` 提供 React 19 组件、四个可独立使用的页面模板和本地展示站。0.2.0 基于 Project Fusion V4 的 [5336d27](https://github.com/lukaixin/projectfusion/tree/5336d27e98b2ddedb40b1e9ccb4a6c42245ec179/frontend/src)，组件来源和统计规则见 [设计规范](./DESIGN.md)。

## 本地预览

推荐使用 Node.js 24 和 npm。在本目录运行以下命令，打开 [模板总览](http://127.0.0.1:5189/)。

```sh
npm ci
npm run dev
```

| 页面 | 主要交互 |
| --- | --- |
| [总体战略进展](http://127.0.0.1:5189/#dashboard) | 按战役对照分组环图，点击 Delayed、Risk 或 Support Needed 定位明细。 |
| [项目列表](http://127.0.0.1:5189/#ledger) | 切换类型、搜索负责人、勾选阶段状态、展开项目、查看未关闭事项。 |
| [Cadence 周会](http://127.0.0.1:5189/#cadence) | 点击五张指标卡筛选下方台账，查看逾期和本周到期行动，打开事项核对已读数量。 |
| [项目建档](http://127.0.0.1:5189/#intake) | 切换战役，按姓名、邮箱或 ID 查找负责人，检查必填项，提交演示草稿。 |

[设计基础](http://127.0.0.1:5189/#foundations) 和 [组件展台](http://127.0.0.1:5189/#components) 展示颜色、状态、人员选择器等公共组件。模板页面可切换到“使用代码”。演示数据为虚构记录，周会与看板固定以 2026-12-16 为复盘日期。刷新或重置示例会清空本次操作。

完整 ZIP 内含源码、已构建的 `site/` 和 npm 安装包。解压后无需安装 Node.js 即可用 Python 3 启动静态展示站。

```sh
python3 -m http.server 5189 --bind 127.0.0.1 --directory site
```

## 在 React 19 项目中使用

将组件安装包放到目标项目目录后执行安装。也可在模板库运行 `npm pack` 自行生成安装包。

```sh
npm install ./project-fusion-ui-0.2.0.tgz
```

在应用入口引入一次预编译 CSS，使用 `.fusion-ui` 容器。无需配置 Tailwind。下面是仅传项目数据的最小示例，包含关联事项的用法见 [DashboardExample](./examples/DashboardExample.tsx)。

```tsx
import { DashboardTemplate, type PortfolioProject } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot", name: "渠道试点", owner: "渠道小组",
  campaign: { id: "channels", label: "渠道协同" },
  status: { code: "On Track" }, gates: [],
}];

export default function App() {
  return <main className="fusion-ui"><DashboardTemplate projects={projects} /></main>;
}
```

## 从 0.1.0 接入新版

- `DashboardTemplate` 仅传 `projects` 时保留原有项目状态筛选。传入 `items` 后显示分组环图和 LLT 事项区域。未传表示没有接入事项数据，空数组表示已接入且没有事项。默认由宿主预筛已授权的战略项目，可用 `isStrategy: false` 排除。传入 `campaignTypes`（已授权核心战役 ID 到类型名的映射）启用严格范围，只展示 `isStrategy: true` 且战役、类型匹配的项目，保留无匹配项目的零值图。超期明细使用宿主确认的末级 Gate `delayedSince`。
- `CadenceTemplate` 可继续单独传入 `items`。传入 `projects` 后启用类型、统计卡、按周分组和台账。`lastActivity` 由接入方汇总最近业务活动日期，缺省视为无更新。周会和看板可传 `today` 指定业务日期。
- `LedgerTemplate` 和周会接受递归的 `gates[].children`。列表默认勾选 On Track、Need Attention 和 Delayed，周会还勾选 Pause。如需查看未开始、已停止或已完成的阶段，可勾选对应状态或全选。按 `projectId`、`gateId`、事项 `id` 关联记录，项目模式不按名称猜测归属。Risk 的 `date` 是创建日期，其他事项为截止日期。业务日期使用 `YYYY-MM-DD`。
- `IntakeTemplate` 的 `campaigns` 可提供 `initiativeOwner` 和 `owners[].email`。原 `initial` 与 `onSubmit(draft)` 不变，回调支持 Promise，拒绝时保留输入。
- 新增 `PersonPicker`、`SearchablePick`、`ReviewGallery`、账号信息与 `red` 按钮。保留 `add`、旧状态输入和 `Delay` 别名。新数据使用 `Delayed` 及分类型的 [事项状态](./DESIGN.md)。

宿主传入已授权的只读数组和生效状态，处理 `onOpenProject`、`onOpenGate`、`onOpenItem` 和 `onSubmit`，负责实际请求与持久化。台账可通过 `onOpenItems` 接管整组事项。看板和周会应分别维护阅读标记。详情见 [公开入口](./src/index.ts)、[数据类型](./src/domain/types.ts) 和 [完整示例](./examples)。

## 源码与验证

`src/ui` 放置基础控件，`src/patterns` 放置组合组件，`src/domain` 维护类型与状态，`src/templates` 提供页面和筛选逻辑，`src/styles` 定义局部样式。`showcase` 为独立的 hash 路由展示站。

```sh
npm test
npm run build
npm run preview
```

测试覆盖统计口径、日期边界、筛选联动和旧接口渲染。构建先执行类型检查，再生成 `dist/` 中的 ESM、CSS、类型声明以及 `site/` 静态站。开发服务和静态预览默认使用端口 5189，也可通过 `-- --port 5190` 指定其他端口。

资产组织参考 [DOE Design System](https://github.com/fancn21th/doe_design_system)。
