"""Exercise the generated Pixlet fitter and renderer directly as Python-compatible Starlark."""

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
    "CONTEXT_FORMS",
    "DESCENDERS",
    "ink_rows",
    "whole_panel",
    "spread",
    "active_paragraph",
    "has_bottom_ink",
    "clear_points",
    "paint_points",
    "can_lower",
    "contextual_form",
    "contextual_paint_originals",
    "contextual_placement_grid",
    "_word_char",
    "_ends_thought",
    "_starts_word",
    "_time_or_place",
    "_line_gaps",
    "_space_lines",
    "spaced_panel_grid",
    "fido_text",
}


def fitter():
    """Run the real app through its final grid, before Pixlet builds widgets."""
    selected = []
    for node in ast.parse(APP.read_text()).body:
        if isinstance(node, ast.Assign) and any(
                isinstance(target, ast.Name) and target.id in FITTER_NAMES
                for target in node.targets):
            selected.append(node)
        elif isinstance(node, ast.FunctionDef) and node.name in FITTER_NAMES:
            selected.append(node)
    namespace = {
        "panel": lambda grid, palette: grid,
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

    def assert_screen(self, text, screen, clear_rows):
        grid = self.engine["fido_text"](text, screen)
        self.assertEqual([len(row) for row in grid], [64] * 32)
        # Count faint dots and lowered tails as ink, excluding the outer margins.
        lit = [y for y, row in enumerate(grid) if any(row)]
        self.assertTrue(lit)
        blank = [y for y in range(lit[0], lit[-1]) if not any(grid[y])]
        self.assertEqual(blank, clear_rows)

        # Moving lines vertically must preserve every light level in every column.
        page = self.engine["active_paragraph"](text)[int(screen) - 1]
        original = self.engine["contextual_placement_grid"](page, self.engine["DESCENDERS"])
        for x, (after, before) in enumerate(zip(zip(*grid), zip(*original))):
            self.assertEqual(sorted(after), sorted(before), f"Column {x} lost or changed ink")
        return grid

    def test_clear_rows_match_the_reading_room(self):
        cases = [
            ("The train is late. I'll call Jill at 11.", [13, 14, 15, 16, 17, 18]),
            ("I'll be home in ten. Leave a light on.", [12, 13, 14, 15, 16, 17]),
            ("Wednesday morning will be warm.", [11, 12, 20, 21]),
            ("I left my book on the train this morning.", [11, 12, 18, 19]),
            ("Train to Uptown in 7 min", [15, 16, 17, 18]),
            ("Train to Downtown in 4 min", [14, 15, 16, 17]),
        ]
        for text, clear_rows in cases:
            with self.subTest(text=text):
                self.assert_screen(text, 1, clear_rows)

    def test_screen_selection_preserves_ink_at_both_panel_edges(self):
        text = (
            "It snowed all night. By dawn the road was gone. I found a line of tiny tracks "
            "across the front steps. They led from the bird feeder to a hole in my left boot."
        )
        self.assert_screen(text, 1, [7, 15, 23])
        second = self.assert_screen(text, "2", [5, 18, 24])
        self.assertTrue(any(second[0]))
        self.assertTrue(any(second[31]))
        for screen in (-1, 0, 3):
            with self.subTest(screen=screen):
                with self.assertRaisesRegex(ValueError, "Choose a screen from 1 to 2"):
                    self.engine["fido_text"](text, screen)


if __name__ == "__main__":
    unittest.main()
