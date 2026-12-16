"""Build standalone skill downloads and offline previews from reviewed sources."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import json
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "project-demo"
PUBLIC = ROOT / "public" / "project-demo"
OLD_RAPID_SHA256 = "ca4b97cbe9bef10eb72015753b2f63bbe61617eac5df81055a54acf2e11dc827"

# Only package reviewed files. Never include local briefs, logs or generated reviews.
DISTRIBUTION = {
    "project-demo": (
        "SKILL.md", "agents/openai.yaml", "assets/workbench.html",
        "references/brief.md", "references/intake.md", "references/methods.md",
        "references/example.json", "references/change.json",
        "scripts/build_demo.py", "scripts/inspect_inputs.py",
    ),
    "prototype-design": (
        "SKILL.md", "agents/openai.yaml", "references/drilldown.md",
        "references/selection.md", "assets/design-board.svg",
    ),
    "antigravity-codex": (
        "SKILL.md", "LICENSE", "references/design.md", "references/orchestrate.md",
        "references/review.md", "references/capture.md",
    ),
    "databricks-sp-migration": (
        "SKILL.md", "agents/openai.yaml", "references/sql-review.md",
        "references/raw-json.md", "scripts/check_notebook.py",
    ),
    "ai-summary-toolkit": (
        "SKILL.md", "agents/openai.yaml", "references/integration.md",
        "examples/brief.json", "scripts/check_summary.py",
    ),
    "rapid-app-engineering": (
        "SKILL.md", "README.md", "LICENSE", "agents/openai.yaml",
        "assets/DEPLOY.template.md", "assets/README.template.md", "assets/config/settings.example.toml",
        "assets/agents/root-AGENTS.template.md", "assets/agents/backend-AGENTS.template.md",
        "assets/agents/frontend-AGENTS.template.md",
        "references/project-structure.md", "references/backend-standards.md", "references/frontend-standards.md",
        "references/api-contracts.md", "references/database-standards.md", "references/security-config.md",
        "references/docker-deployment.md", "references/documentation-standards.md", "references/quality-checklist.md",
        "scripts/generate_agents.py", "scripts/audit_project.py", "scripts/validate_skill.py",
    ),
    "shell-promo": (
        "SKILL.md", "agents/openai.yaml", "references/direction.md",
        "references/assembly.md", "examples/storyboard.json", "scripts/assemble.py",
    ),
}
PUBLIC_FILES = (*(name + ".zip" for name in DISTRIBUTION), "v1/index.html", "v2/index.html", "design-board.svg")


def read_source(path):
    if path.resolve(strict=True) != path:
        raise ValueError(f"Unexpected link in skill: {path}")
    return path.read_bytes()


def prepare(output=PUBLIC):
    if set(json.loads(read_source(ROOT / "skills/registry.json"))["entries"]) != set(DISTRIBUTION):
        raise ValueError("Download inventory does not match the skill catalog")
    if output == PUBLIC and output.parent.is_symlink():
        raise ValueError(f"Unexpected link in public path: {output.parent}")
    allowed = {output / name for name in PUBLIC_FILES}
    # Only retire the exact generated archive from the previous release, never user files.
    previous = output / "rapid-engineering.zip"
    for path in (output, *output.rglob("*")):
        if path == previous and not path.is_symlink() and path.is_file():
            if sha256(path.read_bytes()).hexdigest() == OLD_RAPID_SHA256:
                allowed.add(previous)
        if path.is_symlink() or (path.exists() and not path.is_dir() and path not in allowed):
            raise ValueError(f"请将额外的文件或链接移出公开资源目录后重试。发现 {path}")

    with TemporaryDirectory(prefix="project-demo-") as temp:
        folder = Path(temp)
        for skill, files in DISTRIBUTION.items():
            with ZipFile(folder / (skill + ".zip"), "w") as package:
                for name in files:
                    member = ZipInfo(skill + "/" + name)
                    member.external_attr = 0o100644 << 16
                    data = read_source(ROOT / "skills" / skill / name)
                    package.writestr(member, data, compress_type=ZIP_DEFLATED)

        (folder / "design-board.svg").write_bytes(read_source(ROOT / "skills/prototype-design/assets/design-board.svg"))
        sys.path.insert(0, str(SKILL / "scripts"))
        try:
            import build_demo
        finally:
            sys.path.pop(0)
        original = build_demo.normalize(build_demo.read(SKILL / "references/example.json"))
        updated = build_demo.revise(original, build_demo.read(SKILL / "references/change.json"))
        build_demo.export(original, folder / "v1")
        build_demo.export(updated, folder / "v2", original)
        for name in PUBLIC_FILES:
            target = output / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(folder / name, target)
        if previous in allowed:
            previous.unlink()


if __name__ == "__main__":
    prepare()
