# Rapid App Engineering

A portable Agent Skill for pragmatic small-to-medium full-stack projects. It guides initialization, incremental development, Docker deployment, and engineering audits without imposing one framework or a heavyweight architecture.

## Contents

- `SKILL.md`: compact mode router and shared rules.
- `references/`: detailed, platform-neutral standards loaded only as needed.
- `assets/`: stack-neutral project document and configuration templates.
- `scripts/`: dependency-free Python helpers for Skill validation, AGENTS generation, and optional project structure auditing.

## Install

Copy the whole `rapid-app-engineering` directory; do not copy only `SKILL.md`.

- **Codex:** copy it into that installation's configured user or project skills directory, then start a new turn and invoke `$rapid-app-engineering`. Confirm the directory in the tool's current documentation/settings rather than assuming a universal path.
- **Claude Code, Cursor, or another agent:** install in that tool's documented skills/instructions directory if it supports open Agent Skills. Otherwise, point the agent at `SKILL.md` and the relevant files in `references/`; the standards and templates do not require Codex-specific syntax.
- **Project-local:** place this folder in the AI tool's supported project skill location, or retain it under project documentation and explicitly ask the agent to read `SKILL.md`.

Verify installation by asking the tool to list/discover skills, or invoke it explicitly. To update, replace the directory atomically with a newer complete copy and re-run `python scripts/validate_skill.py .`. To uninstall, remove only the installed copy after confirming the target path.

## Examples

```text
$rapid-app-engineering 使用 init 模式，创建一个 Java Spring Boot + Vue3 的任务管理系统，按照工程规范初始化项目。
$rapid-app-engineering 使用 develop 模式，增加用户分页查询接口并完成前端对接，同步 Swagger 文档和测试。
$rapid-app-engineering 使用 deploy 模式，为当前项目生成适用于国内网络环境的 Docker Compose 部署方案及部署检查脚本。
$rapid-app-engineering 使用 audit 模式，检查当前项目是否符合工程规范，按优先级列出问题，暂时不要直接重构。
```

For tools without `$skill` syntax, state the mode and request that the agent read `SKILL.md` plus the references selected there.

## Share and customize

Commit or ZIP this entire directory, excluding no source files. Before publishing, choose a license: `LICENSE` intentionally records that no license has been selected yet, so it does not grant a license by implication. To customize, edit the narrowest applicable reference or template, run the validator, then redistribute the complete folder.

## Local checks

Requires Python 3.9+ only:

```text
python scripts/validate_skill.py .
python scripts/generate_agents.py --help
python scripts/audit_project.py --help
```
