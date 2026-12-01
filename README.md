# Project Fusion 前端模板库

从 Project Fusion V4 提取的 React 组件、页面模板和本地展示站。项目组可以在展台上试用交互、复制完整示例，也可以将组件库安装到自己的应用中。

## 本地打开

推荐使用 Node.js 24 LTS 和 npm。在本目录运行以下命令，然后打开 [模板总览](http://127.0.0.1:5189/)。

```sh
npm ci
npm run dev
```

| 页面 | 可以试什么 |
| --- | --- |
| [管理看板](http://127.0.0.1:5189/#dashboard) | 选择核心战役，点击指标卡，核对环图与子项目明细。 |
| [项目台账](http://127.0.0.1:5189/#ledger) | 搜索项目、负责人或 Gate，按状态过滤，展开或收起分层台账。 |
| [Cadence 周会](http://127.0.0.1:5189/#cadence) | 按行动、风险、支持与未读状态筛选，打开事项后查看计数变化。 |
| [项目建档](http://127.0.0.1:5189/#intake) | 切换战役与负责人，检查必填项，提交本地演示草稿。 |

[设计基础](http://127.0.0.1:5189/#foundations)展示色板、灯色与尺寸。[组件展台](http://127.0.0.1:5189/#components)可以单独操作控件。每个页面模板都有“使用代码”视图。所有示例使用虚构数据，刷新可重置演示。

## 使用交付压缩包

完整交付包包含源码、已构建的 `site/` 和组件安装包。解压后可在根目录运行以下命令，通过 [本地展示站](http://127.0.0.1:5189/) 查看全部示例。这种预览方式只需要 Python 3。

```sh
python3 -m http.server 5189 --bind 127.0.0.1 --directory site
```

## 在另一个项目中使用

在模板库目录打包。npm 会先编译组件和样式，并生成类型声明。

```sh
npm ci
npm pack
```

将生成的 `project-fusion-ui-0.1.0.tgz` 放入目标 React 19 项目，执行安装。

```sh
npm install ./project-fusion-ui-0.1.0.tgz
```

从公开入口导入组件和类型，在应用入口引入一次 CSS。组件放在 `.fusion-ui` 容器中。样式已预编译，宿主可直接使用。

```tsx
import { DashboardTemplate, type PortfolioProject } from "@project-fusion/ui";
import "@project-fusion/ui/styles.css";

const projects: PortfolioProject[] = [{
  id: "pilot",
  name: "渠道试点",
  campaign: { id: "channels", label: "渠道协同" },
  owner: "渠道小组",
  status: { code: "On Track" },
  gates: [],
}];

export default function App() {
  return <main className="fusion-ui"><DashboardTemplate projects={projects} /></main>;
}
```

## 模板与数据

| 公开组件 | 主要输入 | 宿主回调 |
| --- | --- | --- |
| `DashboardTemplate` | `projects: PortfolioProject[]`，每条记录带项目 ID、战役和生效状态 | `onOpenProject(project)` |
| `LedgerTemplate` | 同一项目模型，`gates[].children` 表达父子 Gate | `onOpenGate(project, gate)` |
| `CadenceTemplate` | `items: ReviewItem[]`，传入事项类别、状态、阅读记录 | `onOpenItem(item)` |
| `IntakeTemplate` | `campaigns: IntakeCampaign[]` 提供可选战役与负责人，`initial` 可回填草稿 | `onSubmit(draft)` 支持 Promise，拒绝时显示错误并保留草稿 |

数据数组支持只读输入。展示站的详情弹窗和内存回写演示如何连接回调。宿主负责授权、路由、数据请求、冲突处理和持久化。最小接入示例在 [examples](./examples)，完整公开接口在 [src/index.ts](./src/index.ts)。

## 源码目录

| 目录 | 用途 |
| --- | --- |
| [src/styles](./src/styles) | 设计变量、带前缀的 shadcn 工具类和作用于组件容器的样式 |
| [src/ui](./src/ui) | 从 Project Fusion 提取的 Button、Input、Textarea、Card 和 Table |
| [src/patterns](./src/patterns) | 工作区导航、筛选按钮组、指标卡、状态环图 |
| [src/domain](./src/domain) | 项目与事项类型、Gate 和事项状态标签、周会事项卡 |
| [src/templates](./src/templates) | 可独立挂载的四个业务页面模板 |
| [showcase](./showcase) | 模板总览、组件展台、接入指南和虚构数据 |

## 构建

```sh
npm run typecheck
npm run build
npm run preview
```

`dist/` 包含可安装的 ESM 库、CSS 与 TypeScript 声明。`site/` 是可以放在静态 HTTP 服务上的完整展示站，使用相对资源路径和 hash 路由。开发服务和静态预览的默认端口均为 5189，也可以通过 `-- --port 5190` 指定其他端口。

视觉规则、上游版本和提取关系见 [DESIGN.md](./DESIGN.md)。资产组织参考 [DOE Design System](https://github.com/fancn21th/doe_design_system)。
