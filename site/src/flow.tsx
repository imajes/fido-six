import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { track } from "./analytics"
import { ArrowLeft, ArrowRight, ChevronDown, Columns2, Ruler, X } from "lucide-react"
import { D, at, blank, intensity, run } from "./type"
import { composeMessage } from "./message-layout"
import { placedPage } from "./placement"
import { Arrows, Matrix, Tag, TextLink, Toggle } from "./elements"
import { Button } from "./ui/button"
import { Slider } from "./ui/slider"
import { readingNote } from "./reading-notes"
import { storyHref, stories, messageHref, messageOrder, messageTitles } from "./routes"
import { GateDetail } from "./gate-detail"
import { WordPair } from "./word-detail"

type Row = [number, string, number[], number[], number]
type Page = Row[]

// Compose each reading with its own font, using the very same fitter as the text box.
// Only published examples reach this cache. Visitor text stays in the input component.
const samples = new Map<string, Page[]>()
export function pagesFor(text: string, key: string): Page[] {
  if (key !== "I" && key !== "TT") throw Error("Unknown face")
  const id = key + ":" + text
  const cached = samples.get(id)
  if (cached) return cached
  const result = composeMessage(key, text)
  if (result.error) throw Error(result.error)
  const pages = result.pages.map((page) =>
    page.map(({ y, text, shifts, gaps, advance }) => [y, text, shifts, gaps, advance]),
  ) as Page[]
  samples.set(id, pages)
  return pages
}
export const paper = "#10181C"
const transcript = (page: Page) => page.map((r) => r[1]).join(" ")
export const textAt = (text: string, key: string, index: number) => transcript(pagesFor(text, key)[index])

function placedDots(key: string, [, line, shifts, gaps, advance]: Row) {
  const font = D.fonts[key]
  let pen = 0,
    gap = 0
  const origins = Array.from(line, (char, i) => {
    if (shifts.includes(i)) pen--
    const x = pen
    pen += char === " " ? gaps[gap++] : font[char][0]
    return x
  })
  if (pen !== advance || gap !== gaps.length) throw Error("Inconsistent reading measure")
  return run(font, line, origins).dots
}

export function reach(key: string, row: Row) {
  // The terminal bearing differs by glyph and face. Count to the last lit column.
  return 1 + Math.max(...Array.from(placedDots(key, row).keys(), (p) => Number(p.split(",")[0])))
}

// Rebuild the entire panel from the measured rows.
export function bookGrid(key: string, text: string, page = 0, graded = false, layout = key) {
  const grid = blank()
  if (key === "I" && layout === "I" && D.placement) {
    const rows = pagesFor(text, layout)[page].map(([y, text, shifts, gaps, advance]) => ({
      y,
      text,
      shifts,
      gaps,
      advance,
      opens: [],
    }))
    grid.cells = placedPage(rows, D.fonts.I, D.placement, D.contextForms).grid.map((v) =>
      v ? (graded ? intensity("#EDECE1", v) : "#EDECE1") : "",
    )
    return grid
  }
  for (const row of pagesFor(text, layout)[page]) {
    const y = row[0]
    for (const [position, level] of placedDots(key, row)) {
      const [x, dy] = position.split(",").map(Number)
      at(grid, x, y + dy, graded ? intensity("#EDECE1", level) : "#EDECE1")
    }
  }
  return grid
}

export function BookScreen({ face = "I", text, page = 0, graded = false, night = false, show = false, layout = face }) {
  return (
    <Matrix
      grid={bookGrid(face, text, page, graded, layout)}
      back={paper}
      off={paper}
      night={night}
      label={show ? textAt(text, layout, page) : D.names[face] + " display. Reveal the text to read the transcript."}
    />
  )
}

// Match by the word's position in the entire story, including earlier screens.
// A repeated word or a different page turn must not highlight the wrong occurrence.
function wordPositions(pages: Page[], page: number) {
  const words = new Map<number, { line: number; index: number; word: string }>()
  let ordinal = pages
    .slice(0, page)
    .flat()
    .reduce((n, row) => n + row[1].split(" ").length, 0)
  pages[page]?.forEach(([, text], line) =>
    text.split(" ").forEach((word, index) => words.set(ordinal++, { line, index, word })),
  )
  return words
}

