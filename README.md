# 团队资源库

团队在项目管理实践中整理了两类可复用的成果。接到新需求时，先用 Skill 和业务方核对一条实际流程。进入前端开发后，从组件库选择控件和页面示例。

| 资源 | 适合什么时候用 | 能拿到什么 |
| --- | --- | --- |
| [Components · UI 组件库](http://127.0.0.1:5189/#components) | 搭建表单、台账、指标看板等 React 界面 | 26 个组件、5 个页面示例、5 套主题和可复制的 TypeScript 示例 |
| [Skills · 项目管理快速原型](http://127.0.0.1:5189/#skills) | 首次访谈、需求评审、根据反馈修订 Demo | 可下载的 Codex Skill、两版离线演示以及可编辑的启动语 |

## 用 Skill 验证业务流程

在展示站的 Skills 页面下载 `project-demo.zip`。解压后，把 `project-demo` 文件夹放到 `~/.codex/skills/`，确认其中有 `SKILL.md`。也可以直接使用本仓库的 `skills/project-demo/`。在 Codex 新会话里输入以下内容。

> $project-demo 我们每周核对几家门店的开业进度。先读我附的跟踪表，只问影响演示的问题，再用虚构数据做一版能查看阶段、处理事项和开周会的 Demo。

Skill 用 Python 3.9 或更高版本的标准库生成可直接打开的 `index.html`、保存当前选择的 `brief.json` 和记录核对要点的 `review.md`。下次附上原目录和变更要求即可。演示在浏览器内运行，切换角色只模拟操作范围，刷新后恢复初始样例。

### 用同一份数据核对反馈

青禾路店有两条未结事项，湖滨店有一条。V1 首页显示涉及 **2 家门店**，V2 按工作量显示 **3 条事项**，两版周会都列出三条。关掉青禾路店其中一条，V1 仍显示两家，V2 变成两条。这个例子可以验证改动是否只影响指定指标。

## 浏览与分发

解压离线团队包后打开 `index.html`。浏览组件、查看两版演示和获取安装包都无需启动服务。React 组件安装包和 Codex Skill 可独立使用。

开发或构建展示站时使用 Node.js 24、npm 和 Python 3.9+。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

`npm run build:skill` 根据 Skill 源文件生成下载包和两版静态演示。启动开发服务和构建展示站时会自动执行。修改 Skill 模板后可单独运行这条命令刷新资源。`npm run pack:team` 生成 `outputs/team-resources.zip` 离线包。只构建 React 组件库可使用 `npm run build:lib`。

## Components · UI 组件库

`@project-ui/react` 面向 React 19 和 TypeScript。组件可以单独引入，页面示例展示如何组合它们。

打开 [总览](http://127.0.0.1:5189/)，用 ⌘ K 或 Ctrl K 按中英文名称或用途搜索，例如“半星”“轮播”或“多选”。在 [全部组件](http://127.0.0.1:5189/#components) 中切换卡片与列表，或按分类筛选。桌面端可把示例容器限制到 375 或 768 像素，实际宽度不会超过当前可用空间。点击“重置示例”恢复初始数据。

[样式基础](http://127.0.0.1:5189/#foundations) 提供主题试用和局部 CSS 复制，可调整控件和面板圆角。展示站首次使用经典黄红，后续沿用浏览器中的主题选择。复制组件示例时包含当前主题，试调的圆角需另行复制 CSS。

| 分类 | 可用示例 |
| --- | --- |
| [基础控件](http://127.0.0.1:5189/#basic) | 按钮、输入框、多行文本、卡片 |
| [表单选择](http://127.0.0.1:5189/#select) | 搜索选择器、人员选择、级联选择器、日期时间选择器、穿梭框、评分 |
| [数据展示](http://127.0.0.1:5189/#data) | 状态标签、指标卡、环形图、表格 |
| [导航与切换](http://127.0.0.1:5189/#navigation) | 标签页、步骤条、选项组、工作区导航 |
| [反馈与状态](http://127.0.0.1:5189/#feedback) | 提示条、进度条、空状态、骨架屏 |
| [组合组件](http://127.0.0.1:5189/#patterns) | 走马灯、折叠面板、事项卡片、记录弹窗 |

## 在其他项目使用

如需自行打包，在组件库目录执行 `npm pack`。将生成的安装包复制到目标项目，在目标项目目录执行安装。

```sh
npm install ./project-ui-react-0.4.0.tgz
```

在应用入口引入一次 CSS。在任意 `.ui-kit` 容器中使用组件，无需配置 Tailwind。

```tsx
import { Button, StatusTag } from "@project-ui/react";
import "@project-ui/react/styles.css";

export default function Actions() {
  return <div className="ui-kit" data-ui-theme="shell">
    <StatusTag label="待提交" color="var(--ui-light-yellow)" variant="soft" />
    <Button type="submit">提交</Button>
  </div>;
}
```

在已有项目中，未设置主题时继续使用 `amber`。可设置 `shell`（经典黄红）、`blue`、`teal` 或 `violet`。详见 [样式规范](./DESIGN.md)、[可直接运行的组件代码](./examples/components) 和 [公开入口](./src/index.ts)。

## 从组件组合页面

[报表配置](http://127.0.0.1:5189/#report) 是一个完整的 [组合示例](./examples/ReportExample.tsx)。它用 Steps 组织三个步骤，Cascader 与 DateTimePicker 筛选记录，Transfer 决定列及顺序，Table 预览同一份 CSV 数据。可选“运营 / 使用手册”，将截止时间改为 2026-12-12 10:30，结果只包含“新手指南”。下载仅使用浏览器内的示例数据。

下面四个页面同时提供完整工作台和可直接复用的独立示例。“示例代码”对应“独立示例”页签。组件详情和使用它的页面可以互相跳转。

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
