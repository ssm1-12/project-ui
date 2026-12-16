#!/usr/bin/env python3
"""Instantiate the three AGENTS templates without external dependencies."""
from __future__ import annotations
import argparse
import re
from pathlib import Path

TEMPLATE_DIR = Path(__file__).resolve().parents[1] / "assets" / "agents"

def fill(text: str, values: dict[str, str]) -> str:
    return re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: values.get(m.group(1), f"[SET {m.group(1)}]"), text)

def main() -> int:
    p = argparse.ArgumentParser(description="Generate root/backend/frontend AGENTS.md files from portable templates.")
    p.add_argument("--project-dir", required=True, type=Path)
    p.add_argument("--backend", required=True, help="e.g. Python FastAPI or Java Spring Boot")
    p.add_argument("--frontend", required=True, help="e.g. Vue 3 or React")
    p.add_argument("--database", default="[SET DATABASE]")
    p.add_argument("--migration-tool", default="[SET MIGRATION_TOOL]")
    p.add_argument("--force", action="store_true", help="overwrite existing AGENTS.md files")
    a = p.parse_args()
    values = {"BACKEND_STACK": a.backend, "FRONTEND_STACK": a.frontend, "DATABASE": a.database, "MIGRATION_TOOL": a.migration_tool,
              "BUILD_TOOLS": "[SET BUILD_TOOLS]", "LOCAL_CONFIG_FILE": "settings.toml", "EXAMPLE_CONFIG_FILE": "settings.example.toml",
              "VALIDATION_COMMANDS": "[SET VALIDATION_COMMANDS]", "BACKEND_VALIDATION_COMMANDS": "[SET BACKEND_VALIDATION_COMMANDS]",
              "FRONTEND_API_CONFIG": "[SET FRONTEND_API_CONFIG]", "FRONTEND_VALIDATION_COMMANDS": "[SET FRONTEND_VALIDATION_COMMANDS]"}
    dests = (("root-AGENTS.template.md", a.project_dir / "AGENTS.md"), ("backend-AGENTS.template.md", a.project_dir / "backend" / "AGENTS.md"), ("frontend-AGENTS.template.md", a.project_dir / "frontend" / "AGENTS.md"))
    # Check every target and render every template before writing the first file.
    outputs = []
    for source, dest in dests:
        if dest.parent.is_symlink() or (dest.parent.exists() and not dest.parent.is_dir()):
            p.error(f"refusing to use symlink or non-directory {dest.parent}")
        if dest.is_symlink() or (dest.exists() and not dest.is_file()):
            p.error(f"refusing to write to symlink or non-regular file {dest}")
        if not a.force and dest.exists():
            p.error(f"refusing to overwrite {dest}; use --force after reviewing it")
        outputs.append((dest, fill((TEMPLATE_DIR / source).read_text(encoding="utf-8"), values)))
    for dest, content in outputs:
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("w" if a.force else "x", encoding="utf-8", newline="\n") as stream:
            stream.write(content)
        print(f"created {dest}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
