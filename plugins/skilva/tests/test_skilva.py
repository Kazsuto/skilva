import base64
import contextlib
import importlib.util
import io
import os
import re
import subprocess
import sys
import tempfile
import unittest
from unittest import mock
from pathlib import Path

PLUGIN_ROOT = Path(__file__).resolve().parents[1]
SKILL_ROOT = PLUGIN_ROOT / "skills" / "skilva"
RENDERER = SKILL_ROOT / "scripts" / "render.py"


def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise AssertionError(f"Missing frontmatter: {path}")
    end = text.find("\n---\n", 4)
    if end < 0:
        raise AssertionError(f"Unclosed frontmatter: {path}")
    fields = {}
    for line in text[4:end].splitlines():
        if line and not line.startswith(" ") and ":" in line:
            key, value = line.split(":", 1)
            fields[key] = value.strip()
    return fields, text[end + 5 :]


def temp_env(directory):
    """The renderer writes its page in the temp folder: point it at one the test deletes."""
    return {**os.environ, "TEMP": directory, "TMP": directory, "TMPDIR": directory}


class SkillContractTests(unittest.TestCase):
    def test_skill_uses_portable_frontmatter(self):
        fields, _ = frontmatter(SKILL_ROOT / "SKILL.md")
        self.assertEqual(fields["name"], "skilva")
        self.assertIn("description", fields)
        self.assertNotIn("argument-hint", fields)
        self.assertNotIn("allowed-tools", fields)

    def test_skilva_routes_to_every_other_skill(self):
        _, body = frontmatter(SKILL_ROOT / "SKILL.md")
        for path in (PLUGIN_ROOT / "skills").iterdir():
            if path.name != "skilva":
                self.assertIn(f"| `{path.name}` |", body)


class LayoutTests(unittest.TestCase):
    """Every SKILL.md has the same sections, in the same order."""

    ORDER = re.compile(
        r"Rules\n(Options\n)?(Where to start\n)?(Step \d+: .+\n){2,}(Reference\n)?"
    )

    def test_every_skill_follows_the_shared_layout(self):
        paths = sorted((PLUGIN_ROOT / "skills").glob("*/SKILL.md"))
        self.assertGreater(len(paths), 0)
        for path in paths:
            with self.subTest(skill=path.parent.name):
                _, body = frontmatter(path)
                body = re.sub(r"(?ms)^```.*?^```$", "", body)
                self.assertEqual(len(re.findall(r"(?m)^# ", body)), 1)
                titles = re.findall(r"(?m)^## (.+)$", body)
                self.assertRegex("\n".join(titles) + "\n", rf"\A{self.ORDER.pattern}\Z")
                numbers = [int(n) for n in re.findall(r"(?m)^## Step (\d+):", body)]
                self.assertEqual(numbers, list(range(1, len(numbers) + 1)))
                for step in re.findall(r"(?ms)^## (Step .*?)(?=^## |\Z)", body):
                    last = step.strip().split("\n\n")[-1]
                    self.assertTrue(last.startswith("**Done when:** "), step.splitlines()[0])
                    self.assertEqual(step.count("**Done when"), 1, step.splitlines()[0])
                self.assertNotRegex(body, r"(?i)\bphase \d|\*\*Gate")


class SharedLineTests(unittest.TestCase):
    SKILLS = ("brief", "propose", "build")

    def test_verify_external_facts_block_is_identical_everywhere(self):
        blocks = {}
        for name in self.SKILLS:
            text = (PLUGIN_ROOT / "skills" / name / "SKILL.md").read_text(encoding="utf-8")
            found = re.search(r"\n### Verify external facts\n(.*?)(?=\n#{2,3} |\Z)", text, re.S)
            self.assertIsNotNone(found, name)
            blocks[name] = found[1].strip()
        self.assertEqual(len(set(blocks.values())), 1, blocks)


class ProposalContractTests(unittest.TestCase):
    def test_template_keeps_what_build_and_next_read(self):
        path = PLUGIN_ROOT / "skills" / "propose" / "references" / "proposal-template.md"
        text = path.read_text(encoding="utf-8")
        for key in ("status: Draft", "source_brief:", "next_action:", "base:", "branch:"):
            self.assertIn(f"\n{key}", text)
        self.assertRegex(text, r"\nresume_cmd: /build \S+/PROPOSAL\.md\n")
        for row in ("| 6 | Proposed Design |", "| 10 | Implementation Plan |",
                    "| 11 | Review Findings |"):
            self.assertIn(row, text)


