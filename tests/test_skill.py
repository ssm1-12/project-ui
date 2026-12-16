import json
import re
import subprocess
import sys
import tempfile
import unittest
from xml.etree import ElementTree
from pathlib import Path
from zipfile import ZipFile

from scripts.package_skill import SKILL, prepare, read_source


class Distribution(unittest.TestCase):
    def test_local_reviews_are_not_silently_published_or_deleted(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory)
            (target / "v1").mkdir()
            review = target / "v1/review.md"
            review.write_text("Draft", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "review.md"):
                prepare(target)
            self.assertEqual(review.read_text(encoding="utf-8"), "Draft")
            self.assertFalse((target / "project-demo.zip").exists())

    def test_download_runs_independently_and_matches_both_examples(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory)
            prepare(target)
            with ZipFile(target / "project-demo.zip") as bundle:
                self.assertIsNone(bundle.testzip())
                self.assertIn("project-demo/SKILL.md", bundle.namelist())
                self.assertTrue(all(name.startswith("project-demo/") for name in bundle.namelist()))
                for name in bundle.namelist():
                    data = bundle.read(name)
                    self.assertEqual(data, (SKILL.parent / name).read_bytes())
                    self.assertNotRegex(name + data.decode(), r"(?i)knowledge|知识库|业务问题卡|/Users/|/var/folders/")
                bundle.extractall(target)
            skill = target / "project-demo"
            for doc in skill.rglob("*.md"):
                for dest in re.findall(r"\]\(([^)#]+)", doc.read_text(encoding="utf-8")):
                    if not dest.startswith("https://"):
                        self.assertTrue((doc.parent / dest).is_file(), dest)

            def generate(source, out, *extra):
                return subprocess.run(
                    [sys.executable, "-B", "project-demo/scripts/build_demo.py", source, *extra, "--out", out],
                    cwd=target, capture_output=True, text=True)

            first = generate("project-demo/references/example.json", "first")
            self.assertEqual(first.returncode, 0, first.stderr)
            previous = (target / "first/brief.json").read_bytes()
            second = generate("project-demo/references/change.json", "second", "--base", "first")
            self.assertEqual(second.returncode, 0, second.stderr)
            self.assertEqual((target / "first/brief.json").read_bytes(), previous)
            for output, version in (("first", "v1"), ("second", "v2")):
                self.assertEqual((target / output / "index.html").read_bytes(), (target / version / "index.html").read_bytes())
            v1, v2 = json.loads(previous), json.loads((target / "second/brief.json").read_bytes())
            self.assertEqual(v1["projects"], v2["projects"])
            self.assertEqual(v1["roles"], v2["roles"])
            self.assertEqual([v1["rules"]["metric"], v2["rules"]["metric"]], ["projects", "items"])
            self.assertNotEqual(generate("project-demo/references/example.json", "first").returncode, 0)

    def test_only_catalog_downloads_and_one_antigravity_entry(self):
        entries = json.loads((SKILL.parent / "registry.json").read_text(encoding="utf-8"))["entries"]
        self.assertEqual(set(entries), {"project-demo", "prototype-design", "antigravity-codex",
                                        "ai-summary-toolkit", "databricks-sp-migration", "rapid-app-engineering", "shell-promo"})
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)
            files = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
            self.assertEqual(files, {"v1/index.html", "v2/index.html", "design-board.svg"}
                             | {key + ".zip" for key in entries})
            name = "antigravity-codex"
            source = entries[name]["source"]
            origin = f"https://github.com/{source['repo']}/blob/{source['revision']}/{source['directory']}"
            with ZipFile(root / (name + ".zip")) as archive:
                self.assertIsNone(archive.testzip())
                expected = {"SKILL.md", "LICENSE", "references/design.md", "references/orchestrate.md",
                            "references/review.md", "references/capture.md"}
                self.assertCountEqual(archive.namelist(), [name + "/" + path for path in expected])
                docs = {}
                for member in archive.namelist():
                    self.assertEqual(archive.read(member), (SKILL.parent / member).read_bytes())
                    docs[member] = archive.read(member).decode()
                entry = docs[name + "/SKILL.md"]
                self.assertRegex(entry, r"^---\nname: antigravity-codex\n")
                self.assertIn("MIT License", docs[name + "/LICENSE"])
                paths = re.findall(r"\]\((references/[^)]+)\)", entry)
                self.assertEqual(len(paths), 4)
                self.assertEqual(set(paths), {path for path in expected if path.startswith("references/")})
                for flow, path in zip(entries[name]["workflows"], paths):
                    self.assertIn(origin + "/" + flow["upstream"] + "/SKILL.md", docs[name + "/" + path])
                self.assertNotRegex("".join(docs.values()), r"(?i)/Users/|/var/folders/|[a-z]:\\MyAss")

    def test_skill_sources_do_not_follow_symlinks(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            private = root / "other"
            private.write_bytes(b"local")
            for name in ("SKILL.md", "LICENSE", "design.md"):
                link = root / name
                link.symlink_to(private)
                with self.assertRaisesRegex(ValueError, "Unexpected link"):
                    read_source(link)

    def test_prototype_design_pack_contains_portable_review_material(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)
            with ZipFile(root / "prototype-design.zip") as bundle:
                self.assertIsNone(bundle.testzip())
                files = {"SKILL.md", "agents/openai.yaml", "references/drilldown.md",
                         "references/selection.md", "assets/design-board.svg"}
                self.assertCountEqual(bundle.namelist(), ["prototype-design/" + name for name in files])
                for path in bundle.namelist():
                    self.assertEqual(bundle.read(path), (SKILL.parent / path).read_bytes())
                bundle.extractall(root)
            folder = root / "prototype-design"
            entry = (folder / "SKILL.md").read_text(encoding="utf-8")
            self.assertRegex(entry, r"^---\nname: prototype-design\n")
            meta = (folder / "agents/openai.yaml").read_text(encoding="utf-8")
            self.assertIn("$prototype-design ", meta)
            for doc in folder.rglob("*.md"):
                text = doc.read_text(encoding="utf-8")
                self.assertNotRegex(text, r"html-prototype|venue\.html|/Users/|/var/folders/")
                for link in re.findall(r"\]\(([^)#]+)", text):
                    dest = (doc.parent / link).resolve()
                    self.assertTrue(dest.is_file() and folder.resolve() in dest.parents, link)

            # The standalone drawing must survive extraction, with all symbols embedded.
            board = (folder / "assets/design-board.svg").read_bytes()
            self.assertEqual(board, (root / "design-board.svg").read_bytes())
            svg = ElementTree.fromstring(board)
            self.assertEqual(svg.tag, "{http://www.w3.org/2000/svg}svg")
            ids = {e.get("id") for e in svg.iter() if e.get("id")}
            for elem in svg.iter():
                if "href" in elem.attrib:
                    link = elem.get("href")
                    self.assertTrue(link.startswith("#") and link[1:] in ids, link)

    def test_portable_workflows_have_only_public_references_and_examples(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)
            for name in ("databricks-sp-migration", "ai-summary-toolkit", "rapid-app-engineering", "shell-promo"):
                with self.subTest(name=name), ZipFile(root / (name + ".zip")) as bundle:
                    self.assertIsNone(bundle.testzip())
                    for member in bundle.namelist():
                        self.assertTrue(member.startswith(name + "/"))
                        self.assertNotIn("..", Path(member).parts)
                        if member not in ("rapid-app-engineering/LICENSE",
                                          "rapid-app-engineering/assets/config/settings.example.toml"):
                            self.assertIn(Path(member).suffix, {".md", ".yaml", ".py", ".json"})
                        self.assertEqual(bundle.read(member), (SKILL.parent / member).read_bytes())
                        self.assertNotRegex(bundle.read(member).decode(), r"(?i)/Users/|/var/folders/|wxid_|xwechat_files")
                    bundle.extractall(root)
                    skill = root / name
                    self.assertIn("name: " + name + "\n", (skill / "SKILL.md").read_text(encoding="utf-8"))
                    self.assertIn("$" + name, (skill / "agents/openai.yaml").read_text(encoding="utf-8"))
                    for source in skill.rglob("*.md"):
                        for path in re.findall(r"\]\(([^)#]+)", source.read_text(encoding="utf-8")):
                            dest = (source.parent / path).resolve()
                            self.assertTrue(dest.is_file() and skill.resolve() in dest.parents, path)

    def test_released_tools_work_in_isolation(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)

            def run(script, *args):
                return subprocess.run([sys.executable, "-B", script, *args], cwd=root,
                                      capture_output=True, text=True, encoding="utf-8")

            for name in ("databricks-sp-migration", "ai-summary-toolkit", "shell-promo"):
                with ZipFile(root / (name + ".zip")) as bundle:
                    bundle.extractall(root)

            checker = "databricks-sp-migration/scripts/check_notebook.py"
            source = root / "test.sql"
            header = "-- Databricks notebook source\nUSE CATALOG IDENTIFIER(:target_catalog);\n"
            valid = header + "-- COMMAND ----------\nSELECT ';' AS note;\n"
            source.write_text(valid, encoding="utf-8")
            args = [source.name, "--catalog-param", "target_catalog"]
            result = run(checker, *args)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(source.read_text(encoding="utf-8"), valid)
            source.write_text(header + "-- COMMAND ----------\n-- MAGIC %md\n-- MAGIC Intro", encoding="utf-8")
            self.assertNotEqual(run(checker, source.name).returncode, 0)
            source.write_text("SELECT 1;", encoding="utf-8")
            self.assertNotEqual(run(checker, *args).returncode, 0)

            summary = "ai-summary-toolkit/scripts/check_summary.py"
            example = root / "ai-summary-toolkit/examples/brief.json"
            result = run(summary, example, "--render")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("开放日", result.stdout)
            for key in ("version", "quote"):
                stale = json.loads(example.read_text(encoding="utf-8"))
                target = stale["sources"][0] if key == "version" else stale["items"][0]["evidence"][0]
                target[key] = "wrong"
                (root / "stale.json").write_text(json.dumps(stale), encoding="utf-8")
                invalid = run(summary, "stale.json", "--render")
                self.assertNotEqual(invalid.returncode, 0)
                self.assertFalse(invalid.stdout)

            assemble = "shell-promo/scripts/assemble.py"
            plan = "shell-promo/examples/storyboard.json"
            built = run(assemble, plan, "--out", "cut")
            self.assertEqual(built.returncode, 0, built.stderr)
            self.assertEqual({f.name for f in (root / "cut").iterdir()}, {"shots.md", "narration.txt", "subtitles.srt"})
            subtitles = (root / "cut/subtitles.srt").read_text(encoding="utf-8")
            self.assertEqual(subtitles.count(" --> "), 9)
            self.assertIn("00:01:00,000 --> 00:01:05,000", subtitles)
            self.assertNotEqual(run(assemble, plan, "--out", "cut").returncode, 0)
            self.assertEqual((root / "cut/subtitles.srt").read_text(encoding="utf-8"), subtitles)
            bad = json.loads((root / plan).read_text(encoding="utf-8"))
            bad["shots"][0]["seconds"] = 0
            (root / "bad.json").write_text(json.dumps(bad), encoding="utf-8")
            failed = run(assemble, "bad.json", "--out", "failed")
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn("seconds", failed.stderr)
            self.assertFalse((root / "failed").exists())

    def test_rapid_full_skill_and_isolated_project_helpers(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)
            name = "rapid-app-engineering"
            with ZipFile(root / (name + ".zip")) as bundle:
                paths = [Path(path) for path in bundle.namelist()]
                self.assertEqual(len(paths), 22)
                self.assertEqual(sum(path.parent.name == "references" for path in paths), 9)
                self.assertEqual(sum("assets" in path.parts for path in paths), 6)
                self.assertIn(Path(name) / "LICENSE", paths)
                bundle.extractall(root)

            skill = root / name
            project = root / "test project"

            def run(script, *args):
                return subprocess.run([sys.executable, "-B", skill / "scripts" / script, *args],
                                      cwd=root, capture_output=True, text=True)

            valid = run("validate_skill.py", skill)
            self.assertEqual(valid.returncode, 0, valid.stderr + valid.stdout)
            generate = ("generate_agents.py", "--project-dir", project, "--backend", "FastAPI",
                        "--frontend", "React", "--database", "PostgreSQL", "--migration-tool", "Alembic")
            existing = project / "frontend/AGENTS.md"
            existing.parent.mkdir(parents=True)
            existing.write_text("Keep", encoding="utf-8")
            self.assertNotEqual(run(*generate).returncode, 0)
            self.assertEqual(existing.read_text(encoding="utf-8"), "Keep")
            self.assertFalse((project / "AGENTS.md").exists())
            self.assertFalse((project / "backend").exists())
            existing.unlink()
            result = run(*generate)
            self.assertEqual(result.returncode, 0, result.stderr)
            files = {path.relative_to(project): path.read_bytes() for path in project.rglob("*.md")}
            self.assertEqual(set(files), {Path("AGENTS.md"), Path("backend/AGENTS.md"), Path("frontend/AGENTS.md")})
            self.assertIn(b"FastAPI", files[Path("backend/AGENTS.md")])
            self.assertIn(b"React", files[Path("frontend/AGENTS.md")])
            audit = run("audit_project.py", project)
            self.assertEqual(audit.returncode, 0, audit.stderr)
            self.assertIn("PASS root AGENTS.md", audit.stdout)
            self.assertIn("GAP  README.md", audit.stdout)
            self.assertEqual({path.relative_to(project): path.read_bytes()
                              for path in project.rglob("*") if path.is_file()}, files)

            (skill / "agents/openai.yaml").unlink()
            incomplete = run("validate_skill.py", skill)
            self.assertNotEqual(incomplete.returncode, 0)
            self.assertIn("agents/openai.yaml", incomplete.stdout)

            wrong = root / "wrong-types"
            (wrong / "README.md").mkdir(parents=True)
            (wrong / "backend").touch()
            audit = run("audit_project.py", wrong)
            self.assertIn("GAP  backend directory", audit.stdout)
            self.assertIn("GAP  README.md", audit.stdout)
            self.assertNotEqual(run("audit_project.py", wrong / "backend").returncode, 0)

    def test_unknown_file_at_previous_skill_path_is_protected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            old = root / "rapid-engineering.zip"
            old.write_bytes(b"not a generated package")
            with self.assertRaisesRegex(ValueError, "rapid-engineering.zip"):
                prepare(root)
            self.assertEqual(old.read_bytes(), b"not a generated package")
