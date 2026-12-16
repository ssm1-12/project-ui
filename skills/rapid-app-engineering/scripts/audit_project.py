#!/usr/bin/env python3
"""Report a small, read-only engineering-baseline audit; never edits the target."""
from __future__ import annotations
import argparse
from pathlib import Path

def main() -> int:
    p = argparse.ArgumentParser(description="Read-only structural audit for a full-stack project.")
    p.add_argument("project_dir", type=Path)
    root = p.parse_args().project_dir.resolve()
    if not root.is_dir():
        p.error("project_dir must be an existing directory")
    checks = [
        ("root AGENTS.md", "AGENTS.md", Path.is_file),
        ("backend directory", "backend", Path.is_dir),
        ("frontend directory", "frontend", Path.is_dir),
        ("backend AGENTS.md", "backend/AGENTS.md", Path.is_file),
        ("frontend AGENTS.md", "frontend/AGENTS.md", Path.is_file),
        ("README.md", "README.md", Path.is_file),
        (".gitignore", ".gitignore", Path.is_file),
    ]
    for label, name, check in checks:
        path = root / name
        print(f"{'PASS' if check(path) else 'GAP '} {label}: {path}")
    print("Informational only: inspect stack-specific configuration, migrations, tests, API contracts, and deployment artifacts manually.")
    return 0

if __name__ == "__main__": raise SystemExit(main())
