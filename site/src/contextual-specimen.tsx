import { memo } from "react"
import { composeReading } from "./layout"
import { D, intensity, run } from "./type"

const pairs = {
  rb: "herb",
  rh: "perhaps",
  rk: "fork",
  rl: "curl",
  rm: "farm",
  rp: "harp",
  rt: "cart",
  ru: "run",
  rw: "forward",
}
const notices = ["game kicks off", "jazz band starts", "park tours start", "quiz show starts", "yard sale starts"]

// Crop only the empty margins of the actual composed page. The letter's y position,
// its brightness and the space underneath it all come from the same painted grid.
export function Sample({ text, pair }: { text: string; pair?: string }) {
  const reading = composeReading("I", text)
  const first = reading.pages[0][0]
  const rerun = text === "rerun"
  const notice = !rerun && !pair
  const placement = reading.placements[0].find((p) => p.line === 0 && p.index === 0)
  const starts = run(D.fonts.I, first.text).starts
  const origin = (i: number) =>
    starts[i] - first.shifts.filter((n) => n <= i).length + first.opens.filter((n) => n <= i).length
  const focus = rerun ? [origin(0), origin(2)] : [origin(pair ? text.indexOf(pair) : 0)]
  const width = notice ? 64 : rerun ? first.end : 29
  const left = notice || rerun ? 0 : Math.floor((width - first.end) / 2)
  const inkWidth = D.fonts.I[notice ? text[0] : "r"][2][0].length
  return (
    <svg
      role="img"
      aria-label={text}
      data-placement={placement?.char === text[0] && notice ? placement.reason : undefined}
      viewBox={`-1 ${rerun ? -1.8 : -0.7} ${width + 2} ${notice ? 15.4 : rerun ? 8 : 8.4}`}
    >
      {!pair && <path d={`M-1 5H${width + 1}`} stroke="#f29878" strokeWidth=".1" opacity=".75" />}
      {reading.grids[0].map((level: number, i: number) => {
        if (!level) return null
        const x = i % 64
        const y = Math.floor(i / 64) - first.y
        const highlight = y < 7 && focus.some((start) => x >= start && x < start + inkWidth)
        return (
          <circle
            key={i}
            cx={left + x + 0.5}
            cy={y + 0.5}
            r=".418"
            fill={intensity(highlight ? "#ffd095" : "#edece1", level)}
          />
        )
      })}
      {rerun &&
        focus.map((start, i) => (
          <g key={start} transform={`translate(${start + 2.5} 0)`}>
            <text y="-.25" fontSize="1.12" fill="#dce4e2" textAnchor="middle">
              {i ? "Softer" : "Bright"}
            </text>
            <path d="M0 .27V1.55" stroke="#91d3c2" strokeWidth=".09" />
          </g>
        ))}
    </svg>
  )
}

export const ContextualSpecimen = memo(function ContextualSpecimen() {
  return (
    <section className="spec-context" aria-labelledby="contextual-forms">
      <h2 id="contextual-forms" tabIndex={-1}>
        Contextual forms
      </h2>
      <div className="context-tips">
        <div>
          <h3 id="context-r" tabIndex={-1}>
            Two tips in “rerun”
          </h3>
          <p>The first r has a bright tip. The second dims by one shade so the tip stays distinct from the u.</p>
          <div className="context-rerun">
            <Sample text="rerun" />
          </div>
        </div>
        <div>
          <p>These nine pairs use the softer tip.</p>
          <ul className="context-pairs">
            {Object.entries(pairs).map(([pair, word]) => (
              <li key={pair} data-pair={pair}>
                <span>
                  <b>{pair}</b> {word}
                </span>
                <Sample text={word} pair={pair} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <h3>Room below the line</h3>
      <p>
        Watch the first letter against the coral baseline. Above “at noon” it drops one row. The tall F in “Friday”
        keeps it up so the two letters stay apart.
      </p>
      <div className="context-notices">
        <div className="context-row context-head" aria-hidden="true">
          <span />
          <span>Room to drop</span>
          <span>Held up by the F</span>
        </div>
        {notices.map((line) => (
          <div
            className="context-row"
            key={line}
            id={"context-" + line[0]}
            tabIndex={-1}
            role="group"
            aria-label={"Two positions of lowercase " + line[0]}
          >
            <b>{line[0]}</b>
            <Sample text={line + " at noon"} />
            <Sample text={line + " Friday at noon"} />
          </div>
        ))}
      </div>
    </section>
  )
})
