#!/usr/bin/env python3
"""Validate the portable Skill's required files and internal Markdown links."""
from __future__ import annotations
import argparse
import re
from pathlib import Path

REQUIRED = (
    "SKILL.md", "README.md", "LICENSE", "agents/openai.yaml",
    "references/project-structure.md", "references/backend-standards.md", "references/frontend-standards.md",
    "references/api-contracts.md", "references/database-standards.md", "references/security-config.md",
    "references/docker-deployment.md", "references/documentation-standards.md", "references/quality-checklist.md",
    "assets/agents/root-AGENTS.template.md", "assets/agents/backend-AGENTS.template.md",
    "assets/agents/frontend-AGENTS.template.md", "assets/config/settings.example.toml",
    "assets/README.template.md", "assets/DEPLOY.template.md",
    "scripts/generate_agents.py", "scripts/audit_project.py", "scripts/validate_skill.py",
)


def main() -> int:
    p = argparse.ArgumentParser(description="Validate rapid-app-engineering files and local Markdown links.")
    p.add_argument("path", nargs="?", default=".", type=Path)
    root = p.parse_args().path.resolve(); failures: list[str] = []
    for item in REQUIRED:
        if not (root / item).is_file(): failures.append(f"missing required file: {item}")
    skill = root / "SKILL.md"
    if skill.is_file():
        body = skill.read_text(encoding="utf-8")
        if not re.match(r"^---\r?\nname: rapid-app-engineering\r?\ndescription: .+\r?\n---", body): failures.append("SKILL.md frontmatter lacks valid name/description")
        for mode in ("init", "develop", "deploy", "audit"):
            if f"**{mode}**" not in body: failures.append(f"SKILL.md does not route {mode} mode")
    for md in root.rglob("*.md"):
        text = md.read_text(encoding="utf-8")
        for link in re.findall(r"\[[^]]+\]\(([^)#]+)(?:#[^)]+)?\)", text):
            if "://" not in link and not (md.parent / link).resolve().is_file(): failures.append(f"broken link in {md.relative_to(root)}: {link}")
    for template in (root / "assets" / "agents").glob("*.template.md"):
        if "{{" not in template.read_text(encoding="utf-8"): failures.append(f"not parameterized: {template.relative_to(root)}")
    if failures:
        print("FAILED"); print("\n".join(f"- {x}" for x in failures)); return 1
    print("PASS: required files, frontmatter, modes, template parameters, and local Markdown links are valid."); return 0

if __name__ == "__main__": raise SystemExit(main())
