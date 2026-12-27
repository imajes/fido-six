Use Beads for all project work. Follow the user-wide beads-guide skill at `~/.agents/skills/workflow/beads-guide/SKILL.md`.

# Fido Six

Fido Six is a six-row bitmap typeface and renderer for people reading ordinary text on 64 × 32 displays. The standalone Pixlet app and both BDFs should work for a person who downloads only the kit.

## Working on the face

- Start with the editable tables in `font/fido-six-127.json` and the renderer in `pixlet/fido-six-127.star.in`. Regenerate outputs with `python3 -B tools/build_kit.py --write`. Keep the font and code notices with the exports.
- Use matrix referencing. Rows 1–6 run from the top, columns A–F from the left. In the source a dot is dark and 1, 2 and 3 are increasing light levels. A faint foot on f belongs at 5A.
- Check the word at reading size before enlarging the grid. Compare an ordinary sentence, a plausible different reading and both neighboring letters. Check numerals in text and in aligned columns. Recheck affected ordered pairs at full and reduced light.
- Assess one variable at a time. Hold positions fixed to compare shapes. Let each face fit an entire passage independently to compare spacing. Preserve meaningful case, whole words and natural gaps. Check line endings and page turns.
- Choose the form of r from the following character, then check the space under g, j, p, q and y after fitting. A proposed move must preserve the outline and clear nearby ink and the panel edge. A static BDF cannot perform those substitutions.
- Run `python3 -B tools/build_kit.py --check` and `python3 -B -m unittest discover -s tests`. Verify intentional rendering changes with stock Pixlet as well. Keep experimental shapes out of the checked release until reviewed.

## Website

The React app in `site/src` imports the canonical font tables. Follow the [site build notes](site/README.md). The public tester and reading room fit text independently for each face. Keep the film skippable, the three end links usable without replaying it and every comparison accessible with a keyboard. Check both tips in “rerun” and the faint dot on f. Preserve source credits and the CC0 comparison data.

## Publication

Keep contributor-facing source independent of any individual device, credentials, review records or deployment configuration. Show the actual words, drawings and reasons for a proposed change. A local build gives no authority to change a display, operate a camera, publish, create a remote, push or merge.
