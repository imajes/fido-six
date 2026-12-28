import { useState, type KeyboardEvent } from "react"
import { track } from "./analytics"
import { D, type Face, type Mask } from "./type"
import { ContextualSpecimen } from "./contextual-specimen"
import { glyphNote } from "./glyph-notes-public"
import { WordDetail } from "./word-detail"

const chars = Array.from({ length: 95 }, (_, i) => String.fromCharCode(i + 32))
const groups = [
  ["Lowercase", chars.filter((c) => /[a-z]/.test(c))],
  ["Capitals", chars.filter((c) => /[A-Z]/.test(c))],
  ["Numbers", chars.filter((c) => /[0-9]/.test(c))],
  ["Punctuation and space", chars.filter((c) => !/^[A-Za-z0-9]$/.test(c))],
] as const
const ordered = groups.flatMap(([, items]) => items)
const controls = (char: string) => "specimen-" + char.charCodeAt(0)
const name = (char: string) =>
  char === " "
    ? "Word space"
    : /[a-z]/.test(char)
      ? "Lowercase " + char
      : /[A-Z]/.test(char)
        ? "Uppercase " + char
        : char
const forms: Face = D.contextForms
const glyph = (char: string): Mask => forms[char] ?? D.fonts.I[char]

function Tile({ char }: { char: string }) {
  const [advance, left, rows] = glyph(char)
  if (char === " ")
    return (
      <span className="spec-space" aria-hidden="true">
        ␣
      </span>
    )
  const pad = (6 - advance) / 2
  return (
    <svg viewBox="0 0 6 6" aria-hidden="true">
      {rows.map((row, y) =>
        Array.from(row, (v, x) =>
          v === "." ? null : (
            <circle key={y * 6 + x} cx={pad + left + x + 0.5} cy={y + 0.5} r=".39" opacity={Number(v) / 3} />
          ),
        ),
      )}
    </svg>
  )
}

function Drawing({ title, mask, code, other = false }: { title: string; mask: Mask; code: string; other?: boolean }) {
  const [advance, left, rows] = mask
  return (
    <figure className="spec-drawing" data-other={other || undefined}>
      <figcaption>{title}</figcaption>
      <svg viewBox="0 0 156 156" role="img" aria-label={title + ", " + code + ", " + advance + " columns"}>
        <rect x="19" y="19" width={advance * 22} height="132" fill="#203239" rx="3" />
        {Array.from("ABCDEF", (letter, i) => (
          <text key={letter} x={30 + 22 * i} y="13">
            {letter}
          </text>
        ))}
        {rows.map((row, y) => (
          <g key={y}>
            <text x="9" y={34 + 22 * y}>
              {y + 1}
            </text>
            {Array.from({ length: 6 }, (_, x) => {
              const value = Number(row[x - left]) || 0
              return (
                <circle
                  key={x}
                  cx={30 + x * 22}
                  cy={30 + y * 22}
                  r={value ? 7.6 : 2}
                  fill={value ? "currentColor" : x < advance ? "#53676e" : "#293d44"}
                  opacity={value ? value / 3 : 1}
                >
                  <title>
                    {String(y + 1) + String.fromCharCode(65 + x) + " · " + ["off", "faint", "medium", "full"][value]}
                  </title>
                </circle>
              )
            })}
          </g>
        ))}
        <line x1="19" y1="129" x2="151" y2="129" stroke="#f29878" strokeWidth=".8" />
      </svg>
      <span>{advance} columns</span>
    </figure>
  )
}

function showContext(id: string) {
  const heading = document.getElementById(id)
  if (heading) track.context()
  heading?.focus({ preventScroll: true })
  heading?.scrollIntoView({ block: "start" })
}

export function specimenLetter(path: string) {
  try {
    const char = decodeURIComponent(path.split("/")[1] ?? "")
    return chars.includes(char) ? char : "t"
  } catch {
    return "t"
  }
}

export function ReaderSpecimen({ initial = "t" }: { initial?: string }) {
  const [selected, setSelected] = useState(initial)
  const select = (char: string) => {
    if (char !== selected) track.glyph(char)
    setSelected(char)
    // Copying the address should bring a reader back to this drawing.
    // Arrowing across the grid must not fill the browser’s back stack.
    window.history.replaceState(null, "", "#specimen/" + encodeURIComponent(char))
  }
  const hasContext = (char: string) => char === "r" || D.placement.includes(char)
  const code = "U+" + selected.charCodeAt(0).toString(16).padStart(4, "0").toUpperCase()
  const navigation = (event: KeyboardEvent<HTMLButtonElement>) => {
    const here = ordered.indexOf(selected)
    const key = event.key
    const step = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0
    if (!step && key !== "Home" && key !== "End") return
    event.preventDefault()
    const char =
      ordered[key === "Home" ? 0 : key === "End" ? ordered.length - 1 : (here + step + ordered.length) % ordered.length]
    select(char)
    document.getElementById(controls(char))?.focus()
  }
  return (
    <section id="specimen" className="wrap public-specimen" aria-labelledby="spec-title">
      <header className="section-top">
        <div>
          <div className="kicker">Type specimen</div>
          <h1 id="spec-title">All 95 characters</h1>
        </div>
        <div>
          <p>Pick a character to see it beside Tom Thumb. The six marked letters also change in context.</p>
          <a className="spec-jump" href="#specimen/context">
            See contextual forms <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>
      <div className="spec-content">
        <div className="spec-groups">
          {groups.map(([label, set]) => (
            <div key={label} role="group" aria-label={label}>
              <h3>{label}</h3>
              <div className="spec-keys">
                {set.map((c) => (
                  <button
                    id={controls(c)}
                    type="button"
                    key={c}
                    aria-pressed={c === selected}
                    tabIndex={c === selected ? 0 : -1}
                    data-context={hasContext(c) || undefined}
                    aria-label={"Inspect " + name(c) + (hasContext(c) ? ", has contextual forms" : "")}
                    title={name(c) + (hasContext(c) ? " · contextual forms" : "")}
                    onKeyDown={navigation}
                    onClick={() => select(c)}
                  >
                    <Tile char={c} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="spec-inspect" aria-live="polite" aria-atomic="true">
          <div className="spec-key">
            <h3>{name(selected)}</h3>
            <span>{code}</span>
          </div>
          <div className="spec-drawings">
            <Drawing title={selected === "r" ? "Fido Six · usual r" : "Fido Six"} mask={glyph(selected)} code={code} />
            {selected === "r" && <Drawing title="Fido Six · softer tip" mask={forms.ru} code={code} />}
            <Drawing title="Tom Thumb" mask={D.fonts.TT[selected]} code={code} other />
          </div>
          <p>{glyphNote(selected)}</p>
          <WordDetail char={selected} />
          {hasContext(selected) && (
            <button
              type="button"
              className="spec-jump"
              onClick={() => showContext(selected === "r" ? "context-r" : "context-" + selected)}
            >
              See both forms of {selected} <span aria-hidden="true">↓</span>
            </button>
          )}
          <div className="spec-keyline">
            Shaded columns show the advance, including space after the ink. The coral line marks the baseline.
          </div>
        </div>
      </div>
      <ContextualSpecimen />
    </section>
  )
}
