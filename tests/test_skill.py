import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

from scripts.package_skill import SKILL, prepare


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
