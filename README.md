# UI 组件库

`@project-ui/react` 是面向 React 19 和 TypeScript 的本地组件库。展示站提供 **14 个组件示例、4 个页面示例和 4 种主题**。组件可单独引入，页面示例展示如何组合它们。

## 浏览示例

使用 Node.js 24 和 npm，在源码目录执行以下命令。

```sh
npm ci
npm run dev
```

打开 [总览](http://127.0.0.1:5189/)，按 ⌘ K 或 Ctrl K 搜索组件。点击 [样式基础](http://127.0.0.1:5189/#foundations) 中的色卡可复制颜色。选择主题后，示例的“使用代码”会带上对应的主题配置。

| 分类 | 可用示例 |
| --- | --- |
| [基础控件](http://127.0.0.1:5189/#basic) | 按钮、输入框、多行文本、卡片 |
| [选择与筛选](http://127.0.0.1:5189/#select) | 选项组、搜索选择器、人员选择 |
| [数据展示](http://127.0.0.1:5189/#data) | 状态标签、指标卡、环形图、表格 |
| [组合组件](http://127.0.0.1:5189/#patterns) | 工作区导航、事项卡片、记录弹窗 |

完整 ZIP 包含预构建的 `site/`，解压后也可只用 Python 3 运行展示站。

```sh
python3 -m http.server 5189 --bind 127.0.0.1 --directory site
```

## 在其他项目使用

如需自行打包，在组件库目录执行 `npm pack`。将生成的安装包复制到目标项目，在目标项目目录执行安装。

```sh
npm install ./project-ui-react-0.3.0.tgz
```

在应用入口引入一次 CSS。在任意 `.ui-kit` 容器中使用组件，无需配置 Tailwind。

```tsx
import { Button, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Actions() {
  return <div className="ui-kit" data-ui-theme="teal">
    <StatusTag label="待提交" color="var(--ui-light-yellow)" variant="soft" />
    <Button type="submit">提交</Button>
  </div>;
}
```

主题可选 `amber`、`blue`、`teal`、`violet`。详见 [样式规范](./DESIGN.md)、[可直接运行的组件代码](./examples/components) 和 [公开入口](./src/index.ts)。

## 从组件组合页面

| 预览 | 组件与接入要点 |
| --- | --- |
| [数据看板](http://127.0.0.1:5189/#dashboard) | [DashboardTemplate](./examples/DashboardExample.tsx) 接收项目、分组和事项，展示项目分布及明细。 |
| [分组表格](http://127.0.0.1:5189/#ledger) | [LedgerTemplate](./examples/LedgerExample.tsx) 用层级数据生成分组行，支持多条件筛选和明细回调。 |
| [事项看板](http://127.0.0.1:5189/#cadence) | [TaskBoardTemplate](./examples/TaskBoardExample.tsx) 可只传事项，传入项目后增加统计卡、按周分组和明细表格。 |
| [新建表单](http://127.0.0.1:5189/#intake) | [IntakeTemplate](./examples/IntakeExample.tsx) 处理分组和人员联动、校验和异步提交。示例将表单改为文章录入。 |

页面支持 `title` 和 `labels`，例如在内容管理应用中可以使用以下配置。

```tsx
<IntakeTemplate
  title="新建文章"
  labels={{ project: "文章", group: "栏目", owner: "编辑", groupOwner: "主编" }}
  campaigns={columns}
  onSubmit={saveArticle}
/>
```

展示站使用虚构记录并固定复盘日期为 2026-12-16。仅保存本地主题偏好。项目、人员、事项及阅读状态由接入方提供和持久化，演示操作可通过“重置示例”清空。

## 从 0.2.0 升级

- 包名由 `@project-fusion/ui` 改为 `@project-ui/react`。安装新包后同时更新组件导入路径和样式导入路径。不要在同一页面重复加载两版 CSS。
- 推荐使用 `.ui-kit` 和 `--ui-*` 变量。保留旧容器 `.fusion-ui` 和常用旧变量的覆盖能力。新增操作使用主题色，需要红色时显式选择 `variant="red"` 或 `destructive`。
- 原组件导出与旧页面链接保留。新的 `TaskBoardTemplate` 与 `CadenceTemplate` 共用实现。状态码与自定义标签可继续传入。关注标记优先读取 `escalated`，兼容 `escalateToLLT`。

## 验证与构建

```sh
npm test
npm run build
npm run preview
```

构建时先检查类型，在 `dist/` 生成 ESM、CSS 和声明，在 `site/` 生成静态展示站。静态站使用相对资源路径和 hash 路由。开发服务和预览默认使用 5189 端口，可通过 `-- --port 5190` 覆盖。
