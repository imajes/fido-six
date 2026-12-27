import { useState, type KeyboardEvent } from "react"
import { D, type Face, type Mask } from "./type"
import { Id } from "./elements"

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

function description(c: string) {
  if (c === "r")
    return "The first r in “rerun” keeps a bright tip. The second softens at 3C before u. The same thing happens before b, h, k, l, m, p, t and w."
  if (c === "f") return "Look at 5A. The faint dot gives the f a foot without making the letter any wider."
  if (c === "i")
    return "The i in “wig” gives back two columns. The w uses one of them. The whole word is one column shorter."
  if (c === "w")
    return "In “wig” the w has an extra column to separate its two valleys. The narrower i still saves a column across the word."
  if (c === " ")
    return "These are the starting widths. The reader can share a little spare room between the spaces on a line."
  if ("gjpqy".includes(c))
    return "If the line below is clear, the reader moves this entire letter down one pixel. Its outline stays the same."
  const diff = D.fonts.TT[c][0] - glyph(c)[0]
  if (!diff) return "Both faces give this character the same width. Compare the positions and brightness of the dots."
  const difference = Math.abs(diff)
  const unit = difference === 1 ? "column" : "columns"
  const direction = diff > 0 ? "fewer" : "more"
  return "Fido Six uses " + difference + " " + direction + " " + unit + " for this character."
}

export function ReaderSpecimen() {
  const [selected, select] = useState("i")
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
          <div className="kicker">
            <Id>129</Id> Type specimen
          </div>
          <h2 id="spec-title">All 95 characters</h2>
        </div>
        <p>Pick a character to see it beside Tom Thumb. Each square shows six rows at the same scale.</p>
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
                    aria-label={"Inspect " + name(c)}
                    title={name(c)}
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
            <span>#129 · {code}</span>
          </div>
          <div className="spec-drawings">
            <Drawing title={selected === "r" ? "Fido Six · r·2" : "Fido Six"} mask={glyph(selected)} code={code} />
            {selected === "r" && <Drawing title="Fido Six · r·3" mask={forms.ru} code={code} />}
            <Drawing title="Tom Thumb" mask={D.fonts.TT[selected]} code={code} other />
          </div>
          <p>{description(selected)}</p>
          <div className="spec-keyline">
            Shaded columns show the advance, including space after the ink. The coral line marks the baseline.
          </div>
        </div>
      </div>
    </section>
  )
}
