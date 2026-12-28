import { useMemo, useState } from "react"
import { useTesterActivity } from "./use-tester-activity"
import { D } from "./type"
import { Panel } from "./panel"
import { readingNote } from "./reading-notes"
import { GateDetail } from "./gate-detail"
import { WordPair } from "./word-detail"
import { MenuRow, Toggle } from "./elements"
import { composeMessage } from "./message-layout"

export function proofSummary(a, b) {
  if (a.error || b.error) return a.error || b.error
  const pages = b.pages.length - a.pages.length
  const lines = b.pages.flat().length - a.pages.flat().length
  const diff = pages || lines
  const count = Math.abs(diff)
  if (!diff) return "Same number of lines and screens. Compare where each line ends."
  return (
    (diff > 0 ? "Fido Six" : "Tom Thumb") +
    " uses " +
    (count === 1 ? "one" : count) +
    " fewer " +
    (pages ? "screen" : "line") +
    (count > 1 ? "s" : "") +
    "."
  )
}

const examples = [
  ["Call Jill", "The train is late. I'll call Jill at 11."],
  ["Home", D.messages[2]],
  ["Gate number", D.messages[1]],
  ["Lost book", D.messages[3]],
  ["Umbrella", D.messages[8]],
  ["Two stops", D.messages[6]],
  ["Temperature", D.messages[4]],
  ["Wednesday", D.messages[5]],
  ["Contextual r", "rerun"],
]

export function Tester() {
  const [text, setText] = useState(examples[0][1])
  const [graded, setGraded] = useState(true)
  const [move, setMove] = useState(true)
  const [pages, setPages] = useState([0, 0])
  const [left, right] = useMemo(() => [composeMessage("I", text, move), composeMessage("TT", text)], [text, move])
  const trackUse = useTesterActivity("comparison", text, !!left.error)
  const change = (value: string, action: "try_text" | "try_example") => {
    if (value !== text) trackUse(value.trim() ? action : undefined)
    setText(value)
    setPages([0, 0])
  }
  const note = readingNote(text, Math.max(...pages))
  const gate = text === D.messages[1]
  return (
    <section className="paper-section sample-section" id="try" aria-labelledby="try-title">
      <div className="wrap">
        <div className="section-top">
          <div>
            <div className="kicker">Compare with Tom Thumb</div>
            <h1 id="try-title">Try your text</h1>
          </div>
          <p>
            Try a name, a time or a message you’d actually want to read across the room. Both displays show the same
            words and choose their own line breaks.
          </p>
        </div>
        <div className="tester">
          <label className="input-heading" htmlFor="message">
            <span>Try your own message</span>
            <span>{text.length} / 200</span>
          </label>
          <div className="text-entry">
            <textarea
              id="message"
              aria-describedby="text-help"
              value={text}
              maxLength={200}
              rows={2}
              autoComplete="off"
              onChange={(event) => change(event.target.value, "try_text")}
              placeholder="Enter a message"
            />
          </div>
          <div className="below-entry">
            <MenuRow
              items={examples.map(([label, message]) => [message, label])}
              label="Example messages"
              selected={text}
              onSelect={(message: string) => change(message, "try_example")}
            />
            <span className="micro" id="text-help">
              Printable ASCII · Text stays in this browser
            </span>
          </div>
          {note && !gate && (
            <div className="tester-caption" aria-live="polite">
              <strong>{note.title}</strong>{" "}
              {text === "rerun" && !graded
                ? "The tips match with graded light off. Turn it on to see the second r soften before u."
                : note.body}
            </div>
          )}
          <div className="test-panels">
            <Panel face="I" proof={left} graded={graded} page={pages[0]} setPage={(n) => setPages([n, pages[1]])} />
            <Panel face="TT" proof={right} graded={graded} page={pages[1]} setPage={(n) => setPages([pages[0], n])} />
          </div>
          {gate && <GateDetail graded={graded} />}
          {text === "rerun" && <WordPair word="rerun" graded={graded} />}
          {text === D.messages[5] && <WordPair word="warm" graded={graded} />}
          <div className="result-line">
            <a className="text-link" href="#read">
              Read a short story
            </a>
            <div className="toggle-group">
              <Toggle label="Adaptive descenders" control="adaptive_descenders" checked={move} onChange={setMove} />
              <Toggle label="Graded light" control="graded_light" checked={graded} onChange={setGraded} />
            </div>
          </div>
          <details className="release-explain">
            <summary>What changes as I type?</summary>
            <p>
              When a sentence ends at the edge of a line, this tester can spend a spare line on a pause. Both faces get
              the same opportunity.
            </p>
            <p>
              Fido Six gives the i two columns and the w five. In Tom Thumb both take four. A narrow letter can buy
              enough room to keep a whole word on the same line.
            </p>
            <p>
              Adaptive descenders let g, j, p, q and y sit lower when there’s space beneath them. Graded light lets one
              dot play a quieter part, like the softer tip on the second r in “rerun”.
            </p>
            {!left.error && !right.error && <p>{proofSummary(left, right)}</p>}
          </details>
        </div>
      </div>
    </section>
  )
}
