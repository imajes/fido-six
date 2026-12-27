# Fido Six

Fido Six is a six-row bitmap font by imajes for 64 × 32 displays. Start with the Pixlet app to see proportional spacing, four levels of light and letters that move down when there’s room below. For a fixed bitmap font, choose one of the BDF files.

## Try the example

1. Unzip the kit. Open `fido-six-127.star` in Pixlet or add it as a custom Tronbyt app. Change **Text** in the app settings, or edit the sentence assigned to `TEXT` in the file.
2. With the Pixlet CLI, run `pixlet render --output fido-six-127.webp fido-six-127.star` from the extracted folder.
3. Read the first 64 × 32 screen. To try a longer message, change **Screen** from 1 to 2 in the app settings. The corresponding configuration keys are `message` and `screen`. The example accepts up to 200 printable ASCII characters. A word wider than the panel needs a break.
4. Run `python3 -B check_kit.py .` to verify the source table, both BDF exports, license notices, manifest hashes and standalone app structure.

The example draws the selected forms directly, so it needs no font installation, account, network service or device settings.

## Render your own message

From the extracted kit, pass the text and screen directly to Pixlet.

```zsh
pixlet render --output train.webp fido-six-127.star 'message=Train to Uptown in 7 min' screen=1
```

The quoted `message=...` is one command-line argument. Use `screen=2` for the next 64 × 32 screen when the message spans more than one screen.

## Use the renderer in your app

To build a dynamic message without installing a font, copy `fido-six-127.star` to `next-train.star`, keep its existing data and helper definitions, and replace only `main` with this function.

```starlark
def main(config):
    stop = config.get("stop", "Uptown")
    minutes = config.get("minutes", "7")
    message = "Train to %s in %s min" % (stop, minutes)
    return render.Root(child = fido_text(message))
```

Render the copy with different values.

```zsh
pixlet render --output next-train.webp next-train.star stop=Downtown minutes=4
```

`fido_text` accepts a plain string with ordinary single spaces and returns a 64 × 32 child. It applies the included proportional advances, pair adjustments, fitted word spaces, whole-word line breaks, contextual r and safe descender placement. Use `fido_text(message, 2)` for the second screen. You do not need to place letters or add `Spacer` widgets. The extra `stop` and `minutes` keys work from the Pixlet command line. Add matching schema fields separately if you want those controls in an app-settings UI.

BDF readers get the fixed glyph forms and advances. Their own tool supplies layout. The BDF files do not include `fido_text`, contextual selection, adaptive placement, fitted spacing or pagination.

The renderer measures the dots on each line after it wraps the words. When two sentences fit on separate lines, it can leave a blank line between them. It checks the tails of letters again after adjusting the space.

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

The standalone app contains all 95 printable ASCII characters. Its default r uses a full-brightness dot at 3C. Before b, h, k, l, m, p, t, u or w, it softens that dot to level 2. In `rerun`, the first r is full and the second r is soft. The next-character rule falls back to the default r; it does not change descender placement.

The app fits complete words, adjusts letter and word spacing, then checks whether each g, j, p, q or y can move down without touching the line below. An unchanged six-row mask can therefore sit in two positions. Even a faint dot counts when checking for contact.

The BDF files cannot select a glyph from its following character, so both use the fixed softer-dot r, with 3C at level 2. The one-bit BDF turns every lit cell fully on. The two-bit BDF preserves four levels in readers that support two-bit coverage. BDF carries the fixed forms and advances. The Starlark example adds contextual r, placement, fitting and spacing rules. To use BDF with a named Pixlet font, the runtime would need to register the font.

Tested with Tronbyt Pixlet v0.56.0 at 64 × 32. The current character set includes English letters, figures, punctuation and space. Replace unsupported characters before rendering. Start with the included sentence to verify the basic setup.
