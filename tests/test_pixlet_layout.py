"""Exercise the generated Pixlet fitter directly as Python-compatible Starlark."""

import ast
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "pixlet" / "fido-six-127.star"
FITTER_NAMES = {
    "FACE",
    "ELIGIBLE",
    "ACTIVE_BEARINGS",
    "ACTIVE_OPENINGS",
    "ADJUST",
    "phrase_cost",
    "word_space",
    "active_fit_row",
    "active_rows",
}


def fitter():
    """Load only the pure fitting tables and functions from the real app."""
    selected = []
    for node in ast.parse(APP.read_text()).body:
        if isinstance(node, ast.Assign) and any(
                isinstance(target, ast.Name) and target.id in FITTER_NAMES
                for target in node.targets):
            selected.append(node)
        elif isinstance(node, ast.FunctionDef) and node.name in FITTER_NAMES:
            selected.append(node)
    namespace = {
        "fail": lambda message: (_ for _ in ()).throw(ValueError(message)),
    }
    module = ast.fix_missing_locations(ast.Module(body=selected, type_ignores=[]))
    exec(compile(module, str(APP), "exec"), namespace)
    return namespace


def lines(engine, text):
    return [row[0] for row in engine["active_rows"](text, 64)]


def reaches(engine, text):
    result = []
    for row in engine["active_rows"](text, 64):
        result.append(row[3] - engine["ACTIVE_BEARINGS"][row[0][-1]][1])
    return result


class PixletLayoutTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = fitter()

    def test_final_word_threshold_is_inclusive_at_40_percent(self):
        self.assertEqual(reaches(self.engine, "garden."), [25])
        self.assertEqual(reaches(self.engine, "market."), [26])
        self.assertEqual(lines(self.engine, "We found the old garden."), [
            "We found the",
            "old garden.",
        ])
        self.assertEqual(lines(self.engine, "We found the old market."), [
            "We found the old",
            "market.",
        ])

    def test_lone_nonfinal_word_stays_protected(self):
        self.assertEqual(lines(self.engine, "The small red fox ran"), [
            "The small red",
            "fox ran",
        ])

    def test_train_note_has_a_natural_three_line_taper(self):
        text = "I left my book on the train this morning."
        self.assertEqual(lines(self.engine, text), [
            "I left my book on",
            "the train this",
            "morning.",
        ])
        self.assertEqual(reaches(self.engine, text), [58, 44, 29])


if __name__ == "__main__":
    unittest.main()