export function firstMove(a: Page[], b: Page[], page: number) {
  const right = wordPositions(b, page)
  for (const [ordinal, left] of wordPositions(a, page)) {
    const other = right.get(ordinal)
    if (other && left.line !== other.line) return [left, other]
  }
}

const count = (n, unit) => n + " " + unit + (n === 1 ? "" : "s")
export function visibleSpace(key: string, row: Row, j: number) {
  const words = row[1].split(" ")
  const font = D.fonts[key],
    last = font[words[j - 1].at(-1)!],
    next = font[words[j][0]]
  const reach = last[1] + Math.max(...last[2].map((s: string) => s.replace(/\.+$/, "").length))
  return last[0] - reach + row[3][j - 1] + next[1]
}
function Side({ face, text, page, graded, night, show, moved, gaps }) {
  const pages = pagesFor(text, face)
  const rows = pages[page]
  return (
    <figure className="reading-side">
      <figcaption>
        <Tag face={face} />
      </figcaption>
      {rows ? (
        <BookScreen face={face} text={text} page={page} graded={graded} night={night} show={show} />
      ) : (
        <div className="read-complete">
          All {count(text.split(" ").length, "word")} fit on {count(pages.length, "screen")}.
        </div>
      )}
      {show && (
        <div className="read-counts">
          {rows && <span>{count(transcript(rows).split(" ").length, "word")} on this screen</span>}
          <span>
            {count(pages.flat().length, "line")} · {count(pages.length, "screen")} total
          </span>
        </div>
      )}
      {show && rows && (
        <ol className="line-endings" aria-label={D.names[face] + " line breaks"}>
          {rows.map((row, i) => (
            <li key={i}>
              <span>
                {row[1].split(" ").map((word, j) => (
                  <span key={j}>
                    {j > 0 &&
                      (gaps ? (
                        <span className="word-distance" aria-label={visibleSpace(face, row, j) + " dark columns"}>
                          {visibleSpace(face, row, j)}
                        </span>
                      ) : (
                        " "
                      ))}
                    {moved?.line === i && moved.index === j ? <mark>{word}</mark> : word}
                  </span>
                ))}
              </span>
              <small>{reach(face, row)} px</small>
            </li>
          ))}
        </ol>
      )}
      {show && rows && <ExtendLine key={text + ":" + page} face={face} pages={pages} page={page} />}
    </figure>
  )
}

// Preserve every original glyph origin. Add the next word at a neutral
// two-column space, showing the complete overrun without touching the book.
export function extendLine(face: string, row: Row, word: string) {
  const before = placedDots(face, row)
  const extra = run(D.fonts[face], word)
  const start = row[4] + 2
  const end = start + 1 + Math.max(...Array.from(extra.dots.keys(), (p) => Number(p.split(",")[0])))
  const grid = blank(Math.max(64, end), 6)
  for (const point of before.keys()) {
    const [x, y] = point.split(",").map(Number)
    at(grid, x, y, "#EDECE1")
  }
  for (const point of extra.dots.keys()) {
    const [x, y] = point.split(",").map(Number)
    at(grid, x + start, y, x + start < 64 ? "#94E5D1" : "#FF9A78")
  }
  return { end, grid }
}

function ExtendLine({ face, pages, page }: { face: string; pages: Page[]; page: number }) {
  const rows = pages[page]
  const choices = rows.flatMap((row, i) => {
    const next = rows[i + 1] ?? pages[page + 1]?.[0]
    if (!next) return []
    const word = next[1].split(" ")[0]
    return [{ word, line: i + 1, ...extendLine(face, row, word) }]
  })
  const [index, pick] = useState(() =>
    Math.max(
      0,
      choices.findIndex((q) => q.end <= 64),
    ),
  )
  if (!choices.length) return null
  const { word, line, grid, end } = choices[index]
  return (
    <details className="try-break">
      <summary>Could the next word fit?</summary>
      <div>
        <select aria-label={"Extend a line in " + D.names[face]} value={index} onChange={(e) => pick(+e.target.value)}>
          {choices.map((q, i) => (
            <option key={q.line} value={i}>
              Line {q.line} + “{q.word}”
            </option>
          ))}
        </select>
      </div>
      <div className="break-matrix">
        <Matrix
          grid={grid}
          label={rows[line - 1][1] + " " + word + " · " + end + " columns"}
          back={paper}
          off="#202C32"
        />
        <span style={{ left: 6400 / grid.cols + "%" }} />
      </div>
      <p>
        <strong>{end} / 64 px</strong> ·{" "}
        {end === 64
          ? "Exact fit."
          : end < 64
            ? count(64 - end, "column") + " left."
            : count(end - 64, "column") + " over."}
      </p>
      <p>
        Keep this line as set and add a two-column space before “{word}”.{" "}
        {end <= 64
          ? "The reader balances the rest of the passage when it chooses a break."
          : "The orange dots fall beyond the right edge at this spacing."}
      </p>
    </details>
  )
}

