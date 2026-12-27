# Fido Six #127

Fido Six is a six-row bitmap font by imajes for 64 × 32 displays. Start with the Pixlet app to see proportional spacing, four levels of light and letters that move down when there’s room below. For a fixed bitmap font, choose one of the BDF files.

## Try the example

1. Unzip the kit. Open `fido-six-127.star` in Pixlet or add it as a custom Tronbyt app. Change **Text** in the app settings, or edit the sentence assigned to `TEXT` in the file.
2. With the Pixlet CLI, run `pixlet render --output fido-six-127.webp fido-six-127.star` from the extracted folder.
3. Read the first 64 × 32 screen. To try a longer message, change **Screen** from 1 to 2 in the app settings. The corresponding configuration keys are `message` and `screen`. The example accepts up to 200 printable ASCII characters. A word wider than the panel needs a break.
4. Run `python3 -B check_kit.py .` to verify the source table, both BDF exports, license notices, manifest hashes and standalone app structure.

The example draws the selected forms directly, so it needs no font installation, account, network service or device settings.

## License and naming

- `OFL.txt` applies to the font masks, advances and font metric/spacing data. The Reserved Font Name is **Fido Six**.
- `MIT.txt` applies to the Pixlet renderer/layout code and package checker.
- You may use and bundle the font in apps, including apps you sell, under the OFL conditions. The Font Software and its individual components may not be sold by themselves.
- A modified font generally needs a different primary name unless imajes gives explicit written permission to use **Fido Six**. Keep the official name reserved on distributions.

Read the included license files for the complete controlling terms. The standalone Starlark file carries both texts as readable comments. Each BDF carries the complete OFL as `COMMENT` records plus copyright, license and Reserved Font Name metadata.

## Suggest a change

Suggestions are welcome. Send the suggestion in the conversation where you found Fido Six and include the character, the exact word where you noticed it, what felt wrong, and optionally a matrix position such as `5A`. The official name remains reserved when distributing a modified font.

## Files

- `fido-six-127.star` — standalone editable example for stock Pixlet.
- `fido-six-127-source.json` — editable advances, left bearings, six-row coverage masks and exact contextual r forms with structured OFL metadata.
- `fido-six-127-1bit.bdf` — monochrome fixed-form coverage export with the complete OFL notice.
- `fido-six-127-2bit.bdf` — four-level fixed-form coverage export with the complete OFL notice.
- `OFL.txt` — SIL Open Font License 1.1 for the font data.
- `MIT.txt` — MIT License for the code.
- `check_kit.py` — dependency-free package and license check.
- `manifest.json` — scopes, byte counts and SHA-256 checksums.

## What travels with the app

The standalone app contains all 95 printable ASCII characters. Its default r uses the full 3C dot from r·2. Before b, h, k, l, m, p, t, u or w, it uses the softer 3C dot from r·3. In `rerun`, the first r is full and the second r is soft. The next-character rule falls back to the default r; it does not change descender placement.

The app fits complete words, adjusts letter and word spacing, then checks whether each g, j, p, q or y can move down without touching the line below. An unchanged six-row mask can therefore sit in two positions. Even a faint dot counts when checking for contact.

The BDF files cannot select a glyph from its following character, so both carry the selected #118 r·3 fixed form: its 3C dot is level 2. The one-bit BDF turns every lit cell fully on. The two-bit BDF preserves four levels in readers that support two-bit coverage. BDF carries the fixed forms and advances. The Starlark example adds contextual r, placement, fitting and spacing rules. To use BDF with a named Pixlet font, the runtime would need to register the font.

Tested with Tronbyt Pixlet v0.56.0 at 64 × 32. The current character set includes English letters, figures, punctuation and space. Replace unsupported characters before rendering. Start with the included sentence to verify the basic setup.
