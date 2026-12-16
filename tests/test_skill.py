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

    def test_only_three_downloads_and_one_antigravity_entry(self):
        entries = json.loads((SKILL.parent / "registry.json").read_text(encoding="utf-8"))["entries"]
        self.assertEqual(set(entries), {"project-demo", "prototype-design", "antigravity-codex"})
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prepare(root)
            files = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}
            self.assertEqual(files, {"v1/index.html", "v2/index.html", "design-board.svg",
                                     "project-demo.zip", "antigravity-codex.zip", "prototype-design.zip"})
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