// Give shape comparisons a close-up at the same dot pitch in both faces.
// Line- and page-turn comparisons need the whole display instead.
export function comparisonWord(text: string, page = 0) {
  if (page === 0) {
    if (text === D.messages[5]) return "warm"
    if (text === D.messages[3]) return "morning"
    if (text === D.chapters[2].text) return "woman"
  }
  return undefined
}

export function Compare({ text, sample, start = 0, graded = false, night = false, face = "I" }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const left = face,
    right = "TT"
  const [page, turn] = useState(start),
    [show, reveal] = useState(false)
  const [opened, open] = useState(false)
  const [gaps, measure] = useState(false)
  const [checkedGate, checkGate] = useState(false)
  const a = pagesFor(text, left),
    b = pagesFor(text, right)
  const last = Math.max(a.length, b.length) - 1
  const shift = (n: number) => turn(Math.max(0, Math.min(last, n)))
  const compare = () => {
    measure(false)
    turn(Math.min(start, last))
    reveal(false)
    checkGate(false)
    open(true)
    dialog.current?.showModal()
    track.compare(sample)
  }
  const detail = (name: "gate" | "line_breaks" | "word_gaps", enabled: boolean) => {
    if (enabled) track.compare(sample, name)
    const update = { gate: checkGate, line_breaks: reveal, word_gaps: measure }
    update[name](enabled)
  }
  const note = readingNote(text, page)
  const flight = text === D.messages[1]
  const detailWord = comparisonWord(text, page)
  const diff = a.flat().length - b.flat().length
  const turns = a.length - b.length
  const moved = opened && show ? firstMove(a, b, page) : undefined
  const same =
    a[page] && b[page] && a[page].length === b[page].length && a[page].every((row, i) => row[1] === b[page][i][1])
  const lead =
    diff === 0
      ? "Both use " + count(a.flat().length, "line") + "."
      : D.names[diff < 0 ? left : right] +
        " uses " +
        (Math.abs(diff) === 1 ? "one fewer line" : Math.abs(diff) + " fewer lines") +
        "."
  return (
    <div className="compare-actions">
      <Button className="primary-cta compare-tt" type="button" onClick={compare} aria-haspopup="dialog">
        <Columns2 />
        Compare with Tom Thumb
      </Button>
      <dialog
        ref={dialog}
        className="compare-dialog"
        aria-label="Reading comparison"
        onClose={() => open(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        {opened && (
          <div className="compare-inside" data-gate-open={flight && (checkedGate || show) || undefined}>
            <div className="compare-title">
              <div>
                <div className="kicker">Fido Six and Tom Thumb</div>
                <h2 aria-live="polite">{note?.title ?? "Read the same words"}</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Close comparison"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </Button>
            </div>
            {note && <p className="compare-summary">{note.body}</p>}
            <div className="read-sides">
              {[left, right].map((k, side) => (
                <Side
                  key={k}
                  face={k}
                  text={text}
                  page={page}
                  graded={graded}
                  night={night}
                  show={show}
                  gaps={gaps}
                  moved={moved?.[side]}
                />
              ))}
            </div>
            {detailWord && !night && <WordPair word={detailWord} graded={graded} />}
            {flight && (checkedGate || show) && <GateDetail graded={graded} />}
            <div className="compare-bottom">
              {flight && !show && (
                <button
                  type="button"
                  className="gate-open"
                  aria-expanded={checkedGate}
                  onClick={() => detail("gate", !checkedGate)}
                >
                  {checkedGate ? "Hide gate close-up" : "Check the gate"}
                </button>
              )}

              <button type="button" className="quiet-action" aria-expanded={show} onClick={() => detail("line_breaks", !show)}>
                {show ? "Hide details" : "Show line breaks"}
              </button>
              {show && <Toggle label="Word gaps in pixels" checked={gaps} onChange={(v) => detail("word_gaps", v)} />}
              {last > 0 && (
                <div className="linked-turn">
                  <span aria-live="polite">
                    Page {page + 1} of {last + 1}
                  </span>
                  <Arrows
                    what="comparison page"
                    disabledPrev={page === 0}
                    disabledNext={page === last}
                    prev={() => shift(page - 1)}
                    next={() => shift(page + 1)}
                  />
                </div>
              )}
            </div>
            {show &&
              (gaps ? (
                <p className="compare-why">
                  The small numbers count dark columns between words. On the right, you’ll see how far across the
                  display the line reaches.
                </p>
              ) : (
                <p className="compare-why" aria-live="polite">
                  {turns === 0
                    ? lead
                    : D.names[turns < 0 ? left : right] +
                      " uses " +
                      (Math.abs(turns) === 1 ? "one fewer screen." : Math.abs(turns) + " fewer screens.")}{" "}
                  {moved
                    ? `“${moved[0].word}” is on line ${moved[0].line + 1} in ${D.names[left]} and line ${moved[1].line + 1} in ${D.names[right]}.`
                    : same
                      ? "The line breaks match on this screen."
                      : a[page] && b[page]
                        ? "The lines break differently on this screen."
                        : "One face has already finished the passage."}
                </p>
              ))}
          </div>
        )}
      </dialog>
    </div>
  )
}

function getRuler() {
  try {
    if (typeof window === "undefined") return 189
    const n = Number(localStorage.getItem("fido:50mm"))
    if (n >= 110 && n <= 410) return n
  } catch {}
  return 189
}
function Scale({ width, change, fit, setFit, room }) {
  const calibrated = useRef(false)
  const mm = Math.min(192, (room / width) * 50)
  return (
    <details className="ruler">
      <summary>
        <span>
          <Ruler size={17} /> Match a real display
        </span>
        <ChevronDown size={16} />
      </summary>
      <p>
        Hold a ruler to the screen. Slide until the two end marks are 50 mm apart. Keep the browser zoom and the monitor
        the same.
      </p>
      <div className="measure-track">
        <div style={{ width }}>
          <span>50 mm</span>
        </div>
      </div>
      <Slider
        aria-label="Length of 50 mm"
        min={110}
        max={410}
        step={1}
        value={[width]}
        onValueCommit={() => {
          if (!calibrated.current) track.calibrate()
          calibrated.current = true
        }}
        onValueChange={([v]) => {
          change(v)
          setFit(false)
          try {
            localStorage.setItem("fido:50mm", String(v))
          } catch {}
        }}
      />
      <Toggle label="Use measured size" checked={!fit} onChange={(v) => setFit(!v)} />
      <p>
        {fit
          ? "The preview fills this column."
          : mm < 191.9
            ? "This column fits only " + Math.floor(mm) + " mm. Widen the window for the full panel."
            : "The panel spans 192 mm at a 3 mm pitch."}{" "}
        The ruler setting stays in this browser.
      </p>
    </details>
  )
}

export const nightPage = (index: number, page: number) =>
  D.chapters.slice(0, index).reduce((n, s) => n + pagesFor(s.text, "I").length, 0) + page + 1
export function Story({ index, go, leaf }) {
  const story = D.chapters[index]
  const face = "I"
  const pages = pagesFor(story.text, face)
  const page = Number.isInteger(+leaf) && +leaf > 0 && +leaf <= pages.length ? +leaf - 1 : 0
  const [reveal, setReveal] = useState(false)
  const [graded, setGraded] = useState(true)
  const [night, setNight] = useState(false)
  const [ruler, setRuler] = useState(getRuler)
  const [fit, setFit] = useState(true)
  const room = useRef<HTMLDivElement>(null)
  const [space, setSpace] = useState(0)
  const visited = useRef(new Set<number>())
  useLayoutEffect(() => {
    visited.current.clear()
  }, [index])
  useLayoutEffect(() => {
    setReveal(false)
    visited.current.add(page)
  }, [index, page])
  useEffect(() => {
    const e = room.current
    if (!e) return
    const watcher = new ResizeObserver(([entry]) => setSpace(entry.contentRect.width))
    watcher.observe(e)
    return () => watcher.disconnect()
  }, [])
  const n = pages.length
  const first = page === 0,
    last = page === n - 1
  const lines = pages[page].map((row) => row[1])
  const step = (j: number) => {
    if (j === n) {
      go(stories[(stories.indexOf(index) + 1) % stories.length])
      return
    }
    // A link straight to the last page is not a trip through the story.
    if (j === n - 1 && !visited.current.has(j) && visited.current.size === n - 1) track.storyComplete(story.title)
    location.hash = storyHref(index) + "/" + (j + 1)
  }

  return (
    <>
      <div className="reader-layout" data-measured={!fit || undefined}>
        <section className="read-stage" aria-label="Story display">
          <div className="folio" aria-live="polite">
            <span>{story.title}</span>
            <span>
              Page {page + 1} of {n}
            </span>
          </div>
          <Compare text={story.text} sample={story.title} start={page} graded={graded} night={night} face={face} />
          <div className="quiet-screen" ref={room}>
            <div style={{ width: fit ? "100%" : Math.round(ruler * 3.84), maxWidth: "100%" }}>
              <BookScreen text={story.text} page={page} face={face} graded={graded} show={reveal} night={night} />
            </div>
          </div>
          <div className="read-steps">
            <Button variant="ghost" size="sm" disabled={first} onClick={() => step(page - 1)}>
              <ArrowLeft /> Back
            </Button>
            <div className="page-dots" aria-label="Pages">
              {pages.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label={"Story page " + (i + 1)}
                  aria-pressed={page === i}
                  onClick={() => step(i)}
                >
                  <i />
                </button>
              ))}
            </div>
            <Button className="primary-cta" onClick={() => step(page + 1)}>
              {last ? "Next story" : "Next page"}
              <ArrowRight />
            </Button>
          </div>
          <div className="read-options">
            <button type="button" onClick={() => setReveal(!reveal)} aria-expanded={reveal} aria-controls="source-text">
              {reveal ? "Hide text" : "Show text"}
            </button>
          </div>
          {reveal && (
            <div id="source-text" className="source-text">
              <p>{lines.join(" ")}</p>
              <Tag face={face} />
            </div>
          )}
          <Scale width={ruler} change={setRuler} fit={fit} setFit={setFit} room={space} />
        </section>
        <aside className="reading-index">
          <h2>Four short stories</h2>
          <p>
            Read a page, then try the same passage in Tom Thumb. Notice where your eye pauses and what stays together
            when you turn the page.
          </p>
          <nav aria-label="Choose a story">
            {stories.map((i) => (
              <a href={storyHref(i)} key={i} aria-current={i === index ? "page" : undefined}>
                <span>{D.chapters[i].title}</span>
                <ArrowRight size={17} />
              </a>
            ))}
          </nav>
          <div className="read-switch">
            <Toggle label="Graded light" control="graded_light" checked={graded} onChange={setGraded} />
            <Toggle label="Night estimate" control="night_estimate" checked={night} onChange={setNight} />
          </div>
          {night && (
            <p className="night-brief">
              Smaller dots model a camera’s view at 3% brightness.{" "}
              <a href={"#read/night/" + nightPage(index, page)}>Compare both views</a>.
            </p>
          )}
          <TextLink href="#read/messages">Can you read the gate number?</TextLink>
        </aside>
      </div>
    </>
  )
}

