# Font data

Edit `fido-six-127.json`. It is the single data source for the Pixlet app, both BDF files and the public source JSON inside the kit.

Each entry in `glyphs` has an advance, a left bearing and six coverage rows. A period (`.`) marks an unlit cell. The values `1`, `2` and `3` specify increasing light levels. The baseline follows row 5, leaving row 6 for descenders.

`contextual_forms.triggers` maps the character after `r` to a form key. The default and fallback form is `contextual_forms.forms.r`. The BDF files use the fixed form described by `fixed_bdf` because BDF does not select a glyph from its neighbor.

## Layout tables shared by React and Pixlet

- `layout.pair_adjustments` — selected pair shifts.
- `layout.eligible_pair_adjustments` — safe emergency pair shifts.
- `layout.bearings` — left and right dark bearings for each character.
- `layout.border_openings` — right-neighbor characters safe at an open word boundary.
- `layout.descenders` — characters eligible for adaptive vertical placement.

Run `python3 -B tools/build_kit.py --check` from the repository root to detect generated-output drift. Use `--write` after an intentional source or template change.
