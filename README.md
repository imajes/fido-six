# Fido Six

A six-row bitmap typeface for 64 × 32 displays, drawn by [imajes](https://github.com/imajes).

[Try your own text](https://fido-six.imaj.es/#try) · [Explore all 95 characters](https://fido-six.imaj.es/#specimen) · [Download the Pixlet kit](https://fido-six.imaj.es/fido-six.zip)

I wanted to finish a sentence before it scrolled off my Tidbyt. Slowing the scroll helped. Then I noticed how much of the line I was spending on the letter *i*.

Take *wig*. In Tom Thumb, the *w* and *i* get four columns each. Fido Six gives the *i* two and spends one of the spare columns on the *w*. The whole word still comes out one column shorter.

[![Film 128, How I made Fido Six. All I meant to do was slow the news down on my Tidbyt.](site/assets/fido-six-128.webp)](https://fido-six.imaj.es/)

[Watch the 59-second film](https://fido-six.imaj.es/) · [Open the MP4](site/assets/fido-six-128.mp4)

## Put it on a display

Open [the standalone Pixlet app](pixlet/fido-six-127.star) in Pixlet or add it to Tronbyt as a custom app. Set **Text** to a sentence of your own. For a longer message, **Screen** selects which page to read. The app has no network or account dependencies.

Use ordinary spaces. The app adjusts the gaps between letters and words, then uses spare rows to separate complete thoughts. In a copy of the file, replace `main` with [this example](https://fido-six.imaj.es/#pixlet/app) to pass your own message to `fido_text(message)`.

With the Pixlet CLI installed, run this from the repository root.

```zsh
pixlet render --output fido-six.webp pixlet/fido-six-127.star
```

The [downloadable kit](dist/fido-six.zip) includes the app, both BDFs, editable glyphs, license texts and a standalone checker. The example accepts up to 200 printable ASCII characters. A single word still needs to fit on a line.

| Use | Choose |
| --- | --- |
| Proportional spacing, kerning, word fitting, contextual forms and adaptive descenders | [Pixlet app](pixlet/fido-six-127.star) |
| A monochrome bitmap renderer | [One-bit BDF](font/fido-six-127-1bit.bdf) |
| A renderer that supports four levels of coverage | [Two-bit BDF](font/fido-six-127-2bit.bdf) |
| Editing the face or porting it to another display | [Font source](font/fido-six-127.json) and [format notes](font/README.md) |

## A few things to look for

- In *Friday*, the *r* moves one column closer to the capital *F*.
- In *rerun*, the first *r* has a bright tip. The tip of the second dims a little before the *u*. Both letters keep the same width.
- In *before*, one faint dot gives the *f* a foot.
- When the row below is clear, the renderer can move an entire *g*, *j*, *p*, *q* or *y* down by one pixel. It checks the lettering underneath before moving anything.

The BDF files have a fixed drawing for each character. The Pixlet renderer makes the decisions that depend on neighboring letters and lines.

## Build and check the kit

Use Python 3.10 or newer. The kit builder uses the standard library.

```zsh
python3 -B tools/build_kit.py --check
python3 -B -m unittest discover -s tests
```

Edit [the source tables](font/fido-six-127.json) or [the Pixlet template](pixlet/fido-six-127.star.in), then run `python3 -B tools/build_kit.py --write` to regenerate the example, both BDFs and the ZIP. The tests pin the released archive as a reference.

## Run the specimen

The [React site](site/README.md) uses the same font data as the Pixlet app. It includes the live text comparison, a 95-character specimen and a reading room. Each face chooses its own line breaks and page turns.

## Suggest a change

Open an issue or pull request. The most helpful example is an ordinary word or sentence, the character you misread and what you thought it said. For a specific dot, count rows 1–6 from the top and columns A–F from the left. The foot of *f* is at **5A**.

## Credit and licenses

- Font drawings, metrics and spacing data use the [SIL Open Font License 1.1](OFL.txt). **Fido Six** is a Reserved Font Name. Please give a modified font its own name unless you have written permission to keep this one.
- Original renderer, tools and site code use the [MIT license](MIT.txt).
- The comparison face is [Tom Thumb by Brian Swetland and Robey Pointer](https://robey.lag.net/2010/01/23/tiny-monospace-font.html), used under its [CC0 option](https://creativecommons.org/publicdomain/zero/1.0/).
- Karla and DM Serif Display retain their [respective](site/assets/karla-OFL.txt) [licenses](site/assets/dm-serif-display-OFL.txt). The [shadcn components](site/src/ui/LICENSE.md) retain their MIT notice.
- The film, poster and editorial text are separate from the code and font licenses. © 2026 imajes.
