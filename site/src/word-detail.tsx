import { useState } from "react"
import { D, intensity } from "./type"
import { composeReading } from "./layout"
import { Toggle } from "./elements"
import { glyphSample } from "./glyph-notes-public"

type Face = "I" | "TT"
type Changes = { bar: boolean; foot: boolean }

// Keep the real letter origins, light levels and baseline. The two choices
// in "little" exchange only the differing cells of the actual l and t.
export function wordCrop(face: Face, word: string, changes?: Changes) {
  const proof = composeReading(face, word)
  if (proof.error || proof.pages.flat().length !== 1) throw Error("Expected a single-line example: " + word)
  const row = proof.pages[0][0]
  const width = row.end
  const cells = proof.grids[0].slice(64 * row.y, 64 * (row.y + 7))
  if (face === "I" && changes) {
    let pen = 0
    const l = D.fonts.I.l
    for (const [i, c] of Array.from(word).entries()) {
      if (row.shifts.includes(i)) pen--
      if (row.opens.includes(i)) pen++
      if (c === "t") {
        if (!changes.bar) cells[2 * 64 + pen + 1] = Number(l[2][2][1]) || 0
        if (!changes.foot) cells[4 * 64 + pen] = Number(l[2][4][0]) || 0
      }
      pen += D.fonts.I[c][0]
    }
  }
  return { cells, width }
}

export function WordPair({ word, graded = true, changes }: { word: string; graded?: boolean; changes?: Changes }) {
  const samples = (["I", "TT"] as const).map((face) => ({ face, ...wordCrop(face, word, changes) }))
  const cols = Math.max(...samples.map((p) => p.width), 10)
  return (
    <div className="word-pair" role="group" aria-label={"Close-up of “" + word + "”"}>
      {samples.map(({ face, cells, width }) => (
        <figure key={face}>
          <figcaption>{D.names[face]}</figcaption>
          <svg
            viewBox={[-1, -0.8, cols + 2, 8].join(" ")}
            role="img"
            aria-label={D.names[face] + " · " + word}
            style={{ width: (cols + 2) * 12 }}
          >
            {cells.map((level: number, i: number) =>
              level ? (
                <circle
                  key={i}
                  cx={(cols - width) / 2 + (i % 64) + 0.5}
                  cy={Math.floor(i / 64) + 0.5}
                  r={0.415}
                  fill={graded ? intensity("#edece1", level) : "#edece1"}
                />
              ) : null,
            )}
          </svg>
        </figure>
      ))}
    </div>
  )
}

function Little() {
  const [bar, setBar] = useState(true)
  const [foot, setFoot] = useState(true)
  return (
    <div className="little-demo">
      <WordPair word="little" changes={{ bar, foot }} />
      <div className="toggle-group">
        <Toggle label="Crossbar" control="crossbar" checked={bar} onChange={setBar} />
        <Toggle label="Turned foot" control="turned_foot" checked={foot} onChange={setFoot} />
      </div>
      <p role="status">
        {bar && foot
          ? "Both t’s use the finished drawing."
          : !bar && !foot
            ? "The two t’s now look exactly like the l’s on either side."
            : bar
              ? "Just the crossbar separates each t from an l."
              : "Only the turn at the bottom gives the t away."}
      </p>
    </div>
  )
}

export function WordDetail({ char }: { char: string }) {
  return char === "t" ? <Little /> : <WordPair word={glyphSample(char)} />
}