class ReviewContractTests(unittest.TestCase):
    def test_template_keeps_what_next_and_the_rounds_read(self):
        path = PLUGIN_ROOT / "skills" / "review" / "references" / "report-template.md"
        text = path.read_text(encoding="utf-8")
        for key in ("type: review", "round:", "reviewed:"):
            self.assertIn(f"\n{key}", text)
        self.assertIn("\n- [ ] R01 ", text)

    def test_skills_share_one_renderer(self):
        copies = list((PLUGIN_ROOT / "skills").glob("*/scripts/render.py"))
        self.assertEqual(copies, [RENDERER])


class ReviewReaderTests(unittest.TestCase):
    def test_the_only_agent_is_the_read_only_reader(self):
        agents = list((PLUGIN_ROOT / "agents").rglob("*.*"))
        self.assertEqual([path.name for path in agents], ["review-reader.md"])
        fields, _ = frontmatter(agents[0])
        self.assertEqual(fields["name"], "review-reader")
        self.assertEqual(fields["tools"], "Read, Grep, Glob")


class RendererTests(unittest.TestCase):
    def test_headless_browser_failure_keeps_successful_render(self):
        spec = importlib.util.spec_from_file_location("skilva_renderer", RENDERER)
        renderer = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(renderer)
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "report.md"
            source.write_text("# Headless\n", encoding="utf-8")
            output = io.StringIO()
            errors = io.StringIO()
            with mock.patch.object(sys, "argv", [str(RENDERER), str(source)]), \
                    mock.patch.object(tempfile, "tempdir", directory):
                with mock.patch.object(
                    renderer.webbrowser, "open", return_value=False
                ) as browser_open:
                    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(errors):
                        renderer.main()
        self.assertTrue(output.getvalue().strip().endswith(".html"))
        self.assertIn("Browser unavailable", errors.getvalue())
        opened_uri = browser_open.call_args.args[0]
        self.assertTrue(opened_uri.startswith("file://"))

    def test_renderer_escapes_metadata_and_blocks_foreign_scripts(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "report.md"
            source.write_text(
                "\ufeff---\ntype: review\ntitle: </title><b>x\nauthor: <img src=x onerror=a()>\n---\n\n# R\n",
                encoding="utf-8",
            )
            result = subprocess.run(
                [sys.executable, str(RENDERER), str(source), "--no-open"],
                check=True,
                capture_output=True,
                text=True,
                env=temp_env(directory),
            )
            output = Path(result.stdout.strip()).read_text(encoding="utf-8")

        self.assertIn("<title>&lt;/title&gt;&lt;b&gt;x</title>", output)
        self.assertNotIn("<img src=x", output)
        csp = re.search(r"""content="script-src 'nonce-([\w-]{20,})' 'unsafe-eval'">""", output)
        self.assertIsNotNone(csp)
        self.assertEqual(output.count(f'<script nonce="{csp[1]}">'), 3)
        # The inlined Mermaid holds a "</head>" of its own: the page's is the last one.
        self.assertNotIn('class="pill', output.rsplit("</head>", 1)[1].split("<script")[0])

    def test_renderer_inlines_vendor_scripts_without_network(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "brief.md"
            fence = chr(96) * 3
            source.write_text(
                "---\ntype: brief\nslug: smoke\nstatus: draft\n---\n\n"
                "# Smoke\n\n## 1. Objective\n\nText.\n\n"
                f"## 4. Mockup\n\n{fence}mermaid\ngraph TD\nA --> B\n{fence}\n",
                encoding="utf-8",
            )
            result = subprocess.run(
                [sys.executable, str(RENDERER), str(source), "--no-open"],
                check=True,
                capture_output=True,
                text=True,
                env=temp_env(directory),
            )
            output = Path(result.stdout.strip()).read_text(encoding="utf-8")

        for name in ("marked.min.js", "mermaid.min.js"):
            vendor = (SKILL_ROOT / "assets" / "vendor" / name).read_text(encoding="utf-8")
            self.assertTrue(vendor.strip() and vendor in output, name)
        self.assertIn("marked.parse(raw)", output)
        self.assertIn("mermaid.initialize", output)
        embedded = re.search(r'escape\(atob\("([^"]*)"\)', output)[1]
        self.assertIn("A --> B", base64.b64decode(embedded).decode("utf-8"))
        self.assertNotRegex(output, r"<script[^>]+src=[\"']https?://")
        self.assertNotIn("__MARKED__", output)
        self.assertNotIn("__MERMAID__", output)


if __name__ == "__main__":
    unittest.main()
