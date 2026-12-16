"""Build the two public examples and a portable Codex Skill from one source tree."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "project-demo"
PUBLIC = ROOT / "public" / "project-demo"
PUBLIC_FILES = ("project-demo.zip", "v1/index.html", "v2/index.html")
# Publish only the maintained skill files. Local briefs and generated reviews stay private.
DISTRIBUTION = (
    "SKILL.md", "agents/openai.yaml", "assets/workbench.html",
    "references/brief.md", "references/intake.md", "references/methods.md",
    "references/example.json", "references/change.json",
    "scripts/build_demo.py", "scripts/inspect_inputs.py",
)


def prepare(output=PUBLIC):
    # Vite copies every public file. Never ship a local review or leftover brief.
    allowed = {output / name for name in PUBLIC_FILES}
    for path in (output, *output.rglob("*")):
        if path.is_symlink() or (path.exists() and not path.is_dir() and path not in allowed):
            raise ValueError(f"请将额外的文件或链接移出公开资源目录后重试。发现 {path}")
    sys.path.insert(0, str(SKILL / "scripts"))
    try:
        import build_demo
    finally:
        sys.path.pop(0)

    with TemporaryDirectory(prefix="project-demo-") as temp:
        folder = Path(temp)
        archive = folder / "project-demo.zip"
        with ZipFile(archive, "w") as package:
            for name in DISTRIBUTION:
                source = SKILL / name
                if SKILL not in source.resolve().parents:
                    raise ValueError(f"Invalid skill path: {name}")
                member = ZipInfo("project-demo/" + name)
                member.external_attr = 0o100644 << 16
                package.writestr(member, source.read_bytes(), compress_type=ZIP_DEFLATED)
        original = build_demo.normalize(build_demo.read(SKILL / "references/example.json"))
        updated = build_demo.revise(original, build_demo.read(SKILL / "references/change.json"))
        build_demo.export(original, folder / "v1")
        build_demo.export(updated, folder / "v2", original)
        for name in PUBLIC_FILES:
            target = output / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(folder / name, target)


if __name__ == "__main__":
    prepare()
