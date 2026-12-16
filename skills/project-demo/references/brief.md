# 由助手维护一份业务说明

字段使用 UTF-8 JSON。助手根据业务叙述整理，业务方无需填写配置。脚本位置相对本 Skill。首版示例见 [example.json](example.json)，同一份样例的改版见 [change.json](change.json)。

## 最小输入

用户说“我们给展馆布展。统筹按场地交接、进场搭建、现场验收跟进，想知道哪些场次的整改还没做完”。这足够演示一次变更对数字的影响。

```json
{
  "title": "展馆布展跟进",
  "goal": "统筹查出还有整改的场次，核对整改关闭后的场次数。",
  "terms": {"project": "场次", "item": "整改"},
  "stages": ["场地交接", "进场搭建", "现场验收"],
  "roles": [{"name":"统筹","can":["update","add","close"]}],
  "kinds": ["整改"],
  "rules": {"metric":"projects"},
  "evidence": {
    "goal": "业务方要求找到存在整改的场次",
    "stages": "业务方给出的三个跟进节点",
    "rules.metric": "按还有整改的场次计数"
  }
}
```

必需的仅为 title、goal 和不为空的 stages。省略 projects 自动创建三条合成记录，其中两条各有两项和一项未结，另一条全部完成。默认数据用于验证数量关系，涉及具体行业时由助手换成符合场景的虚构记录。显式传空列表可演示空台账。首版省略 asOf 使用生成当天，后续沿用原基准日。

| 字段 | 含义 |
| --- | --- |
| terms | 可选 project、stage、item、group、review，设置项目、阶段、事项、分组和复盘的业务名。 |
| roles | 角色名 name，操作列表 can 可含 create、update、add、close，依次为建项、更新阶段、登记和关闭事项。空列表只读。默认项目负责人和观察员。所有角色可见同一批样例。 |
| kinds 与 fields | kinds 为事项种类，默认待办。fields 为项目级自定义文本字段列表。 |
| rules.metric | projects 表示未结事项按项目编号去重，items 表示按未结事项逐条计。默认 projects。 |
| rules.overdue | off 不展示，after 从次日算，on 从截止当天算。只判断未完成且有日期的阶段，按项目计。默认 off。 |
| rules.review | off 关闭复盘，open 列出全部未结事项，due 只列有日期且到期或逾期的未结事项。默认 off。 |
| rules.finish | allow 允许带未结事项完成阶段，block 先清完该阶段的未结事项。默认 allow。完成阶段不会关闭事项，仍可关闭已有事项，不能新增。 |
| projects | 每项有唯一 id、name、owner、可选 group 和 fields 键值。stages 是非空阶段列表，每项含 name，可选 owner、due、progress、status。status 支持待开始、进行中、已完成。遗漏阶段负责人时显示“待指派”。项目全部阶段完成即计入完成。 |
| projects[].items | 每项含 stage（本项目的阶段名）、title、owner，可选 kind、due、closed。日期写 YYYY-MM-DD 或空串。未填日期不参加逾期判定。 |
| evidence | 可追溯的决定，键为顶层字段名或 rules.metric 等单个规则路径，值为脱敏来源与简短结论。只填有依据的选择，不要伪造原话或说“默认即确认”。 |
| assumptions 与 questions | 分别是演示假设和待确认问题的字符串列表。未给出处的规则会自动标为演示假设。来源只进入 brief 和评审单，假设与问题会显示在页面。 |

## 再做一版

在 Skill 目录试跑下列命令，将输出位置替换成当前项目的可用目录。每一版使用新目录。

```sh
python3 scripts/build_demo.py references/example.json --out ./demo-case/v1
python3 scripts/build_demo.py references/change.json --base ./demo-case/v1 --out ./demo-case/v2
```

rules、terms、evidence 逐键合并。其他键只在提供时替换，数组整组替换。规则改变而未给新依据时，旧依据失效。若只撤销一个结论但演示先保留原效果，可在变更文件传 `{"evidence":{"rules.metric":null}}`，同时在 questions 中留下要核实的问题。改项目结构时也要显式给出依原编号修订的 projects。保留原有问题和假设中仍有效的部分。不要从网页中反推上次决策，读取上版 brief。页面内的临时演示编辑会在刷新后复原，只有写入下一版业务说明的修改才保留。

## 扩展边界

- 固定模板是本地项目组合演示。只有阶段和事项的通用读写，模拟角色按钮，不提供真实登录、成员级数据隔离、附件、发信、数据库或 Excel 回写。
- 新业务出现父子阶段、按月对比、审批驳回、分区域可见等要求时，先问一个决定这条行为的实例。若这就是本轮要演示的关键点，拷贝模板与脚本至本次项目的独立目录，修改数据结构、界面和核对用例，或沿用用户已有技术栈直接实现。保留原版以便比较。核实展示、筛选和统计三处表现，单纯换名不能替代业务行为。
- 有现成 React 19 应用及团队组件包时，可用 `@project-ui/react` 的 Table、StatusTag、MetricCards、Steps、PersonPicker 等，在入口引入 `@project-ui/react/styles.css` 并使用 `.ui-kit` 容器。先检查组件口径和包是否在本地，避免依赖一份未发布的安装包。现有模板不自动承担流程或授权。
