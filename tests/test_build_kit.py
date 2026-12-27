"""Portable build and release checks for Fido Six."""

from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import build_kit


RELEASE_SHA256 = "b89eef4b3242eab10aedae03171f56575d7323479c93533bdc94f72ff3ead2cf"


class BuildKitTest(unittest.TestCase):
    def test_canonical_data_is_the_complete_public_interface(self):
        source = build_kit.load_source()
        self.assertEqual(source["cut"], "127")
        self.assertEqual(set(source["glyphs"]), {chr(code) for code in range(32, 127)})
        self.assertEqual(set(source["layout"]), {
            "pair_adjustments",
            "eligible_pair_adjustments",
            "bearings",
            "border_openings",
            "descenders",
        })
        self.assertEqual(source["layout"]["pair_adjustments"], {
            "Fo": -1, "Fr": -1, "Te": -1, "To": -1, "Tr": -1, "qu": -1,
        })
        self.assertEqual(source["layout"]["descenders"], "gjpqy")
        self.assertEqual(source["contextual_forms"]["triggers"], {
            char: "r" + char for char in "bhklmptuw"
        })
        self.assertEqual(source["contextual_forms"]["forms"]["r"]["rows"][2], "3.3")
        self.assertTrue(all(
            source["contextual_forms"]["forms"]["r" + char]["rows"][2] == "3.2"
            for char in "bhklmptuw"
        ))

    def test_visitor_descriptions_use_plain_form_names(self):
        source = build_kit.load_source()
        readme = (build_kit.PACKAGE / "README.md").read_text()
        app = build_kit.render_star(source).decode()
        self.assertTrue(readme.startswith("# Fido Six\n"))
        for label in ("#127", "#118", "r\u00b72", "r\u00b73"):
            self.assertNotIn(label, readme)
        self.assertIn('"""Fido Six: a small editable stock-Pixlet example."""', app)
        self.assertEqual(
            source["fixed_bdf"]["description"],
            "fixed r with a softer arm dot at 3C, level 2",
        )
        self.assertEqual(source["fixed_bdf"]["r_form"], "r\u00b73")

    def test_template_contains_code_once_and_data_as_tokens(self):
        template = build_kit.TEMPLATE.read_text()
        for token in (
            "@@LICENSE_HEADER@@", "@@TEXT@@", "@@FACE@@", "@@CONTEXT_FORMS@@",
            "@@ELIGIBLE@@", "@@ACTIVE_BEARINGS@@", "@@ACTIVE_OPENINGS@@",
            "@@ADJUST@@", "@@DESCENDERS@@",
        ):
            self.assertEqual(template.count(token), 1)
        self.assertIn("def contextual_form(text, index):", template)
        self.assertIn("grid = contextual_placement_grid(pages[number - 1], DESCENDERS)", template)

    def test_canonical_edit_drives_every_font_export(self):
        source = build_kit.load_source()
        changed = deepcopy(source)
        changed["glyphs"]["A"]["rows"][0] = ".32."
        self.assertNotEqual(build_kit.public_source(source), build_kit.public_source(changed))
        self.assertNotEqual(build_kit.render_star(source), build_kit.render_star(changed))
        self.assertNotEqual(build_kit.bdf_source(source, 2), build_kit.bdf_source(changed, 2))

    def test_checked_outputs_have_no_drift(self):
        self.assertEqual(build_kit.check_checked_outputs(), [])
        archive = ROOT / "dist" / "fido-six.zip"
        self.assertEqual(sha256(archive.read_bytes()).hexdigest(), RELEASE_SHA256)

    def test_release_archive_is_the_exact_nine_member_package(self):
        archive = build_kit.archive_bytes(build_kit.build_payload())
        self.assertEqual(sha256(archive).hexdigest(), RELEASE_SHA256)
        with TemporaryDirectory() as folder:
            path = Path(folder) / "fido-six.zip"
            path.write_bytes(archive)
            with ZipFile(path) as package:
                self.assertEqual(package.namelist(), [
                    "MIT.txt",
                    "OFL.txt",
                    "README.md",
                    "check_kit.py",
                    "fido-six-127-1bit.bdf",
                    "fido-six-127-2bit.bdf",
                    "fido-six-127-source.json",
                    "fido-six-127.star",
                    "manifest.json",
                ])

    def test_built_package_passes_its_independent_checker(self):
        with TemporaryDirectory() as folder:
            output = Path(folder) / "kit"
            build_kit.build_directory(output)
            result = subprocess.run(
                [sys.executable, "-B", str(output / "check_kit.py"), str(output)],
                check=True,
                capture_output=True,
                text=True,
            )
            self.assertIn("95 printable ASCII glyphs", result.stdout)

    def test_public_artifacts_contain_no_private_project_routes(self):
        source = build_kit.load_source()
        texts = [
            json.dumps(source, ensure_ascii=True).encode(),
            build_kit.TEMPLATE.read_bytes(),
            *build_kit.build_payload(source).values(),
        ]
        forbidden = (
            b"file://", b"localhost:", b"127.0.0.1:", b"PRIVATE KEY-----",
            b"Bearer ", b"Authorization:", b".env.local", b".git/config",
        )
        for text in texts:
            for marker in forbidden:
                self.assertNotIn(marker, text)


if __name__ == "__main__":
    unittest.main()
