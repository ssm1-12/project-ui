# 方法选用与取舍

团队可以独立运行本 Skill。下列开源项目只用于研究工作方法，没有打包上游的指令或程序。星标是 2026 年 12 月 16 日查看 GitHub 时的仓库级近似数，不能代表单个 Skill 的质量。

| 团队原来容易反复做的事 | 参考项目和原文 | 在本流程实际采用的做法 |
| --- | --- | --- |
| 从空白开始发问 | [PM Skills · 访谈脚本](https://github.com/phuryn/pm-skills/blob/main/pm-product-discovery/skills/interview-script/SKILL.md) 和 [会议提炼](https://github.com/phuryn/pm-skills/blob/main/pm-execution/skills/summarize-meeting/SKILL.md)，约 2.9 万星 | 先读现有表格，区分决定、建议和未决项，围绕最近一次实际操作提问。只用一份评审单记录。 |
| 问业务方本可自行查明的事实 | [Matt Pocock · Grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) 与 [Prototype](https://github.com/mattpocock/skills/blob/main/skills/engineering/prototype/SKILL.md)，约 34.9 万星 | 先确定记录粒度，再问依赖于它的计数方式。遇到抽象分歧，用同一份数据给出可点击的对照。 |
| 一次追十几个问题，交付后又漏测 | [Superpowers · Brainstorming](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md) 和 [交付前验证](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md)，约 33.9 万星 | 每轮优先解决一个影响最大的判断。每次改动先重放一次业务操作，保留可观察的证据。 |
| 每次反馈都重写全部需求 | [OpenSpec · 变更与核对](https://github.com/Fission-AI/OpenSpec/blob/main/docs-lab/reference/skills.md)，约 7.7 万星 | 读取上一版的决定，以小份变更生成下一版。评审单同时列出变动结果和未变结果，避免重复录入。 |
| 单看截图就判定原型可用 | [Anthropic Skills · Web 应用测试](https://github.com/anthropics/skills/blob/main/skills/webapp-testing/SKILL.md)，约 20.8 万星，以及 [PM Skills · 测试场景](https://github.com/phuryn/pm-skills/blob/main/pm-execution/skills/test-scenarios/SKILL.md) | 先看渲染后的页面，切换角色，执行变更，用同一条记录核对下钻、汇总与只读限制。预期结果与实际验证分开。 |

适用范围以当前项目和用户需要为准。团队不需要另装五套框架，也不要求每次都从正式需求文档、分支或完整开发计划开始。
