# Fido Six specimen

[Watch the film](https://fido-six.imaj.es/) · [Try a sentence](https://fido-six.imaj.es/#try) · [Inspect the face](https://fido-six.imaj.es/#specimen) · [Read a story](https://fido-six.imaj.es/#read/sunday)

The homepage opens with the film and the first story in the Reading room. The [flight notice](https://fido-six.imaj.es/#read/messages/flight) lets a reader check the gate after seeing it. In the [specimen](https://fido-six.imaj.es/#specimen/t), switch the crossbar and turned foot off to see what separates a t from an l. For the softer r and the five adaptive descenders, open [Contextual forms](https://fido-six.imaj.es/#specimen/context).

The site is a static React app. The browser fits the text, chooses contextual forms and paints each panel locally. It needs no server API, credentials or device.

The [Google Analytics tag](src/analytics.ts) runs only on `https://fido-six.imaj.es`, with advertising features disabled. Text entered in the tester stays in the browser. Local previews and copies hosted elsewhere skip the tag.

## Reading the analytics

In the GA4 Events report, **Total users** counts distinct visitors for each event. **Event count** includes repeat actions. In an exploration, use **Link ID** to distinguish the two download links and the two repository links.

| Event | What counts |
| --- | --- |
| `file_download` | A click on the ZIP after the film (`kit-film`) or in the guide (`kit-guide`). The browser decides whether to save the file. |
| `click` | An outbound link. Filter to `github-header` and `github-footer` for this repository. |
| `video_start` | The film actually starts playing. `play_method` distinguishes `autoplay`, `play` and `replay`. Resuming a paused film continues the same viewing. |
| `video_progress` | Playback covers 10%, 25%, 50%, 75% or 90% of the film. Skipped footage contributes nothing. Each stretch counts once per viewing. |
| `video_complete` · `video_skip` | Completion requires reaching the end with at least 95% played. Skip records the explicit Skip film button. |
| `video_unavailable` | The film could not start or play. `reason` distinguishes blocked autoplay, a startup timeout and a playback error. |
| `try_text` · `try_example` | The first nonblank edit and the first change to a supplied example count separately each time an editor opens. `tester` identifies `comparison` or `tronbyt`. |
| `preview_success` · `preview_error` | After an edit settles for 600 ms, count the first successful Fido Six render and the first failure of each kind per editor visit. `reason` identifies unsupported characters, excess length or a word that will not fit. Empty fields and examples are excluded. |
| `setup_view` | Opening the guide or changing its tab. `setup_method` is `app` (the default), `tronbyt`, `terminal` or `bdf`. |
| `code_copy` · `suggestion_copy` · `copy_failed` | A successful clipboard write or a failed attempt. `copy_source` identifies the button. A manual copy after a failure is invisible to the site. Copying a suggestion does not submit it. |
| `display_calibrate` | The first ruler adjustment in a reading session. The scale stays local. |
| `comparison_open` · `comparison_detail` | Opening a comparison or revealing the gate, line breaks or word gaps. `sample_name` identifies the published example and `detail` identifies the control. |
| `story_complete` | The reader turns to the final page after visiting the earlier pages of that story. A direct link to the last page does not count. |
| `glyph_explore` · `contextual_forms_view` | Selecting another character in the specimen records its Unicode code point in `glyph`. Opening the contextual forms or jumping to a pair records a separate view. |
| `glyph_experiment` · `render_option_change` | Changing the crossbar or foot in “little”, or switching graded light, night rendering, adaptive descenders or letter spacing. `control` and `state` identify the switch and its new setting. |
| `page_view` | The initial load and moves between main sections. Reading another page of a story or selecting a letter stays in the same section. |

Keep enhanced measurement enabled for file downloads and outbound clicks. Those events come from GA4. The site supplies the link IDs. For more detailed reports, register the parameters you want to group by as [event-scoped custom dimensions](https://support.google.com/analytics/answer/14239696). Start with `play_method`, `video_percent`, `tester`, `setup_method`, `copy_source`, `sample_name` and `reason`.

To see how often a trial leads to setup, compare visitors who reached `preview_success` with those who went on to `setup_view`, then `code_copy` or a kit download. The site cannot tell whether someone installed the font.

## Build

Use Node.js 22 or newer with npm. From the root of this checkout, run the following commands.

```zsh
cd site
npm ci --ignore-scripts
npm test
npm run build
```

Serve the contents of `site/dist/` from a static web server. A [Containerfile](../Containerfile) at the repository root serves that directory on port 8080. To build the container after the web build, return to the repository root.

```zsh
docker build -f Containerfile -t fido-six:local .
docker run --rm -p 127.0.0.1:8080:8080 fido-six:local
```

The website build includes the checked-in [Pixlet ZIP](../dist/fido-six.zip). After changing the font, refresh the kit from the root with `python3 -B tools/build_kit.py --write` before rebuilding the site.

## Where the text comes from

- [The source tables](../font/fido-six-127.json) drive the tester, specimen and Pixlet app. [The fitter](src/layout.ts) places whole words and [the painter](src/placement.ts) checks the space below a descender on the composed page.
- [The comparison data](src/tom-thumb.json) contains the printable ASCII forms from [Tronbyt Pixlet v0.56.0](https://github.com/tronbyt/pixlet/blob/v0.56.0/fonts/tom-thumb.bdf) and word-boundary data. [Tom Thumb](https://robey.lag.net/2010/01/23/tiny-monospace-font.html) is by Brian Swetland and Robey Pointer, used under the [CC0 option](https://creativecommons.org/publicdomain/zero/1.0/).
- [The reading room](src/flow.tsx) composes [four short stories and nine messages](src/examples.json) using the same layout code as the text box. [Reference layouts](test/layouts.json) are test fixtures. The application never reads preselected line breaks. The [word fitter](src/word-spacing.ts) discourages a lone final word when its ink reaches at most 40% of the available width. A three-line note ending on a longer word favors a gradual taper. Both faces use the same scoring rules.
- [The specimen notes](src/glyph-notes-public.json) pair each character with a real word or expression. [The contextual samples](src/contextual-specimen.tsx) use the same placement decisions as a message. The [two-dot experiment](src/word-detail.tsx) deliberately changes the drawing in the word while keeping its letter positions fixed.
- [The night estimate](src/profile.json) consists of two averaged spot profiles, one bright and one dim. They approximate the way LEDs looked in a camera at low brightness. The controls let you compare that estimate with clean dots at the same pitch.

## Checks

`npm test` type-checks the app and verifies 25 reading views and 35 rendered screens across both faces. It checks the 95 printable characters, the two forms of r, the film destinations and the layout fixtures. Tests include an example in which Tom Thumb uses fewer lines.

The first visit opens [the film](src/release-film.tsx) in theater mode. Use **Exit theater** or press Escape to see the byline without restarting the film. Skip or finish the film to see the three links again. A blocked start returns to the links. A deliberate pause should keep the film open. Replay reopens the wide player. Try a sentence, inspect both r forms, then download the kit. The direct links open the requested page. Older numbered bookmarks still resolve. The page honors reduced motion and retains Replay.

The header and footer link to [imajes/fido-six](https://github.com/imajes/fido-six) using the [Primer Octicons GitHub mark](src/octicons-LICENSE.txt). The build collects the licenses of bundled packages in `notices.txt`. Karla, DM Serif Display and the shadcn UI components also have their original license files in this directory.