export function Night({ leaf }) {
  const pages = D.chapters.flatMap((s) =>
    pagesFor(s.text, "I").map((_, i) => ({ name: s.title, text: s.text, page: i + 1, story: D.chapters.indexOf(s) })),
  )
  const pos = Number.isInteger(+leaf) && +leaf >= 1 && +leaf <= pages.length ? +leaf - 1 : 0
  const item = pages[pos]
  const [graded, grade] = useState(true)
  const face = "I"
  const go = (i: number) => {
    location.hash = "read/night/" + (i + 1)
  }
  return (
    <section className="night-room earlier-reading">
      <div className="night-heading">
        <div>
          <div className="kicker">At the same size</div>
          <h2>How wide is a dot?</h2>
        </div>
        <p>
          The letters stay in place. The night estimate uses the smaller, softer dots a camera saw on a panel at 3%
          brightness.
        </p>
      </div>
      <Compare text={item.text} sample={item.name} start={item.page - 1} graded={graded} night face={face} />
      <div className="night-switch">
        <Toggle label="Graded light" control="graded_light" checked={graded} onChange={grade} />
      </div>
      <div className="pair-boards">
        {[false, true].map((night, i) => (
          <figure key={i}>
            <figcaption>
              {night ? "Night estimate" : "Solid dots"}
              <Tag face={face} />
            </figcaption>
            <BookScreen text={item.text} page={item.page - 1} face={face} graded={graded} night={night} show />
          </figure>
        ))}
      </div>
      <div className="read-steps">
        <Button variant="ghost" size="sm" disabled={!pos} onClick={() => go(pos - 1)}>
          <ArrowLeft />
          Back
        </Button>
        <span className="micro" aria-live="polite">
          {item.name} · {pos + 1} of {pages.length}
        </span>
        <Button className="primary-cta" onClick={() => go((pos + 1) % pages.length)}>
          {pos === pages.length - 1 ? "Start again" : "Next"}
          <ArrowRight />
        </Button>
      </div>
      <div className="night-notes">
        <div>
          <h3>Read it again</h3>
          <p>{textAt(item.text, face, item.page - 1)}</p>
          <TextLink href={storyHref(item.story) + "/" + item.page}>Read this story</TextLink>
        </div>
        <div>
          <h3>What the camera saw</h3>
          <p>
            We sampled 350 lit positions in two photographs of an earlier drawing. The model uses one average curve for
            the bright dots and another for selected details. It contains no photograph.
          </p>
          <p>
            On 334 other spots in those frames, bright centers measured about 44% of a cell across and dim centers about
            30%. The model gives 42% and 25%. Your screen, eyes and room can change how much light you see.
          </p>
          <details>
            <summary>How we measured the spots</summary>
            <p>
              We counted source pixels with an average RGB value of at least 100 out of 255 and converted that area to a
              circle of equal area. The percentages are median diameters relative to the local distance between LEDs.
            </p>
            <p>
              The two test inputs were 16 and 32 on a scale of 255. With graded light on, the model assigns the lower
              profile to the shaded cells. The standard Pixlet sample uses different digital levels.
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}

const prompts = [
  "Who’s going to switch the light off?",
  "Which gate did you read?",
  "When will they be home, and what have they asked you to do?",
  "Where did the book go missing?",
  "Is it above or below zero?",
  "Look at the last word. Can you make out its first and last letters?",
  "Could you call out the two stops as you walked past?",
  "How long have you got before the meeting?",
  "Can you tell when you’ll get it back?",
]

export function Messages({ index: i }: { index: number }) {
  const text = D.messages[i]
  const flight = i === 1
  const [show, expose] = useState(false)
  useLayoutEffect(() => expose(false), [i])
  const [graded, grade] = useState(true)
  return (
    <section className="reader-layout earlier-reading" aria-label="Message display">
      <div className="read-stage">
        <div className="folio">
          <span>{messageTitles[i]}</span>
          <span>64 × 32</span>
        </div>
        <Compare key={text} text={text} sample={messageTitles[i]} graded={graded} />
        <BookScreen text={text} graded={graded} show={show} />
        <div className="read-options">
          <button
            type="button"
            aria-expanded={show}
            onClick={() => {
              if (flight && !show) track.compare(messageTitles[i], "gate")
              expose(!show)
            }}
          >
            {show ? "Hide text" : flight ? "Check the gate" : "Show text"}
          </button>
          <Toggle label="Graded light" control="graded_light" checked={graded} onChange={grade} />
        </div>
        {show && (
          <>
            <div className="source-text">
              <p>{text}</p>
              <Tag face="I" />
            </div>
            {flight && <GateDetail graded={graded} />}
            {i === 3 && <TextLink href={storyHref(2)}>Read Lost property</TextLink>}
          </>
        )}
      </div>
      <aside className="reading-index">
        <h2>Everyday messages</h2>
        <p>{prompts[i]}</p>
        <nav aria-label="Choose a message">
          {messageOrder.map((j) => (
            <a href={messageHref(j)} key={j} aria-current={i === j ? "page" : undefined}>
              <span>{messageTitles[j]}</span>
              <ArrowRight size={17} />
            </a>
          ))}
        </nav>
        <TextLink href="#read">Read a full story</TextLink>
      </aside>
    </section>
  )
}
