import { useMemo, useState } from "react"
import { D, rendered, white } from "./type"
import { Panel } from "./panel"
import { FilmIntro } from "./release-film"
import { ReaderSpecimen } from "./reader-specimen"
import { Id, Matrix, MenuRow, Toggle } from "./elements"
import { composeReading } from "./layout"
import { Suggestion } from "./suggestion"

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
  ["Umbrella", D.messages[8]],
  ["The visitor", D.chapters[0].text],
  ["Lost property", D.chapters[2].text],
  ["Train times", D.messages[6]],
  ["Temperature", D.messages[4]],
  ["Wednesday", D.messages[5]],
  ["Contextual r", "rerun"],
]

export function Tester() {
  const [text, setText] = useState(examples[0][1])
  const [graded, setGraded] = useState(true)
  const [move, setMove] = useState(true)
  const [pages, setPages] = useState([0, 0])
  const [left, right] = useMemo(() => [composeReading("I", text, move), composeReading("TT", text)], [text, move])
  const change = (value: string) => {
    setText(value)
    setPages([0, 0])
  }
  const sampleIndex = examples.findIndex(([, sample]) => text === sample)
  const group = sampleIndex < 0 ? "115.custom" : "115." + (sampleIndex + 1)
  const summary = proofSummary(left, right)
  return (
    <section className="paper-section sample-section" id="try" aria-labelledby="try-title">
      <div className="wrap">
        <div className="section-top">
          <div>
            <div className="kicker">
              <Id>115</Id> Compare with Tom Thumb
            </div>
            <h2 id="try-title">How much fits?</h2>
          </div>
          <p>
            In Tom Thumb each letter takes {D.fonts.TT.i[0]} columns. In Fido Six, <strong>i</strong> takes{" "}
            {D.fonts.I.i[0]}, <strong>w</strong> takes {D.fonts.I.w[0]} and <strong>m</strong> takes {D.fonts.I.m[0]}.
            Both faces get all 64 columns to fit the same words.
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
              onChange={(event) => change(event.target.value)}
              placeholder="Enter a message"
            />
          </div>
          <div className="below-entry">
            <MenuRow
              items={examples.map(([label, message]) => [message, label])}
              label="Example messages"
              selected={text}
              onSelect={change}
            />
            <span className="micro" id="text-help">
              Printable ASCII · Text stays in this browser
            </span>
          </div>
          <div className="test-panels">
            <Panel
              id={group + ".a"}
              face="I"
              proof={left}
              graded={graded}
              page={pages[0]}
              setPage={(n) => setPages([n, pages[1]])}
            />
            <Panel
              id={group + ".b"}
              face="TT"
              proof={right}
              graded={graded}
              page={pages[1]}
              setPage={(n) => setPages([pages[0], n])}
            />
          </div>
          <div className="result-line">
            <output htmlFor="message" aria-live="polite">
              {summary}
            </output>
            <div className="toggle-group">
              <Toggle label="Adaptive descenders" checked={move} onChange={setMove} />
              <Toggle label="Graded light" checked={graded} onChange={setGraded} />
            </div>
          </div>
          <p className="release-explain">
            {text === "rerun" ? (
              <>
                In <b>rerun</b>, the first r keeps full light at 3C. The second r softens 3C before u. Adaptive
                descenders do not change either r.
              </>
            ) : (
              <>
                Turn off adaptive descenders to see where <b>g j p q y</b> sit before Fido checks for room below. Graded
                light softens individual dots while keeping the same spacing.
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  )
}

export function ReleaseHome() {
  return (
    <main className="release-home">
      <FilmIntro />
      <Tester />
      <ReaderSpecimen />
      <section className="wrap use-font" id="pixlet">
        <div>
          <div className="kicker">95 printable characters · Six rows</div>
          <h2>Use Fido Six in Pixlet</h2>
          <p>
            Open the example, change the sentence and render it. The app includes the letter shapes, spacing rules and
            four levels of light. It runs without a font install.
          </p>
          <div className="release-links">
            <a className="release-download" href="./fido-six.zip" download>
              Download the Pixlet kit
            </a>
            <a href="#read/86">Read four short stories</a>
          </div>
          <p className="micro">A standalone .star app, editable source and 1-bit and 2-bit BDF files.</p>
          <p className="micro">
            Fido Six by{" "}
            <a href="https://github.com/imajes" rel="noreferrer">
              imajes
            </a>{" "}
            · <a href="./notices.txt">OFL 1.1 font and MIT Pixlet code</a>
          </p>
          <Suggestion />
        </div>
        <figure className="release-example">
          <Matrix grid={rendered(composeReading("I", D.example).grids[0], white, true)} label={D.example} />
          <figcaption>
            <Id>116</Id> The example app · 64 × 32
          </figcaption>
        </figure>
      </section>
    </main>
  )
}
