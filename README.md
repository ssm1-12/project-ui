# 团队资源库

在资源库里查找 React 组件和页面示例，或下载团队用于原型设计、数据迁移、交付和内容制作的技能。

| 资源 | 适合什么时候用 | 能拿到什么 |
| --- | --- | --- |
| [UI 组件库](http://127.0.0.1:5189/#components) | 搭建表单、台账和指标看板 | 26 个组件、5 套主题和可复制的 TypeScript 示例 |
| [页面示例](http://127.0.0.1:5189/#examples) | 演示完整流程，了解组件组合方式 | 2 个交互原型、5 个 React 示例 |
| [团队技能](http://127.0.0.1:5189/#skills) | 按任务选用已有工作方法 | 7 个独立技能包、使用示例和可编辑的启动语 |

## 选择和安装技能

点击卡片在右侧查看详情，按名称、用途或命令搜索。下载所需的 ZIP，将解压后的同名文件夹放入 `~/.codex/skills/`，新建 Codex 会话，按业务情况改写并粘贴启动语。浏览展示站不会安装技能。

| 技能 | 用途 |
| --- | --- |
| [项目管理快速原型](http://127.0.0.1:5189/#skills/project-demo) | 用 `$project-demo` 梳理业务规则、生成交互原型并按反馈改版 |
| [原型设计](http://127.0.0.1:5189/#skills/prototype-design) | 用 `$prototype-design` 设计操作流程、界面布局和关键交互，供团队评审和改版 |
| [Antigravity × Codex](http://127.0.0.1:5189/#skills/antigravity-codex) | 用 `$antigravity-codex` 选择交互设计、任务编排、体验验收或决策记录 |
| [Databricks 迁移转写](http://127.0.0.1:5189/#skills/databricks-sp-migration) | 用 `$databricks-sp-migration` 核定派工范围、转写 Synapse 存储过程、审查 Raw JSON 处理流程 |
| [AI 摘要工具包](http://127.0.0.1:5189/#skills/ai-summary-toolkit) | 用 `$ai-summary-toolkit` 提炼决定和行动项，核对原文、版本与冲突 |
| [Rapid App Engineering](http://127.0.0.1:5189/#skills/rapid-app-engineering) | 用 `$rapid-app-engineering` 初始化全栈应用、开发功能、准备 Docker 部署或只读审查工程 |
| [壳牌宣传片生成](http://127.0.0.1:5189/#skills/shell-promo) | 用 `$shell-promo` 编排产品分镜、录音稿与字幕，按授权素材合成审阅样片 |

### 配套工具与样例

下载包内的示例使用虚构材料。Python 工具使用 3.9 或更高版本，在解压后的对应技能目录中运行。

- [迁移转写](skills/databricks-sp-migration/SKILL.md) 的 `python3 scripts/check_notebook.py example.sql` 可只读检查指定 SQL Notebook 的源格式。数据结果和写入语义需另行核对。
- [AI 摘要](skills/ai-summary-toolkit/SKILL.md) 的 `python3 scripts/check_summary.py examples/brief.json --render` 核对证据摘录与版本，生成可审阅的摘要。来源冲突会在示例中并列呈现。
- [Rapid App Engineering](skills/rapid-app-engineering/SKILL.md) 提供 `init`、`develop`、`deploy` 和 `audit` 四种模式。解压后保留整个目录，在技能目录中执行 `python3 scripts/validate_skill.py .` 可检查文件与引用。另附 [AGENTS 生成器](skills/rapid-app-engineering/scripts/generate_agents.py)和[只读结构检查器](skills/rapid-app-engineering/scripts/audit_project.py)。原包的 [LICENSE](skills/rapid-app-engineering/LICENSE) 尚未选定发布许可。
- [宣传片生成](skills/shell-promo/SKILL.md) 的 `python3 scripts/assemble.py examples/storyboard.json --out review` 将九个镜头编排成 65 秒的分镜表、旁白稿和 SRT 字幕。合成静帧样片需准备完整画帧和 FFmpeg，配音另需 ffprobe。详见[组装说明](skills/shell-promo/references/assembly.md)。

### 原型设计

给出使用场景或附上现有页面，说明这次评审最想验证什么。例如可以这样开始。

> $prototype-design 门店店长想把一次盘点任务交给同事。请画出店长发起、同事接收以及对方拒绝时双方看到的界面，标出每一步由谁负责。

[原型设计技能](skills/prototype-design/SKILL.md) 先厘清用户要完成的任务，再画出关键界面，标注操作前后的变化、保留的选择和异常处理。设计稿的形式与精度由评审目标决定。改版时用同一个例子对照前后差异。

[交互线框稿](skills/prototype-design/assets/design-board.svg) 包含两组示例。看板下钻展示从延期数字找到项目负责人的路径。方案试选展示改变配色、预览应用效果和找回收藏时哪些内容应当保留。技能详情可以切换示例，再打开对应的交互案例。

### Antigravity × Codex

[适配版](skills/antigravity-codex/SKILL.md) 将 [lukaixin/antigravity--codex 的四个工作流](https://github.com/lukaixin/antigravity--codex/tree/44f13b27797257a53dc7756f942416f82ffcac8d/.agents/plugins/codex-orchestrator/skills) 整理为一个命令。四个启动语可以独立使用，在同一会话中也可以沿用方案里的验收编号。已有项目原型时，可附上 `brief.json` 和 `review.md`。

例如，先明确看板下钻后哪些筛选应保留，再整理开发任务书。交付后按原编号逐项复测，把已确认的决定和复测依据写成脱敏草稿。

交互实测需要获准的浏览器环境。自动派单、原会话返工和 MyAss 存取需要另行配置[上游插件](https://github.com/lukaixin/antigravity--codex/blob/44f13b27797257a53dc7756f942416f82ffcac8d/README.md)并获得授权。安装包仅包含技能说明、四份工作方法和 [MIT 许可](skills/antigravity-codex/LICENSE)，不会自动安装插件或改写本机配置。

## 用 Skill 验证业务流程

在「团队技能」中选择「项目管理快速原型」，点「体验原型」，无需安装就能试用示例。要生成自己的原型，点「下载 Skill」并解压 `project-demo.zip`。把 `project-demo` 文件夹放到 `~/.codex/skills/`，确认其中有 `SKILL.md`。也可以直接使用本仓库的 `skills/project-demo/`。

在「快速开始」中选择并修改启动语，复制到 Codex 新会话。例如，可以这样描述需求。

> $project-demo 我们每周核对几家门店的开业进度。先读我附的跟踪表，只问影响演示的问题，再用虚构数据做一版能查看阶段、处理事项和开周会的 Demo。

Skill 用 Python 3.9 或更高版本的标准库生成可直接打开的 `index.html`、保存当前选择的 `brief.json` 和记录核对要点的 `review.md`。下次附上原目录和变更要求即可。演示在浏览器内运行，切换角色只模拟操作范围，刷新后恢复初始样例。

### 用同一份数据核对反馈

切换到「改版示例」。青禾路店有两条未结事项，湖滨店有一条。V1 首页显示涉及 **2 家门店**，V2 按工作量显示 **3 条事项**，两版周会都列出三条。勾选青禾路店其中一条，V1 仍显示两家，V2 变成两条。单独打开 V1 或 V2 时，原型使用初始样例。

## 浏览与分发

解压离线团队包后打开 `index.html`。浏览组件、查看两版演示和获取安装包都无需启动服务。React 组件安装包和 Codex Skill 可独立使用。

开发或构建展示站时使用 Node.js 24、npm 和 Python 3.9+。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

`npm run build:skill` 根据 Skill 源文件生成七个下载包、两版项目演示和原型设计示例图。启动开发服务和构建展示站时会自动执行。修改 Skill 模板后可单独运行这条命令刷新资源。`npm run pack:team` 生成 `outputs/team-resources.zip` 离线包。只构建 React 组件库可使用 `npm run build:lib`。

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
